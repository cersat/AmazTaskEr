import { W, PAD, C, hideStatusBar, label, button, rect, onTap, tail, back } from '../utils/ui'
import { gd } from '../utils/nav'
import { ZUI } from '../utils/zos'

// несколько отметок кнопками: дни недели или месяцы; выбранные белые
Page({
	build() {
		hideStatusBar()
		const cfg = gd().marks
		label(PAD, 14, W - PAD * 2, 34, cfg.title, 24)
		let mask = cfg.mask
		let done = false
		const cols = 3
		const w = Math.floor((W - PAD * 2 - 12) / cols)
		const rows = Math.ceil(cfg.names.length / cols)
		cfg.names.forEach((name, i) => {
			const x = PAD + (i % cols) * (w + 6)
			const y = 56 + Math.floor(i / cols) * 54
			const tile = rect(x, y, w, 48, C.card, 12)
			const text = label(x, y, w, 48, name, 22)
			const paint = () => {
				const on = !!(mask & (1 << i))
				tile.setProperty(ZUI.prop.COLOR, on ? C.accent : C.card)
				text.setProperty(ZUI.prop.COLOR, on ? C.onAccent : C.text)
			}
			paint()
			onTap([tile, text], () => {
				mask ^= 1 << i
				paint()
			})
		})
		const y = 56 + rows * 54 + 4
		let hint = null
		button(60, y, W - 120, 48, 'Готово', () => {
			if (done) return
			if (!mask) {
				hint.setProperty(ZUI.prop.TEXT, 'Выбери хотя бы один')
				return
			}
			done = true
			cfg.onDone(mask)
			back()
		}, 'accent')
		hint = label(PAD, y + 52, W - PAD * 2, 28, '', 17, C.danger)
		tail(y + 80)
	}
})
