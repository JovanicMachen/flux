const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('model.js','utf8');
const nearest=vm.runInNewContext(src+';nearest');
let count=0,ties=0;
for(let x=0;x<=100;x++)for(let y=0;y<=100;y++)for(let z=0;z<=100;z++){
 const m=nearest.run([x,y,z]);
 let expected=Infinity,id;
 for(const [j,[a,b,c]] of nearest.references.entries()){
 const d=Math.hypot(a-x,b-y,c-z)/100;
 if(Math.abs(d-m.rows[j].d)>1e-12)throw Error('Distance discrepancy');
 if(d<expected-1e-12){expected=d;id='ABC'[j]}
 }
 if(m.best.id!==id)throw Error('Rank discrepancy');
 count++;if(m.tie)ties++;
}
console.log({count,ties});
