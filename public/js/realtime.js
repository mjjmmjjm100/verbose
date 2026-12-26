window.DBRealtime = {
  client: null,
  channel: null,
  myId: Math.floor(Math.random() * 1000000),
  connected: false,

  init() {
    if (!window.supabase) {
      window.DBToast && DBToast("Supabase 脚本未加载，可能被网络挡了");
      return false;
    }
    this.client = window.supabase.createClient(DB_CONFIG.SUPABASE_URL, DB_CONFIG.SUPABASE_KEY);
    return true;
  },

  connect(roomCode, cb) {
    if (!this.init()) return;
    if (this.channel) {
      try { this.client.removeChannel(this.channel); } catch (e) {}
      this.channel = null;
    }

    this.channel = this.client.channel("dollbox-" + roomCode, {
      config: { broadcast: { self: false } }
    });

    this.channel.on("broadcast", { event: "msg" }, payload => {
      const msg = payload.payload;
      if (!msg || msg.id === this.myId) return;
      if (window.DBOnNetMessage) DBOnNetMessage(msg);
    });

    this.channel.subscribe(status => {
      if (status === "SUBSCRIBED") {
        this.connected = true;
        cb && cb(true);
      } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        cb && cb(false, status);
      }
    });
  },

  send(type, data) {
    if (!this.connected || !this.channel) return;
    try {
      this.channel.send({
        type: "broadcast",
        event: "msg",
        payload: { id: this.myId, type, data }
      });
    } catch (e) {}
  },

  close() {
    if (this.channel && this.client) {
      try { this.client.removeChannel(this.channel); } catch (e) {}
    }
    this.channel = null;
    this.connected = false;
  }
};
