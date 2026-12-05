import { W, PAD, C, hideStatusBar, label, button, rect, onTap, tail, textOn } from '../utils/ui'
import { load, write } from '../utils/store'
import { COLORS, activeTasks, deadlineText, toggleDone, addGroup, newDraft } from '../utils/core'
import { open } from '../utils/nav'
import { ZUI, clockNow, gotoPage } from '../utils/zos'

const ROW = 64
const FIRST = 112

Page({
	build() {
		hideStatusBar()
		const data = load()
		const now = clockNow()
		const group = data.groups.find((g) => g.id === data.cur)

		label(40, 14, W - 80, 32, group ? group.n : 'AmazTaskEr', 24)
		button(PAD, 54, 190, 48, 'Группы', () => gotoPage('page/groups'))
		button(W - PAD - 108, 54, 108, 48, '+', () => this.add(), 'accent', 32)

		const list = group ? activeTasks(data, group.id, now) : []
		if (!list.length) label(PAD, 190, W - PAD * 2, 40, 'Пусто', 24, C.dim)
		list.forEach((task, i) => this.row(task, FIRST + i * ROW, now))
		if (list.length) tail(FIRST + list.length * ROW)
	},

	// задачу нельзя открыть: нажатие в строке только отмечает её кружком
	row(task, y, now) {
		const bg = COLORS[task.c].v
		const fg = textOn(bg)
		// чёрной строке на чёрном экране нужна рамка
		if (bg === C.bg) rect(PAD, y, W - PAD * 2, ROW - 6, C.edge, 14)
		const edge = bg === C.bg ? 2 : 0
		rect(PAD + edge, y + edge, W - PAD * 2 - edge * 2, ROW - 6 - edge * 2, bg, 14 - edge)

		const hit = rect(PAD + 4, y + 4, 50, ROW - 14, bg)
		const ring = rect(PAD + 12, y + 12, 34, 34, fg, 17)
		const dot = rect(PAD + 15, y + 15, 28, 28, bg, 14)
		const name = label(PAD + 56, y + 3, W - PAD * 2 - 64, 30, task.n, 22, fg, ZUI.align.LEFT)
		const sub = label(PAD + 56, y + 32, W - PAD * 2 - 64, 22, '', 15, fg, ZUI.align.LEFT)
		let done = !!task.done
		const paint = () => {
			dot.setProperty(ZUI.prop.COLOR, done ? fg : bg)
			name.setProperty(ZUI.prop.TEXT, task.n)
			sub.setProperty(ZUI.prop.TEXT, done ? 'выполнено' : deadlineText(task, now))
		}
		paint()
		onTap([hit, ring, dot], () => {
			const data = load()
			toggleDone(data, task.id, clockNow())
			write(data)
			done = !done
			paint()
		})
	},

	add() {
		const data = load()
		if (data.groups.length) {
			open('add', newDraft(data, clockNow()))
			return
		}
		// без группы задачу положить некуда: сначала создаётся группа
		open('text', {
			title: 'Название группы',
			max: 14,
			onDone: (name) => {
				const d = load()
				addGroup(d, name)
				write(d)
			}
		})
	}
})
