export function animatedHeart(ui, x, y, show_level) {
  let animation
  try {
    animation = ui.createWidget(ui.widget.IMG_ANIM, {
      x, y, anim_path: 'pulse', anim_prefix: 'heart', anim_ext: 'png',
      anim_fps: 5, anim_size: 6, repeat_count: 0, anim_repeat: true,
      anim_status: ui.anim_status.STOP, display_on_restart: true,
      default_frame_index: 0, show_level
    })
    animation.setProperty(ui.prop.ANIM_STATUS, ui.anim_status.START)
    return true
  } catch (error) {
    if (animation) {
      try { ui.deleteWidget(animation) } catch (_) {}
    }
    console.log('NOJU Pulse: fallback', error)
    return false
  }
}
