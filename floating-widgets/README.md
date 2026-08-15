# 方案① 悬浮组件统一管理：两个桌面宠物可开可关

把 **🐳 鲸鱼娘（whale-girl）** 和 **🐈 喵喵猫（dsh-meow-cat）** 接入 DSH「设置 → 悬浮组件」，
与猫咪治愈角、API 余额面板同款开关、同一套共享配置。

## 机制

共享配置存储：`localStorage["dsh-floating-widgets-v1"]`，实时同步事件：`dsh-floating-widgets-config`。
每个组件一个 id（本方案新增 `whale-girl`、`meow-cat`），结构 `{ enabled, pos }`。

| 宠物 | 接入方式 |
| --- | --- |
| whale-girl | 它自身不读共享配置 → `dsh-usage-widget` 客户端按开关注入/移除全局样式 `[data-whale-girl]{display:none!important}`（其根节点带 `data-whale-girl` 属性），开关即时生效 |
| dsh-meow-cat | 直接改客户端：每次轮询检查共享开关（`!widgetsEnabled()` 直接 return，不跑猫不发声）；监听共享事件，关闭时立即移除 `.dsh-meow-cat-stage` |

设置面板（`dsh-usage-widget` 的 `FloatingWidgetsSettings`）新增两行 Switch，
写入 `update("whale-girl", { enabled: v })` / `update("meow-cat", { enabled: v })`。

## 使用

1. 确认已安装 `dsh-usage-widget`（本地插件）与 `dsh-meow-cat`（profile node_modules）；
2. 按本机路径核对脚本顶部 `UW` / `MC` 常量后运行：

   ```bash
   node patch-floating-widgets.js
   ```

   脚本会先校验 8 处锚点各恰好出现一次，全部匹配才写盘，任何一处不匹配则整体放弃；
3. **重启 dsh web / 桌面应用**一次（bundle 重新构建），刷新页面；
4. 打开 设置 → 悬浮组件：四个开关实时联动，无需再重启。

## 恢复原状

- 开关类：把对应 Switch 打开即可，无副作用；
- 代码类：重新安装/升级 `dsh-meow-cat` 会覆盖其补丁（重跑本脚本恢复）；
  `dsh-usage-widget` 为本地插件，如需还原请从其源码目录重新链接。

## 适配版本

- `dsh-usage-widget` v1.0.0（本地插件，2026-08 实测）
- `dsh-meow-cat` v0.1.0
- `whale-girl` v0.1.0（仅依赖其根节点 `data-whale-girl` 属性，不改动其代码）

---

— **Alice**
