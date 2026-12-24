const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const fs=require('node:fs')
const axe=fs.existsSync('src/qa/axe.min.js')?'src/qa/axe.min.js':require.resolve('axe-core/axe.min.js')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try {
    const page=await browser.newPage({reducedMotion:'reduce'})
    const log=new Map()
    for(const width of [390,1440]){
      await page.setViewportSize({width,height:920})
      for(const p of ['index','plans','plan-elite','nodes','benefits','help','about']){
        await page.goto(pathToFileURL(resolve(p+'.html')).href)
        await page.addScriptTag({path:axe})
        await page.evaluate(()=>{
          document.querySelectorAll('details').forEach(el=>el.open=true)
        })
        const issues=await page.evaluate(async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}})).violations.map(v=>[v.id,v.nodes.map(n=>[n.target[0],n.failureSummary])]))
        for(const [id,nodes] of issues)for(const [target,summary] of nodes)if(!log.has(target+id))log.set(target+id,{p,width,id,target,summary})
      }
    }
    console.log(JSON.stringify([...log.values()],null,1))
    if(log.size)process.exitCode=1
  } finally{await browser.close()}
})()
