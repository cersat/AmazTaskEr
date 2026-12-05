// данные читаются из файла каждый раз: их меняют и приложение, и виджет
import { fileRead, fileWrite, clockNow } from './zos'
import { emptyData, refresh } from './core'

const MAIN = 'tasks.json'
const BAK = 'tasks.bak'

function parse(text) {
	if (!text) return null
	try {
		const s = JSON.parse(text)
		if (s && s.groups && s.tasks && s.rules) return s
	} catch (e) {}
	return null
}

export function read() {
	return parse(fileRead(MAIN)) || parse(fileRead(BAK)) || emptyData()
}

// две копии: оборванная запись не стирает всё
export function write(data) {
	const t = JSON.stringify(data)
	fileWrite(BAK, t)
	fileWrite(MAIN, t)
}

export function load() {
	const data = read()
	if (refresh(data, clockNow())) write(data)
	return data
}
