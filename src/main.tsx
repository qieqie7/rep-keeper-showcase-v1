import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Copy,
  Download,
  Menu,
  MessageSquareText,
  Play,
  Search,
  X,
} from 'lucide-react'
import { chapters, comparisons, routes } from './content'
import { Demo, Calculator } from './Demo'
import { OrderMap } from './OrderMap'
import './style.css'

const links = [
  ['review', '功能评审'],
  ['demo', '场景体验'],
  ['plan', '运营与规划'],
  ['about', '产品背景'],
]
const sections = ['全部', '社区与账号', '买卖与履约', '售后与资金', '消息与保障', '运营后台']
const group = (i: number) => (i < 4 ? 1 : i < 8 ? 2 : i < 10 ? 3 : i < 12 ? 4 : 5)
const num = (i: number) => String(i + 1).padStart(2, '0')
const items = chapters.flatMap((c, i) =>
  c.entries.map(([title, detail], j) => ({ key: c.id + '-' + j, title, detail, i })),
)
const storeKey = 'paquan-v125-review'
type Decision = { flag?: 'ok' | 'ask'; note?: string }
type Review = Record<string, Decision>

/** 评审只写本机。隐私模式禁用存储时仍可复制或导出本次意见。 */
function readNotes(): Review {
  try {
    const data = JSON.parse(localStorage.getItem(storeKey) || '{}')
    return Object.fromEntries(
      Object.entries<Decision>(data).filter(
        ([, v]) =>
          v && (!v.flag || ['ok', 'ask'].includes(v.flag)) && (!v.note || typeof v.note === 'string'),
      ),
    )
  } catch {
    return {}
  }
}

function Brand() {
  return (
    <a className="brand" href="#top">
      <img src="./mark.svg" alt="" />
      爬圈
    </a>
  )
}

/** 原生对话框限制键盘焦点，并在关闭时恢复页面滚动。 */
function Panel({ children, close, label }: { children: ReactNode; close: () => void; label: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const box = ref.current!
    box.showModal()
    return () => box.close()
  }, [])
  return (
    <dialog ref={ref} aria-label={label} onCancel={close}>
      <div className="bar">
        <strong>{label}</strong>
        <button className="icon" aria-label="关闭" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}

function App() {
  const [menu, setMenu] = useState(false)
  const [mode, setMode] = useState<'notes' | number | null>(null)
  const [feedback, setFeedback] = useState(readNotes)
  const [saved, setSaved] = useState(true)
  const [filter, setFilter] = useState(0)
  const [query, setQuery] = useState('')
  const [unread, setUnread] = useState(false)
  const [selected, setSelected] = useState(0)
  const [opened, setOpened] = useState<string[] | null>(null)
  const [writing, setWriting] = useState('')
  const [photo, setPhoto] = useState(0)
  const [copied, setCopied] = useState('')
  const [active, setActive] = useState('')
  const slides = [
    ['branch', '睫角守宫', 'Correlophus ciliatus'],
    ['corn', '玉米蛇', 'Pantherophis guttatus'],
    ['dragon', '鬃狮蜥', 'Pogona vitticeps'],
  ]
  const picked = items.filter((x) => feedback[x.key]?.flag)
  const commented = items.filter((x) => feedback[x.key]?.note || feedback[x.key]?.flag === 'ask')
  const comments = commented.map(
    (x) =>
      '【' +
      chapters[x.i].name +
      ' · ' +
      x.title +
      '】' +
      (feedback[x.key].flag === 'ask' ? ' · 有疑问' : '') +
      '\n' +
      (feedback[x.key].note || '待讨论'),
  )
  const accepted = items
    .filter((x) => feedback[x.key]?.flag === 'ok')
    .map((x) => chapters[x.i].name + ' · ' + x.title)
  const summary = [
    '爬圈 · 产品评审 v1.25',
    '已评 ' +
      picked.length +
      ' / ' +
      items.length +
      ' 项，其中认可 ' +
      picked.filter((x) => feedback[x.key].flag === 'ok').length +
      ' 项。',
    ...comments,
    ...(feedback.general?.note ? ['【补充意见】\n' + feedback.general.note] : []),
    ...(accepted.length ? ['【认可的项目】\n' + accepted.join('\n')] : []),
  ].join('\n\n')
  const visible = chapters
    .map((c, i) => ({
      ...c,
      i,
      rows: items.filter(
        (x) =>
          x.i === i &&
          (!unread || !feedback[x.key]?.flag || x.key === writing) &&
          [c.name, c.path, x.title, x.detail]
            .join(' ')
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    }))
    .filter((c) => c.rows.length && (!filter || group(c.i) === filter))
  const current = visible.find((c) => c.i === selected) ?? visible[0]
  const expandedKeys = opened ?? (current ? [current.rows[0].key] : [])
  const allExpanded = current?.rows.every((x) => expandedKeys.includes(x.key))
  const pos = visible.indexOf(current)
  // 逐条保存，意见和标记分开，改变态度时保留原文。
  const modify = (key: string, d: Decision) => {
    const next = { ...feedback, [key]: { ...feedback[key], ...d } }
    setFeedback(next)
    setCopied('')
    try {
      localStorage.setItem(storeKey, JSON.stringify(next))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }
  /** 从场景、状态表或意见单跳转时，先切换模块再定位条目。 */
  function jump(i: number, key?: string) {
    setSelected(i)
    setWriting('')
    setOpened(key ? [key] : null)
    if (key) {
      setFilter(0)
      setQuery('')
      setUnread(false)
    }
    setMode(null)
    history.replaceState(null, '', '#' + chapters[i].id)
    requestAnimationFrame(() =>
      document.getElementById(key || 'reader')?.scrollIntoView({ block: 'start' }),
    )
  }
  useEffect(() => {
    function hash() {
      const value = location.hash.slice(1)
      const index = chapters.findIndex((c) => c.id === value)
      if (index >= 0) jump(index, chapters[index].id + '-0')
      else if (value) document.getElementById(value)?.scrollIntoView()
    }
    function section() {
      setActive(
        links
          .filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 160)
          .at(-1)?.[0] || '',
      )
    }
    hash()
    section()
    window.addEventListener('hashchange', hash)
    window.addEventListener('scroll', section)
    return () => {
      window.removeEventListener('hashchange', hash)
      window.removeEventListener('scroll', section)
    }
  }, [])
  // 只导出当前浏览器的汇总，不向站点发送反馈。
  const download = () => {
    const url = URL.createObjectURL(new Blob([summary], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = '爬圈产品评审.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary)
      setCopied('已复制，可粘贴到微信发送。')
    } catch {
      setCopied('请长按下方文本，全选后复制。')
    }
  }
  const clear = () => {
    setFilter(0)
    setQuery('')
    setUnread(false)
  }
  const progress = Math.round((picked.length / items.length) * 100)
  const showFeedback = () => {
    setCopied('')
    setMenu(false)
    setMode('notes')
  }
  return (
    <>
      <header>
        <div className="wrap head">
          <Brand />
          <span className="edition">合伙人评审版</span>
          <nav className={menu ? 'open' : ''}>
            {links.map(([id, label]) => (
              <a
                key={id}
                className={active === id ? 'on' : ''}
                onClick={() => setMenu(false)}
                href={'#' + id}
              >
                {label}
              </a>
            ))}
          </nav>
          <button className="notes" onClick={showFeedback}>
            <MessageSquareText size={17} />
            我的意见{commented.length > 0 ? ' · ' + commented.length : ''}
          </button>
          <button
            className="icon burger"
            aria-expanded={menu}
            aria-label="导航"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="top" onClick={() => menu && setMenu(false)}>
        <section className="hero">
          <img
            key={photo}
            className="heroimg"
            src={'./' + slides[photo][0] + '.jpg'}
            alt={slides[photo][1] + '示意图'}
          />
          <div className="wrap heroInner">
            <div className="intro">
              <div className="eyebrow">
                <i />
                产品方案　V1.25
              </div>
              <h1>
                爬圈<span> · </span>功能评审
              </h1>
              <p>
                从晒宠到成交，再到开箱后的争议。
                <br />
                用你的养爬经验，帮我们找出每一步的疏漏。
              </p>
              <div className="inline">
                <a href="#review" className="btn orange">
                  开始评审 <ArrowDown size={18} />
                </a>
                <a href="#demo" className="btn outline">
                  <Play size={16} />
                  体验流程
                </a>
              </div>
            </div>
            <div className="caption">
              <div>
                <strong>{slides[photo][1]}</strong>
                <em>{slides[photo][2]}</em>
              </div>
              <button aria-label="上一张" onClick={() => setPhoto((photo + 2) % 3)}>
                <ChevronLeft />
              </button>
              <button aria-label="下一张" onClick={() => setPhoto((photo + 1) % 3)}>
                <ChevronRight />
              </button>
            </div>
          </div>
        </section>
        <div className="wrap">
          <section id="review" className="block">
            <div className="row heading">
              <div>
                <div className="kicker">01　/　产品全景</div>
                <h2>逐项看功能</h2>
              </div>
              <button className="progress" aria-label="查看评审进度与意见" onClick={showFeedback}>
                <span>
                  已评审{' '}
                  <b>
                    {picked.length} / {items.length}
                  </b>
                </span>
                <progress max="100" value={progress} />
              </button>
            </div>
            <p className="muted">
              {chapters.length}{' '}
              个模块，按操作和异常场景逐项核对，在每一项下方表态或写建议。意见仅保存在本机，请在结束时导出分享。
            </p>
            {!saved && <p role="alert">浏览器未能保存草稿，关闭前请复制意见。</p>}
            <div className="tools">
              <div className="search">
                <Search size={18} />
                <input
                  aria-label="搜索功能"
                  type="search"
                  placeholder="搜功能或规则，例如「断尾」"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setOpened(null)
                    setWriting('')
                  }}
                />
              </div>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={unread}
                  onChange={(e) => {
                    setUnread(e.target.checked)
                    setWriting('')
                    setOpened(null)
                  }}
                />
                只看未评
              </label>
            </div>
            <div className="tabs">
              {sections.map((s, i) => (
                <button
                  key={s}
                  aria-pressed={filter === i}
                  onClick={() => {
                    setFilter(i)
                    setWriting('')
                    setOpened(null)
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            {current ? (
              <div className="desk">
                <aside className="directory">
                  <div className="row">
                    <b>功能目录</b>
                    <small>{visible.length} 个模块</small>
                  </div>
                  {visible.map((c) => (
                    <button key={c.id} aria-pressed={current.i === c.i} onClick={() => jump(c.i)}>
                      <small>{num(c.i)}</small>
                      {c.name}
                      <span>
                        {c.rows.every((x) => feedback[x.key]?.flag) ? (
                          <Check size={15} />
                        ) : (
                          c.rows.length
                        )}
                      </span>
                    </button>
                  ))}
                </aside>
                <div id="reader" className="reader">
                  <div className="row chapter">
                    <a href="#review" aria-label="返回功能目录">
                      <small>
                        {num(current.i)}　/　{sections[group(current.i)]} ↑
                      </small>
                    </a>
                    {current.route !== undefined && (
                      <button className="link" onClick={() => setMode(current.route!)}>
                        <Play size={14} />
                        模拟体验
                      </button>
                    )}
                  </div>
                  <h3>{current.name}</h3>
                  <p className="path">{current.path}</p>
                  <div className="ask">
                    <CircleHelp size={19} />
                    <div>
                      <b>请你把关</b>
                      {current.check}
                    </div>
                  </div>
                  {current.pending && <p className="pending">待验证　{current.pending}</p>}
                  <div className="row sub">
                    <b>{current.rows.length} 个评审点</b>
                    <button
                      className="link"
                      onClick={() => setOpened(allExpanded ? [] : current.rows.map((x) => x.key))}
                    >
                      {allExpanded ? '全部收起' : '全部展开'}
                    </button>
                  </div>
                  {current.rows.map(({ title, detail, key }) => {
                    const state = feedback[key] || {}
                    const expanded = expandedKeys.includes(key)
                    return (
                      <div key={key} id={key} className="entry">
                        <button
                          className="question"
                          aria-expanded={expanded}
                          onClick={() => {
                            if (writing === key) setWriting('')
                            setOpened(
                              expanded ? expandedKeys.filter((x) => x !== key) : [...expandedKeys, key],
                            )
                          }}
                        >
                          <span>{title}</span>
                          {state.flag === 'ok' ? (
                            <Check size={16} />
                          ) : state.flag === 'ask' ? (
                            <CircleHelp size={16} />
                          ) : state.note ? (
                            <Bookmark size={16} />
                          ) : null}
                          <ChevronDown size={18} />
                        </button>
                        {expanded && (
                          <div className="explain">
                            <p>{detail}</p>
                            <div className="inline votes">
                              {(['ok', 'ask'] as const).map((v) => (
                                <button
                                  key={v}
                                  aria-pressed={state.flag === v}
                                  onClick={() => {
                                    setWriting(v === 'ask' ? key : '')
                                    modify(key, { flag: state.flag === v ? undefined : v })
                                    if (unread && v === 'ok') setOpened(null)
                                  }}
                                >
                                  {v === 'ok' ? <Check size={15} /> : <CircleHelp size={15} />}
                                  {v === 'ok' ? '认可' : '有疑问'}
                                </button>
                              ))}
                              <button
                                className="link"
                                onClick={() => {
                                  setWriting(key)
                                  modify(key, { note: state.note ?? '' })
                                  requestAnimationFrame(() =>
                                    document.getElementById(key)?.querySelector('textarea')?.focus(),
                                  )
                                }}
                              >
                                <MessageSquareText size={15} />
                                写建议
                              </button>
                            </div>
                            {(state.flag === 'ask' || state.note !== undefined) && (
                              <textarea
                                placeholder="写下实际遇到的情况或建议…"
                                aria-label={title + '建议'}
                                value={state.note || ''}
                                onChange={(e) => modify(key, { note: e.target.value })}
                              />
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                  <div className="row pager">
                    <button disabled={pos === 0} onClick={() => jump(visible[pos - 1].i)}>
                      <ChevronLeft size={16} />
                      上一章
                    </button>
                    {pos + 1 < visible.length ? (
                      <button onClick={() => jump(visible[pos + 1].i)}>
                        下一章 · {visible[pos + 1].name}
                        <ChevronRight size={16} />
                      </button>
                    ) : (
                      <button onClick={showFeedback}>
                        汇总意见 <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="empty">
                <h3>{unread ? '当前范围没有未评项' : '没有匹配的功能'}</h3>
                <button className="link" onClick={clear}>
                  查看全部功能
                </button>
              </div>
            )}
          </section>
          <section className="block" id="demo">
            <div className="kicker">02　/　动手体验</div>
            <h2>换个身份走一遍</h2>
            <p className="muted">
              可反复尝试不同选择。图片、人物和订单均为演示，不会上传资料或产生交易。
            </p>
            <div className="cards">
              {routes.map((route, i) => (
                <button key={route.id} onClick={() => setMode(i)}>
                  <img src={'./' + route.img + '.jpg'} alt="" loading="lazy" />
                  <div>
                    <b>
                      {route.name}
                      <ArrowUpRight size={21} />
                    </b>
                    {route.sub}
                  </div>
                </button>
              ))}
            </div>
            <OrderMap
              review={(i) => {
                clear()
                jump(i)
              }}
            />
          </section>
          <section className="block" id="plan">
            <div className="kicker">03　/　运营与规划</div>
            <h2>从第一批卖家到第一笔成交</h2>
            <div className="columns">
              <div>
                <h3>首期怎么跑起来？</h3>
                <ol className="timeline">
                  <li>
                    <b>邀请核心玩家试用</b>
                    业务人员联系熟悉的卖家入驻，用活动积累饲养记录和真实商品。内测初值为 10 位作者、100
                    篇帖子、30 件在售商品。
                  </li>
                  <li>
                    <b>让陌生买家试着挑选</b>
                    先看相近商品，再补充卖家历史帖子。记录买家是否改选，以及究竟哪一条记录影响了判断。
                  </li>
                  <li>
                    <b>上线前核验</b>
                    社区和一口价交易一起上线。物种准入、卖家签约、资金冻结退款、物流和内容防护均需确认。演示不代表已获许可。
                  </li>
                  <li>
                    <b>公开 8 周后复盘</b>初步目标为 30 笔成交，其中至少 10
                    笔来自朋友以外的买家。对照买前浏览与访谈，不能仅凭点击判断信任。
                  </li>
                </ol>
              </div>
              <Calculator />
            </div>
            <details>
              <summary>首期明确不做哪些功能？</summary>
              <p>
                竞拍、独立店铺、用品交易、分销、朋友圈海报、浏览历史、复杂信用评分和自动处罚后置。暂不做个人主页置顶、活跃时间、水印、社区物种选择器和各分类独立位置缓存。竞拍须先核实资质。
              </p>
            </details>
          </section>
          <section id="about" className="block">
            <div className="kicker">04　/　产品背景</div>
            <h2>先看玩家，再选一只</h2>
            <p className="muted">
              爬圈是以帖子为主的爬宠社区，计划为白名单内活体提供一口价担保交易。以下从四种熟悉的使用场景出发，看看你会怎样选择。
            </p>
            <div className="compare">
              {comparisons.map(([name, label, text]) => (
                <div key={name}>
                  <b>{name}</b>
                  <small>{label}</small>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="finish">
            <div>
              <h3>还有哪个场景没考虑到？</h3>
              <p>写下你亲历的交易难题，连同逐项意见一起发给团队。</p>
            </div>
            <button className="btn orange" onClick={showFeedback}>
              整理评审意见 <ArrowRight size={18} />
            </button>
          </section>
          <footer>
            <Brand />
            <small>合伙人评审版 · AI 示意图 · 非真实交易平台</small>
            <a href="#top">回到顶部 ↑</a>
          </footer>
        </div>
      </main>
      {mode !== null && (
        <Panel
          key={mode}
          close={() => setMode(null)}
          label={mode === 'notes' ? '我的评审意见' : routes[mode].name + ' · 模拟体验'}
        >
          {mode === 'notes' ? (
            <div className="sheet">
              <h3>
                已评 {picked.length} / {items.length} 项
              </h3>
              <p>
                仅保存在当前浏览器，团队不会自动收到。请复制到微信或下载后自行分享。不要填写联系方式等私人信息。
              </p>
              {commented.map((x) => (
                <button className="noteitem" key={x.key} onClick={() => jump(x.i, x.key)}>
                  <b>
                    {chapters[x.i].name} · {x.title}
                  </b>
                  {feedback[x.key].note || '有疑问，点击补充'}
                </button>
              ))}
              <label>
                补充意见
                <textarea
                  placeholder="例如，遇到极端天气，双方该怎么安排发货？"
                  value={feedback.general?.note || ''}
                  onChange={(e) => modify('general', { note: e.target.value })}
                />
              </label>
              <div className="inline">
                <button className="btn orange" onClick={copy}>
                  <Copy size={17} />
                  复制汇总
                </button>
                <button className="btn plain" onClick={download}>
                  <Download size={17} />
                  下载文本
                </button>
              </div>
              <p role="status">{copied || (!saved ? '本机存储不可用，请在关闭前复制。' : '')}</p>
              <details open={copied.startsWith('请')}>
                <summary>查看完整汇总</summary>
                <pre>{summary}</pre>
              </details>
              <details>
                <summary>重置本机评审记录</summary>
                <button
                  className="link"
                  onClick={() => {
                    setFeedback({})
                    setWriting('')
                    setCopied('')
                    setUnread(false)
                    try {
                      localStorage.removeItem(storeKey)
                    } catch {
                      setSaved(false)
                    }
                  }}
                >
                  确认清空所有标记和意见
                </button>
              </details>
            </div>
          ) : (
            <Demo
              key={mode}
              route={mode}
              change={setMode}
              comment={showFeedback}
              review={(i) => {
                clear()
                jump(i)
              }}
            />
          )}
        </Panel>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
