# Agent 规则

本文件供在本仓库工作的 AI Agent 阅读：改代码前请先看 `项目说明.md`（项目结构与维护说明）和 `readme.md`（对外 API 文档）。

## 发布规则

npm 包 `@rqiancheng/calendar` 的自动发版由 GitHub Actions 工作流 `.github/workflows/release.yml` 完成，**必须推送 `v*` 标签（tag）才能触发**：

- 普通提交并推送到 `main`（`git push origin main`）**不会**触发发版，也不会发布 npm 包——这类推送仅更新代码，请不要向用户承诺「推送后自动发新版」。
- 正式发版步骤：
  1. 修改 `package.json` 的 `version`（如 `npm version patch --no-git-tag-version`，会同步更新 `package-lock.json`），确认本地 `npm test` 与 `npm run build` 通过。
  2. 提交版本变更并推送代码：`git commit` 后 `git push origin main`（此时仍不会发版）。
  3. 在该提交上打与 `package.json` 版本完全一致的标签并推送：
     ```bash
     git tag vX.Y.Z        # 例：package.json 为 1.0.7 时打 v1.0.7
     git push origin vX.Y.Z
     ```
  4. 推送 tag 后，Release 工作流自动执行：校验 tag 号与 `package.json` 的 `version` 一致（不一致会直接失败终止）、`npm ci`、测试、构建，最后通过 npm Trusted Publishing（OIDC，无需任何 Token/Secret）执行 `npm publish --access public --provenance` 发布到 npm。
- 注意事项：
  - tag 号（去掉 `v` 前缀）必须与 `package.json` 的 `version` 完全一致，否则工作流校验失败、不发布。
  - 不要在版本变更提交推送到远程之前打 tag；tag 应指向已推送到 `main` 的版本提交。
  - 也可在 GitHub Actions 页面用 `workflow_dispatch` 手动触发，发布当前所选 ref 的 `package.json` 版本；正式发版推荐使用 tag 触发。
