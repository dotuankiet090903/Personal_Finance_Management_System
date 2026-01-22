// Check authentication
requireAuth();

// Date Navigation Logic
let startDate = new Date();
let endDate = new Date();
endDate.setDate(endDate.getDate() + 1);


// Try to restore a previously saved range
const saved = loadOverviewDateRange();
if (saved) {
    startDate = saved.start;
    endDate = saved.end;
} else {
    saveOverviewDateRange(startDate, endDate)
}

let balanceChart, changesChart, incomeChart, expensesChart;
let categories = { expense: [], income: [] };

const formatDate = (date) => {
    const options = { month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
};

// Fetch User Profile
async function fetchUserProfile() {
    try {
        const res = await apiFetch('/api/me');
        if (res.ok) {
            const user = await res.json();
            NavAvatar.update(user);
        }
    } catch (err) {
        console.error('Error fetching user profile:', err);
    }
}

async function updateDashboard() {
    try {
        // 1. Fetch Total Balance (Wallet Balance)
        const resBalance = await apiFetch('/api/overview/total_balance');
        if (resBalance.ok) {
            const data = await resBalance.json();
            const el = document.getElementById('summaryWalletBalance');
            if (el) {
                const sign = data.total_balance >= 0 ? '+' : '';
                el.textContent = `${sign}${data.total_balance.toFixed(2)} USD`;
                el.className = `text-2xl font-bold mt-2 ${data.total_balance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`;
            }
        }

        const resPeriod = await apiFetch('/api/overview/total_period?start_date=' + startDate.toLocaleDateString('en-CA') + '&end_date=' + endDate.toLocaleDateString('en-CA'));
        if (resPeriod.ok) {
            const data = await resPeriod.json();
            const elPeriodChange = document.getElementById('summaryPeriodChange');
            if (elPeriodChange) {
                const sign = data.total_period_balance >= 0 ? '+' : '';
                elPeriodChange.textContent = `${sign}${data.total_period_balance.toFixed(2)} USD`;
                elPeriodChange.className = `text-2xl font-bold mt-2 ${data.total_period_balance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`;
            }

            const elPeriodIncome = document.getElementById('summaryPeriodIncome');
            if (elPeriodIncome) {
                elPeriodIncome.textContent = `+${data.total_period_income.toFixed(2)} USD`;
            }

            const elPeriodExpense = document.getElementById('summaryPeriodExpense');
            if (elPeriodExpense) {
                elPeriodExpense.textContent = `-${data.total_period_expense.toFixed(2)} USD`;
            }
        }

    } catch (err) {
        console.error('Error updating dashboard:', err);
    }
}

// Global variable to track current balance chart grouping
let currentBalanceGrouping = 'days';

// Function to update balance chart based on grouping (days, weeks, months)
async function updateBalanceChart(grouping = 'days') {
    try {
        const accountBalanceDate = document.getElementById('accountBalanceDate');
        if (accountBalanceDate) {
            accountBalanceDate.textContent = `${formatDate(startDate)}–${formatDate(endDate)}`;
        }

        // Fetch all transactions
        const resTransactions = await apiFetch('/api/transactions');
        if (!resTransactions.ok) return;

        const transactions = await resTransactions.json();

        // Filter transactions within the selected date range
        const rangeTransactions = transactions.filter(tx => {
            const txDate = new Date(tx.date);
            txDate.setHours(0, 0, 0, 0);
            return txDate >= startDate && txDate <= endDate;
        });

        // Get starting balance (all transactions before start date)
        let cumulativeBalance = 0;
        const previousTransactions = transactions.filter(tx => {
            const txDate = new Date(tx.date);
            txDate.setHours(0, 0, 0, 0);
            return txDate < startDate;
        });

        previousTransactions.forEach(tx => {
            if (tx.type.toLowerCase() === 'income') {
                cumulativeBalance += parseFloat(tx.amount);
            } else if (tx.type.toLowerCase() === 'expense') {
                cumulativeBalance -= parseFloat(tx.amount);
            }
        });

        const startingBalance = cumulativeBalance;
        let balanceData = [];
        let balanceLabels = [];

        if (grouping === 'days') {
            // Group by days - show ALL days between startDate and endDate
            const dailyData = {};

            // First, populate with transaction data
            rangeTransactions.forEach(tx => {
                const dateKey = tx.date; // Format: YYYY-MM-DD
                if (!dailyData[dateKey]) {
                    dailyData[dateKey] = { income: 0, expense: 0 };
                }

                if (tx.type.toLowerCase() === 'income') {
                    dailyData[dateKey].income += parseFloat(tx.amount);
                } else if (tx.type.toLowerCase() === 'expense') {
                    dailyData[dateKey].expense += parseFloat(tx.amount);
                }
            });

            // Generate ALL days between startDate and endDate
            const currentDate = new Date(startDate);
            const end = new Date(endDate);

            while (currentDate <= end) {
                const dateKey = currentDate.toLocaleDateString('en-CA'); // YYYY-MM-DD

                // If no transactions on this day, use 0 for income/expense
                if (!dailyData[dateKey]) {
                    dailyData[dateKey] = { income: 0, expense: 0 };
                }

                // Calculate balance for this day
                cumulativeBalance += dailyData[dateKey].income - dailyData[dateKey].expense;

                // Add to chart data
                balanceLabels.push(currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
                balanceData.push(cumulativeBalance);

                // Move to next day
                currentDate.setDate(currentDate.getDate() + 1);
            }

        } else if (grouping === 'weeks') {
            // Group by weeks - divide based on startDate and endDate
            const weeklyData = {};

            // Calculate week boundaries based on startDate
            const currentWeekStart = new Date(startDate);
            const end = new Date(endDate);

            while (currentWeekStart <= end) {
                const weekEnd = new Date(currentWeekStart);
                weekEnd.setDate(currentWeekStart.getDate() + 6);

                // Don't go past endDate
                const actualWeekEnd = weekEnd > end ? end : weekEnd;

                const weekKey = currentWeekStart.toLocaleDateString('en-CA');
                weeklyData[weekKey] = {
                    income: 0,
                    expense: 0,
                    weekStart: new Date(currentWeekStart),
                    weekEnd: new Date(actualWeekEnd)
                };

                // Move to next week
                currentWeekStart.setDate(currentWeekStart.getDate() + 7);
            }

            // Populate with transaction data
            rangeTransactions.forEach(tx => {
                const txDate = new Date(tx.date);
                txDate.setHours(0, 0, 0, 0);

                // Find which week this transaction belongs to
                for (const weekKey in weeklyData) {
                    const weekData = weeklyData[weekKey];
                    if (txDate >= weekData.weekStart && txDate <= weekData.weekEnd) {
                        if (tx.type.toLowerCase() === 'income') {
                            weekData.income += parseFloat(tx.amount);
                        } else if (tx.type.toLowerCase() === 'expense') {
                            weekData.expense += parseFloat(tx.amount);
                        }
                        break;
                    }
                }
            });

            // Sort and create chart data
            const sortedWeeks = Object.keys(weeklyData).sort();
            sortedWeeks.forEach(weekKey => {
                const weekData = weeklyData[weekKey];
                cumulativeBalance += weekData.income - weekData.expense;

                // Format label
                const startDay = weekData.weekStart.getDate();
                const endDay = weekData.weekEnd.getDate();
                const startMonth = weekData.weekStart.toLocaleDateString('en-US', { month: 'short' });
                const endMonth = weekData.weekEnd.toLocaleDateString('en-US', { month: 'short' });

                let label;
                // If same day, just show the single date
                if (startDay === endDay && startMonth === endMonth) {
                    label = `${startMonth} ${startDay}`;
                } else if (startMonth === endMonth) {
                    label = `${startMonth} ${startDay}–${endDay}`;
                } else {
                    label = `${startMonth} ${startDay}–${endMonth} ${endDay}`;
                }

                balanceLabels.push(label);
                balanceData.push(cumulativeBalance);
            });

        } else if (grouping === 'months') {
            // Group by months - divide based on startDate and endDate
            const monthlyData = {};

            const currentMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
            const endMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

            while (currentMonth <= endMonth) {
                const monthKey = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}`;
                monthlyData[monthKey] = {
                    income: 0,
                    expense: 0,
                    year: currentMonth.getFullYear(),
                    month: currentMonth.getMonth()
                };

                // Move to next month
                currentMonth.setMonth(currentMonth.getMonth() + 1);
            }

            // Populate with transaction data
            rangeTransactions.forEach(tx => {
                const txDate = new Date(tx.date);
                txDate.setHours(0, 0, 0, 0);

                const monthKey = `${txDate.getFullYear()}-${String(txDate.getMonth() + 1).padStart(2, '0')}`;

                if (monthlyData[monthKey]) {
                    if (tx.type.toLowerCase() === 'income') {
                        monthlyData[monthKey].income += parseFloat(tx.amount);
                    } else if (tx.type.toLowerCase() === 'expense') {
                        monthlyData[monthKey].expense += parseFloat(tx.amount);
                    }
                }
            });

            // Sort and create chart data
            const sortedMonths = Object.keys(monthlyData).sort();
            sortedMonths.forEach(monthKey => {
                const monthData = monthlyData[monthKey];
                cumulativeBalance += monthData.income - monthData.expense;

                // Format label as "Mon YYYY"
                const monthDate = new Date(monthData.year, monthData.month, 1);
                const label = monthDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

                balanceLabels.push(label);
                balanceData.push(cumulativeBalance);
            });
        }

        // Update Balance Chart
        if (balanceChart) {
            balanceChart.data.labels = balanceLabels.length > 0 ? balanceLabels : ['No data'];
            balanceChart.data.datasets[0].data = balanceData.length > 0 ? balanceData : [startingBalance];
            balanceChart.update();
        }

    } catch (err) {
        console.error('Error updating balance chart:', err);
    }
}

// Global variable to track current changes chart grouping
let currentChangesGrouping = 'days';

// Function to update changes chart based on grouping (days, weeks, months)
async function updateChangesChart(grouping = 'days') {
    try {

        const changesDate = document.getElementById('changesDate');
        if (changesDate) {
            const formatDate = (date) => {
                const options = { month: 'short', day: 'numeric' };
                return date.toLocaleDateString('en-US', options);
            };
            changesDate.textContent = `${formatDate(startDate)}–${formatDate(endDate)}`;
        }

        // Fetch all transactions
        const resTransactions = await apiFetch('/api/transactions');
        if (!resTransactions.ok) return;

        const transactions = await resTransactions.json();

        // Filter transactions within the selected date range
        const rangeTransactions = transactions.filter(tx => {
            const txDate = new Date(tx.date);
            txDate.setHours(0, 0, 0, 0); // Remove time part
            startDate.setHours(0, 0, 0, 0); // Remove time part
            endDate.setHours(0, 0, 0, 0); // Remove time part
            return txDate >= startDate && txDate <= endDate;
        });

        let incomeData = [];
        let expenseData = [];
        let labels = [];

        if (grouping === 'days') {
            // Group by days - show ALL days between startDate and endDate
            const dailyData = {};

            // First, populate with transaction data
            rangeTransactions.forEach(tx => {
                const dateKey = tx.date; // Format: YYYY-MM-DD
                if (!dailyData[dateKey]) {
                    dailyData[dateKey] = { income: 0, expense: 0 };
                }

                if (tx.type.toLowerCase() === 'income') {
                    dailyData[dateKey].income += parseFloat(tx.amount);
                } else if (tx.type.toLowerCase() === 'expense') {
                    dailyData[dateKey].expense += parseFloat(tx.amount);
                }
            });

            // Generate ALL days between startDate and endDate
            const currentDate = new Date(startDate);
            const end = new Date(endDate);

            while (currentDate <= end) {
                const dateKey = currentDate.toLocaleDateString('en-CA'); // YYYY-MM-DD

                // If no transactions on this day, use 0 for income/expense
                if (!dailyData[dateKey]) {
                    dailyData[dateKey] = { income: 0, expense: 0 };
                }

                // Add to chart data
                labels.push(currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
                incomeData.push(dailyData[dateKey].income);
                expenseData.push(dailyData[dateKey].expense);

                // Move to next day
                currentDate.setDate(currentDate.getDate() + 1);
            }

        } else if (grouping === 'weeks') {
            // Group by weeks - divide based on startDate and endDate
            const weeklyData = {};

            // Calculate week boundaries based on startDate
            const currentWeekStart = new Date(startDate);
            const end = new Date(endDate);

            while (currentWeekStart <= end) {
                const weekEnd = new Date(currentWeekStart);
                weekEnd.setDate(currentWeekStart.getDate() + 6);

                // Don't go past endDate
                const actualWeekEnd = weekEnd > end ? end : weekEnd;

                const weekKey = currentWeekStart.toLocaleDateString('en-CA');
                weeklyData[weekKey] = {
                    income: 0,
                    expense: 0,
                    weekStart: new Date(currentWeekStart),
                    weekEnd: new Date(actualWeekEnd)
                };

                // Move to next week
                currentWeekStart.setDate(currentWeekStart.getDate() + 7);
            }

            // Populate with transaction data
            rangeTransactions.forEach(tx => {
                const txDate = new Date(tx.date);
                txDate.setHours(0, 0, 0, 0);

                // Find which week this transaction belongs to
                for (const weekKey in weeklyData) {
                    const weekData = weeklyData[weekKey];
                    if (txDate >= weekData.weekStart && txDate <= weekData.weekEnd) {
                        if (tx.type.toLowerCase() === 'income') {
                            weekData.income += parseFloat(tx.amount);
                        } else if (tx.type.toLowerCase() === 'expense') {
                            weekData.expense += parseFloat(tx.amount);
                        }
                        break;
                    }
                }
            });

            // Sort and create chart data
            const sortedWeeks = Object.keys(weeklyData).sort();
            sortedWeeks.forEach(weekKey => {
                const weekData = weeklyData[weekKey];

                // Format label
                const startDay = weekData.weekStart.getDate();
                const endDay = weekData.weekEnd.getDate();
                const startMonth = weekData.weekStart.toLocaleDateString('en-US', { month: 'short' });
                const endMonth = weekData.weekEnd.toLocaleDateString('en-US', { month: 'short' });

                let label;
                // If same day, just show the single date
                if (startDay === endDay && startMonth === endMonth) {
                    label = `${startMonth} ${startDay}`;
                } else if (startMonth === endMonth) {
                    label = `${startMonth} ${startDay}–${endDay}`;
                } else {
                    label = `${startMonth} ${startDay}–${endMonth} ${endDay}`;
                }

                labels.push(label);
                incomeData.push(weekData.income);
                expenseData.push(weekData.expense);
            });

        } else if (grouping === 'months') {
            // Group by months - divide based on startDate and endDate
            const monthlyData = {};

            const currentMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
            const endMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

            while (currentMonth <= endMonth) {
                const monthKey = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}`;
                monthlyData[monthKey] = {
                    income: 0,
                    expense: 0,
                    year: currentMonth.getFullYear(),
                    month: currentMonth.getMonth()
                };

                // Move to next month
                currentMonth.setMonth(currentMonth.getMonth() + 1);
            }

            // Populate with transaction data
            rangeTransactions.forEach(tx => {
                const txDate = new Date(tx.date);
                txDate.setHours(0, 0, 0, 0);
                const monthKey = `${txDate.getFullYear()}-${String(txDate.getMonth() + 1).padStart(2, '0')}`;

                if (monthlyData[monthKey]) {
                    if (tx.type.toLowerCase() === 'income') {
                        monthlyData[monthKey].income += parseFloat(tx.amount);
                    } else if (tx.type.toLowerCase() === 'expense') {
                        monthlyData[monthKey].expense += parseFloat(tx.amount);
                    }
                }
            });

            // Sort and create chart data
            const sortedMonths = Object.keys(monthlyData).sort();
            sortedMonths.forEach(monthKey => {
                const monthData = monthlyData[monthKey];

                // Format label as "Mon YYYY"
                const monthDate = new Date(monthData.year, monthData.month, 1);
                const label = monthDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

                labels.push(label);
                incomeData.push(monthData.income);
                expenseData.push(monthData.expense);
            });
        }

        // Update Changes Chart
        if (changesChart) {
            changesChart.data.labels = labels.length > 0 ? labels : ['No data'];
            changesChart.data.datasets[0].data = incomeData.length > 0 ? incomeData : [0];
            changesChart.data.datasets[1].data = expenseData.length > 0 ? expenseData : [0];
            changesChart.update();
        }

    } catch (err) {
        console.error('Error updating changes chart:', err);
    }
}


// --- Initialization on DOM Load ---
document.addEventListener('DOMContentLoaded', async function () {
    console.log('DOM fully loaded and parsed');

    // Recurrence Selection
    let selectedRecurrence = 'Never';
    const btnRecurrenceSelect = document.getElementById('btnRecurrenceSelect');
    const recurrenceDropdown = document.getElementById('recurrenceDropdown');
    const recurrenceSelectedText = document.getElementById('recurrenceSelectedText');
    const recurrenceOptions = document.querySelectorAll('.recurrence-option');

    // Toggle recurrence dropdown
    btnRecurrenceSelect.addEventListener('click', (e) => {
        e.stopPropagation();
        recurrenceDropdown.classList.toggle('hidden');
        // Close category dropdown if open
        const categoryDropdown = document.getElementById('categoryDropdown');
        if (categoryDropdown && !categoryDropdown.classList.contains('hidden')) {
            categoryDropdown.classList.add('hidden');
        }
    });

    // Handle recurrence option selection
    recurrenceOptions.forEach(option => {
        option.addEventListener('click', (e) => {
            e.stopPropagation();
            const recurrence = option.getAttribute('data-recurrence');
            selectedRecurrence = recurrence;
            recurrenceSelectedText.textContent = recurrence;
            // Close dropdown
            recurrenceDropdown.classList.add('hidden');
        });
    });

    // Close recurrence dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!btnRecurrenceSelect.contains(e.target) && !recurrenceDropdown.contains(e.target)) {
            recurrenceDropdown.classList.add('hidden');
        }
    });

    // Reset recurrence when modal closes
    const btnCloseModalY = document.getElementById('btnCloseModalX');
    if (btnCloseModalY) {
        btnCloseModalY.addEventListener('click', () => {
            selectedRecurrence = 'Never';
            recurrenceSelectedText.textContent = 'Never';
        });
    }

    // --- User Dropdown Logic ---
    const userMenuButton = document.getElementById('userMenuButton');
    const userDropdown = document.getElementById('userDropdown');
    const logoutBtn = document.getElementById('logoutBtn');

    // Toggle dropdown
    if (userMenuButton && userDropdown) {
        userMenuButton.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle('hidden');
        });
    }

    // Close when clicking outside
    document.addEventListener('click', (e) => {
        if (userDropdown && !userDropdown.classList.contains('hidden')) {
            if (!userMenuButton.contains(e.target) && !userDropdown.contains(e.target)) {
                userDropdown.classList.add('hidden');
            }
        }
    });

    // Handle logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            removeOverviewDateRange()
            localStorage.removeItem('token');
            window.location.href = 'login.html';
        });
    }

    // --- Date Navigation Logic ---
    const dateRangeInput = document.getElementById('dateRangeInput');
    const btnPrevDate = document.getElementById('btnPrevDate');
    const btnNextDate = document.getElementById('btnNextDate');
    let datePickerInstance = null;

    function formatDate(date) {
        const options = { month: 'short', day: '2-digit', year: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    }

    function updateDateDisplay() {
        if (dateRangeInput) {
            dateRangeInput.value = `${formatDate(startDate)} – ${formatDate(endDate)}`;
        }
        if (datePickerInstance) {
            datePickerInstance.selectDate([startDate, endDate], { updateTime: false, silent: true });
        }
    }

    function adjustDate(days) {
        startDate.setDate(startDate.getDate() + days);
        endDate.setDate(endDate.getDate() + days);
        saveOverviewDateRange(startDate, endDate);
        updateDateDisplay();

        setTimeout(() => updateDashboard(), 100);
        setTimeout(() => updateBalanceButtonStates(), 100);
        setTimeout(() => updateBalanceChart(currentBalanceGrouping), 100);
        setTimeout(() => updateChangesButtonStates(), 100);
        setTimeout(() => updateChangesChart(currentChangesGrouping), 100);
        setTimeout(() => updatePeriodIncomeChart(), 100);
        setTimeout(() => updatePeriodExpensesChart(), 100);
    }

    if (btnPrevDate) {
        btnPrevDate.addEventListener('click', () => adjustDate(-1));
    }

    if (btnNextDate) {
        btnNextDate.addEventListener('click', () => adjustDate(1));
    }

    // Initial display update
    updateDateDisplay();

    // --- Transaction Modal Logic ---
    const modal = document.getElementById('transactionModal');
    const btnOpenModal = document.getElementById('btnOpenTransactionModal');
    const btnCategorySelect = document.getElementById('btnCategorySelect');
    const categoryDropdown = document.getElementById('categoryDropdown');
    const btnCloseModalX = document.getElementById('btnCloseModalX');

    // Toggle Modal
    if (btnOpenModal) {
        btnOpenModal.addEventListener('click', () => {
            console.log('Open modal clicked');
            modal.classList.remove('hidden');
        });
    }

    // Close on Backdrop Click
    if (modal) {
        modal.addEventListener('click', (e) => {
            const backdrop = modal.querySelector('.absolute.inset-0');
            if (e.target === backdrop) {
                modal.classList.add('hidden');
            }
        });
    }

    // Close on X Button Click
    if (btnCloseModalX) {
        btnCloseModalX.addEventListener('click', () => {
            modal.classList.add('hidden');
        });
    }

    // Toggle Category Dropdown
    if (btnCategorySelect) {
        btnCategorySelect.addEventListener('click', (e) => {
            console.log('Category select clicked');
            e.stopPropagation();
            categoryDropdown.classList.toggle('hidden');
        });
    }

    // Close Dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (categoryDropdown && !btnCategorySelect.contains(e.target) && !categoryDropdown.contains(e.target)) {
            categoryDropdown.classList.add('hidden');
        }
    });

    // --- Dynamic Category Loading ---
    const categoryList = document.getElementById('categoryList');
    const btnCatTypeExpense = document.getElementById('btnCatTypeExpense');
    const btnCatTypeIncome = document.getElementById('btnCatTypeIncome');
    const btnCatTypeTransfer = document.getElementById('btnCatTypeTransfer');

    // Style mapping for known categories


    async function fetchCategories() {
        try {
            const res = await apiFetch('/api/categories');

            if (!res.ok) throw new Error(`Failed to fetch categories: ${res.status} ${res.statusText}`);

            const data = await res.json();
            console.log('Fetched categories:', data);

            // Reset categories
            categories = { expense: [], income: [] };

            data.forEach(cat => {
                const categoryObj = {
                    id: cat.id,
                    name: cat.name,
                    color: cat.color,
                    icon: cat.icon
                };

                // Normalize type to lowercase to match our keys
                const type = cat.type.toLowerCase();
                if (categories[type]) {
                    categories[type].push(categoryObj);
                } else {
                    // Handle unexpected types if necessary, or just ignore
                    console.warn(`Unknown category type: ${type}`);
                }
            });

            // Initial render after fetch
            if (categoryDropdown) {
                renderCategories('expense');
            }

        } catch (err) {
            console.error('Error fetching categories:', err);
            // Fallback: show error in list
            if (categoryList) {
                categoryList.innerHTML = `<div class="p-4 text-center text-xs text-red-500">Error loading categories. <br> ${err.message}</div>`;
            }
        }
    }

    function renderCategories(type) {
        console.log('Rendering categories for:', type);
        if (!categoryList) {
            console.error('categoryList element not found!');
            return;
        }

        // Update Tab Styles
        const tabs = [
            { btn: btnCatTypeExpense, type: 'expense', activeClass: 'bg-rose-50 text-rose-600', inactiveClass: 'text-slate-500 hover:bg-slate-50' },
            { btn: btnCatTypeIncome, type: 'income', activeClass: 'bg-emerald-50 text-emerald-600', inactiveClass: 'text-slate-500 hover:bg-slate-50' },
        ];

        tabs.forEach(tab => {
            if (tab.btn) {
                if (tab.type === type) {
                    tab.btn.className = `flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${tab.activeClass}`;
                } else {
                    tab.btn.className = `flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${tab.inactiveClass}`;
                }
            } else {
                console.warn('Tab button not found for type:', tab.type);
            }
        });

        // Clear list
        categoryList.innerHTML = '';

        // Populate list
        if (categories[type] && categories[type].length > 0) {
            categories[type].forEach(cat => {
                const btn = document.createElement('button');
                btn.className = 'w-full flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg text-left group';
                btn.innerHTML = `
                    <div class="w-8 h-8 rounded-full text-[${cat.color}] flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            ${cat.icon}
                        </svg>
                    </div>
                    <span class="text-sm text-slate-600 font-medium">${cat.name}</span>
                `;

                // Add click handler for selection
                btn.addEventListener('click', () => {
                    const btnIconContainer = btnCategorySelect.querySelector('div');
                    const btnText = btnCategorySelect.querySelector('span.truncate');

                    btnIconContainer.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">${cat.icon}</svg>`;
                    btnIconContainer.className = `w-6 h-6 rounded-full text-[${cat.color}] flex items-center justify-center transition-colors`;

                    btnText.textContent = cat.name;
                    btnText.dataset.categoryId = cat.id; // Store ID for form submission
                    btnText.classList.remove('text-slate-400');
                    btnText.classList.add('text-slate-700');

                    categoryDropdown.classList.add('hidden');
                });

                categoryList.appendChild(btn);
            });
        } else {
            categoryList.innerHTML = '<div class="p-4 text-center text-xs text-slate-400">No categories found</div>';
        }
    }

    // Event Listeners for Tabs
    if (btnCatTypeExpense) btnCatTypeExpense.addEventListener('click', () => renderCategories('expense'));
    if (btnCatTypeIncome) btnCatTypeIncome.addEventListener('click', () => renderCategories('income'));
    if (btnCatTypeTransfer) btnCatTypeTransfer.addEventListener('click', () => renderCategories('transfer'));

    // --- Balance Chart Period Selection ---
    const btnBalanceDays = document.getElementById('btnBalanceDays');
    const btnBalanceWeeks = document.getElementById('btnBalanceWeeks');
    const btnBalanceMonths = document.getElementById('btnBalanceMonths');

    function updateBalanceButtonStates() {
        // Calculate days between startDate and endDate
        const daysDiff = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));

        // Enable/disable Weeks button (need at least 7 days)
        if (btnBalanceWeeks) {
            if (daysDiff < 7) {
                btnBalanceWeeks.disabled = true;
                btnBalanceWeeks.className = 'px-3 py-1.5 rounded-md text-slate-300 cursor-not-allowed transition-all';

                // If weeks was selected, switch to days
                if (currentBalanceGrouping === 'weeks') {
                    currentBalanceGrouping = 'days';
                    setActiveBalanceButton(btnBalanceDays);
                    updateBalanceChart('days');
                }
            } else {
                btnBalanceWeeks.disabled = false;
                // Restore proper styling based on whether it's active
                if (currentBalanceGrouping === 'weeks') {
                    btnBalanceWeeks.className = 'px-3 py-1.5 rounded-md bg-white shadow-sm text-emerald-600';
                } else {
                    btnBalanceWeeks.className = 'px-3 py-1.5 rounded-md text-slate-500 hover:bg-white hover:shadow-sm transition-all';
                }
            }
        }

        // Enable/disable Months button (need at least 30 days)
        if (btnBalanceMonths) {
            if (daysDiff < 30) {
                btnBalanceMonths.disabled = true;
                btnBalanceMonths.className = 'px-3 py-1.5 rounded-md text-slate-300 cursor-not-allowed transition-all';

                // If months was selected, switch to days
                if (currentBalanceGrouping === 'months') {
                    currentBalanceGrouping = 'days';
                    setActiveBalanceButton(btnBalanceDays);
                    updateBalanceChart('days');
                }
            } else {
                btnBalanceMonths.disabled = false;
                // Restore proper styling based on whether it's active
                if (currentBalanceGrouping === 'months') {
                    btnBalanceMonths.className = 'px-3 py-1.5 rounded-md bg-white shadow-sm text-emerald-600';
                } else {
                    btnBalanceMonths.className = 'px-3 py-1.5 rounded-md text-slate-500 hover:bg-white hover:shadow-sm transition-all';
                }
            }
        }
    }

    function setActiveBalanceButton(activeBtn) {
        // Remove active styling from all buttons
        [btnBalanceDays, btnBalanceWeeks, btnBalanceMonths].forEach(btn => {
            if (btn && !btn.disabled) {
                btn.className = 'px-3 py-1.5 rounded-md text-slate-500 hover:bg-white hover:shadow-sm transition-all';
            }
        });

        // Add active styling to the clicked button
        if (activeBtn && !activeBtn.disabled) {
            activeBtn.className = 'px-3 py-1.5 rounded-md bg-white shadow-sm text-emerald-600';
        }
    }

    if (btnBalanceDays) {
        btnBalanceDays.addEventListener('click', () => {
            currentBalanceGrouping = 'days';
            setActiveBalanceButton(btnBalanceDays);
            updateBalanceChart('days');
        });
    }

    if (btnBalanceWeeks) {
        btnBalanceWeeks.addEventListener('click', () => {
            currentBalanceGrouping = 'weeks';
            setActiveBalanceButton(btnBalanceWeeks);
            updateBalanceChart('weeks');
        });
    }

    if (btnBalanceMonths) {
        btnBalanceMonths.addEventListener('click', () => {
            currentBalanceGrouping = 'months';
            setActiveBalanceButton(btnBalanceMonths);
            updateBalanceChart('months');
        });
    }

    // --- Changes Chart Period Selection ---
    const btnChangesDays = document.getElementById('btnChangesDays');
    const btnChangesWeeks = document.getElementById('btnChangesWeeks');
    const btnChangesMonths = document.getElementById('btnChangesMonths');

    function updateChangesButtonStates() {
        // Calculate days between startDate and endDate
        const daysDiff = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));

        // Enable/disable Weeks button (need at least 7 days)
        if (btnChangesWeeks) {
            if (daysDiff < 7) {
                btnChangesWeeks.disabled = true;
                btnChangesWeeks.className = 'px-3 py-1.5 rounded-md text-slate-300 cursor-not-allowed transition-all';

                // If weeks was selected, switch to days
                if (currentChangesGrouping === 'weeks') {
                    currentChangesGrouping = 'days';
                    setActiveChangesButton(btnChangesDays);
                    updateChangesChart('days');
                }
            } else {
                btnChangesWeeks.disabled = false;
                // Restore proper styling based on whether it's active
                if (currentChangesGrouping === 'weeks') {
                    btnChangesWeeks.className = 'px-3 py-1.5 rounded-md bg-white shadow-sm text-emerald-600';
                } else {
                    btnChangesWeeks.className = 'px-3 py-1.5 rounded-md text-slate-500 hover:bg-white hover:shadow-sm transition-all';
                }
            }
        }

        // Enable/disable Months button (need at least 30 days)
        if (btnChangesMonths) {
            if (daysDiff < 30) {
                btnChangesMonths.disabled = true;
                btnChangesMonths.className = 'px-3 py-1.5 rounded-md text-slate-300 cursor-not-allowed transition-all';

                // If months was selected, switch to days
                if (currentChangesGrouping === 'months') {
                    currentChangesGrouping = 'days';
                    setActiveChangesButton(btnChangesDays);
                    updateChangesChart('days');
                }
            } else {
                btnChangesMonths.disabled = false;
                // Restore proper styling based on whether it's active
                if (currentChangesGrouping === 'months') {
                    btnChangesMonths.className = 'px-3 py-1.5 rounded-md bg-white shadow-sm text-emerald-600';
                } else {
                    btnChangesMonths.className = 'px-3 py-1.5 rounded-md text-slate-500 hover:bg-white hover:shadow-sm transition-all';
                }
            }
        }
    }

    function setActiveChangesButton(activeBtn) {
        // Remove active styling from all buttons
        [btnChangesDays, btnChangesWeeks, btnChangesMonths].forEach(btn => {
            if (btn && !btn.disabled) {
                btn.className = 'px-3 py-1.5 rounded-md text-slate-500 hover:bg-white hover:shadow-sm transition-all';
            }
        });

        // Add active styling to the clicked button
        if (activeBtn && !activeBtn.disabled) {
            activeBtn.className = 'px-3 py-1.5 rounded-md bg-white shadow-sm text-emerald-600';
        }
    }

    if (btnChangesDays) {
        btnChangesDays.addEventListener('click', () => {
            currentChangesGrouping = 'days';
            setActiveChangesButton(btnChangesDays);
            updateChangesChart('days');
        });
    }

    if (btnChangesWeeks) {
        btnChangesWeeks.addEventListener('click', () => {
            currentChangesGrouping = 'weeks';
            setActiveChangesButton(btnChangesWeeks);
            updateChangesChart('weeks');
        });
    }

    if (btnChangesMonths) {
        btnChangesMonths.addEventListener('click', () => {
            currentChangesGrouping = 'months';
            setActiveChangesButton(btnChangesMonths);
            updateChangesChart('months');
        });
    }


    // --- Transaction Submission Logic ---
    const btnAddTransaction = document.getElementById('btnAddTransaction');

    if (btnAddTransaction) {
        btnAddTransaction.addEventListener('click', async () => {
            // Collect form data
            const btnCategoryText = btnCategorySelect.querySelector('span.truncate');
            const categoryId = btnCategoryText.dataset.categoryId;
            const dateStr = document.getElementById('transactionDate').value;
            const note = document.querySelector('input[placeholder="Write note"]').value;
            const amountStr = document.querySelector('input[placeholder="0.00"]').value;

            // Basic Validation
            if (!categoryId) {
                Toast.error('Please select a category');
                return;
            }
            if (!dateStr) {
                Toast.error('Please select a date');
                return;
            }
            if (!amountStr) {
                Toast.error('Please enter an amount');
                return;
            }

            // Determine transaction type based on category type (simplified logic for now)
            // Ideally, we should store the type when selecting the category
            // For now, let's infer or default. The backend requires 'type'.
            // We can check which tab is active or store it on selection.
            // Let's improve category selection to store type.

            // Re-fetching type from the active tab state or similar is tricky.
            // Better: When rendering categories, we know the type. Store it on the button.
            // I will update renderCategories to store type on the button dataset.

            // Wait, I can't update renderCategories here easily without re-writing it.
            // Let's assume the user selected from the list.
            // Let's look at the active tab to guess type? No, user might switch tabs.
            // Let's just default to 'expense' if not found, or try to find it in our local 'categories' object.

            let type = 'expense'; // Default
            // Find category in local data to get type
            for (const t of ['expense', 'income', 'transfer']) {
                const found = categories[t].find(c => c.id == categoryId);
                if (found) {
                    type = t;
                    break;
                }
            }

            const amount = parseFloat(amountStr);

            const payload = {
                category_id: parseInt(categoryId),
                amount: amount,
                type: type,
                recurrence: selectedRecurrence,
                date: new Date(dateStr).toLocaleDateString('en-CA'), // YYYY-MM-DD format
                note: note,
                label: "Personal" // Default label for now
            };

            try {
                const res = await apiFetch('/api/transactions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                if (!res.ok) {
                    const err = await res.json();
                    console.error('Server error response:', err);
                    const errorMessage = typeof err.detail === 'object' ? JSON.stringify(err.detail) : err.detail;
                    throw new Error(errorMessage || 'Failed to add transaction');
                }

                // Success
                console.log('Transaction added successfully');
                modal.classList.add('hidden');

                // Clear form
                btnCategoryText.textContent = 'Select category...';
                btnCategoryText.classList.add('text-slate-400');
                btnCategoryText.classList.remove('text-slate-700');
                delete btnCategoryText.dataset.categoryId;
                document.getElementById('transactionDate').value = '';
                document.querySelector('input[placeholder="Write note"]').value = '';
                document.querySelector('input[placeholder="0.00"]').value = '';

                // Reset icon
                const btnIconContainer = btnCategorySelect.querySelector('div');
                btnIconContainer.className = 'w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors';
                btnIconContainer.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" /></svg>`;

                // Ideally refresh data here (e.g., charts, balance)
                // For now, just log.
                // alert('Transaction added!');

                // Refresh dashboard
                setTimeout(() => updateDashboard(), 100);
                setTimeout(() => updateBalanceChart(currentBalanceGrouping), 100);
                setTimeout(() => updateChangesChart(currentChangesGrouping), 100);
                setTimeout(() => updatePeriodIncomeChart(), 100);
                setTimeout(() => updatePeriodExpensesChart(), 100);

            } catch (err) {
                console.error('Transaction submission error:', err);
                if (err.message && err.message.includes('422')) {
                    // If it's a 422, it might be a validation error. 
                    // The 'err' object caught here is the Error object thrown above.
                    // But wait, above we throw new Error(err.detail). 
                    // If err.detail is an array/object, it becomes [object Object].
                }
                alert('Error: ' + err.message);
            }
        });
    }

    // Fetch categories on load
    await fetchCategories();

    // Initial Dashboard Update
    updateDashboard();
    updateBalanceButtonStates(); // Set initial button states
    setTimeout(() => updateBalanceChart('days'), 100); // Initialize balance chart with days view
    updateChangesButtonStates(); // Set initial changes button states
    setTimeout(() => updateChangesChart('days'), 100); // Initialize changes chart with days view
    setTimeout(() => updatePeriodIncomeChart(), 100);
    setTimeout(() => updatePeriodExpensesChart(), 100);
    fetchUserProfile();

    // --- Air Datepicker Initialization ---
    if (document.getElementById("transactionDate")) {
        new AirDatepicker('#transactionDate', {
            locale: {
                days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
                daysMin: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
                months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
                monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                today: 'Today',
                clear: 'Clear',
                dateFormat: 'MMMM d, yyyy',
                timeFormat: 'hh:ii aa',
                firstDay: 0
            },
            autoClose: true,
            dateFormat: 'MMMM d, yyyy',
            selectedDates: [new Date()],
            buttons: [
                {
                    content: 'Today',
                    onClick: (dp) => {
                        const today = new Date();
                        dp.selectDate(today);
                        dp.setViewDate(today);
                    }
                },
                'clear'
            ]
        });
    }

    // --- Date Range Picker Initialization ---
    if (document.getElementById("dateRangeInput")) {
        datePickerInstance = new AirDatepicker('#dateRangeInput', {
            locale: {
                days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
                daysMin: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
                months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
                monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                today: 'Today',
                clear: 'Clear',
                dateFormat: 'MMM dd, yyyy',
                timeFormat: 'hh:ii aa',
                firstDay: 0
            },
            range: true,
            multipleDatesSeparator: ' – ',
            dateFormat: 'MMM dd, yyyy',
            autoClose: true,
            buttons: ['clear'],
            selectedDates: [startDate, endDate],
            onSelect: function ({ date, formattedDate, datepicker }) {
                if (date && date.length === 2) {
                    startDate = date[0];
                    endDate = date[1];
                    saveOverviewDateRange(startDate, endDate);

                    setTimeout(() => updateDashboard(), 100);
                    setTimeout(() => updateBalanceButtonStates(), 100);
                    setTimeout(() => updateBalanceChart(currentBalanceGrouping), 100);
                    setTimeout(() => updateChangesButtonStates(), 100);
                    setTimeout(() => updateChangesChart(currentChangesGrouping), 100);
                    setTimeout(() => updatePeriodIncomeChart(), 100);
                    setTimeout(() => updatePeriodExpensesChart(), 100);
                }

            }
        });
    }


    //Polling with change detection
    async function pollingChart() {
        try {
            // Fetch transactions once
            const res = await apiFetch('/api/transactions');
            if (!res.ok) {
                console.warn('Failed to fetch transactions for polling');
                return;
            }

            const transactions = await res.json();

            // Generate hash of current data
            const currentHash = generateTransactionHash(transactions);
            const currentCount = transactions.length;

            // Check if data has changed
            const hasChanged = (
                currentHash !== lastTransactionHash ||
                currentCount !== lastTransactionCount
            );

            if (hasChanged) {
                console.log(`📊 Data changed detected! Updating charts... (${lastTransactionCount} → ${currentCount} transactions)`);

                // Cache the new data
                lastTransactionHash = currentHash;
                lastTransactionCount = currentCount;
                cachedTransactions = transactions;
                lastUpdateTime = Date.now();

                // Update all charts and dashboard
                updateDashboard();
                updateBalanceChart(currentBalanceGrouping);
                updateChangesChart(currentChangesGrouping);
                updatePeriodIncomeChart();
                updatePeriodExpensesChart();
            } else {
                // No changes - skip updates
                console.log('✓ No data changes detected, skipping chart updates');
            }

        } catch (err) {
            console.error('Error in polling:', err);
        }
    }
    // Poll every 5 seconds
    setInterval(pollingChart, 5000);



    const btnScanReceipt = document.getElementById('btnScanReceipt');
    const receiptFileInput = document.getElementById('receiptFileInput');

    btnScanReceipt.addEventListener('click', () => {
        receiptFileInput.click();
    });


    // Handle file selection
    receiptFileInput?.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        // Validate file type
        if (!file.type.startsWith('image/')) {
            Toast.error('Please select an image file');
            return;
        }


        // Show preview
        const reader = new FileReader();
        reader.readAsDataURL(file);

        try {
            // Convert image to base64
            const base64Image = await fileToBase64(file);
            // Call API
            const res = await apiFetch('/api/scan-receipt', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    image: base64Image
                })
            });
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.detail || 'Failed to scan receipt');
            }
            Toast.success('Transaction created from receipt!');
            // Refresh transaction list
            updateTransactionsList();
            updateRecurringTransactions();
            updateDashboard();
        } catch (err) {
            console.error('Receipt scan error:', err);
            Toast.error(err.message || 'Failed to process receipt');
        }
        // Clear file input
        receiptFileInput.value = '';
    });
});

// Common Chart Options
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.color = '#94a3b8';

// Account Balance Chart
const ctxBalance = document.getElementById('accountBalanceChart').getContext('2d');
balanceChart = new Chart(ctxBalance, {
    type: 'line',
    data: {
        labels: [formatDate(startDate), formatDate(endDate)],
        datasets: [{
            label: 'Balance',
            data: [0],
            borderColor: '#10b981',
            backgroundColor: (context) => {
                const ctx = context.chart.ctx;
                const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                gradient.addColorStop(0, 'rgba(16, 185, 129, 0.2)');
                gradient.addColorStop(1, 'rgba(16, 185, 129, 0)');
                return gradient;
            },
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#10b981',
            pointBorderWidth: 2,
            pointRadius: 4
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: '#f1f5f9' },
                ticks: { callback: (value) => value > 0 ? '+' + value.toFixed(2) + ' USD' : value.toFixed(2) + ' USD' }
            },
            x: { grid: { display: false } }
        }
    }
});

// Changes Chart
const ctxChanges = document.getElementById('changesChart').getContext('2d');

// Plugin to draw vertical gray bar on hover
const hoverVerticalBar = {
    id: 'hoverVerticalBar',
    beforeDatasetsDraw(chart, args, pluginOptions) {
        const { ctx, chartArea: { top, bottom }, scales: { x } } = chart;
        const activeElements = chart.getActiveElements();

        if (activeElements && activeElements.length > 0) {
            const dataIndex = activeElements[0].index;
            const xCoor = x.getPixelForValue(dataIndex);
            const width = 48;

            ctx.save();
            ctx.fillStyle = '#f8fafc'; // Very light slate
            ctx.fillRect(xCoor - width / 2, top, width, bottom - top);
            ctx.restore();
        }
    }
};

// Custom HTML Tooltip Handler
const getOrCreateTooltip = (chart) => {
    let tooltipEl = document.getElementById('chartjs-tooltip');

    if (!tooltipEl) {
        tooltipEl = document.createElement('div');
        tooltipEl.id = 'chartjs-tooltip';
        tooltipEl.style.background = 'rgba(255, 255, 255, 1)';
        tooltipEl.style.borderRadius = '8px';
        tooltipEl.style.color = 'black';
        tooltipEl.style.opacity = 1;
        tooltipEl.style.pointerEvents = 'none';
        tooltipEl.style.position = 'absolute';
        tooltipEl.style.transform = 'translate(-50%, 0)';
        tooltipEl.style.transition = 'all .1s ease';
        tooltipEl.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
        tooltipEl.style.border = '1px solid #e2e8f0';
        tooltipEl.style.padding = '12px';
        tooltipEl.style.zIndex = '100';
        tooltipEl.style.minWidth = '160px';
        document.body.appendChild(tooltipEl);
    }

    return tooltipEl;
};

const externalTooltipHandler = (context) => {
    // Tooltip Element
    const { chart, tooltip } = context;
    const tooltipEl = getOrCreateTooltip(chart);

    // Hide if no tooltip
    if (tooltip.opacity === 0) {
        tooltipEl.style.opacity = 0;
        return;
    }

    // Set Text
    if (tooltip.body) {
        const titleLines = tooltip.title || [];
        const bodyLines = tooltip.body.map(b => b.lines);

        let innerHtml = '<thead>';

        titleLines.forEach(title => {
            innerHtml += `<tr><th style="text-align: left; font-size: 14px; font-weight: 600; color: #334155; padding-bottom: 8px;">${title}</th></tr>`;
        });
        innerHtml += '</thead><tbody>';

        bodyLines.forEach((body, i) => {
            const dataPoint = tooltip.dataPoints[i];
            const dataset = dataPoint.dataset;
            const label = dataset.label;
            let value = dataPoint.raw;

            let valueColor = '#334155';
            let displayValue = '';

            if (label === 'Expense') {
                value = -1 * Math.abs(value);
                displayValue = value.toFixed(2) + ' USD';
                valueColor = '#ef4444'; // Red
            } else {
                displayValue = '+' + value.toFixed(2) + ' USD';
                valueColor = '#10b981'; // Green
            }

            const rowStyle = 'font-size: 13px; padding: 4px 0;';
            const labelStyle = 'color: #64748b; font-weight: 500; margin-right: 6px;';
            const valueStyle = `color: ${valueColor}; font-weight: 600;`;

            innerHtml += `
                <tr>
                    <td style="${rowStyle}">
                        <span style="${labelStyle}">${label}:</span>
                        <span style="${valueStyle}">${displayValue}</span>
                    </td>
                </tr>
            `;
        });
        innerHtml += '</tbody>';

        const tableRoot = tooltipEl.querySelector('table');
        if (tableRoot) {
            tableRoot.innerHTML = innerHtml;
        } else {
            const table = document.createElement('table');
            table.style.margin = '0px';
            table.innerHTML = innerHtml;
            tooltipEl.appendChild(table);
        }
    }

    const { offsetLeft: positionX, offsetTop: positionY } = chart.canvas;

    // Display, position, and set styles for font
    tooltipEl.style.opacity = 1;
    tooltipEl.style.left = positionX + tooltip.caretX + 'px';
    tooltipEl.style.top = positionY + tooltip.caretY + 'px';
    tooltipEl.style.fontFamily = tooltip.options.bodyFont.family;
    tooltipEl.style.padding = tooltip.options.padding + 'px ' + tooltip.options.padding + 'px';
};

changesChart = new Chart(ctxChanges, {
    type: 'bar',
    data: {
        labels: [formatDate(startDate), formatDate(endDate)],
        datasets: [{
            label: 'Income',
            data: [0],
            backgroundColor: '#10b981',
            barThickness: 4,
            borderRadius: 4,
            hoverBackgroundColor: '#10b981'
        }, {
            label: 'Expense',
            data: [0],
            backgroundColor: '#ef4444',
            barThickness: 4,
            borderRadius: 4,
            hoverBackgroundColor: '#ef4444'
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: 'index',
            intersect: false,
        },
        hover: {
            mode: 'index',
            intersect: false
        },
        plugins: {
            legend: { display: false },
            tooltip: {
                enabled: false, // Disable default canvas tooltip
                external: externalTooltipHandler // Use custom HTML tooltip
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: '#f1f5f9' },
                ticks: {
                    callback: (value) => '+' + value.toFixed(2) + ' USD',
                    color: '#94a3b8',
                    font: { size: 11 }
                },
                border: { display: false }
            },
            x: {
                grid: { display: false },
                ticks: {
                    color: '#94a3b8',
                    font: { size: 11 }
                },
                border: { display: false }
            }
        }
    },
    plugins: [hoverVerticalBar]
});

// Period Income Chart
const ctxIncome = document.getElementById('periodIncomeChart').getContext('2d');
incomeChart = new Chart(ctxIncome, {
    type: 'doughnut',
    data: {
        labels: ['Income'],
        datasets: [{
            label: 'Period Income',
            data: [1],
            backgroundColor: ['#e2e8f0'],
            borderWidth: 0
        }]
    },
    options: {
        events: [],
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                enabled: true,
                callbacks: {
                    label: function (context) {
                        const label = context.label || '';
                        const value = context.parsed || 0;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                        return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                    }
                }
            }
        }
    }
});

// Function to update Period Income Chart with category breakdown
async function updatePeriodIncomeChart() {
    try {
        // Update the date display
        const periodIncomeDate = document.getElementById('periodIncomeDate');
        if (periodIncomeDate) {
            const formatDate = (date) => {
                const options = { month: 'short', day: 'numeric' };
                return date.toLocaleDateString('en-US', options);
            };
            periodIncomeDate.textContent = `${formatDate(startDate)}–${formatDate(endDate)}`;
        }

        // Fetch all transactions
        const res = await apiFetch('/api/transactions');
        if (!res.ok) return;
        const transactions = await res.json();

        // Filter transactions within selected date range and only income
        const incomeTx = transactions.filter(tx => {
            // Compare only year‑month‑day (ignore time of day)
            const txDate = new Date(tx.date);
            const start = new Date(startDate);
            const end = new Date(endDate);
            // Zero‑out the time component for accurate date‑only comparison
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);
            txDate.setHours(0, 0, 0, 0);
            return txDate >= start && txDate <= end && tx.type.toLowerCase() === 'income';
        });

        // Aggregate by category
        const categoryMap = {};
        incomeTx.forEach(tx => {
            const catId = tx.category_id;
            if (!categoryMap[catId]) {
                categoryMap[catId] = { amount: 0, count: 0, name: '', color: '#94a3b8', icon: '' };
            }
            categoryMap[catId].amount += parseFloat(tx.amount);
            categoryMap[catId].count += 1;
            categoryMap[catId].name = tx.category_name;
        });

        // Enrich with category names and styles
        const catIds = Object.keys(categoryMap);
        for (const id of catIds) {
            const cat = categories.income.find(cat => cat.id === Number(id));
            categoryMap[id].color = cat.color;
            categoryMap[id].icon = cat.icon;
            categoryMap[id].name = cat.name;
        }

        const labels = [];
        const data = [];
        const colors = [];          // HEX colours for Chart.js
        let totalIncome = 0;

        // First, compute the total income (needed for percentages)
        catIds.forEach(id => {
            const c = categoryMap[id];
            totalIncome += c.amount;
        });

        // Build chart data and the details list
        const detailsContainer = document.getElementById('periodIncomeDetails');
        detailsContainer.innerHTML = '';

        catIds.forEach(id => {
            const c = categoryMap[id];
            if (c.amount === 0) return;               // skip empty slices

            const pct = totalIncome
                ? ((c.amount / totalIncome) * 100).toFixed(1) + '%'
                : '0%';

            // --- chart arrays ---
            labels.push(c.name);
            data.push(c.amount);
            colors.push(c.color);   // <-- use the HEX colour

            // --- details row (shown under the chart) ---
            const row = document.createElement('div');
            row.className = 'flex items-center justify-between py-3 px-4 bg-white  mb-2';
            row.innerHTML = `
        <div class="flex items-center w-[150px] gap-3">
            <div class="w-10 h-10 rounded-full text-[${c.color}] flex items-center justify-center">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    ${c.icon}
                </svg>
            </div>
            <span class="text-sm font-medium text-slate-700">${c.name}</span>
        </div>
        <div class="text-sm w-[150px] text-slate-500">${c.count} transaction${c.count !== 1 ? 's' : ''}</div>
        <div class="text-sm w-[150px] font-semibold text-emerald-600">+${c.amount.toFixed(2)} USD</div>
    `;
            detailsContainer.appendChild(row);
        });

        if (labels.length === 0) {
            // No data for this period

            if (incomeChart.data.labels[0] != 'No data') {
                incomeChart.options.events = [];
                incomeChart.data = {
                    labels: ['No data'],
                    datasets: [{
                        label: 'Period Income',
                        data: [1],
                        backgroundColor: ['#e2e8f0'],
                        borderWidth: 0
                    }]
                }
            }
            detailsContainer.innerHTML = '<div class="text-center text-slate-400 py-8">No income transactions in this period</div>';
        } else {
            incomeChart.options.events = ['mousemove', 'mouseout', 'click', 'touchstart', 'touchmove']
            // --- Update the doughnut chart ---

            incomeChart.data = {
                labels: labels,
                datasets: [{
                    label: 'Period Income',
                    data: data,
                    backgroundColor: colors,
                    hoverOffset: 4,               // <-- makes the slice “pop” on hover
                    borderWidth: 0
                }]
            };

        }
        incomeChart.update();
    } catch (err) {
        console.error('Error updating period income chart:', err);
    }
}


// Period Expenses Chart
const ctxExpenses = document.getElementById('periodExpensesChart').getContext('2d');
expensesChart = new Chart(ctxExpenses, {
    type: 'doughnut',
    data: {
        labels: ['Expenses'],
        datasets: [{
            label: 'Period Expenses',
            data: [1],
            backgroundColor: ['#e2e8f0'],
            borderWidth: 0
        }]
    },
    options: {
        events: [],
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                enabled: true,
                callbacks: {
                    label: function (context) {
                        const label = context.label || '';
                        const value = context.parsed || 0;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                        return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                    }
                }
            }
        }
    }
});

// Function to update Period Expenses Chart with category breakdown
async function updatePeriodExpensesChart() {
    try {
        // Update the date display
        const periodExpensesDate = document.getElementById('periodExpensesDate');
        if (periodExpensesDate) {

            periodExpensesDate.textContent = `${formatDate(startDate)}–${formatDate(endDate)}`;
        }

        // Fetch all transactions
        const res = await apiFetch('/api/transactions');
        if (!res.ok) return;
        const transactions = await res.json();

        // Filter transactions within selected date range and only expenses
        const expenseTx = transactions.filter(tx => {
            const txDate = new Date(tx.date);
            const start = new Date(startDate);
            const end = new Date(endDate);
            // Zero-out the time component for accurate date-only comparison
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);
            txDate.setHours(0, 0, 0, 0);
            return txDate >= start && txDate <= end && tx.type.toLowerCase() === 'expense';
        });

        // Aggregate by category
        const categoryMap = {};
        expenseTx.forEach(tx => {
            const catId = tx.category_id;
            if (!categoryMap[catId]) {
                categoryMap[catId] = { amount: 0, count: 0, name: '', color: '#94a3b8', icon: '' };
            }
            categoryMap[catId].amount += parseFloat(tx.amount);
            categoryMap[catId].count += 1;
        });

        // Enrich with category names and styles
        const catIds = Object.keys(categoryMap);
        for (const id of catIds) {
            const cat = categories.expense.find(cat => cat.id === Number(id));
            categoryMap[id].color = cat.color;
            categoryMap[id].icon = cat.icon;
            categoryMap[id].name = cat.name;
        }

        const labels = [];
        const data = [];
        const colors = [];
        let totalExpenses = 0;

        // First, compute the total expenses (needed for percentages)
        catIds.forEach(id => {
            const c = categoryMap[id];
            totalExpenses += c.amount;
        });

        // Build chart data and the details list
        const detailsContainer = document.getElementById('periodExpensesDetails');
        detailsContainer.innerHTML = '';

        catIds.forEach(id => {
            const c = categoryMap[id];
            if (c.amount === 0) return;

            const pct = totalExpenses
                ? ((c.amount / totalExpenses) * 100).toFixed(1) + '%'
                : '0%';

            // --- chart arrays ---
            labels.push(c.name);
            data.push(c.amount);
            colors.push(c.color);

            // --- details row (shown under the chart) ---
            const row = document.createElement('div');
            row.className = 'flex items-center justify-between py-3 px-4 bg-white mb-2';
            row.innerHTML = `
        <div class="flex items-center w-[150px] gap-3">
            <div class="w-10 h-10 rounded-full text-[${c.color}] flex items-center justify-center">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    ${c.icon}
                </svg>
            </div>
            <span class="text-sm font-medium text-slate-700">${c.name}</span>
        </div>
        <div class="text-sm w-[150px] text-slate-500">${c.count} transaction${c.count !== 1 ? 's' : ''}</div>
        <div class="text-sm w-[150px] font-semibold text-rose-600">-${c.amount.toFixed(2)} USD</div>
    `;
            detailsContainer.appendChild(row);
        });

        // --- Update the doughnut chart ---
        if (labels.length === 0) {
            // No data for this period
            if (expensesChart.data.labels[0] != 'No data') {
                expensesChart.options.events = [];
                expensesChart.data = {
                    labels: ['No data'],
                    datasets: [{
                        label: 'Period Expenses',
                        data: [1],
                        backgroundColor: ['#e2e8f0'],
                        borderWidth: 0
                    }]
                }
            }
            detailsContainer.innerHTML = '<div class="text-center text-slate-400 py-8">No expense transactions in this period</div>';
        } else {
            expensesChart.options.events = ['mousemove', 'mouseout', 'click', 'touchstart', 'touchmove']
            expensesChart.data = {
                labels: labels,
                datasets: [{
                    label: 'Period Expenses',
                    data: data,
                    backgroundColor: colors,
                    hoverOffset: 4,
                    borderWidth: 0
                }]
            };
        }
        expensesChart.update();
    } catch (err) {
        console.error('Error updating period expenses chart:', err);
    }


}
