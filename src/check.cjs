const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const sharp=require('sharp')
const fs=require('node:fs')
const path=require('node:path')
const site=path.resolve(process.argv[2]||'.')
const out=path.join(__dirname,'qa')
fs.mkdirSync(out,{recursive:true})
const names=['index','plans','nodes','benefits','help','about']
const products=['star','silver','gold','platinum','diamond','business','small','standard','elite'].map(s=>'plan-'+s)
const getURL=name=>pathToFileURL(path.join(site,name+'.html')).href
const errors=[]
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({reducedMotion:'reduce',acceptDownloads:false})
    page.setDefaultTimeout(4000)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('requestfailed',r=>errors.push(r.url()))
    const anchors=new Set(), links=new Set()
    for(const width of [1440,390,320,768,1024,1920,600]){
      const height=width===390?844:950
      await page.setViewportSize({width,height})
      const previews=[]
      for(const name of [...names,...products]){
        await page.goto(getURL(name))
        await page.evaluate(async()=>{await document.fonts.ready; await Promise.all([...document.images].map(i=>{i.loading="eager";return i.decode()}))})
        const result=await page.evaluate(()=>{
          const root=document.documentElement
          return {width:root.scrollWidth,clipped:[...document.querySelectorAll("main *:not(svg *)")].filter(el=>el.clientWidth>0 && el.scrollWidth>el.clientWidth+4 && !el.matches('svg,input,select')).map(el=>el.tagName+':'+el.className),
          hrefs:[...document.links].filter(el=>el.protocol==='file:').map(el=>el.href),ids:[...document.querySelectorAll('[id]')].map(el=>el.id)}
        })
        if(result.width>width) errors.push([name,width,result.width])
        // Decorative stars, ticket cutouts and hanging punctuation extend past their parent by design.
        const clipping=result.clipped.filter(el=>!['DIV:wheel','DIV:wrap luckygrid','DIV:pass','DIV:checkout','H1:','DIV:wrap intro'].includes(el))
        if(clipping.length)errors.push([name,width,clipping])
        if(width===1440){
          result.ids.forEach(id=>anchors.add(getURL(name)+'#'+id))
          anchors.add(getURL(name))
          result.hrefs.forEach(href=>links.add(href))
        }
        if([1440,390].includes(width)||name==='index'){
          const png=await page.screenshot({path:path.join(out,name+width+'.png'),fullPage:true})
          if([1440,390].includes(width)&&names.includes(name)){
            const w=width===1440?480:240
            const input=await sharp(png).extract({top:0,left:0,width,height:Math.min(width===1440?1420:1100,(await sharp(png).metadata()).height)}).resize(w).png().toBuffer()
            const i=names.indexOf(name)
            previews.push({input,left:(i%3)*w,top:Math.floor(i/3)*(width===1440?475:680)})
          }
        }
      }
      if(previews.length)await sharp({create:{width:width===1440?1440:720,height:width===1440?950:1360,channels:3,background:'#fff'}}).composite(previews).png().toFile(path.join(out,'sheet'+width+'.png'))
      console.log(width,'layout done')
    }
    for(const href of links)if(!anchors.has(href))errors.push('missing '+href)
    console.log(links.size,'links resolved')
    for (const width of [1366,375]){
      await page.setViewportSize({width,height:768})
      const click=s=>page.locator(s).first().click()
      const content=s=>page.locator(s).first().textContent()
      await page.goto(getURL('index'))
      if(width===375){await click('#toggle');assert(await page.locator('#menu').isVisible());await click('#toggle')}
      await click('a[href="#plans"]')
      for(const key of ['popular','monthly','once']){
        await click('[data-filter='+key+']')
        assert.equal(await page.locator('.card:visible').count(),3)
        const dest=await page.locator('.card:visible [data-plan]').first().getAttribute('href')
        await click('.card:visible [data-plan]')
        assert(page.url().endsWith(dest))
        await page.goBack()
        await page.waitForSelector('[data-filter='+key+'][aria-pressed=true]')
      }
      await click('.picks .more')
      await page.waitForURL(getURL('plans'))
      await click('#discount')
      for(const [i,cost] of [109,24,48,105,185,680,229,549,1199].entries()){
        assert.equal(await content('[data-plan="'+i+'"] [data-cost]'),(cost*.9).toFixed(2))
        assert.equal(await page.locator('[data-plan="'+i+'"]').getAttribute('href'),products[i]+'.html')
      }
      for(const [key,n] of Object.entries({regular:5,once:3,business:1,all:9})){
        await click('[data-filter='+key+']')
        assert.equal(await page.locator('a.tr:visible').count(),n)
      }
      await click('.finder summary')
      for(const [mode,gb,device,id] of [['regular',80,1,0],['regular',81,1,1],['month',1,1,1],['month',144,1,1],['month',145,1,2],['month',361,1,3],['month',751,1,4],['month',1601,1,-1],['once',160,1,6],['once',1,2,7],['once',421,2,8],['once',1,4,-1],['business',500,1,5],['business',501,1,-1]]){
        await page.selectOption('#mode',mode)
        await page.fill('#gb',String(gb))
        if(mode==='once') await page.fill('#devices',String(device))
        if(id===-1)assert.equal(await page.locator('.suggestion a').count(),0)
        else assert.equal(await page.locator('.suggestion a').getAttribute('href'),products[id]+'.html')
      }
      await click('.ticket .copy')
      await page.waitForTimeout(120)
      assert.equal(await content('.copy span'),'已复制')
      for(const [i,cost] of [109,24,48,105,185,680,229,549,1199].entries()){
        await page.goto(getURL(products[i]))
        assert((await content('.saving strong')).includes((cost*.9).toFixed(2)))
        assert.equal((await content('.checkout [data-cost]')),String(cost))
        assert.equal(JSON.parse(await content('script[type="application/ld+json"]')).mainEntity.offers.price,cost)
      }
      const clients={
        windows:'https://yinxing14.oss-ap-southeast-1.aliyuncs.com/v1.0.0/yinxingren-3.0.0-windows.zip',
        macos:'https://yinxing14.oss-ap-southeast-1.aliyuncs.com/v1.0.0/yinxingren-3.0.0-macos.zip',
        android:'https://app.invisibleattt.sbs/v1.0.0/yinxingren-3.0.0-universal.apk',
        ios:'https://apps.apple.com/us/app/nextin/id6754002454'
      }
      await click('.foot a[href="index.html#downloads"]')
      await page.waitForURL(getURL('index')+'#downloads')
      for(const [id,url] of Object.entries(clients)){
        assert.equal(await page.locator('#downloads a[data-os='+id+']').getAttribute('href'),url)
      }
      await click('#downloads .more')
      await page.waitForURL(getURL('help')+'#guide')
      for(const [id,url] of Object.entries(clients)){
        await click('[data-platform='+id+']')
        assert.equal(await page.locator('.get-app:visible').getAttribute('href'),url)
        assert((await content('.hc-system:visible')).toLowerCase().includes(id))
      }
      await page.fill('#hc-query','安卓')
      assert(await page.locator('#guide').isVisible())
      await page.fill('#hc-query','Telegram 积分')
      assert(await page.locator('details:visible').count()>0)
      await page.fill('#hc-query','ChatGPT')
      assert(await page.locator('details:visible').count()>0)
      await click('details:visible summary')
      await page.fill('#hc-query','ZeroResults000')
      assert.equal(await page.locator('details:visible').count(),0)
      await click('.hc-result button')
      assert.equal(await page.locator('details:visible').count(),31)
      assert.equal(JSON.parse(await content('script[type="application/ld+json"]')).mainEntity.length,31)
      await page.goto(getURL('nodes'))
      for(const [key,n] of Object.entries({asia:10,eu:3,americas:2,all:15})){
        await click('[data-filter='+key+']')
        assert.equal(await page.locator('.list b:visible').count(),n)
      }
      await page.goto(getURL('benefits'))
      await page.fill('#points','23')
      assert((await content('output')).includes('2 次抽奖，剩余 7 积分'))
      await click('[data-add="1"]')
      assert((await content('output')).includes('3 次抽奖，剩余 0 积分'))
      console.log(width,'interactions ok')
    }
    assert.deepEqual(errors,[])
  } finally { await browser.close() }
})().catch(e=>{console.error(e,errors);process.exitCode=1})
