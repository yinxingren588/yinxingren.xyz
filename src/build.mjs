import {readFileSync,writeFileSync} from 'node:fs'
import {detail} from './detail.mjs'
import {plans} from './plans.mjs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const read = file=>readFileSync('src/'+file,'utf8').replace(/{{(\w+)}}/g,(tag,key)=>links[key]??tag)
const domain=process.argv.includes('--github-pages')?'https://yinxingren588.github.io/yinxingren.xyz/':'https://yinxingren.xyz/'
const basePath=new URL(domain).pathname
const links={
  console:'https://varnexa.invisibleaff.com/#/?code=JF4seZUy',
  official:'https://yinxingren.blog/',
  support:'https://yinxingren.blog/contact/',
  tg:'https://t.me/yinxingren888',
  reward:'https://reward.yinxingren.blog/rewards/login/'
}
const clients=[
  {id:'windows',name:'Windows',format:'ZIP · 86.0 MB',href:'https://yinxing14.oss-ap-southeast-1.aliyuncs.com/v1.0.0/yinxingren-3.0.0-windows.zip',guide:'在 Windows 上解压 ZIP 压缩包，再打开解压后的文件夹安装客户端。',symbol:'M2 5 10 4v7H2zm10-1.3L22 2v9H12zM2 13h8v7L2 19zm10 0h10v9l-10-1.7z'},
  {id:'macos',name:'macOS',format:'ZIP · 72.9 MB',href:'https://yinxing14.oss-ap-southeast-1.aliyuncs.com/v1.0.0/yinxingren-3.0.0-macos.zip',guide:'在 macOS 上双击 ZIP 压缩包，解压后打开客户端完成安装。',symbol:'M3 3h18a1 1 0 0 1 1 1v12H2V4a1 1 0 0 1 1-1zm1 2v9h16V5zM0 18h9l1 1h4l1-1h9q0 3-3 3H3q-3 0-3-3'},
  {id:'android',name:'Android',format:'APK · 84.6 MB',href:'https://app.invisibleattt.sbs/v1.0.0/yinxingren-3.0.0-universal.apk',guide:'在 Android 设备上打开下载的 APK 文件，核对应用信息后按系统提示安装。',symbol:'M7 8 4 3.5l1.3-.8 3 4.6a12 12 0 0 1 7.4 0l3-4.6 1.3.8L17 8q5.5 2.7 6.5 10H.5Q1.5 10.7 7 8zm0 4a1.3 1.3 0 1 0 .01 0zm10 0a1.3 1.3 0 1 0 .01 0z'},
  {id:'ios',name:'iOS',format:'美区 App Store',href:'https://apps.apple.com/us/app/nextin/id6754002454',guide:'在 iOS 设备上打开美区 App Store 的 Nextin 页面。能否获取取决于你的商店地区。',symbol:'M8 1h8q3 0 3 3v16q0 3-3 3H8q-3 0-3-3V4q0-3 3-3zm-1 3v16q0 1 1 1h8q1 0 1-1V4q0-1-1-1h-2v1h-4V3H8q-1 0-1 1zm3 14h4v1h-4z'}
]
function downloadLinks(inGuide=false){
  return clients.map(({id,name,href,format,symbol,guide})=>{
    const isStore=id==='ios'
    const mark=`<svg class="device-icon" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="${symbol}"/></svg>`
    const anchor=`<a class="get-app" data-os="${id}" href="${href}" target="_blank" rel="noopener noreferrer">${mark}<span><b>${name}</b><small>${isStore?'Nextin · '+format:format}</small></span>${icon(isStore?'up':'download')}</a>`
    return inGuide ? `<div class="hc-app">${anchor}<span class="hc-system">${guide}</span></div>` : anchor
  }).join('')
}
const pages={
  index:['首页','隐形人机场官网｜IEPL 国际专线与全球网络加速','隐形人 Invisible Network 提供全球网络加速，约 60 个节点覆盖 15 个国家和地区。了解 IEPL 专线、流媒体和 AI 工具支持，比较年付、月付与不限时流量包。'],
  plans:['套餐价格','套餐价格与流量对比｜隐形人机场','比较隐形人全部 9 款套餐的价格、流量、使用周期和设备数量，使用永久九折优惠码 yxr888 试算。'],
  nodes:['全球节点','全球节点分布与线路选择｜隐形人机场','浏览隐形人在亚洲、欧洲及美洲的 15 个国家和地区的节点分布，按远程办公、影音和 AI 等需求选择线路。'],
  benefits:['会员福利','会员福利与幸运空间｜隐形人机场','了解隐形人会员的九折优惠码、Telegram 社区积分、邀请奖励与纪元秘宝幸运转盘，计算可兑换的抽奖次数。'],
  help:['使用帮助','使用帮助与常见问题｜隐形人机场','下载 Windows、macOS、Android 和 iOS 客户端，了解 Clash、OpenClash、Shadowrocket 等第三方代理支持、节点连接和套餐规则。'],
  about:['关于我们','关于隐形人机场｜Invisible Network','了解隐形人机场的国际专线架构、支持平台、客户端政策与官方服务入口。']
}
const shapes={
  arrow:'M4 12h16m-7-7 7 7-7 7',
  up:'M6 18 18 6M6 6h12v12',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
  copy:'M9 9h11v12H9zM15 6V3H4v12h2',
  check:'M4 12l5 5L20 6',
  close:'M5 5l14 14M19 5 5 19',
  menu:'M2 6h20M2 12h20M2 18h20',
  next:'m9 5 7 7-7 7',
  globe:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 2C6 7 6 17 12 22 18 17 18 7 12 2M2 12h20'
}
const icon=key=>`<svg class="ico i-${key}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[key]}"/></svg>`
const ext=(key,label,cls='')=>`<a href="${links[key]}" class="${cls}" target="_blank" rel="noopener noreferrer">${label} ${icon('up')}</a>`
const brand=`<a class="brand" href="index.html" aria-label="隐形人首页"><img src="assets/mascot.webp" alt="" width="55" height="49"><img src="assets/word.webp" alt="隐形人" width="88" height="35"></a>`
function header(id){
  return `<header class="top"><div class="wrap bar">${brand}
  <nav id="menu" aria-label="主导航">${Object.entries(pages).map(([key,[label]])=>`<a href="${key}.html"${key===id?' aria-current="page"':''}>${label}</a>`).join('')}</nav>
  ${ext('console','进入控制台','btn primary portal')}
  <button id="toggle" aria-controls="menu" aria-expanded="false" aria-label="主菜单">${icon('menu')}${icon('close')}</button></div></header>`
}
const footer=`<footer class="foot"><div class="wrap"><div class="footcols">
<div>${brand}<p>隐于无形，连接无限</p></div>
<div><b>探索服务</b><a href="plans.html">套餐价格</a><a href="nodes.html">全球节点</a><a href="about.html">关于我们</a></div>
<div><b>使用支持</b><a href="help.html#guide">新手指南</a><a href="index.html#downloads">客户端下载</a>${ext('support','官方客服')}</div>
<div><b>会员服务</b>${ext('console','会员控制台')}${ext('reward','幸运空间')}${ext('tg','Telegram 官方群')}</div>
</div><div class="copyright"><span>© ${new Date().getFullYear()} 隐形人 · Invisible Network</span>${ext('official','官方导航')}</div></div></footer>`
const copy=`<button class="copy" data-copy="yxr888" aria-label="复制优惠码 yxr888"><strong>yxr888</strong>${icon('copy')}<span>复制</span></button>`
const price=p=>`<span class="price"><small>¥</small><b data-cost="${p.price}">${p.price}</b><span>/ ${p.unit}</span></span>`
const tabs=(items,type)=>`<div class="tabs" role="group" aria-label="${type}">${Object.entries(items).map(([key,label],i)=>`<button aria-pressed="${!i}" data-filter="${key}">${label}</button>`).join('')}</div>`
const features=[
  ['rocket','IEPL 国际专线','低延迟，稳定连接','about.html#iepl'],
  ['world','全球节点覆盖','四大洲约 60 个节点','nodes.html'],
  ['play','流媒体与 AI','Netflix、ChatGPT 等','help.html#apps'],
  ['gift','专属会员福利','幸运转盘与积分兑换','benefits.html']
]
const plane=`<svg class="plane" aria-hidden="true" viewBox="0 0 44 38"><path fill="#ffa32e" d="M1 16Q0 14 4 13L40 2Q44 1 42 5L28 34Q27 36 25 35L16 28L11 33L10 22Z"/><path fill="#ffd473" d="M1 15L41 2L11 22Z"/><path fill="#e9881a" d="M11 22L41 2L16 27L11 33Z"/><path fill="#ffbf46" d="M16 27L41 2L27 35Z"/></svg>`
function card(p){
  return `<article class="card rank${p.id}" data-group="${p.group}"${p.id>2?' hidden':''}>
    <div class="cardhead"><h3>${p.name}</h3><span>${p.scene}</span></div>
    ${price(p)}
    <p>${p.brief}</p>
    <ul>${[p.allowance,p.device,p.reset].map(t=>`<li>${icon('check')}${t}</li>`).join('')}</ul>
    <a class="btn" href="${p.slug}.html" data-plan="${p.id}" aria-label="查看${p.name}详情">查看详情 ${icon('arrow')}</a>
  </article>`
}
function home(){return `<section class="hero"><div class="sky"></div><div class="wrap intro">
  <div class="eyebrow">${plane}隐形人机场 <span>INVISIBLE NETWORK</span></div>
  <h1>隐于无形<span>，</span><br><em>连接无限<svg aria-hidden="true" viewBox="0 0 330 22" preserveAspectRatio="none"><path d="M2 19Q126 -8 317 7Q344 14 309 14Q153 6 12 22Z" fill="#ffb533"/></svg></em></h1>
  <p>IEPL 国际专线加速，覆盖全球 15 个国家和地区。<br>畅享高清影音、AI 创作与跨境办公。</p>
  <div class="actions"><a class="btn primary" href="#plans">查看套餐 ${icon('arrow')}</a><a class="btn white" href="#downloads">${icon('download')} 客户端下载</a></div>
</div></section>
<div class="wrap highlights">${features.map(([img,t,s,url])=>`<a href="${url}"><img src="assets/${img}.webp" alt="" width="72" height="72"><div><h2>${t}</h2><p>${s}</p></div></a>`).join('')}</div>
<section class="wrap picks" id="plans">
  <h2 class="center-title">选择适合你的套餐</h2>
  ${tabs({popular:'热门推荐',monthly:'进阶月付',once:'一次性流量包'},'套餐分类')}
  <div class="cards">${plans.map(card).join('')}</div>
  <a class="more" href="plans.html">对比全部 9 款套餐 ${icon('arrow')}</a>
</section>
<div class="wrap promo"><img loading="lazy" src="assets/gift.webp" width="95" height="95" alt=""><div><h2>永久九折优惠码</h2><p>在控制台结算时输入，适用订单立减 10%。</p></div>${copy}<a class="more" href="benefits.html">更多会员福利 ${icon('arrow')}</a></div>
<section class="wrap downloads" id="downloads">
  <div><h2>客户端下载</h2><a href="help.html#guide" class="more">安装与使用指南 ${icon('arrow')}</a></div>
  <div class="app-grid">${downloadLinks()}</div>
</section>
<section class="wrap questions"><div><h2>常见问题</h2><a class="more" href="help.html#faq">全部使用帮助 ${icon('arrow')}</a></div><div>${[...read('help.html').matchAll(/<details>.*?<\/details>/g)].filter((x,i)=>[1,3,8,9,17].includes(i)).map(x=>x[0]).join('')}</div></section>`}
function compare(){return `<div class="wrap compare"><div class="compare-title">
<div><h1>套餐价格</h1><p>按使用频率和流量选择套餐，点开任意一款查看详情。</p></div>
<div class="ticket"><span>永久九折</span>${copy}</div></div>
<details class="finder"><summary>不确定怎么选？按用量推荐套餐</summary>
  <div class="prefs">
    <label>使用方式<select id="mode"><option value="regular">周期订阅（含年付）</option><option value="month">只考虑月付</option><option value="once">一次性流量包</option><option value="business">企业独立带宽</option></select></label>
    <label><span id="gbLabel">每月预计用量（GB）</span><input id="gb" min="1" type="number" inputmode="numeric" value="100"></label>
    <label id="deviceLabel" hidden>同时在线设备数<input id="devices" min="1" type="number" inputmode="numeric" value="1"></label>
  </div>
  <div class="suggestion" aria-live="polite"></div>
</details>
<div class="tools">${tabs({all:'全部套餐',regular:'周期订阅',once:'一次性流量包',business:'企业定制'},'筛选套餐')}<label class="switch"><input type="checkbox" id="discount">九折试算</label></div>
<div class="table"><div class="tr th"><span>套餐名称</span><span>流量额度</span><span>计费周期</span><span>同时在线</span><span id="priceLabel">标准价格</span><span></span></div>
${plans.map(p=>`<a class="tr" href="${p.slug}.html" data-gb="${p.gb}" data-limit="${p.limit}" data-group="${p.group}" data-plan="${p.id}"><span class="name">${p.name}<small>${p.scene}</small></span><span class="quota">${p.allowance}</span><span class="cycle">${p.cycle}</span><span class="device">${p.device}</span>${price(p)}${icon('next')}</a>`).join('')}</div>
<p class="note">所有套餐均不限速。周期套餐按购买日期刷新流量，一次性流量包不限时、用完为止。九折试算仅供参考，最终价格与可选周期以控制台结算页为准。</p>
<div class="before"><h2>可以使用哪些客户端？</h2><p>所有套餐均支持官方客户端和所有第三方代理客户端，包括 Clash、OpenClash 和 Shadowrocket。也可以在软路由上使用。选购时请留意套餐允许同时在线的设备数。</p><a class="more" href="help.html#client">查看客户端与设备说明 ${icon('arrow')}</a></div></div>`}
const planPages=Object.fromEntries(plans.map(p=>[p.slug,[p.name,`${p.name}｜${p.allowance} · ¥${p.price}/${p.unit}｜隐形人机场`,`${p.brief}${p.detail}付费方式为${p.cycle}，${p.device}。`]]))
const allPages={...pages,...planPages}
function schema(plan,id,url,title,desc){
  const site={'@type':'WebSite',name:'隐形人机场',alternateName:'Invisible Network',url:domain}
  const obj={'@context':'https://schema.org','@type':id==='help'?'FAQPage':id==='about'?'AboutPage':'WebPage',name:title,url,description:desc,inLanguage:'zh-CN',isPartOf:site}
  if(plan) obj.mainEntity={'@type':'Service',name:plan.name,description:desc,provider:{'@type':'Organization',name:'隐形人机场',url:domain},offers:{'@type':'Offer',url,price:plan.price,priceCurrency:'CNY',description:plan.cycle}}
  if(id==='help')obj.mainEntity=[...read('help.html').matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/g)].map(([,name,a])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text:a.replace(/<[^>]+>/g,'')}}))
  return JSON.stringify(obj).replaceAll('<','\\u003c')
}
function fragment(id){
  return read(id+'.html').replaceAll('{{copy}}',copy).replaceAll('{{plane}}',plane)
    .replace('{{downloads}}',()=>downloadLinks(true))
    .replace('{{platforms}}',()=>clients.map(c=>`<button type="button" data-platform="${c.id}" aria-pressed="false">${c.name}</button>`).join(''))
    .replace(/{{(\w+)\|([^|}]+)\|([^}]*)}}/g,(_,name,label,cls)=>ext(name,label,cls))
}
for (const [id,[label,title,desc]] of Object.entries(allPages)){
  const url=domain+(id==='index'?'':id+'.html')
  const plan=plans.find(p=>p.slug===id)
  const body=plan?detail(plan,{icon,price,ext,copy,plane}):id==='index'?home():id==='plans'?compare():fragment(id)
  writeFileSync(id+'.html',`<!doctype html>
<html lang="zh-CN"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${url}">
<meta property="og:site_name" content="隐形人机场"><meta property="og:locale" content="zh_CN"><meta name="twitter:card" content="summary_large_image">
<meta property="og:image:alt" content="隐形人机场 · 隐于无形，连接无限"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="theme-color" content="#ffffff"><meta property="og:type" content="website"><meta property="og:url" content="${url}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${domain}assets/share.jpg">
<link rel="icon" type="image/png" href="assets/favicon.png">${id==='index'?'<link rel="preload" as="image" href="assets/flight.webp" media="(min-width:761px)"><link rel="preload" as="image" href="assets/mobile.webp" media="(max-width:760px)">':''}
<link rel="stylesheet" href="assets/site.css"><script defer src="assets/site.js"></script>
${id==='help'?'<link rel="stylesheet" href="assets/help.css"><script defer src="assets/help.js"></script>':''}
<noscript><style>
    .tabs,.areas,.switch,.finder,.hc-search,.hc-hot,.hc-platform,#toggle,.copy span,.copy svg,.calc{display:none!important}
    .copy{pointer-events:none}
    .card[hidden]{display:flex!important}
    @media(max-width:980px){
      .top{position:relative}.bar{height:auto;padding:12px 0;flex-wrap:wrap}
      .bar nav{order:3;position:static;display:flex;flex-wrap:wrap;justify-content:center;gap:0 12px;padding:0;box-shadow:none}
      .bar nav a{border:0;font-size:14px;height:34px}
    }
  </style></noscript>
<script type="application/ld+json">${schema(plan,id,url,title,desc)}</script>
</head><body class="page-${plan?'detail':id}"><a href="#main" class="skip">跳至主要内容</a>${header(plan?'plans':id)}
<main id="main">${body}</main>
${footer}
</body></html>`)
}
writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(allPages).map(id=>`<url><loc>${domain}${id==='index'?'':id+'.html'}</loc></url>`).join('\n')}
</urlset>`)
writeFileSync('404.html',`<!doctype html>
<html lang="zh-CN"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>找不到页面｜隐形人机场</title>
<style>
body{margin:0;color:#142952;font:16px/1.7 Arial,"Microsoft YaHei",sans-serif;background:#edf7ff}
main{min-height:96vh;display:grid;place-content:center;text-align:center;justify-items:center;padding:0 5%}
svg{width:82px}strong{font-size:65px;color:#2168ed;line-height:1.2;margin-top:18px}
h1{margin:8px 0;font-size:28px}p{margin:4px 0 24px;color:#546e91}a{display:inline-block;text-decoration:none;color:#195ac6;padding:12px 19px}a:first-child{border-radius:28px;background:#1961e2;color:white}
</style></head><body><main>${plane}<strong>404</strong><h1>这个页面找不到了</h1>
<p>请检查网址，或从首页重新选择要访问的内容。</p>
<nav><a href="${basePath}">返回首页</a><a href="${basePath}help.html">使用帮助</a></nav></main></body></html>`)
writeFileSync('robots.txt',`User-agent: *
Allow: /
Sitemap: ${domain}sitemap.xml\n`)

