window.DB_ERRORS = [];

window.DBReportError = function (msg) {
  console.error(msg);
  window.DB_ERRORS.push(msg);
  const t = document.getElementById("toast");
  if (t) {
    t.textContent = "出错：" + msg;
    t.classList.remove("hidden");
  }
};

window.addEventListener("error", e => {
  window.DBReportError("JS错误: " + (e.message || e.error));
});
window.addEventListener("unhandledrejection", e => {
  window.DBReportError("Promise错误: " + (e.reason && e.reason.message || e.reason));
});

function loadScript(list, cb) {
  let i = 0;
  function next() {
    if (i >= list.length) { cb(false); return; }
    const s = document.createElement("script");
    s.src = list[i++];
    s.onload = () => cb(true);
    s.onerror = () => {
      window.DBReportError("脚本加载失败：" + s.src);
      next();
    };
    document.head.appendChild(s);
  }
  next();
}

window.addEventListener("DOMContentLoaded", () => {
  if (!window.DBMenu) {
    window.DBReportError("menu.js 没加载，检查路径");
    return;
  }

  try {
    DBMenu.init();
  } catch (e) {
    window.DBReportError("菜单初始化失败：" + e.message);
  }

  loadScript([
    "https://cdn.jsdelivr.net/npm/three@0.150.1/build/three.min.js",
    "https://unpkg.com/three@0.150.1/build/three.min.js"
  ], ok => {
    if (!ok || !window.THREE) {
      window.DBReportError("Three.js 加载失败，开 VPN 再试");
    }
  });

  loadScript([
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",
    "https://unpkg.com/@supabase/supabase-js@2"
  ], ok => {
    if (!ok || !window.supabase) {
      console.warn("Supabase 未加载，联机会不可用");
    }
  });
});

window.DBOnNetMessage = function (msg) {
  if (msg.type === "chat" && window.DBChat) {
    DBChat.append(msg.data.name + ": " + msg.data.text);
  }
};
