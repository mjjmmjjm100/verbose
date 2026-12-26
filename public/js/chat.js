window.DBChat = {
  sendGuard: false,

  init() {
    const sendBtn = document.getElementById("chatSendBtn");
    const input = document.getElementById("chatInput");
    if (!sendBtn || !input) return;

    sendBtn.onclick = () => this.trySend();
    input.onkeydown = e => {
      if (e.key === "Enter") this.trySend();
    };
  },

  trySend() {
    const input = document.getElementById("chatInput");
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    if (!this.sendGuard) {
      this.sendGuard = true;
      DBShowModal(
        "省额度提醒",
        "聊天消息也走免费额度，别乱刷。刷爆了额度，作者不会放过你，下个月才能玩。<br><br>确定继续发？",
        "知道了，不乱发",
        () => {}
      );
      return;
    }

    input.value = "";
    const name = DBAuth.getGuest();
    DBRealtime.send("chat", { name, text });
    this.append(name + ": " + text);
  },

  append(line) {
    const log = document.getElementById("chatLog");
    if (!log) return;
    const div = document.createElement("div");
    div.textContent = line;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }
};
