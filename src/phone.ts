// A phone turned sideways can be wider than the desktop breakpoint.
export function touchPhone(){
  return navigator.maxTouchPoints>0&&Math.min(innerWidth,innerHeight)<=540
}
// Hardware phones keep native-size viewer targets through motion.
// Software renderers reuse a cheaper stable target so CI does not shade
// a full-quality phone framebuffer.
export function phoneCityHold(software:boolean){
  return software?.55:1
}
