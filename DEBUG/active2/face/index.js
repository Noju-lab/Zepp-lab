import * as ui from '@zos/ui'
import { animatedHeart } from './variant'

const normal = ui.show_level.ONLY_NORMAL
const clock = normal | ui.show_level.ONAL_AOD
const digits = prefix => Array.from({ length: 10 }, (_, n) => prefix + n + '.png')

function image(src, x, y, show_level = normal) {
  return ui.createWidget(ui.widget.IMG, { src, x, y, show_level })
}

function metric(x, y, w, type, units = {}) {
  ui.createWidget(ui.widget.TEXT_IMG, {
    x, y, w, h: 34, type, font_array: digits('s'), h_space: 0,
    align_h: ui.align.LEFT, show_level: normal, ...units
  })
}

WatchFace({
  build() {
    image('bg.png', 0, 0, clock)
    ui.createWidget(ui.widget.IMG_TIME, {
      hour_zero: 1, hour_startX: 47, hour_startY: 168,
      hour_array: digits('t'), hour_space: 0, hour_align: ui.align.LEFT,
      minute_zero: 1, minute_follow: 0, minute_startX: 247, minute_startY: 168,
      minute_array: digits('t'), minute_space: 0, minute_align: ui.align.LEFT,
      show_level: clock
    })
    image('colon.png', 219, 168, clock)
    image('battery.png', 171, 75)
    metric(215, 72, 90, ui.data_type.BATTERY, {
      unit_en: 'percent.png', unit_sc: 'percent.png', unit_tc: 'percent.png'
    })
    if (!animatedHeart || !animatedHeart(ui, 188, 358, normal)) {
      image('heart.png', 188, 358)
    }
    metric(230, 358, 80, ui.data_type.HEART)
  }
})
