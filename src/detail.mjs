import {plans} from './plans.mjs'

const differences=[
  '如果不想一次支付全年费用，白银纪元可按月订阅，每期多 64 GB。',
  '如果每月用量低于 80 GB 且愿意年付，可以选择星耀风暴。用量常超过 144 GB 时，可以考虑黄金序列。',
  '如果 144 GB 已经够用，选择白银纪元每月可少付 ¥24。经常同步视频素材，可以考虑铂金至臻。',
  '如果每月用量不超过 360 GB，黄金序列每月可少付 ¥57。团队使用、经常超出 750 GB，可考虑钻石穹顶。',
  '如果需要独立带宽，建议比较王者定制版。它的月流量较少，主要区别在于带宽配置。',
  '如果团队需要的是大流量而非独立带宽，钻石穹顶每月可多用 1,100 GB，月付价格也更低。',
  '如果需要电脑和手机同时在线，可选择标准流量包。若每月都在使用，建议先比较周期套餐。',
  '只需一台设备且预计用量在 160 GB 内，可以选小流量包。需要三台设备同时在线，可选精英流量包。',
  '如果仅需两台设备同时使用、总用量不超过 420 GB，可选择标准流量包。每月都要传大量文件，可比较周期套餐。'
]
const nearby=[[1,6],[0,2],[1,3],[2,4],[3,5],[4,3],[7,0],[6,8],[7,3]]
export function detail(p,{icon,price,ext,copy,plane}){
  const once=p.group==='once'
  const specs=[['流量额度',p.allowance],['在线设备',p.device],['付费方式',p.cycle],['流量规则',p.reset]]
  const billing=once?'流量按实际用量扣减，无固定到期日。用完后需重新购买，不承诺服务永久运营。':
    p.id===0?'按年一次付清，有效期 365 天。每个 30 天周期提供 80 GB，不会一次发放全年额度。':
    p.id===5?'按月付费，建议先与客服确认独立带宽规格与可用地区。':
    '这里显示月付价格，季付、半年付和年付的应付总额请在控制台确认。'
  return `<article class="wrap product">
    <nav class="crumb" aria-label="面包屑"><a href="plans.html">套餐价格</a> ${icon('next')} <span aria-current="page">${p.name}</span></nav>
    <div class="pass">
      <div class="spec">
        <div class="eyebrow">${plane} ${p.scene} <span>INVISIBLE NETWORK</span></div>
        <h1>${p.name}</h1><p>${p.brief}</p>
        <dl>${specs.map(([key,value])=>`<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>
      </div>
      <div class="checkout">
        <div>${price(p)}${p.id===0?'<span class="average">约 ¥9.08 / 月</span>':''}</div>
        <div class="saving">九折试算 <strong>¥${(p.price*.9).toFixed(2)}</strong> / ${p.unit}</div>
        ${copy}
        <p>复制优惠码，在控制台选择「${p.name}」并输入优惠码。实际金额以结算页为准。</p>
        ${ext('console','前往控制台订阅','btn primary')}
      </div>
    </div>
    <div class="productBody">
      <section><h2>套餐说明</h2>
        <h3>使用场景与线路</h3><p>${p.detail}套餐不限速，实际速度和平台兼容性取决于本地网络、节点负载与平台规则。</p>
        <h3>计费与流量</h3><p>${billing}</p>
        <h3>客户端支持</h3><p>支持官方客户端和所有第三方代理客户端。你可以继续使用 Clash、OpenClash、Shadowrocket 等工具，也可以在软路由上使用。</p>
        <div class="actions"><a class="more" href="help.html#guide">查看使用指南 ${icon('arrow')}</a>${ext('support','咨询客服','more')}</div>
      </section>
      <aside><h2>其他选择</h2><p>${differences[p.id]}</p>
        ${nearby[p.id].map(id=>{
          const other=plans[id]
          return `<a href="${other.slug}.html"><div><b>${other.name}</b><small>${other.allowance}</small></div><strong>¥${other.price} / ${other.unit}</strong>${icon('next')}</a>`
        }).join('')}
        <a class="more" href="plans.html">对比全部套餐 ${icon('arrow')}</a>
      </aside>
    </div>
  </article>`
}
