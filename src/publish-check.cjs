const {chromium,devices}=require('playwright')
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const folder=path.resolve(process.argv[2])
const types={'.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.css':'text/css','.js':'text/javascript','.html':'text/html','.txt':'text/plain','.xml':'application/xml'}
const routes=new Map(fs.readdirSync(folder,{recursive:true}).filter(n=>fs.statSync(path.join(folder,n)).isFile()).map(n=>['/'+n.replaceAll('\\','/'),path.join(folder,n)]))
const errors=[]
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost/')
  const file=routes.get(url.pathname==='/'?'/index.html':url.pathname)
  const target=file||routes.get('/404.html')
  res.writeHead(file?200:404,{'Content-Type':types[path.extname(target)],'Cache-Control':'no-store'})
  res.end(fs.readFileSync(target))
})
server.listen(0,'127.0.0.1',async()=>{
  const base='http://127.0.0.1:'+server.address().port
  try{
    const browser=await chromium.launch({channel:'chrome'})
    try{
      for(const device of ['iPhone 13','Pixel 7','Desktop Chrome']){
        const page=await browser.newPage({...devices[device],reducedMotion:'reduce'})
        page.setDefaultTimeout(3500)
        const loaded=[]
        page.on('pageerror',e=>errors.push(e.message))
        page.on('requestfailed',r=>errors.push(r.url()))
        page.on('response',r=>{
          if(r.status()!==200&&!r.url().endsWith('/missing/test.html'))errors.push(r.url())
          loaded.push(r.url().replace(base,''))
        })
        await page.goto(base+'/')
        await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()}))})
        assert(loaded.includes('/assets/'+(device.startsWith('Desktop')?'flight':'mobile')+'.webp'))
        assert(!loaded.includes('/assets/'+(device.startsWith('Desktop')?'mobile':'flight')+'.webp'))
        const weight=await page.evaluate(()=>performance.getEntriesByType('resource').reduce((n,e)=>n+e.encodedBodySize,performance.getEntriesByType('navigation')[0].encodedBodySize))
        console.log(device,'home bytes',weight)
        if(!device.startsWith('Desktop')){
          await page.locator('#toggle').tap()
          await page.locator('#menu a[href="plans.html"]').tap()
          await page.locator('.switch').tap()
          await page.locator('[data-filter=once]').tap()
          await page.locator('a[data-plan="8"]').tap()
          assert.equal(await page.textContent('h1'),'一次性精英流量包')
          await page.goBack()
          await page.waitForSelector('[data-filter="once"][aria-pressed="true"]')
          assert(await page.locator('#discount').isChecked())
        }else{
          await page.keyboard.press('Tab')
          assert(await page.locator('.skip').evaluate(el=>el===document.activeElement))
          await page.keyboard.press('Enter')
          await page.keyboard.press('Tab')
          assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('href')),'#plans')
        }
        await page.goto(base+'/help.html#guide')
        assert.equal(await page.locator('.hc-app:visible a').getAttribute('data-os'),device==='iPhone 13'?'ios':device==='Pixel 7'?'android':'windows')
        for(const [route] of routes){
          if(route==='/404.html'||!route.endsWith('.html')) continue
          await page.goto(base+route)
          const checks=await page.evaluate(async()=>{
            await Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()}))
            const ids=[...document.querySelectorAll('[id]')].map(el=>el.id)
            const schema=JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)
            const badLinks=[...document.querySelectorAll('a[target="_blank"]')].filter(el=>!el.rel.includes('noopener')||el.protocol!=='https:')
            return {good:ids.length===new Set(ids).size&&document.querySelectorAll('h1').length===1&&
              document.documentElement.scrollWidth<=innerWidth&&schema.url===document.querySelector('link[rel=canonical]').href&&!badLinks.length&&
              !!document.title&&!document.documentElement.innerHTML.includes('{{')&&
              !document.body.textContent.includes('undefined'),share:new URL(document.querySelector('meta[property="og:image"]').content).pathname}
          })
          assert(checks.good,device+' '+route)
          assert(routes.has(checks.share))
        }
        const status=await page.goto(base+'/missing/test.html')
        assert.equal(status.status(),404)
        await page.getByText('返回首页').click()
        assert.equal(page.url(),base+'/')
        await page.close()
      }
      const nojs=await browser.newPage({...devices['Pixel 7'],javaScriptEnabled:false})
      await nojs.goto(base+'/')
      assert.equal(await nojs.locator('.card:visible').count(),9)
      assert.equal(await nojs.locator('#downloads .get-app:visible').count(),4)
      await nojs.locator('#menu a[href="plans.html"]').click()
      assert.equal(await nojs.locator('a.tr:visible').count(),9)
      await nojs.locator('a.tr').first().click()
      assert(await nojs.locator('.checkout a').isVisible())
      assert.deepEqual(errors,[])
      console.log(routes.size,'files. Mobile, desktop and no-script checks passed.')
    }finally{await browser.close()}
  }finally{server.close()}
})
