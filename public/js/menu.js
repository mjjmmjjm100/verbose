window.DBToast = function (msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => t.classList.add("hidden"), 2200);
};

window.DBShowModal = function (title, text, btnText, onOk) {
  const old = document.getElementById("modal");
  if (old) old.remove();
  const div = document.createElement("div");
  div.id = "modal";
  div.className = "modal";
  div.innerHTML = `<div class="modal-box"><h3>${title}</h3><div>${text}</div><button id="modalOk">${btnText || "知道了"}</button></div>`;
  document.body.appendChild(div);
  document.getElementById("modalOk").onclick = () => {
    div.remove();
    onOk && onOk();
  };
};

window.DBMenu = {
  selectedMap: "town",

  init() {
    const mapList = document.getElementById("mapList");
    DBMaps.list.forEach(m => {
      const card = document.createElement("div");
      card.className = "map-card" + (m.id === this.selectedMap ? " active" : "");
      card.innerHTML = `<div class="map-thumb"></div><div>${m.name}</div>`;
      card.onclick = () => {
        this.selectedMap = m.id;
        document.querySelectorAll(".map-card").forEach(c => c.classList.remove("active"));
        card.classList.add("active");
        document.getElementById("mapDesc").textContent = m.desc;
      };
      mapList.appendChild(card);
    });
    document.getElementById("mapDesc").textContent = DBMaps.list[0].desc;

    document.getElementById("btnPlay").onclick = () => {
      document.getElementById("mapScreen").classList.remove("hidden");
    };
    document.getElementById("backMapBtn").onclick = () => {
      document.getElementById("mapScreen").classList.add("hidden");
    };
    document.getElementById("startMapBtn").onclick = () => {
      document.getElementById("mapScreen").classList.add("hidden");
      document.getElementById("menuScreen").classList.add("hidden");
      document.getElementById("hud").classList.remove("hidden");
      DBSandbox.start(this.selectedMap);
    };

    document.getElementById("btnCustom").onclick = () => DBShowModal("个性化", "后续做角色外观。");
    document.getElementById("btnWeapon").onclick = () => DBShowModal("武器", "1 空手 / 2 冲锋枪 / 3 手枪 / 4 人偶 / 5 工具枪");
    document.getElementById("btnWorkshop").onclick = () => DBShowModal("创意工坊", "未开放，需要多文件夹资源。");

    document.getElementById("btnMulti").onclick = () => {
      DBShowModal(
        "严重警告",
        "连接作者要搞额度的，这个月的额度给你，你弄完了就只能等下个月才能用联机了。<br><br>所以你要是给我额度搞完了，作者不会放过你，你听到了吗？",
        "我听到了，作者大大",
        () => {
          const a = document.createElement("div");
          a.id = "alert911";
          a.textContent = "你已进入911监控范围";
          document.body.appendChild(a);
          setTimeout(() => {
            a.remove();
            document.getElementById("menuScreen").classList.add("hidden");
            document.getElementById("multiScreen").classList.remove("hidden");
          }, 1000);
        }
      );
    };

    document.getElementById("backMultiBtn").onclick = () => {
      document.getElementById("multiScreen").classList.add("hidden");
      document.getElementById("menuScreen").classList.remove("hidden");
    };

    document.getElementById("qqAuthBtn").onclick = () => {
      DBShowModal("QQ邮箱已关闭", "这个居然也要耗费额度，所以作者关闭了，赶紧滚去用访客模式。");
    };

    document.getElementById("guestBtn").onclick = () => {
      const name = DBAuth.resetGuest();
      DBToast("已进入访客模式：" + name);
    };

    document.getElementById("createRoomBtn").onclick = () => {
      const code = Math.random().toString(36).slice(2, 7).toUpperCase();
      document.getElementById("multiTip").textContent = "房间码：" + code + "，正在连接...";
      DBRealtime.connect(code, ok => {
        if (ok) {
          document.getElementById("multiScreen").classList.add("hidden");
          document.getElementById("hud").classList.remove("hidden");
          document.getElementById("chatBox").classList.remove("hidden");
          DBToast("已创建房间 " + code);
        } else {
          document.getElementById("multiTip").textContent = "连接失败，开 VPN 再试";
        }
      });
    };

    document.getElementById("joinRoomBtn").onclick = () => {
      const code = prompt("输入房间码");
      if (!code) return;
      document.getElementById("multiTip").textContent = "正在加入 " + code + "...";
      DBRealtime.connect(code.toUpperCase(), ok => {
        if (ok) {
          document.getElementById("multiScreen").classList.add("hidden");
          document.getElementById("hud").classList.remove("hidden");
          document.getElementById("chatBox").classList.remove("hidden");
          DBToast("已加入房间 " + code);
        } else {
          document.getElementById("multiTip").textContent = "加入失败，开 VPN 再试";
        }
      });
    };

    document.getElementById("officialServerBtn").onclick = () => {
      document.getElementById("multiTip").textContent = "自由房间正在休眠，正在打开中...";
      DBRealtime.connect(DB_CONFIG.OFFICIAL_SERVER, ok => {
        if (ok) {
         
