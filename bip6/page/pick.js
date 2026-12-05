import { W, PAD, hideStatusBar, label, button, tail, back } from '../utils/ui'
import { gd } from '../utils/nav'

// выбор одного пункта из списка
Page({
	build() {
		hideStatusBar()
		const cfg = gd().pick
		label(PAD, 14, W - PAD * 2, 34, cfg.title, 24)
		let y = 56
		let done = false
		cfg.items.forEach((item) => {
			button(PAD, y, W - PAD * 2, 48, item.n, () => {
				if (done) return
				done = true
				cfg.onPick(item.v)
				back()
			})
			y += 54
		})
		tail(y)
	}
})
