import { gotoPage } from './zos'

// страницы общаются через globalData: перед переходом кладём настройки, страница их читает
export function gd() {
	return getApp()._options.globalData
}

export function open(page, cfg) {
	gd()[page] = cfg
	gotoPage('page/' + page)
}

export function openWheel(cfg) {
	cfg.values = cfg.fields.map((f) => f.value)
	open('wheel', cfg)
}
