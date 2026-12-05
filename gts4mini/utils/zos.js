// всё, что зависит от модели часов: GTS 4 mini, Zepp OS 1.0
export const ZUI = hmUI

// клавиатура AmazKeyboard получает настоящий модуль интерфейса и настоящие координаты
export const KB_UI = hmUI

export function kbRect(r) {
	return r
}

export function gotoPage(url) {
	hmApp.gotoPage({ url })
}

export function goBack() {
	hmApp.goBack()
}

let sensor = null

// текущее время часов как Date; месяц из сенсора сверяем с Date на случай нумерации с нуля
export function clockNow() {
	try {
		if (!sensor) sensor = hmSensor.createSensor(hmSensor.id.TIME)
		const js = new Date()
		let mo = sensor.month
		if (mo === js.getMonth() && mo !== js.getMonth() + 1) mo += 1
		return new Date(sensor.year, mo - 1, sensor.day, sensor.hour, sensor.minute, sensor.second)
	} catch (e) {
		return new Date()
	}
}

// файлы в папке данных приложения; текст хранится как UTF-16
function ab2str(buf) {
	const a = new Uint16Array(buf)
	let s = ''
	for (let i = 0; i < a.length; i += 2048) s += String.fromCharCode.apply(null, a.subarray(i, i + 2048))
	return s
}

export function fileRead(name) {
	try {
		const r = hmFS.stat(name)
		if (r[1] !== 0 || !r[0] || !r[0].size) return null
		const size = r[0].size
		const buf = new Uint8Array(size)
		const f = hmFS.open(name, hmFS.O_RDONLY)
		hmFS.seek(f, 0, hmFS.SEEK_SET)
		hmFS.read(f, buf.buffer, 0, size)
		hmFS.close(f)
		return ab2str(buf.buffer)
	} catch (e) {
		return null
	}
}

export function fileWrite(name, text) {
	try {
		const buf = new ArrayBuffer(text.length * 2)
		const v = new Uint16Array(buf)
		for (let i = 0; i < text.length; i++) v[i] = text.charCodeAt(i)
		const f = hmFS.open(name, hmFS.O_CREAT | hmFS.O_RDWR | hmFS.O_TRUNC)
		hmFS.seek(f, 0, hmFS.SEEK_SET)
		hmFS.write(f, buf, 0, buf.byteLength)
		hmFS.close(f)
		return true
	} catch (e) {
		return false
	}
}
