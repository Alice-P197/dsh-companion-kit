/* 将两个桌面宠物（whale-girl / dsh-meow-cat）接入 设置 → 悬浮组件 管理。
   校验所有 old 串唯一后一次性写盘；任何一处不匹配则全部不写。 */
const fs = require("fs");

const UW = "C:\\Users\\Fischer\\AppData\\Roaming\\dsh-desktop\\harness\\plugins\\dsh-usage-widget\\lib\\client.js";
const MC = "C:\\Users\\Fischer\\AppData\\Roaming\\dsh-desktop\\harness\\profiles\\web\\node_modules\\dsh-meow-cat\\lib\\client.js";

const patches = [
  // ── usage-widget：设置面板读取两个新开关状态 ──
  {
    file: UW,
    old: "\t\t\tvar cat = cfg.cat || {};\n\t\t\tvar bal = cfg.balance || {};\n\t\t\tvar catOn = cat.enabled !== false;\n\t\t\tvar balOn = bal.enabled !== false;",
    nw: "\t\t\tvar cat = cfg.cat || {};\n\t\t\tvar bal = cfg.balance || {};\n\t\t\tvar catOn = cat.enabled !== false;\n\t\t\tvar balOn = bal.enabled !== false;\n\t\t\tvar wg = cfg[\"whale-girl\"] || {};\n\t\t\tvar mc = cfg[\"meow-cat\"] || {};\n\t\t\tvar wgOn = wg.enabled !== false;\n\t\t\tvar mcOn = mc.enabled !== false;",
  },
  // ── usage-widget：设置面板新增两行开关 ──
  {
    file: UW,
    old: "\t\t\t\t\tcreateElement(Switch, { on: balOn, onChange: function (v) { update(\"balance\", { enabled: v }); } })\n\t\t\t\t),",
    nw: "\t\t\t\t\tcreateElement(Switch, { on: balOn, onChange: function (v) { update(\"balance\", { enabled: v }); } })\n\t\t\t\t),\n\t\t\t\tcreateElement(\n\t\t\t\t\t\"div\",\n\t\t\t\t\t{ style: rowBox },\n\t\t\t\t\tcreateElement(\n\t\t\t\t\t\t\"div\",\n\t\t\t\t\t\tnull,\n\t\t\t\t\t\tcreateElement(\"div\", { style: nameStyle }, \"🐳 鲸鱼娘桌面宠物\"),\n\t\t\t\t\t\tcreateElement(\"div\", { style: descStyle }, \"QQ 宠物形态的桌面宠物（whale-girl）\")\n\t\t\t\t\t),\n\t\t\t\t\tcreateElement(Switch, { on: wgOn, onChange: function (v) { update(\"whale-girl\", { enabled: v }); } })\n\t\t\t\t),\n\t\t\t\tcreateElement(\n\t\t\t\t\t\"div\",\n\t\t\t\t\t{ style: rowBox },\n\t\t\t\t\tcreateElement(\n\t\t\t\t\t\t\"div\",\n\t\t\t\t\t\tnull,\n\t\t\t\t\t\tcreateElement(\"div\", { style: nameStyle }, \"🐈 喵喵猫\"),\n\t\t\t\t\t\tcreateElement(\"div\", { style: descStyle }, \"回合结束时小猫跑过屏幕底部并喵一声（dsh-meow-cat）\")\n\t\t\t\t\t),\n\t\t\t\t\tcreateElement(Switch, { on: mcOn, onChange: function (v) { update(\"meow-cat\", { enabled: v }); } })\n\t\t\t\t),",
  },
  // ── usage-widget：whale-girl 显隐控制器（它自身不读共享配置） ──
  {
    file: UW,
    old: "\t\tfunction normalizePos(pos) {\n\t\t\tif (pos && typeof pos.x === \"number\" && typeof pos.y === \"number\") return { x: pos.x, y: pos.y };\n\t\t\treturn null;\n\t\t}",
    nw: "\t\tfunction normalizePos(pos) {\n\t\t\tif (pos && typeof pos.x === \"number\" && typeof pos.y === \"number\") return { x: pos.x, y: pos.y };\n\t\t\treturn null;\n\t\t}\n\n\t\t/* ---- 桌面宠物纳入悬浮组件：whale-girl 自身不读共享配置，用全局样式规则控制显隐 ---- */\n\t\tvar WG_HIDE_STYLE_ID = \"dsh-floating-widgets-whale-girl-hide\";\n\t\tfunction applyWhaleGirlVisibility() {\n\t\t\tvar on = (readWidgetsConfig()[\"whale-girl\"] || {}).enabled !== false;\n\t\t\tvar el = document.getElementById(WG_HIDE_STYLE_ID);\n\t\t\tif (on) { if (el) el.remove(); return; }\n\t\t\tif (!el) {\n\t\t\t\tvar s = document.createElement(\"style\");\n\t\t\t\ts.id = WG_HIDE_STYLE_ID;\n\t\t\t\ts.textContent = \"[data-whale-girl]{display:none !important;}\";\n\t\t\t\t(document.head || document.documentElement).appendChild(s);\n\t\t\t}\n\t\t}",
  },
  // ── usage-widget：启动时应用 + 实时响应开关 ──
  {
    file: UW,
    old: "\t\tfunction apply(ctx) {\n\t\t\tctx.slots.inject(\"shell.overlay\", () => ctx.slots.register(",
    nw: "\t\tfunction apply(ctx) {\n\t\t\tapplyWhaleGirlVisibility();\n\t\t\twindow.addEventListener(WIDGETS_EVENT, applyWhaleGirlVisibility);\n\t\t\tctx.slots.inject(\"shell.overlay\", () => ctx.slots.register(",
  },
  // ── meow-cat：共享配置读取 ──
  {
    file: MC,
    old: "    const CONFIG_KEY = \"dsh-meow-cat.config\";\n    const STATUS_URL = \"/plugins/dsh-meow-cat/status\";\n    const STYLE_ID = \"dsh-meow-cat-style\";",
    nw: "    const CONFIG_KEY = \"dsh-meow-cat.config\";\n    const STATUS_URL = \"/plugins/dsh-meow-cat/status\";\n    const STYLE_ID = \"dsh-meow-cat-style\";\n\n    /** 悬浮组件共享配置（设置 → 悬浮组件 → 喵喵猫 开关） */\n    const WIDGETS_KEY = \"dsh-floating-widgets-v1\";\n    const WIDGETS_EVENT = \"dsh-floating-widgets-config\";\n\n    function widgetsEnabled() {\n      try {\n        var shared = JSON.parse(window.localStorage.getItem(WIDGETS_KEY)) || {};\n        return (shared[\"meow-cat\"] || {}).enabled !== false;\n      } catch (error) {\n        return true;\n      }\n    }",
  },
  // ── meow-cat：轮询闸门 ──
  {
    file: MC,
    old: "        config = loadConfig(); // live localStorage override every tick\n        if (!config.enabled) return;",
    nw: "        config = loadConfig(); // live localStorage override every tick\n        if (!config.enabled || !widgetsEnabled()) return;",
  },
  // ── meow-cat：关闭时立即移除跑动中的猫 ──
  {
    file: MC,
    old: "      function start() {\n        document.head.append(styleEl);\n        poll();",
    nw: "      function onWidgetsCfg() {\n        if (!widgetsEnabled()) {\n          document.querySelectorAll(\".dsh-meow-cat-stage\").forEach((s) => s.remove());\n        }\n      }\n\n      function start() {\n        document.head.append(styleEl);\n        window.addEventListener(WIDGETS_EVENT, onWidgetsCfg);\n        poll();",
  },
  // ── meow-cat：卸载清理监听器 ──
  {
    file: MC,
    old: "        return () => {\n          if (timer !== null) clearInterval(timer);\n          if (styleEl !== null && styleEl.isConnected) styleEl.remove();",
    nw: "        return () => {\n          if (timer !== null) clearInterval(timer);\n          window.removeEventListener(WIDGETS_EVENT, onWidgetsCfg);\n          if (styleEl !== null && styleEl.isConnected) styleEl.remove();",
  },
];

// 校验阶段：所有 old 必须恰好出现一次
const cache = new Map();
const errors = [];
patches.forEach((p, i) => {
  if (!cache.has(p.file)) cache.set(p.file, fs.readFileSync(p.file, "utf8"));
  const src = cache.get(p.file);
  const n = src.split(p.old).length - 1;
  if (n !== 1) errors.push(`#${i} ${p.file.split("\\").pop()}: occurs ${n} times | old starts: ${JSON.stringify(p.old.slice(0, 60))}`);
});
if (errors.length) {
  console.error("VALIDATION FAILED\n" + errors.join("\n"));
  process.exit(1);
}

// 应用阶段
for (const [file, src] of cache) {
  let out = src;
  for (const p of patches.filter((x) => x.file === file)) {
    out = out.replace(p.old, p.nw);
  }
  fs.writeFileSync(file, out);
  console.log("patched:", file);
}
console.log("OK —", patches.length, "patches applied");
