const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs/promises'),path=require('node:path');
const {chromium}=require('playwright');
const site=path.resolve(__dirname,'../site'),types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');const file=path.resolve(site,'.'+(url.pathname==='/'?'/index.html':url.pathname));if(!file.startsWith(site+path.sep))throw Error('bad path');res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(await fs.readFile(file));}catch{res.writeHead(404).end('Not found');}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});const url='http://127.0.0.1:'+server.address().port;
 for(const width of [1280,768,390,320])for(const motion of ['no-preference','reduce']){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:motion}),errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url+'/')&&!r.url().startsWith('data:'))external.push(r.url())});await page.goto(url);await page.locator('#experiment').waitFor({state:'visible'});
  assert.equal(await page.locator('#catalog-rows tr').count(),8);
  const geometry=await page.evaluate(()=>{
   const viewport=innerWidth,documentWidth=document.documentElement.scrollWidth;
   const wider=[...document.querySelectorAll('body *')].map(e=>({element:e,rect:e.getBoundingClientRect()})).filter(({element:e,rect:r})=>r.right>viewport+0.5||r.left<-.5||e.scrollWidth>e.clientWidth+1).map(({element:e,rect:r})=>({selector:e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().replace(/\s+/g,'.'):''),left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,insideTable:!!e.closest('.table-wrap')}));
   return {viewport,documentWidth,offenders:wider.filter(e=>!e.insideTable).slice(0,20),tableElements:wider.filter(e=>e.insideTable).slice(0,4)};
  });
  assert.ok(geometry.documentWidth<=geometry.viewport,'document overflow: '+JSON.stringify(geometry));
  assert.match(await page.locator('#catalog-name').textContent(),/Kepler-10 b/);
  assert.equal(await page.locator('#curve circle').count(),121);
  const before=Number(await page.locator('#rmse').textContent());await page.locator('#fit').click();const after=Number(await page.locator('#rmse').textContent());assert.ok(after<before);
  assert.match(await page.locator('#fit-status').textContent(),/441 grid/);
  const initial=await page.locator('#planet').getAttribute('cx');await page.locator('#time').focus();await page.keyboard.press('ArrowRight');assert.notEqual(await page.locator('#planet').getAttribute('cx'),initial);
  await page.locator('#samples').selectOption('241');assert.equal(await page.locator('#curve circle').count(),241);
  await page.locator('#noise').focus();await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#noise-out').textContent(),'120');
  await page.locator('#query').fill('K00571.05');assert.match(await page.locator('#catalog-name').textContent(),/Kepler-186 f/);assert.equal(await page.locator('#curve circle').count(),121);
  await page.locator('#query').fill('xyz not found');await page.locator('#empty').waitFor({state:'visible'});await page.locator('#clear').click();assert.equal(await page.locator('#target option').count(),8);
  await page.locator('#compare-a').selectOption('k186d');await page.locator('#compare-b').selectOption('k186d');assert.equal(await page.locator('#comparison').getByText('Same target').count(),3);
  assert.equal(errors.length,0,errors.join('\n'));assert.deepEqual(external,[]);assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),motion==='reduce');await page.close();console.log('PASS browser width',width,motion);
 }
 const page=await browser.newPage();await page.route('**/data/targets.json',r=>r.abort());await page.goto(url);await page.locator('#error').waitFor({state:'visible'});await page.unroute('**/data/targets.json');await page.locator('#retry').click();await page.locator('#experiment').waitFor({state:'visible'});assert.equal(await page.locator('#catalog-rows tr').count(),8);console.log('PASS error and retry');await page.close();
}finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
