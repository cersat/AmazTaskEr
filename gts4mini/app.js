import { read, write } from './utils/store'
import { dropDone } from './utils/core'

App({
	globalData: {},
	onDestroy() {
		// пока приложение открыто, отметку можно снять; при выходе выполненное удаляется
		const data = read()
		if (dropDone(data)) write(data)
	}
})
