const sliders=defaults.map((_,j)=>$('x'+j));
function render(){
 const input=sliders.map((s,j)=>{
  s.style.setProperty('--pos',s.value+'%');
  const coordinate=fmt(s.value/100);
  $('v'+j).value=coordinate;s.setAttribute('aria-valuetext',coordinate);
  return Number(s.value)
 });
 model=nearest.run(input);
 // The input controls tilt, height and width of one continuous surface.
 const [x,y,z]=input.map((v,j)=>(v-defaults[j])/100);
 $('sculpture').style.transform='rotate('+x*14+'deg) scale('+(1+z*.16)+','+(1+y*.45)+')';
 const {rows,rank,best,tie}=model;
 $('best').textContent='Point '+best.id;
 $('distance').textContent=score(best);
 $('margin').textContent=(rank[1].d-best.d).toFixed(4);
 $('matrix').innerHTML=[{id:'Input',ref:input},...rows].map(row=>'<tr class="'+(row===best?'highlight':'')+'"><td>'+row.id+'</td>'+row.ref.map(x=>'<td>'+fmt(x/100)+'</td>').join('')+'</tr>').join('');
 $('maths').innerHTML=rows.map(r=>'<div class="equation '+(r===best?'win':'')+'"><b>Δ'+r.id+' = ['+r.delta.map(x=>fmt(x/100)).join(', ')+']</b>√('+r.terms.map(x=>(x/10000).toFixed(4)).join(' + ')+') ≈ '+score(r)+'</div>').join('');
 $('winner').innerHTML='Point <em>'+best.id+'</em> '+(tie?'wins the tie.':'is closest.');
 $('why').textContent=tie?'The smallest distance is shared by '+rank.filter(r=>r.sum===best.sum).map(r=>r.id).join(' and ')+'. Alphabetical order selects '+best.id+'.':'At '+score(best)+' units away, '+best.id+' is '+$('margin').textContent+' units closer than the next match, '+rank[1].id+'.';
 $('rank').innerHTML=rank.map(r=>'<div class="ranked '+(r===best?'win':'')+'"><b>'+r.id+'</b><i style="--w:'+100*r.d/rank[2].d+'%"></i><strong>'+score(r)+'</strong></div>').join('');
 dirty=true
}
function validate(){
 let count=0,passed=0;
 for(let a=0;a<=100;a+=10)for(let b=0;b<=100;b+=10)for(let c=0;c<=100;c+=10){
  const out=nearest.run([a,b,c]);
  const ds=nearest.references.map(([x,y,z])=>Math.hypot(a-x,b-y,c-z)/100);
  count++;
  if(out.rows.every((r,j)=>Math.abs(ds[j]-r.d)<1e-12)&&Math.abs(out.best.d-Math.min(...ds))<1e-12)passed++
 }
 $('checks').textContent=passed.toLocaleString('en-US')+' of '+count.toLocaleString('en-US')+' input combinations matched Math.hypot to within 10⁻¹² units. This check runs locally on a grid spaced 0.10 units apart.'
}
const figure=document.querySelector('figure'),motion=matchMedia('(prefers-reduced-motion: reduce)');
let clock=0,position=0,desired=0,visible=true,previous=performance.now();
function scrollFrame(){
 const anchors=[0,...['inputs','calculation','result'].map(id=>{const el=$(id);return Math.max(1,el.offsetTop+el.offsetHeight/2-innerHeight/2)})];
 const frames=[14,15.3,25,56];
 const y=scrollY;
 desired=0;
 if(innerWidth>760){
  for(let j=1;j<anchors.length;j++){
   if(y<=anchors[j]){desired=mix(frames[j-1],frames[j],clamp((y-anchors[j-1])/(anchors[j]-anchors[j-1])));break}
   desired=frames[j]
  }
 }else desired=14;
 if(motion.matches)desired=desired<19?14:desired<32?24:desired<46?37:56;
 dirty=true
}
function loop(now){
 const dt=Math.min(.075,(now-previous)/1000);previous=now;
 if(visible&&(dirty||!motion.matches)){
  if(!motion.matches)clock+=dt;
  position=motion.matches?desired:mix(position,desired,1-Math.exp(-dt*10));
  drawScene();dirty=false
 }
 requestAnimationFrame(loop)
}
sliders.forEach(s=>s.oninput=render);
$('reset').onclick=()=>{sliders.forEach((s,j)=>s.value=defaults[j]);render()};
function drawScene(){
 const blend=ctx&&!ctx.isContextLost?.()?smooth((position-3)/6):0;
 if(blend>0)paint(position,clock);
 else{
  tagCount=0;
  axes.forEach((name,j)=>{
   label(-.87,(j-1)*.68,name,fmt(model.input[j]/100),'Input coordinate '+(j+1));
   label(mobile?.58:.87,(j-1)*.68,'R'+(j+1),model.rows.map(r=>fmt(r.ref[j]/100)).join(mobile?' ':' · '),'Reference coordinates for A, B and C');
  });
  for(let j=6;j<tags.length;j++)tags[j].hidden=true;
 }
 canvas.style.opacity=blend;
 $('still').style.display=blend?'none':'block';
}
if(window.ResizeObserver)new ResizeObserver(()=>{resize();scrollFrame();drawScene()}).observe(figure);
canvas.addEventListener('contextlost',()=>{$('still').style.display='block'});
if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true}).observe(figure);
addEventListener('scroll',scrollFrame,{passive:true});addEventListener('resize',scrollFrame);
motion.addEventListener('change',scrollFrame);
addEventListener('pointermove',e=>{if(!motion.matches){mouseX=e.clientX/innerWidth-.5;mouseY=e.clientY/innerHeight-.5}});
render();validate();resize();scrollFrame();position=desired;drawScene();requestAnimationFrame(loop)

