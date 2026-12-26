window.DBToast = function (msg) {
  const t = document.getElementById("toast");
  if (!t) return;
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
  div.innerHTML =
    `<div class="modal-box"><h3>${title}</h3><div>${text}</div>` +
    `<button id="modalOk">${btnText || "知道了"}</button></div>`;
  document.body.appendChild(div);
  document.getElementById("modalOk").onclick = () => {
    div.remove();
    onOk && onOk();
  };
};

window.DBMenu = {
  selectedMap: "town",

  init() {
    const $ = id => document.getElementById(id);
    const mapList = $("mapList");
    mapList.innerHTML = "";

    DBMaps.list.forEach(m => {
      const card = document.createElement("div");
      card.className = "map-card" + (m.id === this.selectedMap ? " active" : "");
      card.innerHTML = `<div class="map-thumb"></div><div>${m.name}</div>`;
      card.onclick = () => {
        this.selectedMap = m.id;
        document.querySelectorAll(".map-card").forEach(c => c.classList.remove("active"));
        card.classList.add("active");
        $("mapDesc").textContent = m.desc;
      };
      mapList.appendChild(card);
    });
    $("mapDesc").textContent = DBMaps.list[0].desc;

    $("singleBtn").onclick = () => {
      $("mapScreen").classList.add("hidden");
      $("hud").classList.remove("hidden");
      DBSandbox.start(this.selectedMap);
    };

    $("multiBtn").onclick = () => {
      DBShowModal(
        "严重警告",
        "连接作者要搞额度的，这个月的额度给你，你弄完了就只能等下个月才能用联机
