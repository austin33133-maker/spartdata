(function () {
  "use strict";

  var path = location.pathname || "/";
  var isConsole =
    /^\/console\/(channel|user|setting|token|log|detail|midjourney|task|topup)(\/|$)/.test(path);
  if (!/^\/dashboard(\/|$)/.test(path) && !isConsole) return;

  document.documentElement.classList.add("spart-console-shell");

  function readUserId() {
    try {
      var raw = localStorage.getItem("user");
      if (raw) {
        var u = JSON.parse(raw);
        if (u && u.id != null) return String(u.id);
      }
    } catch (e) {
      /* ignore */
    }
    return "";
  }

  function patchApiHeaders(init) {
    init = init || {};
    if (init.credentials == null) init.credentials = "include";
    var h = init.headers instanceof Headers ? init.headers : new Headers(init.headers || {});
    if (!h.has("New-Api-User")) h.set("New-Api-User", userId);
    init.headers = h;
    return init;
  }

  var userId = readUserId();
  if (userId) {
    var nativeFetch = window.fetch;
    window.fetch = function (input, init) {
      init = init || {};
      var url = typeof input === "string" ? input : input && input.url ? input.url : "";
      if (url.indexOf("/api/") !== -1) {
        init = patchApiHeaders(init);
      }
      return nativeFetch.call(this, input, init);
    };

    var xhrOpen = XMLHttpRequest.prototype.open;
    var xhrSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (method, url) {
      this.__spartApiUrl = String(url || "");
      return xhrOpen.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function () {
      if ((this.__spartApiUrl || "").indexOf("/api/") !== -1) {
        try {
          this.setRequestHeader("New-Api-User", userId);
        } catch (e) {
          /* ignore duplicate */
        }
      }
      return xhrSend.apply(this, arguments);
    };
  }

  function t(ja, en, zh) {
    var lang = document.documentElement.lang || "ja";
    if (lang === "en") return en;
    if (lang === "zh-CN") return zh || ja;
    return ja;
  }

  function injectTopHint() {
    if (document.getElementById("spart-dash-top")) return;
    var bar = document.createElement("div");
    bar.id = "spart-dash-top";
    bar.innerHTML =
      '<a href="https://www.spartdata.com/">Spart Data</a>' +
      '<span class="spart-dash-top__hint">' +
      t("管理パネル", "Admin", "管理后台") +
      "</span>" +
      '<a class="spart-dash-top__chat" href="/">' +
      t("创作坞 →", "Studio →", "创作坞 →") +
      "</a>" +
      '<a class="spart-dash-top__chat" href="/console/channel">' +
      t("渠道 →", "Channels →", "渠道 →") +
      "</a>";
    document.body.prepend(bar);
  }

  if (document.body) injectTopHint();
  else document.addEventListener("DOMContentLoaded", injectTopHint);
})();
