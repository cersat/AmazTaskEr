import { createKeyboard, deleteKeyboard, inputType } from '@zos/ui'
import { hideStatusBar, back } from '../utils/ui'
import { gd } from '../utils/nav'

// системная клавиатура Zepp OS: занимает весь экран, поле ввода у неё своё
Page({
	build() {
		hideStatusBar()
		const cfg = gd().text
		let done = false
		const close = () => {
			if (done) return
			done = true
			deleteKeyboard()
			back()
		}
		createKeyboard({
			inputType: inputType.CHAR,
			text: cfg.value || '',
			onComplete: (_, result) => {
				const value = String(result.data || '').trim().slice(0, cfg.max).trim()
				if (value) cfg.onDone(value)
				close()
			},
			onCancel: close
		})
	}
})
