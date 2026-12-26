window.DBChat = {
  sendGuard: false,

  init() {
    document.getElementById("chatSendBtn").onclick = () => this.trySend();
    document.getElementById("chatInput").onkeydown = e => {
      if (e.key === "Enter") this.trySend();
    };
  },

  trySend() {
    if (!this.sendGuard) {
      this.sendGuard = true;
      if (window.DBShowModal) {
        DBShowModal(
          "省额度提醒",
          "聊天消息也走免费额度，别乱刷。刷爆了额度，作者不会放过你，下个月才能玩。",
          "知道了，不乱发",
          () => {}
        );
      }
      return;
    }
    const input = document.getElementById("chatInput");
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    DBRealtime.send("chat", { name: DBAuth.getGuest(), text });
    this.append(DBAuth.getGuest() + ": " + text);
  },

  append(line) {
    const log = document.getElementById("chatLog");
    const div = document.createElement("div");
    div.textContent = line;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }
};
