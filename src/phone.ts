// A phone turned sideways can be wider than the desktop breakpoint.
export function touchPhone(){
  return navigator.maxTouchPoints>0&&Math.min(innerWidth,innerHeight)<=540
}
