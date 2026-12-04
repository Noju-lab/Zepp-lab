import * as ui from '@zos/ui'
import { TypedStorage } from '@zos/share-storage'

// Proposed diagnostic-only writer ID; must match its actual manifest.
const writerId = 19372690
Page({
  build() {
    const result = ui.createWidget(ui.widget.TEXT,{x:35,y:120,w:396,h:100,text_size:25,color:0xffffff,align_h:ui.align.CENTER_H,align_v:ui.align.CENTER_V,text:'READ: NOT RUN'})
    ui.createWidget(ui.widget.BUTTON,{x:93,y:280,w:280,h:55,text:'READ',text_size:25,normal_color:0x333333,press_color:0x555555,click_func:()=>{
      try {
        const s = new TypedStorage(writerId,'watchface-data')
        const v = s.getString('noju-debug','MISSING')
        result.setProperty(ui.prop.TEXT,'READ: '+v)
      } catch(e) {
        result.setProperty(ui.prop.TEXT,'ERR: '+String(e).slice(0,45))
      }
    }})
  }
})
