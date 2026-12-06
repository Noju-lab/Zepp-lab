import * as ui from '@zos/ui'
import { Geolocation } from '@zos/sensor'
import {
  setPageBrightTime, resetPageBrightTime, pauseDropWristScreenOff,
  resetDropWristScreenOff, pausePalmScreenOff, resetPalmScreenOff,
  setWakeUpRelaunch
} from '@zos/display'
import { lastPosition, savePosition, validCoordinates } from './position'

const INK = 0x9a9a9a
const DIM = 0x737373
const TIMEOUT = 120000

Page({
  build() {
    const text = (y, h, size, color, value) => ui.createWidget(ui.widget.TEXT, {
      x: 25, y, w: 416, h, text_size: size, color,
      align_h: ui.align.CENTER_H, align_v: ui.align.CENTER_V, text: value
    })
    ui.createWidget(ui.widget.FILL_RECT,{x:0,y:0,w:466,h:466,color:0x000000})
    text(46, 37, 26, DIM, 'NOJU / GEO')
    text(111, 28, 19, DIM, 'LATITUDINE')
    const latitude = text(143, 56, 44, INK, '--.----°')
    text(209, 28, 19, DIM, 'LONGITUDINE')
    const longitude = text(241, 56, 44, INK, '--.----°')
    const status = text(306, 35, 20, DIM, 'GPS INATTIVO')
    let gps = null, listener = null, timerId = null, readTimer = null, active = false, disposed = false
    const displayResets = []
    const keepAwake = () => {
      const duration = TIMEOUT + 5000
      const overrides = [
        [() => setPageBrightTime({ brightTime: duration }), resetPageBrightTime],
        [() => pauseDropWristScreenOff({ duration }), resetDropWristScreenOff],
        [() => pausePalmScreenOff({ duration }), resetPalmScreenOff]
      ]
      for (const [enable, reset] of overrides) {
        try {
          const code = enable()
          if (code === 0) displayResets.push(reset)
          else console.log('NOJU GEO: display override refused', code)
        } catch (error) { console.log('NOJU GEO: display override unavailable', error) }
      }
    }
    const set = (widget, value) => widget.setProperty(ui.prop.TEXT, value)
    const stop = () => {
      active = false
      if (readTimer !== null) { clearTimeout(readTimer); readTimer = null }
      if (timerId !== null) { clearTimeout(timerId); timerId = null }
      const g = gps, cb = listener
      gps = null; listener = null
      if (g) {
        try { if (cb) g.offChange(cb) } catch (_) {}
        try { g.stop() } catch (_) {}
      }
      for (const reset of displayResets.splice(0).reverse()) {
        try { reset() } catch (_) {}
      }
    }
    const finish = (message) => {
      stop()
      if (!disposed) set(status, message)
    }
    const format = (n, positive, negative) => Math.abs(n).toFixed(4) + '° ' + (n < 0 ? negative : positive)
    const showPosition = ({ lat, lon }) => {
      set(latitude, format(lat, 'N', 'S'))
      set(longitude, format(lon, 'E', 'W'))
    }
    const cached = lastPosition()
    if (cached) {
      showPosition(cached)
      set(status, 'ULTIMA POSIZIONE SALVATA')
    }
    try { setWakeUpRelaunch({ relaunch: true }) } catch (_) {}
    const acquire = () => {
      if (disposed) return
      if (active) { finish('GPS ANNULLATO'); return }
      try {
        active = true
        keepAwake()
        set(status,'RICERCA SATELLITI')
        gps = new Geolocation()
        const g = gps
        const read = () => {
          if (!active || disposed || gps !== g) return
          try {
            if (g.getStatus() !== 'A') return
            const lat = g.getLatitude({format:'DD'}), lon = g.getLongitude({format:'DD'})
            if (!validCoordinates(lat, lon)) return
            stop()
            showPosition({ lat, lon })
            set(status, savePosition(lat, lon) ? 'POSIZIONE SALVATA' : 'FIX · SALVATAGGIO FALLITO')
          } catch (_) { finish('GPS NON DISPONIBILE') }
        }
        // Never call sensor methods or update widgets inside a native sensor callback.
        listener = () => {
          if (!active || disposed || gps !== g || readTimer !== null) return
          readTimer = setTimeout(() => {
            readTimer = null
            read()
          }, 300)
        }
        timerId = setTimeout(() => finish('NESSUN SEGNALE · RIPROVA'), TIMEOUT)
        g.start()
        g.onChange(listener)
      } catch (_) { finish('GPS NON DISPONIBILE') }
    }
    ui.createWidget(ui.widget.BUTTON,{
      x:99,y:354,w:268,h:50,radius:14,normal_color:0x181818,press_color:0x303030,
      color:INK,text_size:23,text:'RILEVA / STOP',click_func:acquire
    })
    this.cleanup = () => { disposed = true; stop() }
  },
  onDestroy() { if (this.cleanup) this.cleanup() }
})
