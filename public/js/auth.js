window.DBAuth = {
  guestName() {
    const n = Math.floor(Math.random() * 1000) + 1;
    return "访客" + String(n).padStart(3, "0");
  },
  getGuest() {
    let name = localStorage.getItem("db_guest_name");
    if (!name) {
      name = this.guestName();
      localStorage.setItem("db_guest_name", name);
    }
    return name;
  },
  resetGuest() {
    const name = this.guestName();
    localStorage.setItem("db_guest_name", name);
    return name;
  }
};
