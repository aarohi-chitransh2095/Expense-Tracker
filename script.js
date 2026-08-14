// State Management
let transactions = JSON.parse(localStorage.getItem('codsoft_expenses')) || [];
let editModeId = null;
let currentCurrency = localStorage.getItem('codsoft_currency') || '$';

// Elements
const form = document.getElementById('transactionForm');
const titleInput = document.getElementById('title');
const amountInput = document.getElementById('amount');
const typeInput = document.getElementById('type');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');

const totalBalanceEl = document.getElementById('totalBalance');
const totalIncomeEl = document.getElementById('totalIncome');
const totalExpenseEl = document.getElementById('totalExpense');
const transactionListEl = document.getElementById('transactionList');
const filterCategoryEl = document.getElementById('filterCategory');
const currencySelect = document.getElementById('currencySymbol');

const themeToggleBtn = document.getElementById('themeToggle');
const cancelBtn = document.getElementById('cancelBtn');
const formTitle = document.getElementById('formTitle');
const saveBtn = document.getElementById('saveBtn');

// Categories Configuration
const categoriesConfig = {
    income: [
        { name: 'Salary', icon: 'fa-money-bill-wave' },
        { name: 'Freelance', icon: 'fa-laptop-code' },
        { name: 'Investments', icon: 'fa-chart-line' },
        { name: 'Business', icon: 'fa-briefcase' },
        { name: 'Other Income', icon: 'fa-wallet' }
    ],
    expense: [
        { name: 'Food & Dining', icon: 'fa-utensils' },
        { name: 'Shopping', icon: 'fa-bag-shopping' },
        { name: 'Rent & Housing', icon: 'fa-house' },
        { name: 'Utilities & Bills', icon: 'fa-file-invoice-dollar' },
        { name: 'Entertainment', icon: 'fa-film' },
        { name: 'Travel & Petrol', icon: 'fa-car' },
        { name: 'Health & Medical', icon: 'fa-heart-pulse' },
        { name: 'Education', icon: 'fa-graduation-cap' },
        { name: 'Other Expense', icon: 'fa-box' }
    ]
};

// Default Date Init
dateInput.valueAsDate = new Date();
currencySelect.value = currentCurrency;

// Dynamic Categories Dropdown Populate
function updateCategoryDropdown() {
    const selectedType = typeInput.value;
    const availableCategories = categoriesConfig[selectedType];

    categoryInput.innerHTML = availableCategories
        .map(cat => `<option value="${cat.name}">${cat.name}</option>`)
        .join('');
}

// Populate Filter Dropdown
function updateFilterDropdown() {
    const allCategories = [...categoriesConfig.income, ...categoriesConfig.expense];
    filterCategoryEl.innerHTML = `<option value="All">All Categories</option>` + 
        allCategories.map(cat => `<option value="${cat.name}">${cat.name}</option>`).join('');
}

// Event Listeners
typeInput.addEventListener('change', updateCategoryDropdown);

currencySelect.addEventListener('change', (e) => {
    currentCurrency = e.target.value;
    localStorage.setItem('codsoft_currency', currentCurrency);
    updateAppUI();
});

themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.body.getAttribute('data-theme');
    if (currentTheme === 'dark') {
        document.body.removeAttribute('data-theme');
        themeToggleBtn.innerHTML = `<i class="fa-solid fa-moon"></i> <span>Dark Mode</span>`;
    } else {
        document.body.setAttribute('data-theme', 'dark');
        themeToggleBtn.innerHTML = `<i class="fa-solid fa-sun"></i> <span>Light Mode</span>`;
    }
});

// Form Submission
form.addEventListener('submit', (e) => {
    e.preventDefault();

    const transactionData = {
        id: editModeId || Date.now().toString(),
        title: titleInput.value.trim(),
        amount: parseFloat(amountInput.value),
        type: typeInput.value,
        category: categoryInput.value,
        date: dateInput.value
    };

    if (editModeId) {
        transactions = transactions.map(t => t.id === editModeId ? transactionData : t);
        resetForm();
    } else {
        transactions.unshift(transactionData);
    }

    saveToLocalStorage();
    updateAppUI();
    form.reset();
    dateInput.valueAsDate = new Date();
    updateCategoryDropdown();
});

function saveToLocalStorage() {
    localStorage.setItem('codsoft_expenses', JSON.stringify(transactions));
}

function updateAppUI() {
    renderTransactions();
    calculateSummary();
}

function calculateSummary() {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((acc, t) => acc + t.amount, 0);

    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => acc + t.amount, 0);

    const balance = income - expense;

    totalBalanceEl.textContent = `${currentCurrency}${balance.toFixed(2)}`;
    totalIncomeEl.textContent = `${currentCurrency}${income.toFixed(2)}`;
    totalExpenseEl.textContent = `${currentCurrency}${expense.toFixed(2)}`;
}

function renderTransactions() {
    const selectedCategory = filterCategoryEl.value;
    
    const filteredTransactions = transactions.filter(t => {
        return selectedCategory === 'All' || t.category === selectedCategory;
    });

    if (filteredTransactions.length === 0) {
        transactionListEl.innerHTML = `<div class="empty-msg">No transactions found. Add one above!</div>`;
        return;
    }

    const allCategories = [...categoriesConfig.income, ...categoriesConfig.expense];

    transactionListEl.innerHTML = filteredTransactions.map(t => {
        const catObj = allCategories.find(c => c.name === t.category);
        const iconClass = catObj ? catObj.icon : 'fa-receipt';

        return `
            <div class="transaction-item">
                <div class="item-details">
                    <div class="item-icon ${t.type === 'income' ? 'income-icon' : 'expense-icon'}">
                        <i class="fa-solid ${iconClass}"></i>
                    </div>
                    <div>
                        <div class="item-title">${escapeHTML(t.title)}</div>
                        <div class="item-sub">${t.category} • ${t.date}</div>
                    </div>
                </div>
                <div class="item-right">
                    <span class="item-amount ${t.type === 'income' ? 'income-text' : 'expense-text'}">
                        ${t.type === 'income' ? '+' : '-'}${currentCurrency}${t.amount.toFixed(2)}
                    </span>
                    <div class="action-btns">
                        <button class="action-btn" onclick="editTransaction('${t.id}')"><i class="fa-solid fa-pen-to-square"></i></button>
                        <button class="action-btn" onclick="deleteTransaction('${t.id}')"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

window.editTransaction = function(id) {
    const item = transactions.find(t => t.id === id);
    if (!item) return;

    editModeId = id;
    titleInput.value = item.title;
    amountInput.value = item.amount;
    typeInput.value = item.type;
    
    updateCategoryDropdown();
    categoryInput.value = item.category;
    dateInput.value = item.date;

    formTitle.textContent = "Edit Transaction";
    saveBtn.innerHTML = `<i class="fa-solid fa-check"></i> Update Transaction`;
    cancelBtn.style.display = "block";
};

cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    editModeId = null;
    form.reset();
    dateInput.valueAsDate = new Date();
    updateCategoryDropdown();
    formTitle.textContent = "Add Transaction";
    saveBtn.innerHTML = `<i class="fa-solid fa-plus"></i> Add Transaction`;
    cancelBtn.style.display = "none";
}

window.deleteTransaction = function(id) {
    transactions = transactions.filter(t => t.id !== id);
    saveToLocalStorage();
    updateAppUI();
    if (editModeId === id) resetForm();
};

filterCategoryEl.addEventListener('change', renderTransactions);

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// Init Setup
updateCategoryDropdown();
updateFilterDropdown();
updateAppUI();