const canvas=$('visual'),ctx=canvas.getContext('2d'),TAU=Math.PI*2,palette=['#569fff','#9383ff','#bd73ff'];
let W,H,X,Y,R,mobile,dpr,mouseX=0,mouseY=0,panX=0,panY=0,seed=701;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const dust=Array.from({length:1100},()=>[rand(),rand(),rand(),rand()]);
const count=144, strands=84,coords=new Float32Array((count+1)*2);
function resize(){
 W=canvas.clientWidth;H=canvas.clientHeight;mobile=W<520;dpr=Math.min(devicePixelRatio,1.6);
 if(canvas.width!==Math.floor(W*dpr))canvas.width=W*dpr;
 if(canvas.height!==Math.floor(H*dpr))canvas.height=H*dpr;
 X=W*.5;Y=H*.5;R=Math.min(W*.333,H*.338);
 dirty=true
}
function halo(x,y,r,color,a){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.38,color+'64');g.addColorStop(1,color+'00');
 ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function line(x,y,a,b,col,alpha,width=1){
 ctx.globalAlpha=alpha;ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
}
function dot(x,y,r,col,a=1){ctx.globalAlpha=a;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
function node(x,y,r,col,alpha){
 halo(x,y,r*7,col,alpha*.65);dot(x,y,r,col,alpha);dot(x,y,r*.45,'#ffffff',alpha);
 ctx.strokeStyle=col;ctx.globalAlpha=alpha*.5;ctx.lineWidth=1/R;ctx.beginPath();ctx.arc(x,y,r*2.1,0,TAU);ctx.stroke()
}
const tags=Array.from({length:12},()=>{
 const el=document.createElement('span');el.className='tag';el.hidden=true;$('labels').append(el);return el
});
let tagCount=0;
function label(x,y,name,num,tip,best=false){
 const el=tags[tagCount++],text='<span>'+name+'</span>'+num;
 el.hidden=false;if(el.last!==text){el.innerHTML=text;el.last=text}
 el.style.left=clamp(X+x*R,46,W-46)+'px';el.style.top=Y+y*R+'px';el.title=tip;el.classList.toggle('best',best);el.classList.toggle('ref',name.startsWith('R'))
}
function paint(t,clock){
 const p=t/10,step=Math.min(5,Math.floor(p)),q=p-step;
 const a=smooth((p-.48)/.8),b=smooth((p-1.53)/.82),d=smooth((p-2.55)/.82),e=smooth((p-3.52)/.83),f=smooth((p-4.53)/.84);
 const parts=model.rows.map(r=>accumulation(r,p));
 const final=model.best.j,values=model.input.map(v=>v/100),turn=clock*.21+t*.045;
 panX+=(mouseX-panX)*.07;panY+=(mouseY-panY)*.07;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
 for(let k=0;k<dust.length;k++){
 let [x,y,z,v]=dust[k],u=x*W+panX*z*15+Math.sin(clock*.19+v*22)*7,w=y*H+panY*z*14+Math.cos(clock*.2+v*17)*9;
 ctx.globalAlpha=(.09+z*z*.6)*(.72+.28*Math.sin(clock+v*64))*(x<.43&&!mobile?.48:1);ctx.fillStyle=k%3?'#89acff':'#d5c1ff';ctx.fillRect(u,w,z*1.65,z*1.65)
 }
 ctx.save();ctx.translate(X,Y);const zoom=1+.045*Math.sin(p*2.2);ctx.scale(R*zoom,R*zoom);
 const pixel=1/(R*zoom);
 halo(-.47,.05,1.18,'#1f63ff',.2*(1-f));halo(.52,-.05,1.25,'#672ce0',.23*(1-f));halo(0,0,1.38,palette[final],.19*f);
 // Fine orbital guides and moving reference marks
 for(let n=0;n<3;n++){
  const angle=-.58+n*.42+turn*.09;ctx.lineWidth=.72*pixel;ctx.strokeStyle=palette[n];ctx.globalAlpha=.24*(1-b+f);
  ctx.beginPath();ctx.ellipse(0,0,1.28-n*.073,.59+n*.19,angle,0,TAU);ctx.stroke();
  const w=turn*(n+1)*.45+n*2,u=(1.28-n*.073)*Math.cos(w),v=(.59+n*.19)*Math.sin(w);
  node(u*Math.cos(angle)-v*Math.sin(angle),v*Math.cos(angle)+u*Math.sin(angle),pixel*2.4,palette[n],.95*(1-b+f))
 }
 // Continuous parametric filaments. Each group keeps its coordinate identity through all stages.
 const angle=-.48+panX*.065+Math.sin(turn*.6)*.085,cs=Math.cos(angle),sn=Math.sin(angle);
 const trig=[];
 for(let j=0;j<=count;j++){
  const h=TAU*j/count;trig.push([Math.cos(h),Math.sin(h),Math.cos(2*h+turn),Math.sin(2*h+turn),Math.sin(3*h-turn*.66),Math.cos(3*h-turn*.66)])
 }
 for(let n=0;n<strands;n++){
  const channel=n%3,row=Math.floor(n/3)%3,r=model.rows[row],rank=model.rank.indexOf(r),v=n/strands,phi=TAU*v,spread=values[channel],color=palette[channel];
  const offset=Math.sin(phi+turn*.52),depth=Math.cos(phi+turn*.52),theta=phi+turn*.27,c1=Math.cos(theta),s1=Math.sin(theta);
  const fade=(1-e*.91*(rank!==0))*(1-f)+f,layer=.16+.23*(.5+.5*depth);
  const lane=(channel-1)*.68,ry=(row-1)*.72,size=.05+.085*Math.abs(r.delta[channel]/100);
  ctx.beginPath();
  for(let j=0;j<=count;j++){
   let [co,si,co2,si2,si3,co3]=trig[j],l=j/count;
   const warp=.24+.065*spread,rad=.817+.145*si3+warp*(co2*c1-si2*s1)+.038*offset;
   let u=rad*co*1.08+.13*si2+.04*depth,z=rad*si*.92+.19*co2+.13*offset+.05*panY;
   let x=u*cs-z*sn,y=u*sn+z*cs;
   if(a>0){
    const weight=smooth(a*1.38-.37*l);
    let ax=(l-.5)*2.2,ay=lane+(.055+.14*spread)*(si2*c1+co2*s1)*(.35+Math.abs(ax))+.06*si3;
    const bx=(channel-1)*.76+co*(size+.076*depth),by=ry+si*size+.07*offset;
    ax=mix(ax,bx,b);ay=mix(ay,by,b);
    const limit=.34+1.48*parts[row].d/Math.sqrt(3);
    const dx=-.91+l*limit,dy=ry+.065*offset+.066*si2;
    ax=mix(ax,dx,d);ay=mix(ay,dy,d);
    const radius=(.38+.28*rank)+.08*offset;
    ax=mix(ax,co*radius,e);ay=mix(ay,si*radius,e);
    x=mix(x,ax,weight);y=mix(y,ay,weight)
   }
   if(f>0){const rad=.62+.13*(co2*c1-si2*s1)+.06*si3;x=mix(x,co*rad,f);y=mix(y,si*rad,f)}
   coords[j*2]=x;coords[j*2+1]=y;ctx.lineTo(x,y)
  }
  ctx.lineWidth=pixel*(n%9===0?1.35:.72);ctx.globalAlpha=layer*fade*(1-.48*b+.26*f);ctx.strokeStyle=n%8===0?'#b6dcff':n%3===0?'#237fff':n%3===1?'#514aff':'#962bff';ctx.stroke();
  ctx.fillStyle=color;
  for(let k=0;k<92;k++){
   const index=(k*1.618+n*.071+clock*.033*(1+n%4)+p*.18)%1*count,j=Math.floor(index)*2;
   const noise=((k*n*31+k*17)%113/113-.5),scatter=(.023+.46*noise**4*9)*(1-b*.68);
   const x=coords[j]+noise*scatter,y=coords[j+1]+((n*13+k*11)%29/29-.5)*scatter;
   const sz=(k%17===1?2.25:1.15)*pixel;ctx.globalAlpha=fade*(.29+.52*Math.abs(noise));ctx.fillRect(x,y,sz,sz)
  }
  if(n%4===0){
   const j=2*Math.floor(((turn*.29+v+p*.22)%1)*count);node(coords[j],coords[j+1],pixel*1.85,color,fade*.9)
  }
 }
 // Matrix brackets and traveling row reductions.
 if(p>1.75&&p<3.18){
  const alpha=smooth((p-1.75)/.45)*(1-smooth((p-2.65)/.53));
  for(const side of [-1,1]){
   const x=side*1.09;
   line(x,-.96,x,.96,'#809eff',alpha*.65,pixel);
   for(const y of [-.96,.96])line(x,y,x-side*.09,y,'#809eff',alpha*.65,pixel)
  }
  for(let j=0;j<3;j++){
   const row=(j-1)*.72,len=smooth((p-1.85-j*.09)/.55);
   line(-.76,row,-.76+len*1.52,row,palette[j],alpha*.5,pixel);
   node(-.76+1.52*((p*.98+j*.28)%1),row,.014,palette[j],alpha)
  }
 }
 if(!mobile&&p>3.03&&p<3.94){
  const alpha=smooth((p-3.03)/.15)*(1-smooth((p-3.78)/.16));
  ctx.font=(mobile?.074:.057)+'px Consolas,monospace';ctx.textAlign='center';ctx.fillStyle='#c5d8ff';ctx.globalAlpha=alpha;
  parts.forEach((part,j)=>ctx.fillText('√('+part.terms.map(t=>t.toFixed(4)).join(' + ')+')',0,(j-1)*.72+.24))
 }
 tagCount=0;
 if(p<1.85){
  const positions=[[-.83,-.74],[.8,-.86],[.85,.67]];
  positions.forEach(([x,y],j)=>{
   const tx=mix(x,-.87,a),ty=mix(y,(j-1)*.68,a);
   const vx=mix(x*.69,-.46,a),vy=mix(y*.73,(j-1)*.68,a);
   line(tx,ty,vx,vy,palette[j],.72,pixel);node(vx,vy,.012,palette[j],1);
   const shown=values[j];
   if(p>=.94&&p<1.76){
    const travel=clamp((p-.94)/.62);
    const xx=-.48+travel*1.25;
    node(xx,ty,.016,palette[j],1);
    label(mobile?.58:.87,ty,'R'+(j+1),model.rows.map(r=>fmt(r.ref[j]/100)).join(mobile?' ':' · '),'Coordinate '+(j+1)+' of references A, B and C, in that order.');
   }
   label(tx,ty,axes[j],fmt(shown),'Input coordinate '+(j+1)+'. Move its slider to change this value.')
  })
 }else if(p<2.91){
  model.rows.forEach((r,j)=>r.delta.forEach((z,k)=>{
   const x=(k-1)*.76,y=(j-1)*.72;
   const squared=p>2.52;
   label(x,y,r.id+(k+1)+(squared?'²':''),squared?(r.terms[k]/10000).toFixed(4):fmt(z/100),axes[k]+' − '+r.id+(k+1)+' = '+fmt(z/100)+'; squared gap = '+(r.terms[k]/10000).toFixed(4))
  }))
 }else if(p<4.86){
  model.rows.forEach((r,j)=>{
   const rank=model.rank.indexOf(r),yy=(j-1)*.72,xx=-.91+.34+1.48*parts[j].d/Math.sqrt(3);
   const x=mix(xx,(rank===0?0:rank===1?.64:-.69),e),y=mix(yy,rank===0?0:rank===1?-.55:.55,e);
   line(-.91,yy,xx,yy,palette[j],.7*(1-e),pixel*1.4);
   node(-.91,yy,.02,palette[j],1-e);
   const part=parts[j];
   if(p<4.84-rank*.22||!rank)label(x,y,e>.52?'#'+(rank+1)+' '+r.id:r.id,part.d.toFixed(4),part.done?'Distance to '+r.id+' in three dimensions. Rank '+(rank+1)+' of 3.':'Running distance to '+r.id+'. Each squared gap is added gradually.',e>.55&&!rank)
  })
 }else{
  const size=.51;ctx.font='600 '+size+'px Segoe UI,Arial';ctx.textAlign='center';ctx.globalAlpha=smooth((p-4.86)/.3);ctx.fillStyle='#ebeeff';ctx.fillText(model.best.id,0,.12);
  label(0,.31,'d',score(model.best),'Minimum Euclidean distance to the input.',true)
 }
 for(let j=tagCount;j<tags.length;j++)tags[j].hidden=true;
 ctx.restore();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
}

