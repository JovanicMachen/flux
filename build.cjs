const fs=require('fs');
const read=name=>fs.readFileSync(name,'utf8');
const html=read('template.html').replace('__STILL__',()=>require('./still.cjs')).replace('__ART__',()=>require('./art.cjs')).replace('/*ENGINE*/',()=>['model','visual','ui'].map(n=>read(n+'.js')).join('\n'));
for(const file of ['index.html','Flux.html','Flux-Art.html','Flux-Wave.html','Flux-Three.html'])fs.writeFileSync(file,html);

