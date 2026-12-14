import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'chrome'})
const base='http://127.0.0.1:8090/cinco-coroas-archive/'
try {
 for(const [width,height] of [[390,844],[1440,900]]){
 const page=await browser.newPage({viewport:{width,height}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(6000)
 const inspect=async label=>{
 await page.screenshot({path:width+'-'+label+'.png',fullPage:true})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label+' overflow '+width)
 }
 await page.goto(base)
 await inspect('home')
 for(const name of fs.readdirSync('public/images'))assert(await page.evaluate(async url=>{const i=new Image();i.src=url;await i.decode();return i.naturalWidth>0},base+'images/'+name))
 await page.locator('[data-cycle="3"]').click()
 assert.equal(await page.locator('.observatory').getAttribute('data-phase'),'3')
 await page.locator('[data-star="imperio"]').click()
 await page.locator('[data-link]').click()
 await page.waitForURL('**/verbete/evt-imperio-asterion/**')
 await page.locator('details summary').first().click()
 await inspect('verbete')
 await page.goto(base+'observatorio/')
 await page.waitForFunction(()=>document.querySelector('[data-progress]').textContent.includes('1 / 28'))
 for(const route of ['mundo','povos','historia','acervo','conhecimento','buscar']){
 await page.goto(base+route+'/')
 await inspect(route)
 }
 assert(await page.evaluate(async url=>{const pf=await import(url);return (await pf.search('Asterion')).results.length>0},base+'pagefind/pagefind.js'))
 assert.deepEqual(errors,[])
 await page.close()
 }
}finally{await browser.close()}
