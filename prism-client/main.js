const { app, BrowserWindow, ipcMain, shell } = require("electron");
const path = require("path");
const fs = require("fs");
const { execFile, spawn } = require("child_process");
const { promisify } = require("util");

const execFileAsync = promisify(execFile);

function bundleRoot() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "bundle");
  }
  return path.join(__dirname, "bundle");
}

function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirSync(s, d);
    else fs.copyFileSync(s, d);
  }
}

function findClawChrom() {
  const candidates = [
    path.join(process.env.LOCALAPPDATA || "", "ClawChrom", "ClawChrom.exe"),
    path.join(process.env.PROGRAMFILES || "", "Google", "Chrome", "Application", "chrome.exe"),
    path.join(process.env["PROGRAMFILES(X86)"] || "", "Google", "Chrome", "Application", "chrome.exe"),
    path.join(process.env.PROGRAMFILES || "", "Microsoft", "Edge", "Application", "msedge.exe"),
  ];
  return candidates.find((p) => p && fs.existsSync(p)) || null;
}

function generateIcons(pluginDir) {
  const iconDir = path.join(pluginDir, "icons");
  fs.mkdirSync(iconDir, { recursive: true });
  const sizes = [16, 48, 128];
  const script = `
Add-Type -AssemblyName System.Drawing
$sizes = @(16,48,128)
foreach ($size in $sizes) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::FromArgb(99, 102, 241))
  $bmp.Save('${iconDir.replace(/\\/g, "\\\\")}\\icon' + $size + '.png', [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
`;
  return execFileAsync("powershell.exe", ["-NoProfile", "-Command", script], { windowsHide: true });
}

async function installPlugin() {
  const src = path.join(bundleRoot(), "plugin");
  const dest = path.join(process.env.LOCALAPPDATA || "", "PrismBrowser", "plugin");
  if (!fs.existsSync(src)) throw new Error("Plugin bundle missing");
  if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true, force: true });
  copyDirSync(src, dest);
  await generateIcons(dest);
  return dest;
}

async function installSkill() {
  const src = path.join(bundleRoot(), "skill");
  const dest = path.join(process.env.USERPROFILE || "", ".cursor", "skills", "prism-browser");
  if (!fs.existsSync(src)) throw new Error("Skill bundle missing");
  if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true, force: true });
  copyDirSync(src, dest);
  return dest;
}

function getStatus() {
  const pluginPath = path.join(process.env.LOCALAPPDATA || "", "PrismBrowser", "plugin");
  const skillPath = path.join(process.env.USERPROFILE || "", ".cursor", "skills", "prism-browser");
  const claw = findClawChrom();
  return {
    pluginInstalled: fs.existsSync(path.join(pluginPath, "manifest.json")),
    skillInstalled: fs.existsSync(path.join(skillPath, "SKILL.md")),
    pluginPath,
    skillPath,
    clawChrom: claw,
    clawFound: !!claw,
  };
}

function createWindow() {
  const win = new BrowserWindow({
    width: 520,
    height: 640,
    resizable: false,
    title: "Prism Dev State",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile(path.join(__dirname, "renderer", "index.html"));
}

ipcMain.handle("get-status", () => getStatus());

ipcMain.handle("install-plugin", async () => {
  const dest = await installPlugin();
  return { ok: true, path: dest };
});

ipcMain.handle("install-skill", async () => {
  const dest = await installSkill();
  return { ok: true, path: dest };
});

ipcMain.handle("install-all", async () => {
  const pluginPath = await installPlugin();
  const skillPath = await installSkill();
  return { ok: true, pluginPath, skillPath };
});

ipcMain.handle("open-extensions", () => {
  const claw = findClawChrom();
  if (!claw) throw new Error("Claw Chrom / Chrome not found");
  spawn(claw, ["chrome://extensions"], { detached: true, stdio: "ignore" }).unref();
  return { ok: true };
});

ipcMain.handle("open-plugin-folder", () => {
  const p = path.join(process.env.LOCALAPPDATA || "", "PrismBrowser", "plugin");
  shell.openPath(p);
  return { ok: true };
});

ipcMain.handle("open-external", (_e, url) => {
  shell.openExternal(url);
  return { ok: true };
});

app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());
