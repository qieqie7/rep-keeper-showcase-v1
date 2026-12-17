import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

/** 从同一笔模拟交易切入，让合伙人按角色讨论关键决策。 */
const scenes = [
  {
    label: '逛圈子',
    title: '这只守宫，从小怎么养的？',
    story: '小林发了一篇蜕皮记录。买家点进他的主页，还能翻到半年前的喂食照片、在售商品和买家的评价。',
    question: '你买之前最想看到卖家的哪条记录？',
  },
  {
    label: '买一只',
    title: '谈好包邮，怎么付款？',
    story: '商品标价 398 元，运费 20 元。买家先下单，暂不付款。卖家在这笔订单里把运费调为 0，买家核对后付 398 元。',
    question: '下单前，你还会和卖家确认哪些寄递条件？',
  },
  {
    label: '处理售后',
    title: '打开箱子，发现尾巴受伤了。',
    story: '买家先保留连续开箱视频，在确认收货前从订单申请售后。正式受理后，自动确认和结算暂停，双方可以协商退款。',
    question: '遇到这样的情况，你觉得哪些证据最能说明问题？',
  },
]

/** 仅在当前页面切换场景，不提交数据或创建真实订单。 */
function App() {
  const [index, setIndex] = useState(0)
  const scene = scenes[index]
  return (
    <main>
      <header><strong>爬圈<span>●</span></strong>合伙人讨论版</header>
      <section>
        <p className="kicker">爬宠社区　/　担保交易</p>
        <h1>从一篇饲养记录，<br />到一次<span>放心交易。</span></h1>
        <p>在爬圈，玩家可以分享饲养日常，也可以通过帖子和评价了解卖家，挑选白名单内的爬宠。</p>
      </section>
      <nav aria-label="切换体验场景">
        {scenes.map(({ label }, i) => (
          <button key={label} aria-pressed={index === i} onClick={() => setIndex(i)}>{label}</button>
        ))}
      </nav>
      <article aria-live="polite">
        <small>场景 0{index + 1}　/　03</small>
        <h2>{scene.title}</h2>
        <p>{scene.story}</p>
        <aside><b>想听听你的经验</b>{scene.question}</aside>
      </article>
      <footer>产品方案 v1.25 · 模拟场景，未开放真实交易</footer>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
