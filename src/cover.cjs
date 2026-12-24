const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:1200,height:630}})
    await page.goto(pathToFileURL(resolve('index.html')).href)
    await page.addStyleTag({content:`
      body{background:#e9f6ff}
      .top,.foot,main>:not(.hero),.actions{display:none}
      .hero{height:630px}
      .sky{background-size:1440px 630px;background-position:51% center}
      .intro{height:630px;padding:0 0 5% 0}
      .intro h1{font-size:79px;margin-bottom:40px}
      .intro p{font-weight:600;font-size:20px}
      .eyebrow{font-size:23px}
      .eyebrow span{font-size:15px}
      .plane{width:36px}
    `})
    await page.evaluate(()=>document.fonts.ready)
    await page.screenshot({path:'assets/share.jpg',quality:89})
  } finally { await browser.close() }
})()
