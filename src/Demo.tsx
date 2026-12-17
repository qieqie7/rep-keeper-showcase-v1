import { useState, type ReactNode } from 'react'
import { ArrowRight, RotateCcw, Heart } from 'lucide-react'
import { routes } from './content'

const animals = [
  { name: '睫角守宫', img: 'crest', price: 398, fee: 20, city: '杭州', sex: '母', author: '小林的爬房' },
  { name: '玉米蛇', img: 'corn', price: 260, fee: 0, city: '上海', sex: '未知', author: '麦田饲记' },
  { name: '鬃狮蜥', img: 'dragon', price: 560, fee: 30, city: '广州', sex: '公', author: '南方的小岛' },
  { name: '老爷树蛙', img: 'frog', price: 250, fee: 25, city: '南京', sex: '未知', author: '叶片日记' },
]
const colors = ['#f6ebd3', '#ffd3aa', '#cce9cf', '#c8e4f5', '#e1cff7', '#333f39']
const money = (v: number) => '¥' + v.toFixed(2)
const shipping = (fee: number) => (fee ? '运费 ¥' + fee : '包邮')

/** 金额按分计算，仅用于比较两种费率，渠道费用未知时不推算到账金额。 */
export function Calculator() {
  const [price, setPrice] = useState('398')
  const [fee, setFee] = useState('20')
  const [refund, setRefund] = useState('100')
  const [free, setFree] = useState(true)
  const total = Math.round(+price * 100) + Math.round(+fee * 100)
  const net = total - Math.round(+refund * 100)
  const charge = free ? 0 : Math.round(net * 0.05)
  const valid =
    [price, fee, refund].every((v) => /^\d{1,6}(\.\d{1,2})?$/.test(v)) &&
    Number.isInteger(+price) &&
    +price > 0 &&
    net >= 0
  return (
    <div className="calc">
      <h3>算一笔卖家收入</h3>
      <div className="tabs">
        {['开业免收', '常规 5%'].map((t, i) => (
          <button key={t} aria-pressed={free === (i === 0)} onClick={() => setFree(i === 0)}>
            {t}
          </button>
        ))}
      </div>
      <div className="fields">
        {['商品款', '原寄运费', '成功退款'].map((t, i) => (
          <label key={t}>
            {t}（元）
            <input
              inputMode="decimal"
              value={[price, fee, refund][i]}
              onChange={(e) => [setPrice, setFee, setRefund][i](e.target.value)}
            />
          </label>
        ))}
      </div>
      <div aria-live="polite">
        {valid ? (
          <>
            <Bill
              rows={[
                ['实付总额', total / 100],
                ['平台交易手续费', charge / 100],
                ['扣除退款和平台费后', (net - charge) / 100],
              ]}
            />
            <small>未扣支付渠道手续费。下单时锁定费率，含运费，按成功退款后的余额计费。</small>
          </>
        ) : (
          <p>请输入正整数商品价和非负金额，退款不能超过实付总额。</p>
        )}
      </div>
    </div>
  )
}
function Bill({ rows }: { rows: [string, number][] }) {
  return (
    <div className="bill">
      {rows.map(([k, v]) => (
        <div className="row" key={k}>
          <span>{k}</span>
          <b>{money(v)}</b>
        </div>
      ))}
    </div>
  )
}

type Props = {
  route: number
  change: (i: number) => void
  comment: () => void
  review: (i: number) => void
}
/** 重走会重新创建整个场景，评审意见由外层页面独立保存。 */
export function Demo(props: Props) {
  const [turn, setTurn] = useState(0)
  return (
    <div className="sheet demo">
      <div className="row">
        <small>模拟数据 · 不产生交易</small>
        <button className="link" onClick={() => setTurn(turn + 1)}>
          <RotateCcw size={14} />
          重新体验
        </button>
      </div>
      <Scenario key={turn} {...props} />
      <div className="ask">
        <div>
          <b>体验后想一想</b>
          {routes[props.route].question}
        </div>
      </div>
      <div className="row">
        <button className="link" onClick={() => props.review([0, 6, 5, 8][props.route])}>
          查看相关规则
        </button>
        <button className="link" onClick={props.comment}>
          记录意见 <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}

/** 一次会话只模拟一个角色，切换路线时使用独立样单。 */
function Scenario({ route, change }: Props) {
  return [<Circle change={change} />, <Buyer />, <Seller />, <After price={398} fee={20} />][route]
}

function Action({
  children,
  click,
  disabled = false,
}: {
  children: ReactNode
  click: () => void
  disabled?: boolean
}) {
  return (
    <button className="btn orange" disabled={disabled} onClick={click}>
      {children}
      <ArrowRight size={17} />
    </button>
  )
}
function Choices({ items, choose }: { items: string[]; choose: (i: number) => void }) {
  return (
    <div className="choices">
      {items.map((item, i) => (
        <button key={item} onClick={() => choose(i)}>
          {item}
          <ArrowRight size={17} />
        </button>
      ))}
    </div>
  )
}
function Circle({ change }: Pick<Props, 'change'>) {
  const [page, set] = useState('feed')
  const [like, heart] = useState(false)
  const [follow, watch] = useState(false)
  const [text, write] = useState('')
  const [body, edit] = useState('')
  const [posted, post] = useState('')
  const [color, paint] = useState(0)
  const excerpt = Array.from(body).slice(0, 40).join('') + (Array.from(body).length > 40 ? '…' : '')
  const [pics, select] = useState<string[]>([])
  const [tab, open] = useState(0)
  const [cat, category] = useState('守宫')
  const [linked, link] = useState(false)
  const isText = page === 'text'
  if (page === 'editor')
    return (
      <>
        <h3>今天分享什么？</h3>
        <Choices
          items={['图片发帖', '文字发帖', '一口价 · 出售商品']}
          choose={(i) => (i === 2 ? change(2) : set(i ? 'text' : 'photo'))}
        />
        <p>竞拍暂未开放。</p>
      </>
    )
  if (isText || page === 'photo')
    return (
      <>
        <h3>{isText ? '文字' : '图片'}发帖</h3>
        {isText ? (
          <>
            <div
              className="cover"
              style={{ background: colors[color], color: color === 5 ? 'white' : '#292821' }}
            >
              {body.trim() ? excerpt : '输入正文，生成封面'}
            </div>
            <div className="inline swatches">
              {colors.map((c, i) => (
                <button
                  aria-label={'模板' + (i + 1)}
                  key={c}
                  style={{ background: c }}
                  aria-pressed={color === i}
                  onClick={() => paint(i)}
                />
              ))}
            </div>
          </>
        ) : (
          <>
            <p>按顺序选取示意图，第一张为封面，再点可取消。</p>
            <div className="photos">
              {['crest', 'branch', 'corn', 'leopard'].map((img) => (
                <button
                  key={img}
                  aria-label={img}
                  onClick={() =>
                    select(pics.includes(img) ? pics.filter((v) => v !== img) : [...pics, img])
                  }
                >
                  <img src={'./' + img + '.jpg'} alt="" />
                  {pics.includes(img) && <b>{pics.indexOf(img) + 1}</b>}
                </button>
              ))}
            </div>
          </>
        )}
        <textarea
          aria-label="帖子正文"
          maxLength={1000}
          placeholder="记录今天的饲养日常…"
          value={body}
          onChange={(e) => edit(e.target.value)}
        />
        <label>
          分类
          <select value={cat} onChange={(e) => category(e.target.value)}>
            {['守宫', '蛇', '蜥蜴', '龟', '两栖', '其他'].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label className="tick">
          <input type="checkbox" checked={linked} onChange={(e) => link(e.target.checked)} />
          关联我的在售商品 · 睫角守宫
        </label>
        <Action disabled={isText ? !body.trim() : !pics.length} click={() => set('published')}>
          模拟提交审核
        </Action>
      </>
    )
  if (page === 'published')
    return (
      <>
        <h3>已提交 · 仅自己可见</h3>
        <p>
          {cat} · {linked ? '关联睫角守宫' : '未关联商品'}
        </p>
        {isText || !pics.length ? (
          <div
            className="cover"
            style={{ background: colors[color], color: color === 5 ? 'white' : '#292821' }}
          >
            {excerpt}
          </div>
        ) : (
          <img className="wide" src={'./' + pics[0] + '.jpg'} alt="首图" />
        )}
        <p>{body}</p>
        <p>正式产品需通过审核后才公开。此体验不会发布或上传。</p>
      </>
    )
  if (page === 'profile')
    return (
      <>
        <h3>小林的爬房</h3>
        <p>爬圈号 386729145 · 入圈 2 年 · 成交 8 单</p>
        <button className="link" onClick={() => watch(!follow)}>
          {follow ? '已关注 · 取消关注' : '＋ 关注玩家'}
        </button>
        <div className="tabs">
          {['帖子', '商品', '评价'].map((t, i) => (
            <button key={t} aria-pressed={tab === i} onClick={() => open(i)}>
              {t}
            </button>
          ))}
        </div>
        {tab === 0 ? (
          <Choices
            items={['这次蜕皮很完整 · 今天', '半年前的喂食记录']}
            choose={(i) => set(i ? 'old' : 'feed')}
          />
        ) : tab === 1 ? (
          <Choices items={['在售 · 睫角守宫 ¥398']} choose={() => change(1)} />
        ) : (
          <p>
            爬***友　★★★★★
            <br />
            花纹和描述一致，提前沟通过收货时间。
          </p>
        )}
      </>
    )
  if (page === 'old')
    return (
      <>
        <h3>半年前的喂食记录</h3>
        <img className="wide" src="./crest.jpg" alt="睫角守宫" />
        <p>这周进食稳定，开始记录每次称重。</p>
        <Action click={() => set('profile')}>回到主页</Action>
      </>
    )
  return (
    <>
      <div className="row">
        <button className="link" onClick={() => set('profile')}>
          小林的爬房 · 看主页 ↗
        </button>
        <button className="link" onClick={() => set('editor')}>
          ＋ 发布
        </button>
      </div>
      <img className="wide" src="./branch.jpg" alt="睫角守宫近照" onDoubleClick={() => heart(true)} />
      <h3>这次蜕皮很完整</h3>
      <p>今天出门前拍到的小家伙。你们会给每只守宫单独做生长记录吗？</p>
      <div className="row">
        <button className="link" aria-pressed={like} onClick={() => heart(!like)}>
          <Heart fill={like ? 'currentColor' : 'none'} size={18} />
          {like ? 29 : 28}
        </button>
        <button className="link" onClick={() => change(1)}>
          去交易市场挑一只 →
        </button>
      </div>
      {posted ? (
        <p>
          我的评论 · 审核中
          <br />
          {posted}
        </p>
      ) : (
        <form
          className="inline"
          onSubmit={(e) => {
            e.preventDefault()
            post(text.trim())
          }}
        >
          <input
            aria-label="评论"
            maxLength={500}
            value={text}
            onChange={(e) => write(e.target.value)}
            placeholder="说说你的经验"
          />
          <button className="link" disabled={!text.trim()}>
            评论
          </button>
        </form>
      )}
      <Action click={() => set('editor')}>我也发一篇</Action>
    </>
  )
}

function Buyer() {
  const [page, set] = useState('market')
  const [item, pick] = useState(animals[0])
  const [query, filter] = useState('')
  const [sort, order] = useState(0)
  const [agreed, accept] = useState(false)
  const [discount, waive] = useState(false)
  const [score, rate] = useState(5)
  const [extended, extend] = useState(false)
  const [saved, save] = useState(false)
  const fee = discount ? 0 : item.fee
  const total = item.price + fee
  const list = animals.filter((a) => [a.name, a.city, a.author].some((v) => v.includes(query.trim())))
  if (sort) list.sort((a, b) => (a.price + a.fee - b.price - b.fee) * (sort === 1 ? 1 : -1))
  if (page === 'market')
    return (
      <>
        <h3>挑一只喜欢的</h3>
        <p>候选物种示例，实际交易范围待核实。</p>
        <input
          aria-label="商品搜索"
          value={query}
          onChange={(e) => filter(e.target.value)}
          placeholder="搜物种、城市或卖家"
        />
        <div className="tabs">
          {['热度', '总价低到高', '总价高到低'].map((v, i) => (
            <button key={v} aria-pressed={sort === i} onClick={() => order(i)}>
              {v}
            </button>
          ))}
        </div>
        <div className="goods">
          {list.map((a) => (
            <button
              key={a.img}
              onClick={() => {
                pick(a)
                set('detail')
              }}
            >
              <img src={'./' + a.img + '.jpg'} alt="" />
              <b>
                {a.name} · {a.sex}
              </b>
              <strong>¥{a.price}</strong>　{shipping(a.fee)}
              <small>
                {a.city} · {a.author}
              </small>
            </button>
          ))}
        </div>
        {!list.length && (
          <button className="link" onClick={() => filter('')}>
            没有匹配商品，清空搜索
          </button>
        )}
      </>
    )
  if (page === 'case') return <After price={item.price} fee={fee} />
  const bill = (
    <Bill
      rows={[
        ['商品款', item.price],
        ['原寄运费', fee],
        ['合计', total],
      ]}
    />
  )
  return (
    <>
      <div className="product">
        <img src={'./' + item.img + '.jpg'} alt="" />
        <div>
          <b>
            {item.name} · {item.sex}
          </b>
          <small>
            {item.author}　{item.city}发货
          </small>
          ¥{item.price}　{shipping(fee)}
        </div>
      </div>
      {page === 'detail' && (
        <>
          <p>
            2025 年出生 · 未发现异常 · 近 24 小时 36 人看过。购买前请核对实拍和描述，提前确认寄递条件。
          </p>
          <div className="row">
            <button className="link" onClick={() => set('market')}>
              返回市场
            </button>
            <button className="link" onClick={() => save(!saved)}>
              {saved ? '已收藏' : '收藏'}
            </button>
          </div>
          <Choices
            items={['查看卖家记录和评价', '联系卖家', '立即购买']}
            choose={(i) => set(['profile', 'chat', 'order'][i])}
          />
        </>
      )}
      {page === 'profile' && (
        <>
          <h3>{item.author}</h3>
          <p>
            3 个月前 · 记录进食与体重
            <br />
            上周 · 更新饲养环境照片
          </p>
          <p>匿名买家 ★★★★★　描述仔细，发货前主动沟通。</p>
          <Choices items={['联系卖家', '回到商品']} choose={(i) => set(i ? 'detail' : 'chat')} />
        </>
      )}
      {page === 'chat' && (
        <>
          <h3>商品咨询</h3>
          <p>我　这只还在吗？能包邮吗？</p>
          <div className="ask">
            卖家　{fee ? '可以，拍下先别付款，我在订单里改运费。' : '还在，标价已经包邮。'}
          </div>
          <p>聊天不锁定商品，也不修改价格。</p>
          <Action click={() => set('order')}>去下单</Action>
        </>
      )}
      {page === 'order' && (
        <>
          <h3>确认订单</h3>
          <p>
            示例地址 · 上海市浦东新区
            <br />
            提交后不可改址。付款后 72 小时内须揽收。
          </p>
          {bill}
          <label className="tick">
            <input type="checkbox" checked={agreed} onChange={(e) => accept(e.target.checked)} />
            我已了解交易和售后规则，开箱要连续录像
          </label>
          <Action disabled={!agreed} click={() => set('pay')}>
            模拟提交订单
          </Action>
        </>
      )}
      {page === 'pay' && (
        <>
          <h3>模拟收银台</h3>
          {bill}
          <p>商品已预留 15 分钟，关闭支付窗口仍保留订单。</p>
          <Choices
            items={['模拟支付 ' + money(total), '先关闭，等待卖家改价']}
            choose={(i) => set(i ? 'waiting' : 'paid')}
          />
        </>
      )}
      {page === 'waiting' && (
        <>
          <h3>待付款 · 预留中</h3>
          {discount && <p>卖家已改为包邮。公开价和截止时间不变。</p>}
          {bill}
          {fee > 0 && (
            <button className="link" onClick={() => waive(true)}>
              模拟卖家调低运费至 0 元
            </button>
          )}
          <Choices
            items={['确认金额并付款', '模拟支付结果未明', '取消订单']}
            choose={(i) => set(['paid', 'unknown', 'cancel'][i])}
          />
        </>
      )}
      {page === 'unknown' && (
        <>
          <h3>支付结果确认中</h3>
          <p>先查原支付单，不能重复支付、改价或释放商品。</p>
          <Action click={() => set('paid')}>模拟查单成功</Action>
        </>
      )}
      {page === 'cancel' && (
        <>
          <h3>已取消</h3>
          <p>核实未付且支付单已关闭，商品恢复可购买，议价不保留。</p>
        </>
      )}
      {page === 'paid' && (
        <>
          <h3>已付款 · 待发货</h3>
          <p>实付 {money(total)}，已售出。货款暂未结算，以实际揽收为准。</p>
          <Choices
            items={['模拟揽收并签收', '满 72 小时确认未揽收']}
            choose={(i) => set(i ? 'refund' : 'inspect')}
          />
        </>
      )}
      {page === 'refund' && (
        <>
          <h3>发起原路退款 {money(total)}</h3>
          <p>包含原寄运费。渠道确认退款成功才算已退款，未收到商品不能评价。</p>
        </>
      )}
      {page === 'inspect' && (
        <>
          <h3>已签收 · 验货期 {extended ? 48 : 24} 小时</h3>
          <p>从未拆封的面单开始连续录像。确认前先检查动物状态。</p>
          {!extended && (
            <button className="link" onClick={() => extend(true)}>
              模拟卖家延长 24 小时
            </button>
          )}
          <Choices
            items={['验货正常，确认收货', '有异常，查看售后']}
            choose={(i) => set(i ? 'case' : 'confirm')}
          />
        </>
      )}
      {page === 'confirm' && (
        <>
          <h3>已验货并确认无误？</h3>
          <p>确认后关闭常规售后，进入结算检查。</p>
          <Choices
            items={['暂不确认', '确认收货并模拟解冻成功']}
            choose={(i) => set(i ? 'rate' : 'inspect')}
          />
        </>
      )}
      {page === 'rate' && (
        <>
          <h3>交易完成 · 匿名评价</h3>
          <p>15 天内可评一次，提交后不可修改。</p>
          <div className="stars">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} aria-label={n + '星'} onClick={() => rate(n)}>
                {score >= n ? '★' : '☆'}
              </button>
            ))}
          </div>
          <textarea aria-label="短评" maxLength={200} placeholder="选填短评，最多 200 字" />
          <Action click={() => set('done')}>提交 {score} 星评价</Action>
        </>
      )}
      {page === 'done' && <h3>已提交 {score} 星，审核后公开</h3>}
    </>
  )
}

function Seller() {
  const [page, set] = useState('form')
  const [price, priceTo] = useState('398')
  const [fee, feeTo] = useState('20')
  const [original, lock] = useState([0, 0])
  const [defect, show] = useState(false)
  const [pics, add] = useState(false)
  const [animal, choose] = useState(animals[0])
  const [desc, describe] = useState('自繁，进食稳定')
  const fields = (
    <div className="fields">
      <label>
        商品款（元）
        <input
          aria-label="商品款"
          type="number"
          min="1"
          max="999999"
          required
          value={price}
          onChange={(e) => priceTo(e.target.value)}
        />
      </label>
      <label>
        运费（0 包邮）
        <input
          aria-label="运费"
          type="number"
          min="0"
          step="0.01"
          required
          value={fee}
          onChange={(e) => feeTo(e.target.value)}
        />
      </label>
    </div>
  )
  const total = +price + +fee
  const reduced =
    +price > 0 &&
    +price <= original[0] &&
    fee !== '' &&
    +fee >= 0 &&
    +fee <= original[1] &&
    total < original[0] + original[1]
  if (page === 'form')
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          lock([+price, +fee])
          set('verify')
        }}
      >
        <h3>一口价 · 一件一只</h3>
        <label>
          演示物种
          <select onChange={(e) => choose(animals[Number(e.target.value)])}>
            {animals.map((a, i) => (
              <option key={a.name} value={i}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        <div className="product">
          <img src={'./' + animal.img + '.jpg'} alt="商品示意" />
          <button type="button" className="link" onClick={() => add(!pics)}>
            {pics ? '已模拟选取两张 · 重选' : '模拟选择本只两张实拍'}
          </button>
        </div>
        <label>
          商品描述
          <textarea required maxLength={1000} value={desc} onChange={(e) => describe(e.target.value)} />
        </label>
        {fields}
        <div className="fields">
          <label>
            性别
            <select>
              <option>未知</option>
              <option>母</option>
              <option>公</option>
            </select>
          </label>
          <label>
            发货地区
            <input required defaultValue="浙江 杭州" />
          </label>
        </div>
        <label className="tick">
          <input type="checkbox" checked={defect} onChange={(e) => show(e.target.checked)} />
          存在需要说明的已恢复缺陷
        </label>
        {defect && (
          <>
            <input
              required
              pattern=".*\S.*"
              aria-label="缺陷说明"
              placeholder="描述缺陷并在实拍中展示"
            />
            <label className="tick">
              <input type="checkbox" required />
              已在照片中展示缺陷
            </label>
          </>
        )}
        <details>
          <summary>选填出生月份、体重和品系</summary>
          <input aria-label="出生月份" type="month" />
          <input aria-label="克重" type="number" min="0" placeholder="克重" />
          <input aria-label="品系" placeholder="品系（推测需注明）" />
        </details>
        <p>真实发布须使用 2～9 张实拍。正在患病或受伤时暂缓出售。</p>
        <button className="btn orange" disabled={!pics || !desc.trim()}>
          发布并办理首次认证
        </button>
      </form>
    )
  return (
    <>
      <div className="product">
        <img src={'./' + animal.img + '.jpg'} alt="" />
        <div>
          <b>{animal.name}</b>
          <small>{desc.split('\n')[0]}</small>原标价 ¥{original[0]}　{shipping(original[1])}
        </div>
      </div>
      {page === 'verify' && (
        <>
          <h3>首次出售</h3>
          <p>确认通知手机、核验身份、收款签约、默认退货地址。示例不采集真实资料。</p>
          <Action click={() => set('audit')}>模拟资料齐全并提交</Action>
        </>
      )}
      {page === 'audit' && (
        <>
          <h3>收款签约与商品审核并行</h3>
          <p>本只图文需机审和人工复核。其他商品可以复用同一份收款申请。</p>
          <Choices
            items={['模拟两项通过', '模拟签约需补件']}
            choose={(i) => set(i ? 'retry' : 'live')}
          />
        </>
      )}
      {page === 'retry' && (
        <>
          <h3>商品审核已通过 · 收款待补件</h3>
          <p>暂不上架。可在「我发布的」继续办理，无需再次发布。</p>
          <Action click={() => set('live')}>模拟补件通过</Action>
        </>
      )}
      {page === 'live' && (
        <>
          <h3>已上架 · 30 天有效</h3>
          <p>出售资格、物种与商品状态已模拟复核。买家希望便宜一些。</p>
          <Action click={() => set('edit')}>模拟买家下单待付款</Action>
        </>
      )}
      {page === 'edit' && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            set('paid')
          }}
        >
          <h3>我卖出的 · 待付款</h3>
          <p>原单合计 {money(original[0] + original[1])}。可分别降价，不可上调，不延长 15 分钟预留。</p>
          {fields}
          <p>新合计 {money(total)}</p>
          <button className="btn orange" disabled={!reduced}>
            模拟关旧支付单，买家确认新价付款
          </button>
          <button
            className="link"
            type="button"
            onClick={() => {
              priceTo(String(original[0]))
              feeTo(String(original[1]))
              set('paid')
            }}
          >
            不改价，按原金额付款
          </button>
        </form>
      )}
      {page === 'paid' && (
        <>
          <h3>待发货 · 实付 {money(total)}</h3>
          <p>请在付款后 72 小时内完成揽收。填写单号后仍可在揽收前更正。</p>
          <Choices
            items={['模拟提交运单', '无法履约，卖家取消']}
            choose={(i) => set(i ? 'cancel' : 'sent')}
          />
        </>
      )}
      {page === 'cancel' && (
        <>
          <h3>原路退还 {money(total)}</h3>
          <p>取消后卖家负责拦截物流，商品不会立即重售。</p>
        </>
      )}
      {page === 'sent' && (
        <>
          <h3>已填单 · 等待揽收</h3>
          <p>演示物流单号 DEMO-1024。付款满 48 小时仍待发货，提醒卖家核实。</p>
          <Action click={() => set('shipping')}>模拟承运方揽收</Action>
        </>
      )}
      {page === 'shipping' && (
        <>
          <h3>已发货 · 待买家验货</h3>
          <p>没有签收记录时，揽收后满 10 天无异常自动确认。签收后适用 24 小时验货期。</p>
          <Action click={() => set('done')}>模拟买家验货确认并解冻</Action>
        </>
      )}
      {page === 'done' && (
        <>
          <h3>交易完成 · 我的收入</h3>
          <Bill
            rows={[
              ['商品款', +price],
              ['原寄运费', +fee],
              ['开业期间平台手续费', 0],
              ['未扣渠道费用', total],
            ]}
          />
          <p>解冻成功不代表银行卡已到账，渠道费用以实际结果为准。</p>
        </>
      )}
    </>
  )
}

/** 开箱视频只模拟凭证是否齐全，不读取设备相册。 */
function After({ price, fee }: { price: number; fee: number }) {
  const [issue, choose] = useState(-1)
  const [page, set] = useState('start')
  const [proof, attach] = useState(false)
  const [back, send] = useState(false)
  const [refund, amount] = useState(String(Math.min(100, price)))
  const options = [
    '到货死亡',
    '断尾或伤病',
    '错发或描述不符',
    '物流显示签收，实际未收到',
    '开箱异常，没有连续视频',
    '几个月后才发现性别不符',
    '验货正常',
  ]
  const total = price + fee
  const requested = issue === 1 ? +refund : total
  return (
    <>
      <p>
        订单实付 {money(total)} · 含原寄运费 {money(fee)}
      </p>
      {page === 'start' ? (
        <>
          <h3>你遇到了什么情况？</h3>
          <Choices
            items={options}
            choose={(i) => {
              choose(i)
              send(i === 2)
              set('case')
            }}
          />
        </>
      ) : (
        <h3>{options[issue]}</h3>
      )}
      {page === 'case' && issue < 3 && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            set('apply')
          }}
        >
          <p>本例默认仍在验货期。开箱异常需要从面单拍到动物状态的一段连续视频，最长 5 分钟。</p>
          <button type="button" className="link" onClick={() => attach(!proof)}>
            {proof ? '已附模拟视频 · 移除' : '＋ 添加模拟开箱视频'}
          </button>
          {issue !== 0 && (
            <label>
              售后类型
              <select
                value={back ? 'return' : 'only'}
                onChange={(e) => send(e.target.value === 'return')}
              >
                <option value="only">仅退款</option>
                <option value="return">退货退款</option>
              </select>
            </label>
          )}
          {issue === 1 ? (
            <label>
              协商退商品款（元）
              <input
                type="number"
                min=".01"
                step=".01"
                required
                max={price}
                value={refund}
                onChange={(e) => amount(e.target.value)}
              />
            </label>
          ) : (
            <p>本例申请全额退款 {money(total)}，包含原寄运费。</p>
          )}
          <textarea required aria-label="问题说明" defaultValue={options[issue]} maxLength={500} />
          <button className="btn orange" disabled={!proof}>
            提交模拟售后申请
          </button>
          <button className="link" type="button" onClick={() => choose(4)}>
            没有视频怎么办？
          </button>
        </form>
      )}
      {page === 'case' && issue >= 3 && (
        <p>
          {
            [
              '联系卖家或平台核实物流，无需开箱视频。平台手动标记异常后才暂停倒计时。确认未收到且退款成立，包含原寄运费全退。',
              '无法发起开箱异常正式售后，可在订单联系卖家协商。聊天不暂停计时，卖家不回复也不自动退款。卖家在订单内确认退款后才执行，仍可投诉或举报。',
              '常规售后已结束。双方线下协商，客服可协助核对成交快照与承诺，不直接裁定赔付或垫款。涉嫌欺诈另行举报。',
              '正常验货无需上传视频。买家二次确认后关闭常规售后，无待处理异常且渠道允许时进入结算。',
            ][issue - 3]
          }
        </p>
      )}
      {page === 'apply' && (
        <>
          <h3>已受理 · 暂停自动确认和结算</h3>
          <p>
            {back ? '退货退款' : '仅退款'} · 申请 {money(requested)}
            。调整金额须买家确认，协商不重置时限。
          </p>
          <Choices
            items={[
              '卖家同意',
              '卖家首次拒绝',
              '满 72 小时仍未处理',
              '买家主动撤回',
              ...(issue === 1 && requested > 0.01 ? ['卖家提出其他金额'] : []),
            ]}
            choose={(i) => set([back ? 'return' : 'refund', 'deny', 'human', 'withdraw', 'counter'][i])}
          />
        </>
      )}
      {page === 'counter' && (
        <>
          <p>
            原申请 {money(requested)}，卖家建议 {money(Math.floor(requested * 50) / 100)}
            。买家确认后才执行，截止时间不变。
          </p>
          <Choices
            items={['确认调整金额', '拒绝，模拟 72 小时仍未达成一致']}
            choose={(i) => {
              if (!i) amount(String(Math.floor(requested * 50) / 100))
              set(i ? 'human' : back ? 'return' : 'refund')
            }}
          />
        </>
      )}
      {page === 'return' && (
        <>
          <p>核实适宜返寄与承运条件后，按本次固定的退货地址在 48 小时内寄出并填单。退货运费双方另议。</p>
          <Choices
            items={[
              '退货已签收，卖家验收通过',
              '卖家提交连续视频提出异议',
              '满 48 小时确认未揽收',
              '退货揽收后 10 天无签收',
            ]}
            choose={(i) => set(['refund', 'evidence', 'withdraw', 'delay'][i])}
          />
        </>
      )}
      {page === 'refund' && (
        <>
          <h3>模拟原路退款成功</h3>
          <Bill
            rows={[
              ['订单实付', total],
              ['本次退款', requested],
              ['剩余金额', total - requested],
            ]}
          />
          <p>
            {requested === total
              ? '已退清。实际收到过商品的买家仍可在 15 天内评价。'
              : '部分退款，自助退款入口关闭。无其他异常时按原履约进度恢复，剩余金额待结算。'}
          </p>
        </>
      )}
      {page === 'human' && (
        <p>满 48 小时提醒卖家，满 72 小时自动转人工。无需再次联系，不直接退款，继续暂停结算。</p>
      )}
      {page === 'deny' && (
        <p>
          首次拒绝后至少留 24 小时联系平台，后续拒绝不再补时。通过微信提交订单号，平台核实后标记异常。
        </p>
      )}
      {page === 'withdraw' && <p>本次申请关闭。没有其他异常时恢复剩余验货时间，不重新计满 24 小时。</p>}
      {page === 'evidence' && (
        <p>退货签收 48 小时内提交连续视频并获受理，暂停自动退款，双方协商或由平台处理。</p>
      )}
      {page === 'delay' && <p>转人工核查，不自动判定退货失败或退款成功。</p>}
      {page !== 'start' && (
        <button
          className="link"
          onClick={() => {
            set('start')
            attach(false)
          }}
        >
          换一种情况
        </button>
      )}
    </>
  )
}
