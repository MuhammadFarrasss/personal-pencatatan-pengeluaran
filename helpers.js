window.ExpenseHelpers = {
  formatRupiah(value) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(value);
  },

  formatNumberInput(value) {
    const amount = Number(String(value).replace(/\D/g, ""));
    return amount ? new Intl.NumberFormat("id-ID").format(amount) : "";
  },

  parseAmount(value) {
    return Number(String(value).replace(/\D/g, "")) || 0;
  },

  formatDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  },

  getMonday(date) {
    const result = new Date(date || new Date());
    const day = result.getDay();
    const difference = day === 0 ? -6 : 1 - day;

    result.setDate(result.getDate() + difference);
    result.setHours(0, 0, 0, 0);

    return result;
  },

  getWeekKey(date) {
    return this.formatDateKey(this.getMonday(date || new Date()));
  },

  getWeekRangeLabel(weekKey) {
    const monday = new Date(`${weekKey}T00:00:00`);
    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);

    const formatter = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

    return `${formatter.format(monday)} – ${formatter.format(sunday)}`;
  },

  formatDate(dateString) {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric"
    }).format(new Date(`${dateString}T00:00:00`));
  },

  escapeHtml(text) {
    const element = document.createElement("div");
    element.textContent = text || "";
    return element.innerHTML;
  }
};

function showToast(message, type = "success") {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.className =
        `fixed top-5 left-1/2 z-50 rounded-xl px-5 py-3 text-white shadow-xl transition-all duration-300 ${type}`;

    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);

}