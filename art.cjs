const f=n=>n.toFixed(1);
let svg=`<svg id="sculpture" preserveAspectRatio="none" viewBox="-410 -380 820 760" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="spectrum" gradientUnits="userSpaceOnUse" x1="-410" y1="-35" x2="410" y2="35">
<stop stop-color="#577eff" stop-opacity="0"/><stop offset=".15" stop-color="#4276fb" stop-opacity=".65"/><stop offset=".36" stop-color="#7fbaff"/><stop offset=".54" stop-color="#8f9bff"/><stop offset=".73" stop-color="#ad93ff"/><stop offset=".92" stop-color="#785bfa" stop-opacity=".56"/><stop offset="1" stop-color="#7354e8" stop-opacity="0"/></linearGradient>
</defs>`;
for(let j=0;j<3;j++){
 svg+='<g id="channel'+j+'"><g class="drift drift'+j+'">';
 for(let n=0;n<36;n++){
  const t=(n+36*j)/107, a=t-.078*Math.sin(t*6.283185);
  let path='';
  for(let k=0;k<=185;k++){
   const x=k/185*900-450;
   const theta=x*.0062+a*4.7;
   const y=95*Math.sin(x/124+.4)+Math.sin(theta)*182*Math.exp(-((x/360)**2))+80*(a-.5)+55*Math.cos(2*theta+.004*x);
   path+=(k?'L':'M')+f(x)+' '+f(y)
  }
  svg+='<path d="'+path+'" fill="none" stroke="url(#spectrum)" opacity="'+f(.25+.56*Math.pow(Math.cos(a*6.283185),6))+'" stroke-width="1.15"/>'
 }
 svg+='</g></g>'
}
module.exports=svg+'</svg>';

