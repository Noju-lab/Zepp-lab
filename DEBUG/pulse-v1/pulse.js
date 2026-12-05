// Native decorative pulse; actual heart rate must remain a separate widget.
export function addPulse(ui,x,y,normalLevel) {
  const fallback=ui.createWidget(ui.widget.IMG,{x,y,src:'pulse/heart_0.png',show_level:normalLevel})
  try {
    const animation=ui.createWidget(ui.widget.IMG_ANIM,{
      x,y,anim_path:'pulse',anim_prefix:'heart',anim_ext:'png',
      anim_fps:5,anim_size:6,repeat_count:0,
      anim_status:ui.anim_status.STOP,default_frame_index:0,
      display_on_restart:true,show_level:normalLevel
    })
    animation.setProperty(ui.prop.ANIM_STATUS,ui.anim_status.START)
    return animation
  } catch(e) { console.log('NOJU pulse fallback: '+String(e)); return fallback }
}
