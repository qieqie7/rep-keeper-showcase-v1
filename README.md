# 爬圈 · 合伙人功能评审站

[打开线上评审站](https://qieqie7.github.io/rep-keeper-showcase-v1/) · 产品方案 v1.25

独立的 React、TypeScript 与 Vite 静态站点。按 14 个模块组织 91 个评审点，通过四条模拟路线、九个订单阶段和费用试算展示产品细节。所有人物、图片和交易均为示例。无真实登录、支付、文件上传或后台服务。

## 如何组织评审

- 在「功能评审」按模块、关键词或未评状态筛选，点开具体问题。选择模块后可复制地址栏链接分享，例 [售后规则](https://qieqie7.github.io/rep-keeper-showcase-v1/#dispute)。
- 在「场景体验」分别扮演玩家、买家和卖家，尝试不同的开箱和退货结果。订单阶段对照表可跳回规则。
- 「我的意见」中可补充、复制和导出文本。意见只保存在当前浏览器的本地存储，不会自动汇总到服务器。离开微信、清理缓存或换设备前请自行备份并发送给负责人。

## 本地运行

使用 Node.js 24，在仓库根目录运行以下命令。

```sh
npm ci
npm run dev
```

- `npm test` 先检查类型并构建，再用 jsdom 验证生成的站点。覆盖目录、搜索与反馈、订单阶段、费用和四条交互路线，不替代微信真机测试。
- `npm run preview` 预览生产构建。资源相对路径支持 GitHub Pages 项目子目录。
- 评审内容在 [src/content.ts](src/content.ts)，体验流程在 [src/Demo.tsx](src/Demo.tsx)，订单阶段在 [src/OrderMap.tsx](src/OrderMap.tsx)。评审草稿按版本、模块和条目顺序保存，改动既有条目顺序前须迁移或更新版本键。
- 图片来自爬圈既有首页样稿的 AI 示意素材。正式产品要求卖家上传真实照片。

## 发布

公开仓库的 main 保存源码，GitHub Pages 使用 gh-pages 分支根目录。推送 main 不会更新网站。获得发布授权后，运行 `npm test`，确认 dist 仅包含允许公开的资源，再把 dist 内容连同空的 .nojekyll 文件提交至 gh-pages，保留分支历史。无需启用 GitHub Actions 工作流模板。发布后核对首页、脚本、样式与图片。
