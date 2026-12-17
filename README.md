# 爬圈 · 合伙人讨论版

独立静态站，面向爬宠圈内合伙人。当前以产品方案 v1.25 为依据，提供逛圈子、购买和售后三个可切换的场景示例。没有真实交易或反馈收集服务。

## 本地开发

使用 Node.js 24 和 npm。在本仓库运行以下命令。

```sh
npm ci
npm run dev
```

运行 `npm run build` 做类型检查和生产构建，运行 `npm run preview` 预览 dist。构建使用相对资源路径，可部署到项目子目录。无需正式产品仓库。

## 发布到 GitHub Pages

个人私有仓库需要 GitHub Pro。**私有仓库的 Pages 站点仍可能对所有人公开。** 发布前确认所有页面及静态资源允许公开。如需限制读者，先选择具备访问控制的托管方式。

1. 当前发布配置以模板保存。使用有工作流写入权限的账号将 `docs/pages.yml.example` 移到 `.github/workflows/pages.yml`，提交并推送。
2. 在 Settings → Pages → Build and deployment 选择 GitHub Actions。
3. 在 Actions → Publish Pages → Run workflow 选择 main。仅手动发布，推送不会触发。
4. 从部署任务查看实际 URL，检查手机端页面和静态资源。预期地址为 https://qieqie7.github.io/rep-keeper-showcase-v1/ 。

[GitHub Pages 套餐与可见性](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
