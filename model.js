const $=id=>document.getElementById(id),clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x);return x*x*(3-2*x)},two=n=>String(n).padStart(2,'0'),fmt=x=>x.toFixed(2),names=['Initialization','Input','Processing','Evaluation','Convergence','Resolution'];
const defaults=[7,100,6],axes=['x₁','x₂','x₃'];
// Pure calculation. All component differences and squared distances use integer hundredths.
const nearest={
 references:[[22,68,33],[80,25,75],[54,81,67]],
 run(input){
  let rows=this.references.map((ref,j)=>{
   const delta=input.map((v,k)=>v-ref[k]),terms=delta.map(v=>v*v),sum=terms.reduce((a,b)=>a+b,0);
   return {id:'ABC'[j],j,ref,delta,terms,sum,d:Math.sqrt(sum)/100}
  });
  const rank=rows.slice().sort((a,b)=>a.sum-b.sum||a.j-b.j);
  return {input,rows,rank,best:rank[0],tie:rank[0].sum===rank[1].sum}
 },
};
let model=nearest.run(defaults.slice()),dirty=true;
const score=r=>r.d.toFixed(4);
function accumulation(row,p){
 const u=clamp((p-2.91)/.72)*3;
 const terms=row.terms.map((v,k)=>v*smooth(u-k)/10000);
 const sum=terms.reduce((a,b)=>a+b,0);
 return {sum,d:Math.sqrt(sum),terms,done:u===3}
}
