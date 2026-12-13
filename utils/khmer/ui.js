/** Small wrappers around the Zepp OS widgets used by both screens. */

import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { MANIFEST } from './manifest.js'

function D(value) {
  return Math.round(px(value))
}

/**
 * Property writes are native bridge calls. Remember what each widget already
 * has so month changes only touch what actually changed.
 */
const propState = new WeakMap()

function setOnce(widget, key, name, value) {
  let state = propState.get(widget)
  if (!state) {
    state = {}
    propState.set(widget, state)
  }
  if (state[key] === value) return
  state[key] = value
  widget.setProperty(name, value)
}

export function assetPath(key) {
  return 'khmer/' + key + '.png'
}

export function imageSize(key) {
  return MANIFEST[key]
}

export function image(key, x, y, opts) {
  const m = MANIFEST[key]
  const o = opts || {}
  return hmUI.createWidget(hmUI.widget.IMG, {
    x: D(x),
    y: D(y),
    w: D(o.w || m.w),
    h: D(o.h || m.h),
    src: assetPath(key)
  })
}

export function text(value, x, y, w, h, size, color, opts) {
  const o = opts || {}
  const options = {
    x: D(x),
    y: D(y),
    w: D(w),
    h: D(h),
    text: value,
    color: color,
    text_size: D(size),
    align_h: o.alignH !== undefined ? o.alignH : hmUI.align.CENTER_H,
    align_v: o.alignV !== undefined ? o.alignV : hmUI.align.CENTER_V
  }
  if (o.charSpace) options.char_space = D(o.charSpace)
  return hmUI.createWidget(hmUI.widget.TEXT, options)
}

export function fill(x, y, w, h, color) {
  return hmUI.createWidget(hmUI.widget.FILL_RECT, {
    x: D(x),
    y: D(y),
    w: D(w),
    h: D(h),
    color: color
  })
}

export function circle(cx, cy, radius, color) {
  return hmUI.createWidget(hmUI.widget.CIRCLE, {
    center_x: D(cx),
    center_y: D(cy),
    radius: D(radius),
    color: color
  })
}

export function tap(x, y, w, h, handlers) {
  const o = handlers || {}
  const options = {
    x: D(x),
    y: D(y),
    w: D(w),
    h: D(h),
    src: assetPath('tap')
  }
  if (o.clickDown) options.click_down = o.clickDown
  if (o.move) options.move = o.move
  if (o.clickUp) options.click_up = o.clickUp
  return hmUI.createWidget(hmUI.widget.IMG, options)
}

export function setImage(widget, key, x, y, scale, visible) {
  const m = MANIFEST[key]
  const s = scale || 1
  setOnce(widget, 'src', hmUI.prop.SRC, assetPath(key))
  setOnce(widget, 'x', hmUI.prop.X, D(x))
  setOnce(widget, 'y', hmUI.prop.Y, D(y))
  setOnce(widget, 'w', hmUI.prop.W, D(m.w * s))
  setOnce(widget, 'h', hmUI.prop.H, D(m.h * s))
  setOnce(widget, 'visible', hmUI.prop.VISIBLE, visible !== false)
}

export function setPos(widget, x, y) {
  setOnce(widget, 'x', hmUI.prop.X, D(x))
  setOnce(widget, 'y', hmUI.prop.Y, D(y))
}

export function setBox(widget, x, y, w, h) {
  setOnce(widget, 'x', hmUI.prop.X, D(x))
  setOnce(widget, 'y', hmUI.prop.Y, D(y))
  setOnce(widget, 'w', hmUI.prop.W, D(w))
  setOnce(widget, 'h', hmUI.prop.H, D(h))
}

export function setVisible(widget, visible) {
  setOnce(widget, 'visible', hmUI.prop.VISIBLE, !!visible)
}

export function setColor(widget, color) {
  setOnce(widget, 'color', hmUI.prop.COLOR, color)
}

export function setText(widget, value) {
  setOnce(widget, 'text', hmUI.prop.TEXT, value)
}
