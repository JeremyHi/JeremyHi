import {getPosition} from 'suncalc'

export function lighting(now:Date) {
  const position=getPosition(now,40.7015,-73.99744)
  const {altitude}=position
  const root=document.documentElement
  root.dataset.scene=altitude>2?'light':'dark'
  root.dataset.phase=altitude>2?'day':altitude< -9?'night':'blue'
  return position
}
