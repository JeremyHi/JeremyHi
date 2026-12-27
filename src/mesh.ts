// Builders write twelve floats per vertex: position, local metres, wall
// (bearing, kind, id, tile), skylight and the architectural grid.
export const stride=12
// The GPU copy takes 32 bytes instead of 48. Positions stay exact.
export const packedStride=32
export function pack(parts:ArrayLike<number>[]){
  const count=parts.reduce((n,p)=>n+p.length/stride,0)
  const buffer=new ArrayBuffer(count*packedStride)
  const f=new Float32Array(buffer),s=new Int16Array(buffer),u=new Uint16Array(buffer),b=new Uint8Array(buffer)
  let v=0
  for(const p of parts)for(let i=0;i<p.length;i+=stride,v++){
    const F=v*8,S=v*16
    f[F]=p[i];f[F+1]=p[i+1];f[F+2]=p[i+2];f[F+3]=p[i+3];f[F+4]=p[i+4]
    const turn=p[i+5]/(2*Math.PI)
    s[S+10]=Math.round((turn-Math.round(turn))*65534)
    b[v*32+22]=p[i+6]
    b[v*32+23]=Math.max(0,Math.min(255,Math.round(p[i+9]*255)))
    u[S+12]=Math.round(Math.max(0,p[i+7])*512)
    u[S+13]=p[i+8]
    u[S+14]=Math.max(0,Math.min(65535,Math.round(p[i+10]*256)))
    u[S+15]=Math.max(0,Math.min(65535,Math.round(p[i+11]*256)))
  }
  return buffer
}
