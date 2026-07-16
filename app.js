const data = ExpenseStorage.load();

const budgetForm = document.getElementById("budget-form");
const budgetInput = document.getElementById("budget-input");
const editBudgetButton = document.getElementById("edit-budget-button");

const transactionForm = document.getElementById("transaction-form");
const amountInput = document.getElementById("amount-input");
const categoryInput = document.getElementById("category-input");
const noteInput = document.getElementById("note-input");
const dateInput = document.getElementById("date-input");
const transactionError = document.getElementById("transaction-error");

function refresh() {
  ExpenseStorage.save(data);
  ExpenseRenderer.renderDashboard(
    data,
    deleteTransaction
  );

}

function setDefaultDate() {
  dateInput.value = ExpenseHelpers.formatDateKey(new Date());
}

function createTransactionId() {
  if (window.crypto && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function deleteTransaction(id) {

  const transaction = data.transactions.find(
    item => item.id === id
  );

  if (!transaction) return;

  if (!window.confirm("Hapus transaksi ini?")) return;

  data.transactions = data.transactions.filter(
    item => item.id !== id
  );

  showToast("🗑️ Transaksi berhasil dihapus", "warning");

  refresh();

}

function formatAmountField(event) {
  event.target.value = ExpenseHelpers.formatNumberInput(event.target.value);
}

budgetInput.addEventListener("input", formatAmountField);
amountInput.addEventListener("input", formatAmountField);

budgetForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const budget = ExpenseHelpers.parseAmount(budgetInput.value);

  if (budget <= 0) {
    budgetInput.focus();
    showToast("❌ Masukkan anggaran yang valid", "error");
    return;
  }

  data.budgets[ExpenseHelpers.getWeekKey()] = budget;
  budgetInput.value = ExpenseHelpers.formatNumberInput(budget);

  showToast("💰 Anggaran berhasil disimpan", "success");

  refresh();
});

editBudgetButton.addEventListener("click", () => {
  const budget = data.budgets[ExpenseHelpers.getWeekKey()] || 0;

  budgetInput.value = budget
    ? ExpenseHelpers.formatNumberInput(budget)
    : "";

  budgetInput.focus();
});

transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const amount = ExpenseHelpers.parseAmount(amountInput.value);
  const category = categoryInput.value;
  const note = noteInput.value.trim();
  const date = dateInput.value;

  transactionError.classList.add("hidden");

  if (amount <= 0 || !category || !date) {
    transactionError.textContent = "Lengkapi nominal, kategori, dan tanggal.";
    transactionError.classList.remove("hidden");

    // Toast error
    showToast("❌ Lengkapi semua data!", "error");

    return;
  }

  data.transactions.push({
    id: createTransactionId(),
    amount,
    category,
    note,
    date,
    createdAt: new Date().toISOString()
  });

  // Toast sukses
  showToast("✅ Transaksi berhasil ditambahkan", "success");

  transactionForm.reset();
  setDefaultDate();
  refresh();
});

setDefaultDate();
ExpenseRenderer.renderDashboard(data, deleteTransaction);