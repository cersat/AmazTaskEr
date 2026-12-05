import { W, PAD, C, hideStatusBar, label, rect, onTap, back, textOn } from '../utils/ui'
import { COLORS } from '../utils/core'
import { gd } from '../utils/nav'

Page({
	build() {
		hideStatusBar()
		const cfg = gd().color
		label(PAD, 14, W - PAD * 2, 34, 'Цвет', 24)
		let done = false
		const w = (W - PAD * 2 - 8) / 2
		COLORS.forEach((c, i) => {
			const x = PAD + (i % 2) * (w + 8)
			const y = 60 + Math.floor(i / 2) * 76
			if (c.v === C.bg) rect(x, y, w, 68, C.edge, 14)
			const tile = rect(x + 2, y + 2, w - 4, 64, c.v, 12)
			const text = label(x, y, w, 68, c.n, 20, textOn(c.v))
			onTap([tile, text], () => {
				if (done) return
				done = true
				cfg.onPick(i)
				back()
			})
		})
	}
})
