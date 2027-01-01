let svg='<svg id="still" viewBox="-150 -150 300 300" xmlns="http://www.w3.org/2000/svg">';
for(let j=0;j<3;j++){
 const color=['#549aff','#9184ff','#c073ff'][j];
 for(let n=0;n<28;n++){
  let d='';
  for(let i=0;i<=144;i++){
   const a=i/144,x=(a-.5)*2.2,t=Math.PI*2*a;
   const y=(j-1)*.68+(.055+.14*[.07,1,.06][j])*Math.sin(2*t+Math.PI*n/14)*(.35+Math.abs(x))+.06*Math.sin(3*t);
   d+=(i?'L':'M')+(100*x).toFixed(1)+' '+(100*y).toFixed(1)
  }
  svg+='<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width=".42" opacity=".5"/>'
 }
 for(const x of [-46,44])svg+='<circle cx="'+x+'" cy="'+(j-1)*68+'" r="3" fill="'+color+'"/><circle cx="'+x+'" cy="'+(j-1)*68+'" r="1.5" fill="white"/>'
}
module.exports=svg+'</svg>'
