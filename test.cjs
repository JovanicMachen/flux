const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});try{
const p=await browser.newPage();p.on('pageerror',e=>{throw e});p.setDefaultTimeout(4000);
await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href);
for(let [width,height] of [[1440,900],[390,844],[320,640],[768,1024],[1024,700]]){
await p.setViewportSize({width,height});await p.waitForTimeout(220);
console.log(width,await p.evaluate(()=>[document.body.scrollWidth,$('summary').getBoundingClientRect().bottom,$('checks').textContent.slice(0,14)]));
if([1440,390].includes(width))await p.screenshot({path:width===1440?'desktop.png':'mobile.png'})
}
await p.emulateMedia({reducedMotion:'reduce'});
for(const id of ['inputs','calculation','result','engineering','top'])await p.click('a[href="#'+id+'"]');
for(const [id,x] of Object.entries({A:[22,68,33],B:[80,25,75],C:[54,81,67]})){
await p.evaluate(v=>{sliders.forEach((s,j)=>s.value=v[j]);sliders[0].dispatchEvent(new Event('input'))},x)
assert.equal(await p.innerText('#best'),'Point '+id);assert.equal(await p.innerText('#distance'),'0.0000')
}
await p.click('#reset');assert.equal(await p.innerText('#distance'),(Math.hypot(15,32,27)/100).toFixed(4));
assert.equal(await p.locator('.tag:visible').count(),6);
console.log('passed')
}finally{await browser.close()}})()

