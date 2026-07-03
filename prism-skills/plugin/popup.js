const AI_USER = {
  energy: { name: "Energy", swatch: "linear-gradient(90deg,#FF2D95,#00D4FF,#9B5DE5)" }
};

const DESIGNER = {
  linear: { name: "Linear", swatch: "linear-gradient(90deg,#5E6AD2,#7885DB)" },
  figma: { name: "Figma", swatch: "linear-gradient(90deg,#A259FF,#1E1E1E)" },
  stripe: { name: "Stripe", swatch: "linear-gradient(90deg,#635BFF,#F6F9FC)" },
  monocle: { name: "Monocle", swatch: "linear-gradient(90deg,#C45C3E,#F4F1EA)" },
  vercel: { name: "Vercel", swatch: "linear-gradient(90deg,#0070F3,#000000)" },
  aesop: { name: "Aesop", swatch: "linear-gradient(90deg,#C9A962,#1A1A18)" },
  arena: { name: "Arena", swatch: "linear-gradient(90deg,#4A90D9,#FAFAFA)" },
  apple: { name: "Apple", swatch: "linear-gradient(90deg,#0A84FF,#1C1C1E)" }
};

const CLASSIC = {
  midnight: { name: "Midnight", swatch: "#6366F1" },
  tokyo: { name: "Tokyo", swatch: "#7AA2F7" },
  sakura: { name: "Sakura", swatch: "#E879A9" },
  lavender: { name: "Lavender", swatch: "#A78BFA" }
};

function makeBtn(id, meta, container) {
  const btn = document.createElement("button");
  btn.dataset.theme = id;
  btn.innerHTML = `<span class="swatch" style="background:${meta.swatch}"></span>${meta.name}`;
  btn.addEventListener("click", async () => {
    document.querySelectorAll("button[data-theme]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    await chrome.runtime.sendMessage({ type: "SET_THEME", key: id });
  });
  container.appendChild(btn);
  return btn;
}

async function init() {
  const { activeTheme } = await chrome.storage.local.get("activeTheme");
  const aEl = document.getElementById("aiThemes");
  const dEl = document.getElementById("designerThemes");
  const cEl = document.getElementById("classicThemes");
  Object.entries(AI_USER).forEach(([id, m]) => {
    const b = makeBtn(id, m, aEl);
    if (id === activeTheme) b.classList.add("active");
  });
  Object.entries(DESIGNER).forEach(([id, m]) => {
    const b = makeBtn(id, m, dEl);
    if (id === (activeTheme || "linear")) b.classList.add("active");
  });
  Object.entries(CLASSIC).forEach(([id, m]) => {
    const b = makeBtn(id, m, cEl);
    if (id === activeTheme) b.classList.add("active");
  });
  document.getElementById("reset").addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "EXIT_DEV_STATE" });
  });
}
init();
