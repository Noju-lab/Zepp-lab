import * as ui from '@zos/ui'
import { TypedStorage } from '@zos/share-storage'
WatchFace({
  build() {
    ui.createWidget(ui.widget.TEXT,{x:40,y:70,w:386,h:45,text:'NOJU WF DEBUG 1',text_size:25,color:0xffffff,align_h:ui.align.CENTER_H})
    const status=ui.createWidget(ui.widget.TEXT,{x:35,y:145,w:396,h:60,text:'START',text_size:28,color:0xffffff,align_h:ui.align.CENTER_H})
    const detail=ui.createWidget(ui.widget.TEXT,{x:45,y:215,w:376,h:100,text:'',text_size:20,color:0xaaaaaa,align_h:ui.align.CENTER_H})
    function read(){
      try {
        status.setProperty(ui.prop.TEXT,'API: '+typeof TypedStorage)
        const s=new TypedStorage(19372690,'watchface-data')
        const v=s.getString('noju-debug','MISSING')
        status.setProperty(ui.prop.TEXT,'READ: '+v)
      }catch(e){status.setProperty(ui.prop.TEXT,'READ ERROR');detail.setProperty(ui.prop.TEXT,String(e).slice(0,90))}
    }
    ui.createWidget(ui.widget.BUTTON,{x:100,y:330,w:266,h:55,text:'READ AGAIN',text_size:23,normal_color:0x333333,press_color:0x555555,click_func:read})
    read()
  }
})
