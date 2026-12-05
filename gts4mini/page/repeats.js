import { W, PAD, C, hideStatusBar, label, button, rect, tail, back } from '../utils/ui'
import { load, write } from '../utils/store'
import { REPEATS, removeRule } from '../utils/core'
import { ZUI } from '../utils/zos'

const ROW = 66

// меню отключения повторов: Группы -> Повторы группы
Page({
	build() {
		hideStatusBar()
		const data = load()
		label(PAD, 14, W - PAD * 2, 34, 'Повторы', 24)
		const list = data.rules.filter((r) => r.g === data.cur)
		if (!list.length) label(PAD, 170, W - PAD * 2, 40, 'Пусто', 24, C.dim)

		let hint = null
		let armed = 0
		let y = 56
		list.forEach((r) => {
			rect(PAD, y, W - PAD * 2 - 66, ROW - 8, C.card, 14)
			label(PAD + 10, y + 3, W - PAD * 2 - 86, 30, r.n, 21, C.text, ZUI.align.LEFT)
			label(PAD + 10, y + 32, W - PAD * 2 - 86, 22, REPEATS.find((x) => x.v === r.rep).n, 14, C.dim, ZUI.align.LEFT)
			button(W - PAD - 60, y, 60, ROW - 8, 'X', () => {
				if (armed !== r.id) {
					armed = r.id
					hint.setProperty(ZUI.prop.TEXT, 'Ещё раз X — отключить повтор')
					return
				}
				const d = load()
				removeRule(d, r.id)
				write(d)
				back()
			}, 'danger')
			y += ROW
		})
		hint = label(PAD, y, W - PAD * 2, 28, '', 17, C.danger)
		if (list.length) tail(y + 30)
	}
})
