// вся логика задач; часы не трогает, поэтому проверяется в node
// data: { next, cur, groups: [{id,n}], tasks: [{id,g,n,c,day,dl,done,rid}], rules: [{id,g,n,c,start,last,rep,wd,months,every,dl}] }
// day, start, last — номер дня от 1970-01-01; dl = null | { days, min } — смещение от даты задачи

export const COLORS = [
	{ n: 'Красный', v: 0xd32f2f },
	{ n: 'Оранжевый', v: 0xef6c00 },
	{ n: 'Жёлтый', v: 0xfdd835 },
	{ n: 'Зелёный', v: 0x2e8b3d },
	{ n: 'Синий', v: 0x1e63d0 },
	{ n: 'Фиолетовый', v: 0x7b3fb5 },
	{ n: 'Чёрный', v: 0x000000 },
	{ n: 'Белый', v: 0xffffff }
]
export const WHITE = 7

export const REPEATS = [
	{ v: 'never', n: 'Никогда' },
	{ v: 'day', n: 'Каждый день' },
	{ v: 'week', n: 'По дням недели' },
	{ v: 'month', n: 'Каждый месяц' },
	{ v: 'year', n: 'Каждый год' },
	{ v: 'ndays', n: 'Каждые N дней' },
	{ v: 'nweeks', n: 'Каждые N недель' },
	{ v: 'nmonths', n: 'Каждые N месяцев' }
]

export const WD = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
export const MON = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']
export const MONTHS = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек']

// самый длинный промежуток между повторами — 4 года (29 февраля), с запасом
const HORIZON = 3000

export function pad(n) {
	return (n < 10 ? '0' : '') + n
}

export function dayNum(y, m, d) {
	return Math.round(Date.UTC(y, m - 1, d) / 86400000)
}

export function fromNum(n) {
	const t = new Date(n * 86400000)
	return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }
}

export function exists(y, m, d) {
	return fromNum(dayNum(y, m, d)).d === d
}

export function today(now) {
	return dayNum(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

function minutes(now) {
	return today(now) * 1440 + now.getHours() * 60 + now.getMinutes()
}

// 0 — понедельник (1970-01-01 был четвергом)
export function weekday(n) {
	return (n + 3) % 7
}

export function fmtDay(n, now) {
	const t = today(now)
	if (n === t) return 'сегодня'
	if (n === t + 1) return 'завтра'
	const p = fromNum(n)
	return p.d + ' ' + MON[p.m - 1] + (p.y === now.getFullYear() ? '' : ' ' + p.y)
}

export function fmtTime(min) {
	return pad(Math.floor(min / 60)) + ':' + pad(min % 60)
}

export function deadlineText(task, now) {
	if (!task.dl) return 'без дедлайна'
	return 'до ' + fmtDay(task.day + task.dl.days, now) + ' ' + fmtTime(task.dl.min)
}

export function isExpired(day, dl, now) {
	return !!dl && minutes(now) >= (day + dl.days) * 1440 + dl.min
}

// есть ли повтор в этот день; несуществующие даты (31 апреля, 29 февраля не в високосный) просто не совпадают
export function matches(rule, day) {
	if (day < rule.start) return false
	const a = fromNum(rule.start)
	const b = fromNum(day)
	const diff = day - rule.start
	switch (rule.rep) {
		case 'day':
			return true
		case 'week':
			return !!(rule.wd & (1 << weekday(day)))
		case 'month':
			return b.d === a.d && !!(rule.months & (1 << (b.m - 1)))
		case 'year':
			return b.d === a.d && b.m === a.m
		case 'ndays':
			return diff % rule.every === 0
		case 'nweeks':
			return diff % (rule.every * 7) === 0
		case 'nmonths':
			return b.d === a.d && ((b.y - a.y) * 12 + b.m - a.m) % rule.every === 0
	}
	return false
}

export function hasDates(rule) {
	for (let d = rule.start; d < rule.start + HORIZON; d++) if (matches(rule, d)) return true
	return false
}

export function emptyData() {
	return { next: 1, cur: 0, groups: [], tasks: [], rules: [] }
}

function norm(name) {
	return name.trim().toLowerCase().replace(/ё/g, 'е')
}

// одинаковые — с одним названием в одной группе; выполненная задача уже не мешает
export function isDuplicate(data, g, name) {
	const same = (x) => x.g === g && norm(x.n) === norm(name)
	return data.tasks.some((x) => !x.done && same(x)) || data.rules.some(same)
}

// убрать просроченное и выполненное в прошлые дни, добавить подошедшие повторы
export function refresh(data, now) {
	const t = today(now)
	let changed = false
	const before = data.tasks.length
	data.tasks = data.tasks.filter((x) => !isExpired(x.day, x.dl, now) && !(x.done && x.done !== t))
	if (data.tasks.length !== before) changed = true

	data.rules.forEach((r) => {
		if (r.last >= t) return
		// берётся только последний пропущенный повтор: одинаковая задача в списке не больше одной
		for (let d = t; d > r.last && d >= r.start && d > t - HORIZON; d--) {
			if (!matches(r, d)) continue
			const have = data.tasks.some((x) => x.g === r.g && norm(x.n) === norm(r.n))
			if (!have && !isExpired(d, r.dl, now)) {
				data.tasks.push({ id: data.next++, g: r.g, n: r.n, c: r.c, day: d, dl: r.dl, done: 0, rid: r.id })
			}
			break
		}
		r.last = t
		changed = true
	})
	return changed
}

// выход из приложения: выполненное удаляется окончательно
export function dropDone(data) {
	const before = data.tasks.length
	data.tasks = data.tasks.filter((x) => !x.done)
	return data.tasks.length !== before
}

export function toggleDone(data, id, now) {
	const x = data.tasks.find((a) => a.id === id)
	if (x) x.done = x.done ? 0 : today(now)
}

export function newDraft(data, now) {
	const day = today(now)
	return { g: data.cur, n: '', c: WHITE, day, rep: 'never', wd: 1 << weekday(day), months: 4095, every: 2, dl: null }
}

// текст ошибки или пустая строка
export function addTask(data, f, now) {
	if (!f.n) return 'Нужно название'
	if (!data.groups.some((g) => g.id === f.g)) return 'Выбери группу'
	if (isDuplicate(data, f.g, f.n)) return 'Такая задача уже есть'
	if (f.day < today(now)) return 'Дата уже прошла'
	if (f.rep === 'never') {
		if (isExpired(f.day, f.dl, now)) return 'Дедлайн уже прошёл'
		data.tasks.push({ id: data.next++, g: f.g, n: f.n, c: f.c, day: f.day, dl: f.dl, done: 0, rid: 0 })
		return ''
	}
	const rule = { id: data.next++, g: f.g, n: f.n, c: f.c, start: f.day, last: f.day - 1, rep: f.rep, wd: f.wd, months: f.months, every: f.every, dl: f.dl }
	if (!hasDates(rule)) return 'Таких дат не бывает'
	if (matches(rule, today(now)) && isExpired(f.day, f.dl, now)) return 'Дедлайн уже прошёл'
	data.rules.push(rule)
	refresh(data, now)
	return ''
}

export function addGroup(data, name) {
	const g = { id: data.next++, n: name }
	data.groups.push(g)
	data.cur = g.id
	return g
}

export function removeGroup(data, id) {
	data.groups = data.groups.filter((g) => g.id !== id)
	data.tasks = data.tasks.filter((x) => x.g !== id)
	data.rules = data.rules.filter((x) => x.g !== id)
	if (data.cur === id) data.cur = data.groups.length ? data.groups[0].id : 0
}

// отключение повтора; уже появившаяся задача остаётся
export function removeRule(data, id) {
	data.rules = data.rules.filter((r) => r.id !== id)
}

// задачи группы, активные сегодня, по алфавиту
export function activeTasks(data, g, now) {
	const t = today(now)
	return data.tasks
		.filter((x) => x.g === g && x.day <= t && !isExpired(x.day, x.dl, now))
		.sort((a, b) => (norm(a.n) < norm(b.n) ? -1 : norm(a.n) > norm(b.n) ? 1 : a.id - b.id))
}
