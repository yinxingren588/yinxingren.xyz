const select = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]

const menu = select('#toggle')
function showMenu(open){
  menu.setAttribute('aria-expanded',String(open))
  select('#menu').classList.toggle('open',open)
}
menu.addEventListener('click',()=>{
  const open=menu.getAttribute('aria-expanded')!=='true'
  showMenu(open)
  if(open)select('#menu a').focus({preventScroll:true})
})
window.matchMedia('(max-width:980px)').addEventListener('change',()=>showMenu(false))
document.addEventListener('click',e=>{ if(!e.target.closest('#toggle')) showMenu(false) })
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){
    showMenu(false)
    menu.focus()
  }
})
document.addEventListener('focusin', e=>{if(!e.target.closest('.bar')) showMenu(false)})

const groups=all('[data-group]')
const filters=all('[data-filter]')
function applyFilter(btn){
  const key=btn.dataset.filter
  filters.forEach(el=>el.setAttribute('aria-pressed',String(el===btn)))
  groups.forEach((el,index)=>{
    el.hidden = !(key==='all'||key===el.dataset.group||
      (key==='popular'&&index<3)||(key==='monthly'&&index>=3&&index<6))
  })
}
filters.forEach(btn=>btn.addEventListener('click',()=>{
  applyFilter(btn)
  history.replaceState({...history.state,filter:btn.dataset.filter},'')
}))
window.addEventListener('pageshow',()=>{
  const stored=filters.find(el=>el.dataset.filter===history.state?.filter)
  if(stored)applyFilter(stored)
})

const discount=select('#discount')
function updatePrices(){
  all('.tr [data-cost]').forEach(el=>el.textContent=discount.checked?
    (Number(el.dataset.cost)*.9).toFixed(2):el.dataset.cost)
  select('#priceLabel').textContent=discount.checked?'九折试算':'标准价格'
}
if(discount){
  discount.addEventListener('change',()=>{
    updatePrices()
    history.replaceState({...history.state,discount:discount.checked},'')
  })
  window.addEventListener('pageshow',()=>{
    if(typeof history.state?.discount==='boolean')discount.checked=history.state.discount
    updatePrices()
  })
}


const mode=select('#mode')
if(mode){
  const gb=select('#gb'), devices=select('#devices'), suggestion=select('.suggestion')
  function suggest(){
    const once=mode.value==='once'
    select('#gbLabel').textContent=once?'预计总用量（GB）':'每月预计用量（GB）'
    select('#deviceLabel').hidden=!once
    const need=gb.valueAsNumber
    const count=once?devices.valueAsNumber:1
    if(!Number.isSafeInteger(need)||!Number.isSafeInteger(count)||need<1||count<1){
      suggestion.textContent='请输入大于 0 的整数。'
      return
    }
    const group=mode.value==='month'?'regular':mode.value
    const match=groups.find(row=>row.dataset.group===group &&
      (mode.value!=='month'||row.dataset.plan!=='0') &&
      Number(row.dataset.gb)>=need && (!once||Number(row.dataset.limit)>=count))
    if(!match){
      suggestion.textContent='当前没有同时满足这些条件的单款套餐。请调整需求或联系官方客服。'
      return
    }
    const link=document.createElement('a')
    link.href=match.getAttribute('href')
    link.className='more'
    link.textContent=match.querySelector('.name').firstChild.textContent+' →'
    const price=match.querySelector('[data-cost]').textContent
    const unit=match.querySelector('.price span').textContent
    const desc=(discount.checked?'九折试算 ¥':'标准价 ¥')+price+' '+unit+'，'+match.querySelector('.quota').textContent+'，'+match.querySelector('.device').textContent+'。'
    suggestion.replaceChildren('符合条件的最低档位为 ',link,document.createElement('br'),desc)
  }
  for(const el of [mode,gb,devices])el.addEventListener('input',suggest)
  discount.addEventListener('change',suggest)
  window.addEventListener('pageshow',suggest)
}

document.addEventListener('click',async e=>{
  const btn=e.target.closest('[data-copy]')
  if(!btn)return
  const code=btn.dataset.copy
  const label=btn.querySelector('span')
  let ok=false
  try{
    await navigator.clipboard.writeText(code)
    ok=true
  }catch{
    const selection=window.getSelection()
    selection.selectAllChildren(btn.querySelector('strong'))
    try{ok=document.execCommand('copy')}catch{}
    if(ok)selection.removeAllRanges()
  }
  label.setAttribute('role','status')
  label.textContent=ok?'已复制':'请手动复制'
  clearTimeout(btn.resetTimer)
  btn.resetTimer=setTimeout(()=>label.textContent='复制',2500)
})

const points=select('#points')
if(points){
  const draw=select('#draws')
  function refresh(){
    const n=points.valueAsNumber
    draw.textContent=Number.isSafeInteger(n)&&n>=0 ?
      `可兑换 ${Math.floor(n/8)} 次抽奖，剩余 ${n%8} 积分`:'请输入非负整数'
    select('[data-add="-1"]').disabled=!(n>0)
  }
  all('[data-add]').forEach(btn=>btn.addEventListener('click',()=>{
    points.value=Math.max(0,Math.floor(points.valueAsNumber||0)+Number(btn.dataset.add))
    refresh()
  }))
  points.addEventListener('input',refresh)
  window.addEventListener('pageshow',refresh)
}
