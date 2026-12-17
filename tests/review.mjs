import { JSDOM } from 'jsdom'
import fs from 'node:fs'
import assert from 'node:assert/strict'
// 运行打包后的静态站点，补齐 jsdom 未实现的对话框和滚动行为。
const page = new JSDOM('<div id="root"></div>', {
  url: 'https://example.com/v1/',
  runScripts: 'outside-only',
  pretendToBeVisual: true,
})
const w = page.window,
  d = w.document
w.HTMLElement.prototype.scrollIntoView = function () {}
w.HTMLDialogElement.prototype.showModal = function () {
  this.open = true
}
w.HTMLDialogElement.prototype.close = function () {
  this.open = false
}
const src = fs.readdirSync('dist/assets').find((f) => f.endsWith('.js'))
w.eval(fs.readFileSync('dist/assets/' + src, 'utf8'))
const pause = () => new Promise((r) => setTimeout(r, 20))
await pause()
const all = (s) => [...d.querySelectorAll(s)]
const fire = async (el) => {
  assert(el)
  assert(!el.disabled)
  el.click()
  await pause()
}
const click = async (t) => {
  const buttons = all((d.querySelector('dialog') ? 'dialog ' : '') + 'button')
  const b = buttons.find((x) => x.textContent.trim().includes(t))
  if (!b) throw Error(t + ' not found ' + buttons.map((x) => x.textContent.trim()).join(' | '))
  await fire(b)
}
const has = (t) => assert((d.querySelector('dialog') || d.body).textContent.includes(t), t)
const fill = async (sel, v) => {
  const el = d.querySelector(sel)
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v)
  el.dispatchEvent(new w.Event('input', { bubbles: true }))
  await pause()
}
const close = () => fire(d.querySelector('dialog .icon'))
const run = async (...args) => {
  for (const t of args) await click(t)
}
let seen = 0
for (let i = 0; i < 14; i++) {
  await fire(all('.directory button')[i])
  await click('全部展开')
  assert(all('.explain p').every((p) => p.textContent.length > 20))
  seen += all('.explain').length
  await click('全部收起')
  assert.equal(all('.explain').length, 0)
}
assert.equal(seen, 91)
console.log('已展开并核对评审项数量', seen)
for (const b of all('.stages button')) {
  await fire(b)
  assert(d.querySelector('.stageBody b').textContent.includes(b.textContent))
}
assert.equal(all('.stages button').length, 9)
await fill('input[type=search]', '断尾')
has('开箱')
await fire(d.querySelector('.toggle input'))
await click('有疑问')
await fill('.entry textarea', '评审意见XYZ')
await click('我的意见')
has('评审意见XYZ')
await click('复制汇总')
has('长按下方文本')
await close()
assert(w.localStorage.getItem('paquan-v125-review').includes('评审意见XYZ'))
await fill('input[type=search]', '')
await fire(d.querySelector('.toggle input'))
await click('常规 5%')
has('¥15.90')
has('¥302.10')
console.log('反馈记录与费率通过')
await run('逛圈子', '看主页', '关注玩家', '评价')
has('花纹和描述一致')
await run('重新体验', '我也发一篇', '文字发帖')
await fill('dialog textarea', '蜕皮记录')
await click('模拟提交审核')
has('仅自己可见')
await run('重新体验', '我也发一篇', '图片发帖')
await fire(d.querySelector('.photos button'))
await click('模拟提交审核')
has('仅自己可见')
await close()
console.log('社区流程通过')
await run('买一只', '睫角守宫', '联系卖家', '去下单')
await fire(d.querySelector('dialog input[type=checkbox]'))
await run('模拟提交订单', '先关闭', '模拟卖家调低', '模拟支付结果未明', '模拟查单成功')
has('398.00')
await run('模拟揽收', '模拟卖家延长', '验货正常', '确认收货并模拟', '提交 5 星评价')
has('已提交 5 星')
await close()
console.log('买家流程通过')
await run('当卖家', '模拟选择', '发布并', '模拟资料', '模拟签约需', '模拟补件', '模拟买家下单')
await fill('dialog input[aria-label=运费]', '25')
assert(d.querySelector('dialog form .btn').disabled)
await fill('dialog input[aria-label=运费]', '0')
await run('模拟关旧', '模拟提交运单', '模拟承运方', '模拟买家验货')
has('398.00')
await close()
console.log('卖家流程通过')
await run('办售后', '断尾', '添加模拟', '提交模拟售后', '卖家提出', '确认调整')
has('¥50.00')
has('¥368.00')
await run('换一种', '错发', '添加模拟', '提交模拟售后', '卖家同意', '卖家提交')
has('暂停自动退款')
await run('换一种', '到货死亡', '添加模拟', '提交模拟售后', '卖家同意')
has('已退清')
await run('换一种', '断尾')
assert(d.querySelector('dialog form .btn').disabled)
await run('添加模拟', '提交模拟售后', '满 72 小时')
has('转人工')
await run('换一种', '没有连续')
has('无法发起')
await run('换一种', '实际未收到')
has('无需开箱')
await run('换一种', '性别不符')
has('客服')
await close()
console.log('售后分支通过')
page.window.close()
