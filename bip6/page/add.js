import { W, PAD, C, hideStatusBar, label, button, rect, onTap, tail, back, textOn } from '../utils/ui'
import { load, write } from '../utils/store'
import { COLORS, REPEATS, WD, MON, MONTHS, addTask, today, dayNum, fromNum, exists, fmtDay, fmtTime, pad } from '../utils/core'
import { gd, open, openWheel } from '../utils/nav'
import { ZUI, clockNow } from '../utils/zos'

const ROW = 52

function range(from, to, text) {
	const a = []
	for (let v = from; v <= to; v++) a.push({ value: v, label: text ? text(v) : String(v) })
	return a
}

// min — самый ранний разрешённый день
function pickDate(title, value, min, tooEarly, onPick, extra) {
	const cur = fromNum(value)
	const year = clockNow().getFullYear()
	openWheel({
		title,
		fields: [
			{ label: 'число', items: range(1, 31), value: cur.d },
			{ label: 'месяц', items: range(1, 12, (m) => MON[m - 1]), value: cur.m, cyclic: true },
			{ label: 'год', items: range(year, Math.max(year + 5, cur.y)), value: cur.y }
		],
		check: (v) => (!exists(v[2], v[1], v[0]) ? 'Такой даты нет' : dayNum(v[2], v[1], v[0]) < min ? tooEarly : ''),
		onDone: (v) => onPick(dayNum(v[2], v[1], v[0])),
		extra
	})
}

function marked(mask, names) {
	const on = names.filter((n, i) => mask & (1 << i))
	return on.length === names.length ? 'все' : on.length > 3 ? on.length + ' из ' + names.length : on.join(' ')
}

Page({
	build() {
		hideStatusBar()
		const f = gd().add
		const data = load()
		const now = clockNow()
		label(PAD, 14, W - PAD * 2, 34, 'Новая задача', 24)

		let y = 54
		const row = (text, fn) => {
			button(PAD, y, W - PAD * 2, ROW - 6, text, fn, undefined, 20)
			y += ROW
		}

		row(f.n || 'Ввести название', () => open('text', { title: 'Название', value: f.n, max: 18, onDone: (v) => (f.n = v) }))

		const group = data.groups.find((g) => g.id === f.g)
		row('Группа: ' + (group ? group.n : '?'), () =>
			open('pick', { title: 'Группа', items: data.groups.map((g) => ({ v: g.id, n: g.n })), onPick: (v) => (f.g = v) })
		)

		const bg = COLORS[f.c].v
		if (bg === C.bg) rect(PAD, y, W - PAD * 2, ROW - 6, C.edge, 14)
		const chip = rect(PAD + 2, y + 2, W - PAD * 2 - 4, ROW - 10, bg, 12)
		const chipText = label(PAD, y, W - PAD * 2, ROW - 6, COLORS[f.c].n, 20, textOn(bg))
		onTap([chip, chipText], () => open('color', { onPick: (v) => (f.c = v) }))
		y += ROW

		row('Дата: ' + fmtDay(f.day, now), () => pickDate('Дата', f.day, today(clockNow()), 'Дата уже прошла', (d) => (f.day = d)))

		row('Повтор: ' + REPEATS.find((r) => r.v === f.rep).n, () => open('pick', { title: 'Повтор', items: REPEATS, onPick: (v) => (f.rep = v) }))

		if (f.rep === 'week') {
			row('Дни: ' + marked(f.wd, WD), () => open('marks', { title: 'Дни недели', names: WD, mask: f.wd, onDone: (m) => (f.wd = m) }))
		}
		if (f.rep === 'month') {
			row('Месяцы: ' + marked(f.months, MONTHS), () => open('marks', { title: 'Месяцы', names: MONTHS, mask: f.months, onDone: (m) => (f.months = m) }))
		}
		if (f.rep === 'ndays' || f.rep === 'nweeks' || f.rep === 'nmonths') {
			const unit = { ndays: 'дн.', nweeks: 'нед.', nmonths: 'мес.' }[f.rep]
			row('Каждые: ' + f.every + ' ' + unit, () =>
				openWheel({
					title: 'Каждые, ' + unit,
					fields: [{ label: '', items: range(2, 99), value: f.every }],
					onDone: (v) => (f.every = v[0])
				})
			)
		}

		row('Дедлайн: ' + (f.dl ? fmtDay(f.day + f.dl.days, now) : 'никогда'), () =>
			pickDate(
				'Дедлайн',
				f.day + (f.dl ? f.dl.days : 1),
				f.day,
				'Раньше даты задачи',
				(d) => (f.dl = { days: d - f.day, min: f.dl ? f.dl.min : 1 }),
				{ label: 'Никогда', onPress: () => (f.dl = null) }
			)
		)
		if (f.dl) {
			row('Время: ' + fmtTime(f.dl.min), () =>
				openWheel({
					title: 'Время дедлайна',
					fields: [
						{ label: 'часы', items: range(0, 23, pad), value: Math.floor(f.dl.min / 60), cyclic: true },
						{ label: 'минуты', items: range(0, 59, pad), value: f.dl.min % 60, cyclic: true }
					],
					onDone: (v) => (f.dl = { days: f.dl.days, min: v[0] * 60 + v[1] })
				})
			)
		}

		let hint = null
		button(PAD, y + 4, W - PAD * 2, 52, 'Сохранить', () => {
			const d = load()
			const error = addTask(d, f, clockNow())
			if (error) {
				hint.setProperty(ZUI.prop.TEXT, error)
				return
			}
			d.cur = f.g
			write(d)
			back()
		}, 'accent', 24)
		hint = label(PAD, y + 60, W - PAD * 2, 28, '', 18, C.danger)
		tail(y + 90)
	}
})
