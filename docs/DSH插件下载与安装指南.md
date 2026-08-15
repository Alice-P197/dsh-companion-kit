# DeepSeek Harness 插件下载与安装指南

> 适用对象：DeepSeek Harness（DSH）桌面版 / `dsh web`，profile 为 `web`。
> 文中路径以 Windows 默认安装为例：`%APPDATA%` ≈ `C:\Users\<用户名>\AppData\Roaming`。

---

## 1. 先搞懂：什么才算"DSH 插件"

DSH 的插件体系建立在 npm/pnpm 包管理之上，但**不是装进来了就会加载**。一个包要被 harness 当作插件加载，必须在 `package.json` 里声明 `dsh` 清单字段，例如：

```jsonc
{
  "name": "dsh-meow-cat",
  "main": "lib/index.js",              // Node 侧入口（host 平面）
  "exports": {
    ".": "./lib/index.js",
    "./client": "./lib/client.js",     // 浏览器侧入口
    "./cordis.patch.yml": "./cordis.patch.yml"
  },
  "dsh": {
    "client": { "platform": "web" },   // 浏览器半区：注入 web GUI
    "bundle": { "patch": "./cordis.patch.yml" }  // bundle 层补丁
  }
}
```

一个完整的 DSH 插件通常有"两半"：

| 半区 | 作用 | 对应清单 |
|---|---|---|
| **Node 侧**（host 平面） | 跑在 harness 进程里：计数、提供 HTTP 端点、后台任务等 | `main` / `exports["."]` |
| **浏览器侧**（client） | 注入 Web GUI：悬浮窗、桌面宠物、设置面板等 | `dsh.client` + `exports["./client"]`，经 bundle patch 编入 web 包 |

**没有 `dsh` 字段的包 = 普通包**：只会作为 npm 依赖装进 profile 的 `node_modules`，harness **不会加载**（GUI 里显示"普通包 / 不会加载"）。
典型例子：`LRainner/AgentCat` 是个独立的 Tauri 桌面应用，虽然仓库挂了 `dsh-plugin` 话题能在市场里搜到，但装上后并不加载——它该去 GitHub Releases 下载安装包单独运行。

> 💡 判断技巧：安装前看一眼仓库的 `package.json` 有没有 `"dsh": { ... }`。市场能搜到 ≠ 是 DSH 插件（市场只是扫描 GitHub 的 `dsh-plugin` topic）。

---

## 2. 插件都装在哪里

```
%APPDATA%\dsh-desktop\harness\
├─ profiles\web\                  ← web profile 根目录
│  ├─ package.json                ← 插件依赖清单（dsh plugin add/remove 会改它）
│  ├─ pnpm-lock.yaml              ← 锁文件（含供应链完整性校验和）
│  └─ node_modules\               ← GitHub / npm 来源的插件装在这里
│     ├─ whale-girl\              ← GitHub 安装示例
│     └─ dsh-meow-cat\
├─ plugins\                       ← 本地文件插件（"本地文件"，链接进 node_modules）
│  ├─ dsh-usage-widget\
│  └─ cat-healing\
└─ plugins-dl\                    ← 本地链接插件（"本地链接"）
   └─ widget-dock\
```

- **GitHub / npm 安装** → 实体在 `profiles\web\node_modules\<包名>`。
- **本地插件** → 实体在 `harness\plugins` 或 `plugins-dl`，以链接方式挂进 profile 的 `node_modules`（改源码即改插件，适合自研/魔改）。

---

## 3. 下载与安装的四种方式

### 方式 A：GUI 设置页（最直观）

`设置 → 插件` 页面会展示市场列表（市场实时扫描 GitHub `dsh-plugin` topic，定时抓取），每个条目带徽章：

- 来源：`GitHub` / `本地文件` / `本地链接`
- 性质：`DSH 插件` / `普通包`
- 层级：`bundle 层`（提供 cordis bundle patch，客户端代码编入 web 包）
- 状态：`已加载` / `不会加载`

页面右上角"打开配置文件"可直接编辑 harness 配置文件。

### 方式 B：原生 CLI（通用）

```bash
dsh plugin --profile web add <spec>      # 安装
dsh plugin --profile web remove <包名>   # 卸载
```

`<spec>` 支持四种形态：

| 形态 | 示例 |
|---|---|
| npm 包名 | `dsh-usage-widget` |
| GitHub owner/repo | `dsh-pub/dsh-meow-cat`、`vllin/whale-girl` |
| git URL | `https://github.com/xxx/yyy.git` |
| 本地路径 | `C:\path\to\my-plugin` |

本质是在 profile 目录跑 pnpm 安装并更新锁文件，同时做供应链策略校验。

### 方式 C：dshpub 包装器（dsh-pub 组织插件推荐）

```bash
npx dshpub add dsh-pub/dsh-meow-cat --profile web
```

比原生 CLI 多做两件事：**钉住当前公开 commit**（避免浮动分支引用带来的锁文件漂移，见第 6 节）、**校验 bundle 契约**，然后转发给原生 `dsh plugin add`。

### 方式 D：本地开发 / 链接

把自己的插件目录放进 `harness\plugins\<名字>`（或 `plugins-dl`），harness 会把它链接进 profile 的 `node_modules`，设置页显示"本地文件 / 本地链接"。改代码后按第 4 节刷新即可，适合长期魔改。

---

## 4. 安装后如何生效

1. **重启 `dsh web` 进程**（桌面版就重启整个应用）。bundle patch 在 server 启动时编入 web 包，不重启不生效。
2. 重启后**刷新页面**，client 半区随页面加载；`设置 → 插件` 里状态变为 `已加载`。
3. 例外：只有在本机从同一 checkout 跑着 `pnpm run dev:web`（watcher 在重建 client bundle）时，client 插件改动才能不刷新热更；其余情况一律"重启 + 刷新"。

> 插件注入的设置面板（如"悬浮组件"一节）走 `settings.section` 槽位，重启后自动出现在设置侧栏。

---

## 5. 插件配置

配置方式因插件而异，常见三类：

1. **harness 配置文件**：设置页"打开配置文件"按钮对应的文件，host 侧配置（API key 等）写这里。
2. **浏览器 localStorage**：client 侧偏好。例如 dsh-meow-cat：

   ```js
   localStorage.setItem("dsh-meow-cat.config", JSON.stringify({
     enabled: true,   // 总开关
     pollMs: 1500,    // 轮询间隔，最小 250
     volume: 1.0,     // 音量 0~1
     debug: false
   }));
   ```

3. **插件自带的设置面板**：如"设置 → 悬浮组件"里的开关（共享存储 `dsh-floating-widgets-v1`），实时生效、无需重启。

---

## 6. 卸载、更新与常见坑

### 卸载

```bash
dsh plugin --profile web remove <包名>
```

### 坑 1：装了却显示"普通包 / 不会加载"

包本身不是 DSH 插件（无 `dsh` 清单）。典型是独立桌面应用（如 AgentCat）。对策：去它的 GitHub Releases 下载独立安装包运行，或换真正的 DSH 插件；留在 node_modules 里无害但建议移除，免得占用锁文件。

### 坑 2：`ERR_PNPM_TARBALL_INTEGRITY`（后续安装全被中断）

用 **浮动分支引用**（如 `refs/heads/master`）装的 GitHub 包，上游一旦更新，新 tarball 校验和与锁文件记录不符，pnpm 会出于供应链保护**中断整个 profile 的安装**。对策二选一：

- 移除该包（推荐，一劳永逸）：`dsh plugin --profile web remove <包名>`；
- 确认内容可信后刷新校验和：在 profile 目录 `pnpm install --update-checksums`（或先 `pnpm store prune` 排除缓存过期）。

> 预防：优先用 dshpub（钉 commit）安装，或安装后尽快固定到 release tag。

### 坑 3：安装/重启后仍看不到效果

- 确认重启的是承载 `dsh web` 的进程（桌面版 = 整个应用），只刷新页面不够；
- 设置页确认状态为 `已加载` 而非 `不会加载`；
- 浏览器自动播放策略：带声音的插件（如喵喵猫）首声可能静音，页面内任意交互（发条消息）即解锁。

### 坑 4：魔改已安装插件的源码

直接改 `node_modules\<包名>` 下的文件可行（本地链接插件更是如此），但**重新 add/升级该插件会覆盖改动**。重要修改建议：拷到 `harness\plugins` 走本地链接，或把补丁脚本留档以便重跑。

---

## 7. 速查表

| 目标 | 命令 / 入口 |
|---|---|
| 浏览市场 | 设置 → 插件（扫描 GitHub `dsh-plugin` topic） |
| 安装（通用） | `dsh plugin --profile web add <npm包名 \| owner/repo \| git URL \| 本地路径>` |
| 安装（dsh-pub 推荐） | `npx dshpub add <owner/repo> --profile web` |
| 卸载 | `dsh plugin --profile web remove <包名>` |
| 生效 | 重启 dsh web / 桌面应用 → 刷新页面 |
| 是否真插件 | 看 `package.json` 有无 `"dsh"` 字段 |
| 安装位置 | `%APPDATA%\dsh-desktop\harness\profiles\web\node_modules` |
| 本地插件 | `%APPDATA%\dsh-desktop\harness\plugins\`（链接进 profile） |
| 锁文件冲突 | 移除浮动 ref 包，或 `pnpm install --update-checksums` |
