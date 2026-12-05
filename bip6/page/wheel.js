import { W, PAD, C, hideStatusBar, label, button, back } from '../utils/ui'
import { gd } from '../utils/nav'
import { createWheel } from '../utils/wheel'
import { ZUI } from '../utils/zos'

// форма из крутилок: по столбцу на каждое число
const ITEM_H = 44
const SLOTS = 5
const LIST_Y = 72

Page({
	build() {
		hideStatusBar()
		const cfg = gd().wheel
		const layer = { add: (type, opts) => ZUI.createWidget(type, opts) }
		label(50, 8, W - 100, 30, cfg.title, 22)
		const hint = label(PAD, 36, W - PAD * 2, 22, '', 17, C.danger)

		const n = cfg.fields.length
		const gap = 8
		const full = W - PAD * 2 - 8
		const colW = n === 1 ? 220 : Math.floor((full - gap * (n - 1)) / n)
		const left = n === 1 ? Math.round((W - colW) / 2) : PAD + 4
		const wheels = cfg.fields.map((f, i) => {
			const x = left + i * (colW + gap)
			if (f.label) label(x, 56, colW, 16, f.label, 13, C.dim)
			return createWheel(layer, x, LIST_Y, colW, {
				items: f.items,
				index: Math.max(0, f.items.findIndex((it) => it.value === cfg.values[i])),
				slots: SLOTS,
				itemH: ITEM_H,
				textSize: n === 1 ? 30 : 28,
				cyclic: f.cyclic,
				onChange: () => hint.setProperty(ZUI.prop.TEXT, '')
			})
		})

		let done = false
		const finish = () => {
			if (done) return
			const values = wheels.map((w) => w.item().value)
			const error = cfg.check ? cfg.check(values) : ''
			if (error) {
				hint.setProperty(ZUI.prop.TEXT, error)
				return
			}
			done = true
			cfg.onDone(values)
			back()
		}
		const by = LIST_Y + SLOTS * ITEM_H + 8
		if (cfg.extra) {
			button(30, by, 134, 46, cfg.extra.label, () => {
				if (done) return
				done = true
				cfg.extra.onPress()
				back()
			})
			button(W - 164, by, 134, 46, 'Готово', finish, 'accent')
		} else {
			button(70, by, W - 140, 46, 'Готово', finish, 'accent')
		}
	}
})
