import { W, PAD, C, hideStatusBar, label, rect, back } from '../utils/ui'
import { getText } from '../lib/amazkeyboard'
import { gd } from '../utils/nav'
import { ZUI, KB_UI, kbRect } from '../utils/zos'

// у клавиатуры один цвет текста на все клавиши, а акцент белый: на белых клавишах пишем чёрным.
// саму библиотеку не меняем, а подправляем свойства по пути
function fix(p) {
	if (p.normal_color === undefined) return p
	return Object.assign({}, p, { color: p.normal_color === C.accent ? C.onAccent : C.text })
}

const keyboardUi = {
	widget: KB_UI.widget,
	prop: KB_UI.prop,
	createWidget(type, props) {
		const w = KB_UI.createWidget(type, fix(props))
		return { setProperty: (key, value) => w.setProperty(key, key === KB_UI.prop.MORE ? fix(value) : value) }
	}
}

function tailOf(text) {
	return (text.length > 20 ? '..' + text.slice(-19) : text) + '|'
}

Page({
	build() {
		hideStatusBar()
		const cfg = gd().text
		let done = false
		label(60, 8, W - 120, 24, cfg.title, 16, C.dim)
		rect(PAD, 36, W - PAD * 2, 48, C.card, 12)
		const preview = label(PAD + 10, 36, W - PAD * 2 - 20, 48, tailOf(cfg.value || ''), 22, C.text, ZUI.align.RIGHT)

		getText(Object.assign(kbRect({ x: 6, y: 90, w: 324, h: 286 }), {
			hmUI: keyboardUi,
			text: cfg.value || '',
			maxLen: cfg.max,
			sendLabel: 'OK',
			colors: { accent: C.accent, press: 0x6e6e73 },
			onChange: (text) => preview.setProperty(ZUI.prop.TEXT, tailOf(text)),
			onSend: (text) => {
				const value = text.trim()
				if (!value || done) return
				done = true
				cfg.onDone(value)
				back()
			}
		}))
	}
})
