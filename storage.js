window.ExpenseStorage = {
  key: "catatan_pengeluaran_pribadi",

  load() {
    const savedData = localStorage.getItem(this.key);

    if (!savedData) {
      return {
        budgets: {},
        transactions: []
      };
    }

    try {
      const data = JSON.parse(savedData);

      return {
        budgets: data.budgets || {},
        transactions: data.transactions || []
      };
    } catch {
      return {
        budgets: {},
        transactions: []
      };
    }
  },

  save(data) {
    localStorage.setItem(this.key, JSON.stringify(data));
  }
};