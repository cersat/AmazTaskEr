// всё, что зависит от модели часов: Amazfit Bip 6, Zepp OS 5.0, экран 390x450
import * as zui from '@zos/ui'
import * as router from '@zos/router'
import * as fs from '@zos/fs'
import * as device from '@zos/device'

// приложение рисует в «виртуальном» экране 336x384, здесь всё пересчитывается в настоящий
const W = 336
const H = 384

let real = { width: 390, height: 450 }
try {
	const d = device.getDeviceInfo()
	if (d && d.width && d.height) real = d
} catch (e) {}
const SX = real.width / W
const SY = real.height / H

const KX = ['x', 'w']
const KY = ['y', 'h']
const KS = ['text_size', 'radius', 'line_width']

function scaleOpts(o) {
	const r = Object.assign({}, o)
	KX.forEach((k) => {
		if (typeof r[k] === 'number') r[k] = Math.round(r[k] * SX)
	})
	KY.forEach((k) => {
		if (typeof r[k] === 'number') r[k] = Math.round(r[k] * SY)
	})
	KS.forEach((k) => {
		if (typeof r[k] === 'number') r[k] = Math.round(r[k] * SX)
	})
	return r
}

export const ZUI = Object.assign({}, zui, {
	createWidget: (type, opts) => zui.createWidget(type, scaleOpts(opts))
})

// клавиатура AmazKeyboard получает настоящий модуль интерфейса и уже пересчитанную область
export const KB_UI = zui

export function kbRect(r) {
	return scaleOpts(r)
}

export function gotoPage(url) {
	router.push({ url })
}

export function goBack() {
	router.back()
}

export function clockNow() {
	return new Date()
}

// файлы в папке данных приложения; текст хранится как UTF-8
export function fileRead(name) {
	try {
		if (!fs.statSync({ path: name })) return null
		const t = fs.readFileSync({ path: name, options: { encoding: 'utf8' } })
		return t || null
	} catch (e) {
		return null
	}
}

export function fileWrite(name, text) {
	try {
		fs.writeFileSync({ path: name, data: text, options: { encoding: 'utf8' } })
		return true
	} catch (e) {
		return false
	}
}
