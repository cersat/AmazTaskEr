// виджет Bip 6: задачи группы на сегодня. Выбор группы и отметка выполнения прямо здесь.
// Свайпы и списки с прокруткой виджетам недоступны, поэтому группы и страницы листаются кнопками.
// Виджеты создаются один раз, дальше меняются только их свойства
import { W, PAD, C, label, button, rect, onTap, textOn } from '../utils/ui'
import { load, write } from '../utils/store'
import { COLORS, activeTasks, deadlineText, toggleDone } from '../utils/core'
import { ZUI, clockNow } from '../utils/zos'

const ROWS = 4
const ROW = 60
const FIRST = 78

const state = { page: 0, ids: [], rows: [], title: null, empty: null, pager: [] }

function show(widgets, visible) {
	widgets.forEach((w) => w.setProperty(ZUI.prop.VISIBLE, visible))
}

function render() {
	const data = load()
	const now = clockNow()
	const group = data.groups.find((g) => g.id === data.cur)
	const list = group ? activeTasks(data, group.id, now) : []
	const pages = Math.max(1, Math.ceil(list.length / ROWS))
	if (state.page >= pages) state.page = 0

	state.title.setProperty(ZUI.prop.TEXT, group ? group.n : 'AmazTaskEr')
	show([state.empty], !list.length)
	show(state.pager, pages > 1)
	state.ids = []
	state.rows.forEach((r, i) => {
		const task = list[state.page * ROWS + i]
		show(r.all, !!task)
		if (!task) return
		state.ids[i] = task.id
		const bg = COLORS[task.c].v
		const fg = textOn(bg)
		show([r.edge], bg === C.bg)
		r.back.setProperty(ZUI.prop.COLOR, bg)
		r.hit.setProperty(ZUI.prop.COLOR, bg)
		r.ring.setProperty(ZUI.prop.COLOR, fg)
		r.dot.setProperty(ZUI.prop.COLOR, task.done ? fg : bg)
		r.name.setProperty(ZUI.prop.COLOR, fg)
		r.name.setProperty(ZUI.prop.TEXT, task.n)
		r.sub.setProperty(ZUI.prop.COLOR, fg)
		r.sub.setProperty(ZUI.prop.TEXT, task.done ? 'выполнено' : deadlineText(task, now))
	})
}

function nextGroup() {
	const data = load()
	if (!data.groups.length) return
	const i = data.groups.findIndex((g) => g.id === data.cur)
	data.cur = data.groups[(i + 1) % data.groups.length].id
	write(data)
	state.page = 0
	render()
}

function tap(i) {
	if (state.ids[i] === undefined) return
	const data = load()
	toggleDone(data, state.ids[i], clockNow())
	write(data)
	render()
}

function create() {
	// нажатие на название переключает на следующую группу
	const chip = rect(60, 20, W - 120, 48, C.card, 14)
	state.title = label(60, 20, W - 120, 48, '', 24)
	onTap([chip, state.title], nextGroup)

	state.rows = []
	for (let i = 0; i < ROWS; i++) {
		const y = FIRST + i * ROW
		const edge = rect(PAD, y, W - PAD * 2, ROW - 6, C.edge, 14)
		const back = rect(PAD + 2, y + 2, W - PAD * 2 - 4, ROW - 10, C.card, 12)
		// зона касания шире самого кружка; красится вместе со строкой
		const hit = rect(PAD + 4, y + 4, 50, ROW - 14, C.card)
		const ring = rect(PAD + 12, y + 10, 34, 34, C.text, 17)
		const dot = rect(PAD + 15, y + 13, 28, 28, C.card, 14)
		const name = label(PAD + 56, y + 2, W - PAD * 2 - 64, 28, '', 21, C.text, ZUI.align.LEFT)
		const sub = label(PAD + 56, y + 30, W - PAD * 2 - 64, 20, '', 14, C.text, ZUI.align.LEFT)
		onTap([hit, ring, dot], () => tap(i))
		state.rows.push({ edge, back, hit, ring, dot, name, sub, all: [edge, back, hit, ring, dot, name, sub] })
	}
	state.empty = label(PAD, 170, W - PAD * 2, 40, 'Пусто', 24, C.dim)
	state.pager = [
		button(90, FIRST + ROWS * ROW + 4, W - 180, 44, 'Ещё', () => {
			state.page += 1
			render()
		})
	]
}

SecondaryWidget({
	build() {
		create()
		render()
	},
	onResume() {
		render()
	}
})
