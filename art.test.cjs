const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});try{
for(const mode of ['no-script','no-canvas','normal']){
 const p=await browser.newPage({javaScriptEnabled:mode!=='no-script',viewport:{width:1932,height:1028},reducedMotion:'reduce'});
 if(mode==='no-canvas')await p.addInitScript(()=>HTMLCanvasElement.prototype.getContext=()=>null);
 p.on('pageerror',e=>{throw e});
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href);
 assert.equal(await p.locator('#sculpture path').count(),108);
 const img=await p.locator('figure').screenshot();
 assert(img.length>100000);console.log(mode,img.length);
 if(mode!=='no-script'){
 await p.evaluate(()=>{[0,73,17].forEach((v,i)=>sliders[i].value=v);sliders[0].dispatchEvent(new Event('input'))});
 assert.equal(await p.innerText('#best'),'Point A');
 for(let id of ['inputs','calculation','result']){
 await p.click('a[href="#'+id+'"]');await p.waitForTimeout(140);
 assert(await p.locator('figure').evaluate(el=>el.getBoundingClientRect().top<innerHeight));
 assert((await p.locator('figure').screenshot()).length>70000);
 }
 }
 await p.close();
}
}finally{await browser.close()}})()


