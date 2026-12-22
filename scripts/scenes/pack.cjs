const sharp=require('sharp'),fs=require('node:fs')
for(const [name,width,height] of [['air',112,64*24],['range',1024,698],['canopy',1024,683]]){
  const input=fs.readFileSync(process.env.SCENE_CACHE+'/'+name+'.raw')
  sharp(input,{raw:{width,height,channels:3}}).png({compressionLevel:9}).toFile('assets/scenes/'+name+'.png')
}
const volume=fs.readFileSync(process.env.SCENE_CACHE+'/flow.raw.volume')
const bytes=Buffer.alloc(112*64*20*3)
for(let i=0;i<bytes.length/3;i++){
  bytes[i*3]=volume[i*2]&248
  bytes[i*3+1]=volume[i*2+1]&248
}
sharp(bytes,{raw:{width:112,height:64*20,channels:3}}).png({compressionLevel:9}).toFile('assets/scenes/vapor.png')
