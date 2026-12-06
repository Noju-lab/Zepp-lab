const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const source = name => fs.readFileSync(path.join(__dirname, 'geo', name), 'utf8')
  .replace(/^import .*? from '[^']+'\n/gms, '')
  .replace(/^export /gm, '')

function boot(files, mode = 'ok') {
  let page, tap, callback
  let running = false
  let inCallback = false
  const overrides = new Set()
  const widgets = []
  const timers = new Map()
  const outsideCallback = () => assert.equal(inCallback, false)
  const display = (name, value) => {
    assert.equal(value, 125000)
    if (mode === 'display-refused' && name === 'palm') return 1
    overrides.add(name)
    return 0
  }
  let nextTimer = 0

  const sandbox = {
    console: { log() {} },
    Page: definition => { page = definition },
    ui: {
      widget: { TEXT: 1, FILL_RECT: 2, BUTTON: 3 },
      align: {}, prop: { TEXT: 1 },
      createWidget(type, props) {
        if (type === 3) tap = props.click_func
        const widget = { text: props.text, setProperty(_, value) {
          outsideCallback()
          this.text = value
        } }
        if (type === 1) widgets.push(widget)
        return widget
      },
    },
    Geolocation: class {
      start() {
        outsideCallback()
        running = true
        if (mode === 'start-failed') throw Error('start failed')
      }
      stop() { outsideCallback(); running = false }
      onChange(fn) { outsideCallback(); assert(running); callback = fn }
      offChange(fn) { outsideCallback(); assert.equal(callback, fn); callback = null }
      getStatus() { outsideCallback(); return mode === 'no-fix' ? 'V' : 'A' }
      getLatitude() { outsideCallback(); return mode === 'bad-coords' ? NaN : 45.4321 }
      getLongitude() { outsideCallback(); return -11.1234 }
    },
    setPageBrightTime: ({ brightTime }) => display('page', brightTime),
    pauseDropWristScreenOff: ({ duration }) => display('wrist', duration),
    pausePalmScreenOff: ({ duration }) => display('palm', duration),
    resetPageBrightTime: () => assert(overrides.delete('page')),
    resetDropWristScreenOff: () => assert(overrides.delete('wrist')),
    resetPalmScreenOff: () => assert(overrides.delete('palm')),
    setWakeUpRelaunch: ({ relaunch }) => assert.equal(relaunch, true),
    setTimeout(fn, delay) { const id = nextTimer++; timers.set(id, { fn, delay }); return id },
    clearTimeout(id) { timers.delete(id) },
    readFileSync: ({ path }) => files.get(path),
    writeFileSync: ({ path, data }) => {
      outsideCallback()
      assert.equal(running, false)
      files.set(path, mode === 'torn-write' ? '{' : data)
    },
  }
  vm.runInNewContext(source('position.js') + source('index.js'), sandbox)
  page.build()
  assert.equal(running, false)
  assert.equal(overrides.size, 0)
  return {
    tap,
    destroy: () => page.onDestroy(),
    overrides,
    status: () => widgets[5].text,
    latitude: () => widgets[2].text,
    emit() {
      inCallback = true
      try { callback() } finally { inCallback = false }
    },
    run(delay) {
      for (const [id, timer] of timers) {
        if (timer.delay !== delay) continue
        timers.delete(id)
        timer.fn()
      }
    },
    assertIdle() {
      assert.equal(running, false)
      assert(!callback)
      assert.equal(timers.size, 0)
      assert.equal(overrides.size, 0)
    },
  }
}

const files = new Map()
const first = boot(files)
first.tap()
assert.equal(first.overrides.size, 3)
first.emit()
first.emit()
first.run(300)
assert.equal(first.status(), 'POSIZIONE SALVATA')
first.assertIdle()

const reopened = boot(files)
assert.equal(reopened.status(), 'ULTIMA POSIZIONE SALVATA')
assert.equal(reopened.latitude(), '45.4321° N')

const interrupted = boot(files, 'torn-write')
interrupted.tap()
interrupted.emit()
interrupted.run(300)
assert.equal(interrupted.status(), 'FIX · SALVATAGGIO FALLITO')
interrupted.assertIdle()
assert.equal(boot(files).latitude(), '45.4321° N')

for (const mode of ['no-fix', 'bad-coords']) {
  const page = boot(files, mode)
  page.tap()
  page.emit()
  page.run(300)
  page.run(120000)
  assert.equal(page.status(), 'NESSUN SEGNALE · RIPROVA')
  assert.equal(page.latitude(), '45.4321° N')
  page.assertIdle()
}

const failed = boot(files, 'start-failed')
failed.tap()
assert.equal(failed.status(), 'GPS NON DISPONIBILE')
failed.assertIdle()

const cancelled = boot(files, 'display-refused')
cancelled.tap()
assert.equal(cancelled.overrides.size, 2)
cancelled.emit()
cancelled.tap()
cancelled.run(300)
assert.equal(cancelled.status(), 'GPS ANNULLATO')
cancelled.assertIdle()

const closed = boot(files)
closed.tap()
closed.emit()
closed.destroy()
closed.assertIdle()
console.log('GEO: GPS lifecycle, display restore and position persistence OK')
