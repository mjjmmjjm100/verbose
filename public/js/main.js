window.DB_ERRORS = [];

window.DBReportError = function (msg) {
  console.error(msg);
  window.DB_ERRORS.push(msg);
  const t = document.getElementById("toast");
  if (t) {
    t.textContent = "出错：" + msg;
    t.classList.remove("hidden");
  } else {
    setTimeout(() => {
      const t2 = document.getElementById("toast");
      if (t2) {
        t2.textContent = "出错：" + msg;
        t2.classList.remove("hidden");
      }
    }, 300);
  }
};

window.addEventListener("error", e => {
  window.DBReportError("JS错误: " + (e.message || e.error));
});
window.addEventListener("unhandledrejection", e => {
  window.DBReportError("Promise错误: " + (e.reason && e.reason.message || e.reason));
});

function loadScript(list, cb, fail) {
  let i = 0;
  function next() {
    if (i >= list.length) { fail && fail(); return; }
    const s = document.createElement("script");
    s.src = list[i++];
    s.onload = cb;
    s.onerror = () => {
      window.DBReportError("脚本加载失败：" + s.src);
      next();
    };
    document.head.appendChild(s);
  }
  next();
}

function boot() {
  try {
    if (!window.DBMenu || !window.DBChat || !window.DBSandbox) {
      window.DBReportError("核心模块缺失，检查 js 文件是否齐全");
      return;
    }
    DBMenu.init();
  } catch (e) {
    window.DBReportError("初始化失败：" + e.message);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  loadScript([
    "https://cdn.jsdelivr.net/npm/three@0.150.1/build/three.min.js",
    "https://unpkg.com/three@0.150.1/build/three.min.js"
  ], () => {
    loadScript([
      "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",
      "https://unpkg.com/@supabase/supabase-js@2"
    ], () => {
      boot();
    }, () => {
      window.DBReportError("Supabase 脚本加载失败，开 VPN 再试");
      boot();
    });
  }, () => {
    window.DBReportError("Three.js 加载失败，检查网络");
    boot();
  });
});

window.DBOnNetMessage = function (msg) {
  if (msg.type === "chat") {
    DBChat.append(msg.data.name + ": " + msg.data.text);
  }
};
