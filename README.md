# dsh-companion-kit 🐾

DeepSeek Harness（DSH）桌面宠物的两套实战方案，本机实测可用。

| 方案 | 内容 | 目录 |
| --- | --- | --- |
| **① 悬浮组件统一管理** | 把两个桌面宠物（🐳 whale-girl / 🐈 dsh-meow-cat）接入「设置 → 悬浮组件」，可开可关、实时生效 | [`floating-widgets/`](./floating-widgets/) |
| **② 已安装 / 已下载两套路线** | DSH 插件安装路线 vs 独立桌面版下载路线的完整指南（含市场机制、生效条件、锁文件坑） | [`docs/DSH插件下载与安装指南.md`](./docs/DSH插件下载与安装指南.md) |

## 方案① 速览

DSH 的「设置 → 悬浮组件」原本只管理猫咪治愈角与 API 余额面板（共享配置
`localStorage["dsh-floating-widgets-v1"]` + 事件 `dsh-floating-widgets-config`）。
本方案把两个桌面宠物也纳入同一套开关：

- **whale-girl**：自身不读共享配置 → 由 `dsh-usage-widget` 客户端按开关注入/移除
  全局规则 `[data-whale-girl]{display:none!important}` 控制显隐；
- **dsh-meow-cat**：客户端轮询闸门检查共享开关，关闭时立即移除跑动中的猫并静音。

补丁脚本：[`floating-widgets/patch-floating-widgets.js`](./floating-widgets/patch-floating-widgets.js)
（校验 8 处锚点唯一后一次性写盘；实测适配 `dsh-usage-widget v1.0.0` + `dsh-meow-cat v0.1.0`）。
打补丁后**重启 dsh web / 桌面应用**一次，之后开关实时生效。

## 方案② 速览

- 真·DSH 插件的判定标准：`package.json` 里的 `"dsh"` 清单字段（`dsh.client` / `dsh.bundle.patch`）；
- 四种安装方式：GUI 设置页 / `dsh plugin --profile web add` / `npx dshpub add`（钉 commit）/ 本地链接；
- 独立桌面应用（如 Tauri 写的 AgentCat）即使挂着 `dsh-plugin` topic 也**不会被加载**，
  应走「已下载」路线：去 GitHub Releases 下载安装包单独运行；
- 常见坑：`ERR_PNPM_TARBALL_INTEGRITY`（浮动 ref 破坏锁文件）、安装后不重启不生效等。

## 与 DeepSeek Harness 的关联

- 本仓库所有方案均面向 [DeepSeek Harness](https://github.com/topics/deepseek-harness) web profile 实测；
- 依赖/引用的生态仓库：[`dsh-pub/dsh-meow-cat`](https://github.com/dsh-pub/dsh-meow-cat)、
  [`vllin/whale-girl`](https://github.com/vllin/whale-girl)、
  [`Alice-P197/cat-healing`](https://github.com/Alice-P197/cat-healing)；
- 仓库打上 `deepseek-harness` 等 topic，可在 GitHub topic 页与 DSH 生态互见。

## 使用提示

补丁脚本内含本机绝对路径（`%APPDATA%\dsh-desktop\...`），在其他机器使用请按实际路径修改脚本顶部的
`UW` / `MC` 两个常量。魔改已安装插件的副本会在重新安装/升级时被覆盖，重跑补丁脚本即可恢复。

---

— **Alice** · 2026
