window.WS_PUBLIC_MODE = true;
/* Unified Lightweight Top Shell & Folder Docs/Tables Drawer (Zero HTML duplication) */
(function () {
  var IS_PUBLIC = !!window.WS_PUBLIC_MODE;
  var scriptEl = document.currentScript || document.querySelector('script[src*="shell.js"]');
  var WS_BASE = "";
  if (scriptEl && scriptEl.src) {
    WS_BASE = scriptEl.src.replace(/\/_engine\/shell\.js(?:\?.*)?$/, "");
  }
  if (window.self !== window.top) {
    // Inside a multi-tab board.html container: hide redundant legacy back buttons
    document.addEventListener("DOMContentLoaded", function () {
      document.querySelectorAll(".industry-shell, a[href*='工作站.html'], a[href*='总看板.html']").forEach(function (el) {
        if (el.classList.contains("industry-shell")) el.style.display = "none";
      });
    });
    return;
  }
  if (document.getElementById("ws-unified-shell")) return;

  function initShell() {
    var bar = document.createElement("div");
    bar.id = "ws-unified-shell";
    bar.innerHTML = [
      '<style>',
      '#ws-unified-shell{position:sticky;top:0;z-index:9999;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 22px;background:#ffffff;border-bottom:1px solid #dde3e8;box-shadow:0 1px 3px rgba(15,35,55,.05);font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif;color:#1b2e3f}',
      '#ws-unified-shell .ws-brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:14px;color:#0f5f54;text-decoration:none}',
      '#ws-unified-shell .ws-nav{display:flex;align-items:center;gap:4px;flex-wrap:wrap}',
      '#ws-unified-shell .ws-link{padding:5px 11px;border-radius:6px;color:#475b6d;text-decoration:none;font-weight:600;transition:all .15s}',
      '#ws-unified-shell .ws-link:hover{background:#eef6f4;color:#0f5f54}',
      '#ws-unified-shell .ws-btn{padding:5px 12px;border-radius:7px;border:1px solid #bdd9d3;background:#f1f9f7;color:#0f5f54;font-weight:700;cursor:pointer;font-size:12.5px}',
      '#ws-unified-shell .ws-btn:hover{background:#0f5f54;color:#fff}',
      '#ws-folder-drawer{position:fixed;top:0;right:-520px;width:min(500px,94vw);height:100vh;background:#fff;border-left:1px solid #d7e0e6;box-shadow:-8px 0 28px rgba(15,35,55,.12);z-index:10001;transition:right .22s ease;display:flex;flex-direction:column;font:13.5px/1.6 "Microsoft YaHei",sans-serif;color:#1b2e3f}',
      '#ws-folder-drawer.open{right:0}',
      '#ws-folder-drawer header{padding:14px 18px;border-bottom:1px solid #e5ecef;display:flex;justify-content:space-between;align-items:center;background:#f8fafb}',
      '#ws-folder-drawer .drawer-body{padding:16px 18px;overflow-y:auto;flex:1}',
      '#ws-folder-drawer .f-item{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;border:1px solid #e7edf0;border-radius:7px;margin-bottom:7px;background:#fcfdfe}',
      '#ws-folder-drawer .f-item a{color:#0f5f54;font-weight:600;text-decoration:none;word-break:break-all}',
      '#ws-folder-drawer .f-item a:hover{text-decoration:underline}',
      '#ws-folder-drawer .f-tag{font-size:11px;padding:2px 7px;border-radius:4px;background:#eef3f7;color:#52677a;white-space:nowrap}',
      '#ws-doc-modal{width:min(920px,95vw);max-height:88vh;border:1px solid #d5dfe5;border-radius:12px;padding:0;box-shadow:0 16px 48px rgba(0,0,0,.18);color:#1b2e3f}',
      '#ws-doc-modal::backdrop{background:rgba(20,35,50,.38)}',
      '</style>',
      '<div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">',
      '  <a class="ws-brand" href="' + WS_BASE + '/工作站.html"><img src="' + WS_BASE + '/_engine/icon.svg" alt="" style="width:22px;height:22px;border-radius:5px;display:block"><span>投研工作站</span></a>',
      '  <nav class="ws-nav">',
      '    <a class="ws-link" href="' + WS_BASE + '/工作站.html#industries">行业看板</a>',
      '    <a class="ws-link" href="' + WS_BASE + '/工作站.html#companies">公司库</a>',
      '    <a class="ws-link" href="' + WS_BASE + '/工作站.html#reports">研究报告</a>',
      '    <a class="ws-link" href="' + WS_BASE + '/工作站.html#market">行情/技术</a>',
      '    <a class="ws-link" href="' + WS_BASE + '/工作站.html#search">🔍 检索</a>',
      (IS_PUBLIC ? '' : '    <a class="ws-link" href="' + WS_BASE + '/_engine/review.html" style="color:#b45309;background:#fffbeb;border:1px solid #fde68a">📥 新资料审核台</a>'),
      '  </nav>',
      '</div>',
      (IS_PUBLIC ? '<div><span style="font-size:12px;color:#697b8c;font-weight:600">线上公开精选版</span></div>' : '<div style="display:flex;align-items:center;gap:8px"><button class="ws-btn" id="ws-open-drawer-btn" type="button">📂 本夹资料与表格</button></div>')
    ].join("");

    var oldShell = document.querySelector(".industry-shell");
    if (oldShell) oldShell.style.display = "none";
    document.body.insertBefore(bar, document.body.firstChild);
    if (IS_PUBLIC) return;

    var drawer = document.createElement("aside");
    drawer.id = "ws-folder-drawer";
    drawer.innerHTML = [
      '<header><strong>📂 当前目录关联资料与底表</strong><button type="button" id="ws-close-drawer" style="border:1px solid #d0dae0;background:#fff;border-radius:6px;padding:4px 10px;cursor:pointer">关闭 ✕</button></header>',
      '<div class="drawer-body" id="ws-drawer-content"><p style="color:#697b8c">正在读取同文件夹 docs/ 与 tables/…</p></div>'
    ].join("");
    document.body.appendChild(drawer);

    var modal = document.createElement("dialog");
    modal.id = "ws-doc-modal";
    modal.innerHTML = [
      '<div style="padding:14px 20px;border-bottom:1px solid #e4ecef;display:flex;justify-content:space-between;align-items:center;background:#f8fafb;position:sticky;top:0">',
      '  <strong id="ws-modal-title">原文预览</strong>',
      '  <button type="button" onclick="document.getElementById(\'ws-doc-modal\').close()" style="border:1px solid #cbd5e1;background:#fff;border-radius:6px;padding:4px 12px;cursor:pointer">关闭</button>',
      '</div>',
      '<pre id="ws-modal-body" style="margin:0;padding:20px;white-space:pre-wrap;word-break:break-word;font:14px/1.8 \'Microsoft YaHei\',sans-serif;max-height:74vh;overflow-y:auto;background:#fff"></pre>'
    ].join("");
    document.body.appendChild(modal);

    document.getElementById("ws-close-drawer").onclick = function () {
      drawer.classList.remove("open");
    };
    document.getElementById("ws-open-drawer-btn").onclick = function () {
      drawer.classList.toggle("open");
      if (drawer.classList.contains("open")) loadFolderAssets();
    };
  }

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  window.wsPreviewDoc = async function (url, title, lineHint) {
    var modal = document.getElementById("ws-doc-modal");
    var tEl = document.getElementById("ws-modal-title");
    var bEl = document.getElementById("ws-modal-body");
    tEl.textContent = title || decodeURIComponent(url.split("/").pop());
    bEl.textContent = "正在读取文档…";
    modal.showModal();
    try {
      var res = await fetch(url);
      if (!res.ok) throw new Error("HTTP " + res.status);
      var txt = await res.text();
      var lines = txt.split(/\r?\n/);
      var html = lines.map(function (ln, idx) {
        var n = idx + 1;
        var hl = lineHint && Math.abs(n - lineHint) <= 1;
        return '<div id="ws-ln-' + n + '" style="' + (hl ? 'background:#fef3c7;border-left:3px solid #d97706;padding-left:8px;' : '') + '"><span style="color:#94a3b8;user-select:none;display:inline-block;width:44px;font-size:12px">' + n + '</span>' + esc(ln) + '</div>';
      }).join("");
      bEl.innerHTML = html;
      if (lineHint) {
        var target = document.getElementById("ws-ln-" + lineHint);
        if (target) target.scrollIntoView({ block: "center" });
      }
    } catch (e) {
      bEl.innerHTML = '无法内联预览文本（可能为二进制文件），请 <a href="' + esc(url) + '" target="_blank">点击此处直接打开或下载 ↗</a>';
    }
  };

  async function loadFolderAssets() {
    var box = document.getElementById("ws-drawer-content");
    try {
      var res = await fetch("./data.json?t=" + Date.now());
      if (!res.ok) throw new Error("no local data.json");
      var d = await res.json();
      var docs = d.docs || [];
      var tables = d.tables || [];
      var html = "";
      html += '<h4 style="margin:0 0 10px;color:#0f5f54">📊 数据底表与模型 (' + tables.length + ')</h4>';
      if (!tables.length) html += '<p style="color:#8798a7;font-size:12.5px">本文件夹暂无 Excel/CSV 表格</p>';
      tables.forEach(function (t) {
        var href = "./" + t.path.split("/").map(encodeURIComponent).join("/");
        html += '<div class="f-item"><a href="' + href + '" download>📗 ' + esc(t.name) + '</a><span class="f-tag">' + esc(t.size_kb + " KB") + '</span></div>';
      });
      html += '<h4 style="margin:18px 0 10px;color:#0f5f54">📄 文字纪要与研究资料 (' + docs.length + ')</h4>';
      if (!docs.length) html += '<p style="color:#8798a7;font-size:12.5px">本文件夹暂无文字资料</p>';
      docs.forEach(function (doc) {
        var href = "./" + doc.path.split("/").map(encodeURIComponent).join("/");
        var isMdTxt = /\.(md|txt)$/i.test(doc.name);
        if (isMdTxt) {
          html += '<div class="f-item"><a href="javascript:void(0)" onclick="wsPreviewDoc(\'' + href.replace(/'/g, "\\'") + '\',\'' + esc(doc.name).replace(/'/g, "\\'") + '\')">📝 ' + esc(doc.name) + '</a><span class="f-tag">' + esc(doc.date || "阅读") + '</span></div>';
        } else {
          html += '<div class="f-item"><a href="' + href + '" target="_blank">📄 ' + esc(doc.name) + '</a><span class="f-tag">' + esc(doc.ext || "打开") + '</span></div>';
        }
      });
      box.innerHTML = html;
      var btn = document.getElementById("ws-open-drawer-btn");
      if (btn) btn.textContent = "📂 本夹资料 (" + docs.length + "文 · " + tables.length + "表)";
    } catch (e) {
      box.innerHTML = '<p style="color:#7b8b9a">当前页面未附带文件夹清单 data.json，可从 <a href="/工作站.html">工作站首页</a> 检索全部资料。</p>';
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initShell();
    if (!IS_PUBLIC) {
      // Pre-fetch count badge quietly
      fetch("./data.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (d && document.getElementById("ws-open-drawer-btn")) {
          document.getElementById("ws-open-drawer-btn").textContent = "📂 本夹资料 (" + (d.docs || []).length + "文 · " + (d.tables || []).length + "表)";
        }
      }).catch(function () {});
    }
    });
  } else {
    initShell();
  }
})();
