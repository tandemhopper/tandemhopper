const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
;(async()=>{
 const browser=await chromium.launch({headless:true})
 fs.mkdirSync('test-results/ethiopia',{recursive:true})
 try{
  for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
   const page=await browser.newPage({viewport:{width,height}})
   const errors=[];page.on('pageerror',e=>errors.push(e.message))
   const response=await page.goto('http://127.0.0.1:3000/laender/aethiopien',{waitUntil:'domcontentloaded'})
   assert.equal(response.status(),200)
   await page.getByRole('heading',{name:'ÄTHIOPISCHER DATUMSRECHNER'}).waitFor()
   const date=page.locator('.et-date')
   assert.match(await date.locator('output').innerText(),/16\.12\.2026/)
   await date.getByLabel('Umrechnungsrichtung').selectOption('greg')
   await date.getByLabel('Gregorianisches Datum').fill('2023-09-11')
   await date.locator('output').getByText(/6 Pagume.*2015/).waitFor().catch(async()=>{assert.match(await date.locator('output').innerText(),/6 Pagume.*2015/)})
   await page.locator('.et-timeline summary').click()
   const metrics=await page.evaluate(()=>{
    const root=document.documentElement
    const entries=[...document.querySelectorAll('.et-timeline li')].map(e=>{const s=e.querySelector('span').getBoundingClientRect(),t=e.querySelector('strong').getBoundingClientRect();return t.top>=s.bottom-1})
    const img=[...document.querySelectorAll('.et-country .th-photo img,.et-country .et-hero-photo img,.et-story-card>img')].map(e=>e.getAttribute('src').split('?')[0])
    return {overflow:root.scrollWidth>root.clientWidth+1,entries,duplicate:img.length!==new Set(img).size,split:[...document.querySelectorAll('.et-split')].map(e=>getComputedStyle(e).display)}
   })
   assert.equal(metrics.overflow,false, name+' horizontal overflow')
   assert.ok(metrics.entries.every(Boolean),name+' timeline overlap')
   assert.equal(metrics.duplicate,false,name+' duplicate image')
   assert.ok(metrics.split.every(x=>x===(name==='mobile'?'flex':'grid')),name+' split layout')
   assert.deepEqual(errors,[])
   await page.screenshot({path:'test-results/ethiopia/'+name+'.png',fullPage:true,animations:'disabled'})
   console.log(name,JSON.stringify(metrics))
   await page.close()
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)})
