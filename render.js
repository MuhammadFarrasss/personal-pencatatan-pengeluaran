window.ExpenseRenderer = {
    chart: null,
  elements: {
    weekLabel: document.getElementById("week-label"),
    totalExpense: document.getElementById("total-expense"),
    budgetDisplay: document.getElementById("budget-display"),
    remainingBudget: document.getElementById("remaining-budget"),
    budgetPercent: document.getElementById("budget-percent"),
    budgetProgress: document.getElementById("budget-progress"),
    budgetWarning: document.getElementById("budget-warning"),
    categorySummary: document.getElementById("category-summary"),
    transactionList: document.getElementById("transaction-list"),
    transactionCount: document.getElementById("transaction-count"),
    historyList: document.getElementById("history-list"),
    expenseChart: document.getElementById("expenseChart")

    
  },

  getTotal(transactions) {
    return transactions.reduce((total, transaction) => total + transaction.amount, 0);
  },

  getCurrentWeekTransactions(transactions) {
    const currentWeekKey = ExpenseHelpers.getWeekKey();

    return transactions
      .filter((transaction) => {
        return ExpenseHelpers.getWeekKey(
          new Date(`${transaction.date}T00:00:00`)
        ) === currentWeekKey;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  renderCategorySummary(transactions, totalExpense) {
    if (!transactions.length) {
      this.elements.categorySummary.innerHTML =
        '<p class="text-sm text-slate-500">Belum ada pengeluaran minggu ini.</p>';
      return;
    }

    const totals = {};

    transactions.forEach((transaction) => {
      totals[transaction.category] =
        (totals[transaction.category] || 0) + transaction.amount;
    });

    this.elements.categorySummary.innerHTML = Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .map(([category, total]) => {
        const percentage = Math.round((total / totalExpense) * 100);

        return `
          <div class="mb-3 last:mb-0">
            <div class="mb-1 flex justify-between gap-3 text-sm">
              <span class="truncate font-medium">${ExpenseHelpers.escapeHtml(category)}</span>
              <span class="shrink-0 text-slate-600">${ExpenseHelpers.formatRupiah(total)}</span>
            </div>
            <div class="h-2 overflow-hidden rounded-full bg-slate-100">
              <div class="category-bar h-full rounded-full bg-emerald-500"
                style="width: ${percentage}%"></div>
            </div>
          </div>
        `;
      })
      .join("");
  },

  renderTransactions(transactions, onDelete) {
    this.elements.transactionCount.textContent = `${transactions.length} transaksi`;

    if (!transactions.length) {
      this.elements.transactionList.innerHTML = `
        <p class="rounded-2xl bg-white p-5 text-sm text-slate-500 shadow-sm">
          Belum ada transaksi minggu ini.
        </p>
      `;
      return;
    }

    this.elements.transactionList.innerHTML = transactions
      .map((transaction) => {
        return `
          <article class="transaction-item rounded-2xl bg-white p-4 shadow-sm">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="truncate font-semibold">${ExpenseHelpers.escapeHtml(transaction.category)}</p>
                <p class="mt-1 text-sm text-slate-500">
                  ${ExpenseHelpers.escapeHtml(transaction.note || "Tanpa catatan")}
                </p>
                <p class="mt-2 text-xs text-slate-400">
                  ${ExpenseHelpers.formatDate(transaction.date)}
                </p>
              </div>

              <div class="shrink-0 text-right">
                <p class="font-bold">${ExpenseHelpers.formatRupiah(transaction.amount)}</p>
                <button type="button" data-id="${transaction.id}"
                  class="delete-button mt-2 text-sm font-medium text-red-500">
                  Hapus
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    document.querySelectorAll(".delete-button").forEach((button) => {
      button.addEventListener("click", () => onDelete(button.dataset.id));
    });
  },

  renderHistory(data) {
    const currentWeekKey = ExpenseHelpers.getWeekKey();
    const groupedWeeks = {};

    data.transactions.forEach((transaction) => {
      const weekKey = ExpenseHelpers.getWeekKey(
        new Date(`${transaction.date}T00:00:00`)
      );

      if (weekKey === currentWeekKey) return;

      if (!groupedWeeks[weekKey]) {
        groupedWeeks[weekKey] = [];
      }

      groupedWeeks[weekKey].push(transaction);
    });

    const history = Object.entries(groupedWeeks)
      .sort(([weekA], [weekB]) => new Date(weekB) - new Date(weekA));

    if (!history.length) {
      this.elements.historyList.innerHTML = `
        <p class="rounded-2xl bg-white p-5 text-sm text-slate-500 shadow-sm">
          Belum ada riwayat pengeluaran.
        </p>
      `;
      return;
    }

    this.elements.historyList.innerHTML = history
      .map(([weekKey, transactions]) => {
        const total = this.getTotal(transactions);
        const budget = data.budgets[weekKey] || 0;

        return `
          <article class="rounded-2xl bg-white p-4 shadow-sm">
            <div class="flex items-start justify-between gap-4">
              <div>
                <p class="font-semibold">${ExpenseHelpers.getWeekRangeLabel(weekKey)}</p>
                <p class="mt-1 text-sm text-slate-500">${transactions.length} transaksi</p>
                ${budget
                  ? `<p class="mt-1 text-xs text-slate-400">Anggaran: ${ExpenseHelpers.formatRupiah(budget)}</p>`
                  : ""}
              </div>
              <p class="shrink-0 font-bold">${ExpenseHelpers.formatRupiah(total)}</p>
            </div>
          </article>
        `;
      })
      .join("");
  },

  renderChart(transactions) {

    if (!this.elements.expenseChart) return;

    const totals = {};

    transactions.forEach(transaction => {

        totals[transaction.category] =
        (totals[transaction.category] || 0) +
        transaction.amount;

    });

    const labels = Object.keys(totals);

    const values = Object.values(totals);

    if (this.chart) {
        this.chart.destroy();
    }

    this.chart = new Chart(
        this.elements.expenseChart,
    {

        type: "pie",

        data: {

        labels,

        datasets: [{

        data: values,

        backgroundColor: [

                        "#10B981",
                        "#3B82F6",
                        "#F59E0B",
                        "#EF4444",
                        "#8B5CF6",
                        "#EC4899",
                        "#14B8A6",
                        "#F97316",
                        "#6366F1",
                        "#84CC16",
                        "#06B6D4",
                        "#A855F7",
                        "#64748B"

                    ]

                }]

            },

            options: {

                responsive: true,

                plugins: {

                    legend: {

                        position: "bottom"

                    }

                }

            }

        }

    );

},

  renderDashboard(data, onDelete) {
    const currentWeekKey = ExpenseHelpers.getWeekKey();
    const transactions = this.getCurrentWeekTransactions(data.transactions);
    const totalExpense = this.getTotal(transactions);
    const budget = data.budgets[currentWeekKey] || 0;
    const remaining = budget - totalExpense;
    const percentage = budget ? Math.round((totalExpense / budget) * 100) : 0;

    this.elements.weekLabel.textContent =
      `Minggu ${ExpenseHelpers.getWeekRangeLabel(currentWeekKey)}`;
    this.elements.totalExpense.textContent = ExpenseHelpers.formatRupiah(totalExpense);
    this.elements.budgetDisplay.textContent =
      budget ? ExpenseHelpers.formatRupiah(budget) : "Belum diatur";
    this.elements.remainingBudget.textContent =
      budget ? ExpenseHelpers.formatRupiah(remaining) : "-";
    this.elements.budgetPercent.textContent = `${percentage}%`;
    this.elements.budgetProgress.style.width = `${Math.min(percentage, 100)}%`;

    this.elements.budgetProgress.className =
      percentage >= 100
        ? "h-full rounded-full bg-red-400"
        : percentage >= 80
          ? "h-full rounded-full bg-amber-300"
          : "h-full rounded-full bg-white";

    this.elements.budgetWarning.classList.toggle(
      "hidden",
      !(budget > 0 && totalExpense > budget)
    );

    this.renderCategorySummary(transactions, totalExpense);
    this.renderChart(transactions);
    this.renderTransactions(transactions, onDelete);
    this.renderHistory(data);
  }
};