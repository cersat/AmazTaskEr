import { ZUI, goBack } from './zos'

export const W = 336
// экран скруглён — контент держим подальше от углов
export const PAD = 14

export const C = {
	bg: 0x000000,
	card: 0x1c1c1e,
	press: 0x3a3a3c,
	accent: 0xffffff,
	accentPress: 0xbbbbbb,
	text: 0xffffff,
	onAccent: 0x000000,
	dim: 0x8e8e93,
	edge: 0x5a5a5e,
	danger: 0xff453a,
	dangerBg: 0x4a1a18
}

export function textOn(color) {
	const r = (color >> 16) & 255
	const g = (color >> 8) & 255
	const b = color & 255
	return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? 0x000000 : 0xffffff
}

export function hideStatusBar() {
	if (typeof ZUI.setStatusBarVisible === 'function') ZUI.setStatusBarVisible(false)
}

// переход назад чуть позже: страница не должна рушиться внутри обработчика своей кнопки
export function back() {
	setTimeout(() => goBack(), 40)
}

export function rect(x, y, w, h, color, radius) {
	return ZUI.createWidget(ZUI.widget.FILL_RECT, { x, y, w, h, color, radius: radius || 0 })
}

export function label(x, y, w, h, text, size, color, align) {
	return ZUI.createWidget(ZUI.widget.TEXT, {
		x,
		y,
		w,
		h,
		text,
		text_size: size,
		color: color === undefined ? C.text : color,
		align_h: align === undefined ? ZUI.align.CENTER_H : align,
		align_v: ZUI.align.CENTER_V,
		text_style: ZUI.text_style.ELLIPSIS
	})
}

// kind: нет — обычная, 'accent' — белая, 'danger' — красная
export function button(x, y, w, h, text, fn, kind, size) {
	const accent = kind === 'accent'
	const danger = kind === 'danger'
	return ZUI.createWidget(ZUI.widget.BUTTON, {
		x,
		y,
		w,
		h,
		radius: 14,
		text,
		text_size: size || 22,
		color: accent ? C.onAccent : C.text,
		normal_color: accent ? C.accent : danger ? C.dangerBg : C.card,
		press_color: accent ? C.accentPress : danger ? C.danger : C.press,
		click_func: fn
	})
}

export function onTap(widgets, fn) {
	widgets.forEach((w) => w.addEventListener(ZUI.event.CLICK_UP, fn))
}

// пустой «хвост», чтобы последний ряд прокручивался выше скругления
export function tail(y) {
	rect(0, y, W, 40, C.bg)
}
