import { W, PAD, C, hideStatusBar, label, button, tail, back } from '../utils/ui'
import { load, write } from '../utils/store'
import { addGroup, removeGroup } from '../utils/core'
import { open } from '../utils/nav'
import { ZUI, gotoPage } from '../utils/zos'

const ROW = 58

Page({
	build() {
		hideStatusBar()
		const data = load()
		label(PAD, 14, W - PAD * 2, 34, 'Группы', 24)

		let hint = null
		let armed = 0
		let y = 56
		data.groups.forEach((g) => {
			button(PAD, y, W - PAD * 2 - 66, ROW - 8, g.n, () => {
				const d = load()
				d.cur = g.id
				write(d)
				back()
			}, g.id === data.cur ? 'accent' : undefined)
			// удаление со второго нажатия: вместе с группой пропадают её задачи и повторы
			button(W - PAD - 60, y, 60, ROW - 8, 'X', () => {
				if (armed !== g.id) {
					armed = g.id
					hint.setProperty(ZUI.prop.TEXT, 'Ещё раз X — удалить «' + g.n + '»')
					return
				}
				const d = load()
				removeGroup(d, g.id)
				write(d)
				back()
			}, 'danger')
			y += ROW
		})
		hint = label(PAD, y, W - PAD * 2, 28, '', 17, C.danger)
		y += 32

		button(PAD, y, W - PAD * 2, 50, 'Новая группа', () =>
			open('text', {
				title: 'Название группы',
				max: 14,
				onDone: (name) => {
					const d = load()
					addGroup(d, name)
					write(d)
				}
			})
		)
		y += ROW
		if (data.cur) {
			button(PAD, y, W - PAD * 2, 50, 'Повторы группы', () => gotoPage('page/repeats'))
			y += ROW
		}
		tail(y)
	}
})
