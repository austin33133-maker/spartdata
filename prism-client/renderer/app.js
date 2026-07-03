const $ = (id) => document.getElementById(id);

function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2800);
}

function setPill(el, ok, yes, no) {
  el.textContent = ok ? yes : no;
  el.className = "pill " + (ok ? "ok" : "no");
}

async function refresh() {
  const s = await window.prism.getStatus();
  setPill($("stClaw"), s.clawFound, "已找到", "未找到");
  setPill($("stPlugin"), s.pluginInstalled, "是", "否");
  setPill($("stSkill"), s.skillInstalled, "是", "否");
  $("pluginPath").textContent = s.pluginPath;
}

async function run(label, fn) {
  try {
    toast(label + "...");
    await fn();
    toast(label + " 完成");
    await refresh();
  } catch (e) {
    toast("失败: " + (e.message || e));
  }
}

$("btnInstallAll").onclick = () => run("一键安装", () => window.prism.installAll());
$("btnInstallPlugin").onclick = () => run("Plugin 安装", () => window.prism.installPlugin());
$("btnInstallSkill").onclick = () => run("Skill 安装", () => window.prism.installSkill());
$("btnExtensions").onclick = () => run("打开扩展页", () => window.prism.openExtensions());
$("btnFolder").onclick = () => window.prism.openPluginFolder();

refresh();
