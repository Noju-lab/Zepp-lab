import * as hmUI from '@zos/ui'
import { TypedStorage } from '@zos/share-storage'
import { launchApp } from '@zos/router'
WatchFace({
 build(){
 const normal=hmUI.show_level.ONLY_NORMAL
 const both=normal|hmUI.show_level.ONAL_AOD
 const digits=p=>Array.from({length:10},(_,i)=>p+i+'.png')
 const image=(src,x,y,w,h,show_level=normal)=>hmUI.createWidget(hmUI.widget.IMG,{src,x,y,w,h,show_level})
 image('bg.png',0,0,466,466,both)
 hmUI.createWidget(hmUI.widget.IMG_TIME,{hour_zero:1,hour_startX:47,hour_startY:168,hour_array:digits('t'),hour_space:0,hour_align:hmUI.align.LEFT,minute_zero:1,minute_follow:0,minute_startX:247,minute_startY:168,minute_array:digits('t'),minute_space:0,minute_align:hmUI.align.LEFT,show_level:both})
 image('colon.png',219,168,28,130,both)
 image('battery.png',171,52,36,34)
 image('heart.png',188,385,34,34)
 try {
 const pulse=hmUI.createWidget(hmUI.widget.IMG_ANIM,{x:188,y:385,anim_path:'pulse',anim_prefix:'heart',anim_ext:'png',anim_fps:5,anim_size:6,repeat_count:0,anim_status:hmUI.anim_status.STOP,display_on_restart:true,default_frame_index:0,show_level:normal})
 pulse.setProperty(hmUI.prop.ANIM_STATUS,hmUI.anim_status.START)
 }catch(e){console.log('Pulse fallback',e)}
 const metric=(x,y,w,type,extra={})=>hmUI.createWidget(hmUI.widget.TEXT_IMG,{x,y,w,h:34,font_array:digits('s'),type,h_space:0,align_h:hmUI.align.LEFT,show_level:normal,...extra})
 metric(215,52,90,hmUI.data_type.BATTERY,{unit_en:'percent.png',unit_sc:'percent.png',unit_tc:'percent.png'})
 metric(230,385,80,hmUI.data_type.HEART)
 const geo=hmUI.createWidget(hmUI.widget.TEXT,{x:43,y:318,w:380,h:38,text_size:22,color:0x626262,align_h:hmUI.align.CENTER_H,align_v:hmUI.align.CENTER_V,text:'GPS - TOCCA',show_level:normal})
 const refresh=()=>{
 try {
 const raw=new TypedStorage(19372694,'watchface-data').getString('noju-lkp','')
 if(!raw)return
 const r=JSON.parse(raw)
 if(r.v!==1||!Number.isFinite(r.lat)||Math.abs(r.lat)>90||!Number.isFinite(r.lon)||Math.abs(r.lon)>180)return
 const fmt=(n,p,m)=>Math.abs(n).toFixed(4)+'° '+(n<0?m:p)
 geo.setProperty(hmUI.prop.TEXT,fmt(r.lat,'N','S')+'  '+fmt(r.lon,'E','W'))
 }catch(e){console.log('LKP read',e)}
 }
 refresh()
 try{hmUI.createWidget(hmUI.widget.WIDGET_DELEGATE,{resume_call:refresh,pause_call:()=>{}})}catch(e){console.log('delegate',e)}
 geo.addEventListener(hmUI.event.CLICK_UP,()=>{try{launchApp({appId:19372694,url:'page/index',param:'noju-geo-link'})}catch(e){console.log('launch',e)}})
 }
})
