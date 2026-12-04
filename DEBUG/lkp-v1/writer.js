import * as ui from '@zos/ui'
import { ShareTypedStorage } from '@zos/storage'

const scope = 'watchface-data'
const key = 'noju-debug'
Page({
  build() {
    const label = (y, value) => ui.createWidget(ui.widget.TEXT, {x:38,y,w:390,h:48,text_size:24,color:0xffffff,align_h:ui.align.CENTER_H,align_v:ui.align.CENTER_V,text:value})
    label(65,'NOJU LKP DEBUG')
    const result = label(140,'WRITE: NOT RUN')
    const read = label(195,'READ: NOT RUN')
    ui.createWidget(ui.widget.BUTTON,{x:93,y:280,w:280,h:55,text:'RUN TEST',text_size:25,normal_color:0x333333,press_color:0x555555,click_func:()=>{
      try {
        const s = new ShareTypedStorage(scope)
        const code = s.putString(key,'NOJU OK')
        result.setProperty(ui.prop.TEXT,'WRITE: '+String(code))
        const v = s.getString(key,'MISSING')
        read.setProperty(ui.prop.TEXT,'READ: '+v)
      } catch(e) {
        result.setProperty(ui.prop.TEXT,'WRITE / READ ERROR')
        read.setProperty(ui.prop.TEXT,String(e).slice(0,45))
      }
    }})
  }
})
