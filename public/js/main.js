function loadScript(list, cb, fail) {
  let i = 0;
  function next() {
    if (i >= list.length) { fail && fail(); return; }
    const s = document.createElement("script");
    s.src = list[i++];
    s.onload = cb;
    s.onerror = next;
    document.head.appendChild(s);
  }
  next();
}

loadScript([
  "https://cdn.jsdelivr.net/npm/three@0.150.1/build/three.min.js",
  "https://unpkg.com/three@0.150.1/build/three.min.js"
], () => {
  loadScript([
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",
    "https://unpkg.com/@supabase/supabase-js@2"
  ], () => {
    DBMenu.init();
  }, () => {
    DBToast("Supabase 脚本加载失败，开 VPN 再试");
    DBMenu.init();
  });
}, () => {
  DBToast("Three.js 加载失败，检查网络");
});

window.DBOnNetMessage = function (msg) {
  if (msg.type === "chat") {
    DBChat.append(msg.data.name + ": " + msg.data.text);
  }
};
