// Change discrete texture sizes only after a trend. A busy intersection can
// lower resolution, then recover sharpness on the same uninterrupted flight.
export function frameBudget(){
  const levels=[1,.85,.72,.61,.55]
  let level=0,pressure=0,stable=0
  function clear(){pressure=stable=0}
  return {
    reset(){level=0;clear()},
    rest:clear,
    get scale(){return levels[level]},
    sample(ms:number){
      if(ms<=0)return
      pressure=Math.max(0,pressure+(ms>18.5?2:-1))
      stable=ms<=17.6?stable+1:0
      if(pressure>=8){
        level=Math.min(level+1,levels.length-1)
        clear()
      }else if(stable>=90&&level){
        level--
        clear()
      }
    }
  }
}
