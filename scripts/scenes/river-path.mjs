import {CatmullRomCurve3,Vector3} from 'three'

// Author in pier.json metres. Bake equal-distance samples into the site
// build so the browser needs neither a second scene graph nor spline code.
const curve=new CatmullRomCurve3([
  new Vector3(-216,5,-94),
  new Vector3(-222,36,-89),
  new Vector3(-239,77,-76),
  new Vector3(-252,104,-64)
])
export const path=curve.getSpacedPoints(48).map(p=>p.toArray().map(n=>+n.toFixed(4)))
