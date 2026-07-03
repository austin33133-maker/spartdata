const PRESETS = {
  linear: {
    name: "Linear",
    tokens: { accent: [94, 106, 210], background: [11, 11, 15], surface: [22, 22, 26], text: [238, 238, 240] }
  },
  figma: {
    name: "Figma",
    tokens: { accent: [162, 89, 255], background: [30, 30, 30], surface: [44, 44, 44], text: [255, 255, 255] }
  },
  stripe: {
    name: "Stripe",
    tokens: { accent: [99, 91, 255], background: [246, 249, 252], surface: [255, 255, 255], text: [10, 37, 64] }
  },
  monocle: {
    name: "Monocle",
    tokens: { accent: [196, 92, 62], background: [244, 241, 234], surface: [255, 252, 247], text: [42, 42, 40] }
  },
  vercel: {
    name: "Vercel",
    tokens: { accent: [0, 112, 243], background: [0, 0, 0], surface: [17, 17, 17], text: [237, 237, 237] }
  },
  aesop: {
    name: "Aesop",
    tokens: { accent: [201, 169, 98], background: [26, 26, 24], surface: [37, 37, 34], text: [232, 230, 225] }
  },
  arena: {
    name: "Arena",
    tokens: { accent: [74, 144, 217], background: [250, 250, 250], surface: [255, 255, 255], text: [74, 74, 74] }
  },
  apple: {
    name: "Apple",
    tokens: { accent: [10, 132, 255], background: [28, 28, 30], surface: [44, 44, 46], text: [245, 245, 247] }
  },
  midnight: {
    name: "Midnight",
    tokens: { accent: [99, 102, 241], background: [15, 15, 18], surface: [24, 24, 27], text: [250, 250, 250] }
  },
  tokyo: {
    name: "Tokyo",
    tokens: { accent: [122, 162, 247], background: [26, 27, 38], surface: [22, 22, 30], text: [192, 202, 245] }
  },
  sakura: {
    name: "Sakura",
    tokens: { accent: [232, 121, 169], background: [255, 251, 252], surface: [255, 255, 255], text: [74, 48, 64] }
  },
  lavender: {
    name: "Lavender",
    tokens: { accent: [167, 139, 250], background: [12, 10, 20], surface: [22, 19, 32], text: [245, 243, 255] }
  },
  energy: {
    name: "Energy",
    tokens: { accent: [255, 45, 149], background: [26, 10, 46], surface: [45, 27, 78], text: [255, 255, 255] }
  }
};

const DEFAULT_THEME = "linear";

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function themeFromTokens(tokens) {
  const bg = tokens.background || [11, 11, 15];
  const surface = tokens.surface || bg;
  const accent = tokens.accent || [94, 106, 210];
  const text = tokens.text || (tokens.textPrimary ? hexToRgb(tokens.textPrimary) : [238, 238, 240]);
  return {
    colors: {
      frame: bg,
      frame_inactive: surface,
      background_tab: surface,
      background_tab_inactive: bg,
      toolbar: bg,
      toolbar_button_icon: text,
      tab_text: text,
      tab_background_text: text,
      bookmark_text: text,
      ntp_background: bg,
      ntp_text: text,
      button_background: accent,
      omnibox_background: surface,
      omnibox_text: text
    }
  };
}

async function setDevState(on, themeKey) {
  await chrome.storage.local.set({ devState: on, activeTheme: themeKey || DEFAULT_THEME });
}

async function applyActiveTheme() {
  const { activeTheme, customTheme, devState } = await chrome.storage.local.get([
    "activeTheme", "customTheme", "devState"
  ]);
  if (devState === false) {
    await chrome.theme.reset();
    return;
  }
  const key = activeTheme || DEFAULT_THEME;
  if (key === "custom" && customTheme?.tokens) {
    const t = customTheme.tokens;
    await chrome.theme.update(themeFromTokens({
      background: hexToRgb(t.background),
      surface: hexToRgb(t.surface || t.background),
      accent: hexToRgb(t.accent),
      textPrimary: t.textPrimary
    }));
    return;
  }
  const preset = PRESETS[key] || PRESETS[DEFAULT_THEME];
  await chrome.theme.update(themeFromTokens(preset.tokens));
}

chrome.runtime.onInstalled.addListener(async () => {
  await setDevState(true, DEFAULT_THEME);
  applyActiveTheme();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && (changes.activeTheme || changes.customTheme || changes.devState)) {
    applyActiveTheme();
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === "SET_THEME") {
    setDevState(true, msg.key).then(() => {
      applyActiveTheme();
      sendResponse({ ok: true, devState: true, theme: msg.key });
    });
    return true;
  }
  if (msg.type === "GET_THEMES") {
    sendResponse({
      default: DEFAULT_THEME,
      presets: Object.entries(PRESETS).map(([id, p]) => ({ id, name: p.name }))
    });
    return true;
  }
  if (msg.type === "EXIT_DEV_STATE") {
    setDevState(false).then(() => {
      chrome.theme.reset();
      sendResponse({ ok: true, devState: false });
    });
    return true;
  }
  if (msg.type === "SET_CUSTOM") {
    chrome.storage.local.set({ devState: true, activeTheme: "custom", customTheme: msg.theme }).then(() => {
      applyActiveTheme();
      sendResponse({ ok: true });
    });
    return true;
  }
});
