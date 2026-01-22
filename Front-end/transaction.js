// Transaction page JavaScript
// This file handles the transaction list view
let startDate = new Date();
let endDate = new Date();
endDate.setDate(endDate.getDate() + 1);

// Try to restore a previously saved range
const saved = loadOverviewDateRange();
if (saved) {
    startDate = saved.start;
    endDate = saved.end;
} else {
    saveOverviewDateRange(startDate, endDate);
}
let datePickerInstance = null;

let categories = {
    expense: [],
    income: []
};

let currentEditingTransactionId = null;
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


function openEditModal(tx) {
    const modal = document.getElementById('editTransactionModal');
    const dateInput = document.getElementById('editTransactionDate');
    const noteInput = document.getElementById('editTransactionNote');
    const amountInput = document.getElementById('editTransactionAmount');
    const categorySelectBtn = document.getElementById('btnEditCategorySelect');

    if (!modal || !dateInput || !noteInput || !amountInput || !categorySelectBtn) {
        console.error('Edit modal elements not found');
        return;
    }

    currentEditingTransactionId = tx.id;

    // Populate fields
    // Format date for display (MMM dd, yyyy)
    const dateObj = new Date(tx.date);
    // We need to set the date in the picker. 
    // If using AirDatepicker, we might need to access the instance if we stored it, 
    // or just set the value and let the picker pick it up if initialized.
    // For now, let's set the value.
    // Ideally we should update the datepicker instance if it exists.

    // Note: The datepicker for edit modal needs to be initialized first.
    // We'll assume it's initialized in DOMContentLoaded.

    // Set inputs
    noteInput.value = tx.note || '';
    amountInput.value = tx.amount;

    // Set Category
    const cat = categories[tx.type].find(cat => cat.id === tx.category_id);
    const btnIconContainer = categorySelectBtn.querySelector('div');
    const btnText = categorySelectBtn.querySelector('span.truncate');

    btnIconContainer.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">${cat.icon}</svg>`;
    btnIconContainer.className = `w-6 h-6 rounded-full text-[${cat.color}] flex items-center justify-center transition-colors`;

    btnText.textContent = cat.name;
    btnText.dataset.categoryId = cat.id;
    btnText.classList.remove('text-slate-400');
    btnText.classList.add('text-slate-700');

    // Set Date in Datepicker
    // We need a reference to the edit datepicker instance. 
    // I'll attach it to the input element for easy access or use a global map.
    // For now, let's try setting the value and updating the instance if found.
    const editDatePicker = document.getElementById("editTransactionDate")._datepicker
    // AirDatepicker attaches itself to the element? No, usually we store the instance.
    // I'll fix the initialization to store it on the element or global variable.
    editDatePicker.selectDate(dateObj)
    // Workaround: Re-initialize or use a global variable if possible. 
    // I'll use a custom property on the DOM element in the initialization code.
    if (document.getElementById('editTransactionDate')._datepicker) {
        document.getElementById('editTransactionDate')._datepicker.selectDate(dateObj);
    } else {
        dateInput.value = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    modal.classList.remove('hidden');
}

// Update transactions list
async function updateTransactionsList() {
    try {
        const res = await apiFetch('/api/transactions');
        if (!res.ok) return;
        const transactions = await res.json();

        // Filter by date range
        const filteredTx = transactions.filter(tx => {
            const txDate = new Date(tx.date);
            const start = new Date(startDate);
            const end = new Date(endDate);
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);
            txDate.setHours(0, 0, 0, 0);
            return txDate >= start && txDate <= end;
        });

        // Group by date
        const groupedByDate = {};
        filteredTx.forEach(tx => {
            const dateKey = new Date(tx.date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            if (!groupedByDate[dateKey]) {
                groupedByDate[dateKey] = [];
            }
            groupedByDate[dateKey].push(tx);
        });

        // Calculate daily totals
        const dailyTotals = {};
        Object.keys(groupedByDate).forEach(date => {
            const dayTotal = groupedByDate[date].reduce((sum, tx) => {
                return sum + (tx.type.toLowerCase() === 'income' ? parseFloat(tx.amount) : -parseFloat(tx.amount));
            }, 0);
            dailyTotals[date] = dayTotal;
        });

        // Render transactions
        const container = document.getElementById('transactionsList');
        container.innerHTML = '';

        if (Object.keys(groupedByDate).length === 0) {
            container.innerHTML = '<div class="text-center text-slate-400 py-12">No transactions in this period</div>';
            return;
        }

        // Sort dates in descending order
        const sortedDates = Object.keys(groupedByDate).sort((a, b) => new Date(b) - new Date(a));

        sortedDates.forEach((date, index) => {
            // Date header with daily total (no border)
            const dateHeader = document.createElement('div');
            const dayTotal = dailyTotals[date];
            const totalClass = dayTotal >= 0 ? 'text-emerald-600' : 'text-rose-600';
            const totalSign = dayTotal >= 0 ? '+' : '';

            dateHeader.className = 'flex items-center justify-between py-2 mb-2';
            dateHeader.innerHTML = `
                <div class="text-sm font-medium text-slate-500">${date}</div>
                <div class="text-sm font-semibold ${totalClass}">${totalSign}${Math.abs(dayTotal).toFixed(2)} USD</div>
            `;
            container.appendChild(dateHeader);

            // Transactions for this date
            groupedByDate[date].forEach(tx => {

                const isIncome = tx.type.toLowerCase() === 'income';
                const cat = categories[tx.type].find(cat => cat.id === tx.category_id);
                const amountClass = isIncome ? 'text-emerald-600' : 'text-rose-600';
                const amountSign = isIncome ? '+' : '-';
                const hasRecurrence = tx.recurrence && tx.recurrence !== 'Never';
                const recurrenceBadges = {
                    'Every Min': 'bg-purple-100 text-purple-700',
                    'Every Day': 'bg-blue-100 text-blue-700',
                    'Every Week': 'bg-indigo-100 text-indigo-700',
                    'Every Month': 'bg-pink-100 text-pink-700'
                };
                const recurrenceBadgeClass = recurrenceBadges[tx.recurrence] || 'bg-gray-100 text-gray-700';
                const txRow = document.createElement('div');
                txRow.className = 'flex items-center justify-between py-3 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer';
                txRow.innerHTML = `
                    <div class="flex items-center gap-3 flex-1">
                        <div class="w-10 h-10 rounded-full text-[${cat.color}] flex items-center justify-center flex-shrink-0">
                            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                ${cat.icon}
                            </svg>
                        </div>
                        <span class="text-sm font-medium text-slate-700">${cat.name}</span>
                    </div>
                    <div class="flex items-center gap-8">
                        ${hasRecurrence ? `<div class="text-sm font-normal ${recurrenceBadgeClass} p-1 rounded-md min-w-[80px] text-center">${tx.recurrence}</div>` : ''}
                        <div class="text-sm text-slate-500 min-w-[80px] text-center">${tx.note || '---'}</div>
                        <div class="text-sm text-slate-500 min-w-[80px] text-center">${tx.label || '---'}</div>
                        <div class="text-sm font-semibold ${amountClass} min-w-[100px] text-right">${amountSign}${parseFloat(tx.amount).toFixed(2)} USD</div>
                    </div>
                `;

                // Add click event to open edit modal
                txRow.addEventListener('click', () => {
                    if (typeof openEditModal === 'function') {
                        openEditModal(tx);
                    }
                });

                container.appendChild(txRow);
            });

            // Add divider after each date group (except the last one)
            if (index < sortedDates.length - 1) {
                const divider = document.createElement('div');
                divider.className = 'border-b border-slate-200 my-4';
                container.appendChild(divider);
            }
        });

    } catch (err) {
        console.error('Error loading transactions:', err);
    }
}

// Update summary cards (same as overview)
async function updateDashboard() {
    try {
        const res = await apiFetch('/api/transactions');
        if (!res.ok) return;
        const transactions = await res.json();

        // Calculate totals
        let totalIncome = 0;
        let totalExpense = 0;
        let periodIncome = 0;
        let periodExpense = 0;

        transactions.forEach(tx => {
            const amount = parseFloat(tx.amount);
            const txDate = new Date(tx.date);
            const start = new Date(startDate);
            const end = new Date(endDate);
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);
            txDate.setHours(0, 0, 0, 0);

            if (tx.type.toLowerCase() === 'income') {
                totalIncome += amount;
                if (txDate >= start && txDate <= end) {
                    periodIncome += amount;
                }
            } else {
                totalExpense += amount;
                if (txDate >= start && txDate <= end) {
                    periodExpense += amount;
                }
            }
        });

        const totalBalance = totalIncome - totalExpense;
        const periodChange = periodIncome - periodExpense;

        // Update UI
        document.getElementById('summaryWalletBalance').textContent =
            `${totalBalance >= 0 ? '+' : ''}${totalBalance.toFixed(2)} USD`;
        document.getElementById('summaryWalletBalance').className =
            `text-2xl font-bold ${totalBalance >= 0 ? 'text-emerald-500' : 'text-rose-500'} mt-2`;

        document.getElementById('summaryPeriodChange').textContent =
            `${periodChange >= 0 ? '+' : ''}${periodChange.toFixed(2)} USD`;
        document.getElementById('summaryPeriodChange').className =
            `text-2xl font-bold ${periodChange >= 0 ? 'text-emerald-500' : 'text-rose-500'} mt-2`;

        document.getElementById('summaryPeriodExpense').textContent =
            `-${periodExpense.toFixed(2)} USD`;

        document.getElementById('summaryPeriodIncome').textContent =
            `+${periodIncome.toFixed(2)} USD`;

    } catch (err) {
        console.error('Error updating dashboard:', err);
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    const modal = document.getElementById('transactionModal');
    const btnOpenModal = document.getElementById('btnOpenTransactionModal');
    const btnCategorySelect = document.getElementById('btnCategorySelect');
    const categoryDropdown = document.getElementById('categoryDropdown');
    const btnCloseModalX = document.getElementById('btnCloseModalX');
    // --- Dynamic Category Loading ---
    const categoryList = document.getElementById('categoryList');
    const btnCatTypeExpense = document.getElementById('btnCatTypeExpense');
    const btnCatTypeIncome = document.getElementById('btnCatTypeIncome');

    await fetchCategories();
    updateDashboard();
    updateTransactionsList();
    fetchUserProfile();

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
            localStorage.removeItem('token');
            removeOverviewDateRange();
            window.location.href = 'login.html';
        });
    }

    // Date picker initialization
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
                timeFormat: 'hh:mm aa',
                firstDay: 0
            },
            range: true,
            multipleDatesSeparator: ' – ',
            dateFormat: 'MMM dd, yyyy',
            autoClose: true,
            buttons: ['clear'],
            selectedDates: [startDate, endDate],
            onSelect: function ({ date }) {
                if (date && date.length === 2) {
                    startDate = date[0];
                    endDate = date[1];
                    saveOverviewDateRange(startDate, endDate);
                    updateDashboard();
                    updateTransactionsList();
                    updateRecurringTransactions()
                }
            }
        });
    }




    // Previous/Next date buttons
    document.getElementById('btnPrevDate')?.addEventListener('click', () => {
        startDate.setDate(startDate.getDate() - 1);
        endDate.setDate(endDate.getDate() - 1);
        datePickerInstance.selectDate([startDate, endDate], { updateTime: false, silent: true });
        saveOverviewDateRange(startDate, endDate);
        updateDashboard();
        updateTransactionsList();
        updateRecurringTransactions()
    });

    document.getElementById('btnNextDate')?.addEventListener('click', () => {
        startDate.setDate(startDate.getDate() + 1);
        endDate.setDate(endDate.getDate() + 1);
        saveOverviewDateRange(startDate, endDate);
        datePickerInstance.selectDate([startDate, endDate], { updateTime: false, silent: true });

        updateDashboard();
        updateTransactionsList();
        updateRecurringTransactions()
    });

    // --- Transaction Modal Logic ---


    // Toggle Modal
    if (btnOpenModal) {
        btnOpenModal.addEventListener('click', () => {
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





    async function fetchCategories() {
        try {
            const res = await apiFetch('/api/categories');
            if (!res.ok) throw new Error(`Failed to fetch categories: ${res.status} ${res.statusText}`);

            const data = await res.json();

            // Reset categories
            categories = { expense: [], income: [] };

            data.forEach(cat => {
                const categoryObj = {
                    id: cat.id,
                    name: cat.name,
                    color: cat.color,
                    icon: cat.icon
                };

                const type = cat.type.toLowerCase();
                if (categories[type]) {
                    categories[type].push(categoryObj);
                }
            });

            // Initial render after fetch
            if (categoryDropdown) {
                renderCategories('expense');
            }

        } catch (err) {
            console.error('Error fetching categories:', err);
            if (categoryList) {
                categoryList.innerHTML = `<div class="p-4 text-center text-xs text-red-500">Error loading categories.<br>${err.message}</div>`;
            }
        }
    }

    function renderCategories(type) {
        if (!categoryList) return;

        // Update Tab Styles
        const tabs = [
            { btn: btnCatTypeExpense, type: 'expense', activeClass: 'bg-rose-50 text-rose-600', inactiveClass: 'text-slate-500 hover:bg-slate-50' },
            { btn: btnCatTypeIncome, type: 'income', activeClass: 'bg-emerald-50 text-emerald-600', inactiveClass: 'text-slate-500 hover:bg-slate-50' }
        ];

        tabs.forEach(tab => {
            if (tab.btn) {
                if (tab.type === type) {
                    tab.btn.className = `flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${tab.activeClass}`;
                } else {
                    tab.btn.className = `flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${tab.inactiveClass}`;
                }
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
                    btnText.dataset.categoryId = cat.id;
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

    // --- Transaction Submission Logic ---
    const btnAddTransaction = document.getElementById('btnAddTransaction');

    if (btnAddTransaction) {
        btnAddTransaction.addEventListener('click', async () => {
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

            // Determine transaction type
            let type = 'expense';
            for (const t of ['expense', 'income']) {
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
                date: new Date(dateStr).toLocaleDateString('en-CA'),
                note: note,
                label: "Personal"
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
                    const errorMessage = typeof err.detail === 'object' ? JSON.stringify(err.detail) : err.detail;
                    throw new Error(errorMessage || 'Failed to add transaction');
                }

                // Success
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

                // Refresh data
                updateDashboard();
                updateTransactionsList();
                updateRecurringTransactions();

            } catch (err) {
                console.error('Transaction submission error:', err);
                Toast.error('Error: ' + err.message);
            }
        });
    }

    // Initialize transaction date picker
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
                dateFormat: 'MMM dd, yyyy',
                timeFormat: 'hh:mm aa',
                firstDay: 0
            },
            dateFormat: 'MMM dd, yyyy',
            autoClose: true,
            position: 'bottom left',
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

    // --- Edit Transaction Modal Logic ---
    const editModal = document.getElementById('editTransactionModal');
    const btnCloseEditModalX = document.getElementById('btnCloseEditModalX');
    const btnCancelEdit = document.getElementById('btnCancelEdit');
    const btnEditCategorySelect = document.getElementById('btnEditCategorySelect');
    const editCategoryDropdown = document.getElementById('editCategoryDropdown');
    const editCategoryList = document.getElementById('editCategoryList');
    const btnEditCatTypeExpense = document.getElementById('btnEditCatTypeExpense');
    const btnEditCatTypeIncome = document.getElementById('btnEditCatTypeIncome');
    const btnSaveTransaction = document.getElementById('btnSaveTransaction');
    const btnDeleteTransaction = document.getElementById('btnDeleteTransaction');

    // Close Edit Modal
    function closeEditModal() {
        editModal.classList.add('hidden');
        currentEditingTransactionId = null;
    }

    if (btnCloseEditModalX) btnCloseEditModalX.addEventListener('click', closeEditModal);
    if (btnCancelEdit) btnCancelEdit.addEventListener('click', closeEditModal);

    // Close on Backdrop Click
    if (editModal) {
        editModal.addEventListener('click', (e) => {
            const backdrop = editModal.querySelector('.absolute.inset-0');
            if (e.target === backdrop) {
                closeEditModal();
            }
        });
    }

    // Toggle Edit Category Dropdown
    if (btnEditCategorySelect) {
        btnEditCategorySelect.addEventListener('click', (e) => {
            e.stopPropagation();
            editCategoryDropdown.classList.toggle('hidden');
            renderEditCategories('expense'); // Default to expense or current type?
        });
    }

    // Close Dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (editCategoryDropdown && !btnEditCategorySelect.contains(e.target) && !editCategoryDropdown.contains(e.target)) {
            editCategoryDropdown.classList.add('hidden');
        }
    });

    function renderEditCategories(type) {
        if (!editCategoryList) return;

        // Update Tab Styles
        const tabs = [
            { btn: btnEditCatTypeExpense, type: 'expense', activeClass: 'bg-rose-50 text-rose-600', inactiveClass: 'text-slate-500 hover:bg-slate-50' },
            { btn: btnEditCatTypeIncome, type: 'income', activeClass: 'bg-emerald-50 text-emerald-600', inactiveClass: 'text-slate-500 hover:bg-slate-50' }
        ];

        tabs.forEach(tab => {
            if (tab.btn) {
                if (tab.type === type) {
                    tab.btn.className = `flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${tab.activeClass}`;
                } else {
                    tab.btn.className = `flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${tab.inactiveClass}`;
                }
            }
        });

        // Clear list
        editCategoryList.innerHTML = '';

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
                    const btnIconContainer = btnEditCategorySelect.querySelector('div');
                    const btnText = btnEditCategorySelect.querySelector('span.truncate');

                    btnIconContainer.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">${cat.icon}</svg>`;
                    btnIconContainer.className = `w-6 h-6 rounded-full text-[${cat.color}] flex items-center justify-center transition-colors`;

                    btnText.textContent = cat.name;
                    btnText.dataset.categoryId = cat.id;
                    btnText.classList.remove('text-slate-400');
                    btnText.classList.add('text-slate-700');

                    editCategoryDropdown.classList.add('hidden');
                });

                editCategoryList.appendChild(btn);
            });
        } else {
            editCategoryList.innerHTML = '<div class="p-4 text-center text-xs text-slate-400">No categories found</div>';
        }
    }

    // Event Listeners for Edit Tabs
    if (btnEditCatTypeExpense) btnEditCatTypeExpense.addEventListener('click', () => renderEditCategories('expense'));
    if (btnEditCatTypeIncome) btnEditCatTypeIncome.addEventListener('click', () => renderEditCategories('income'));

    // Initialize Edit Date Picker
    if (document.getElementById("editTransactionDate")) {
        const editDatePicker = new AirDatepicker('#editTransactionDate', {
            locale: {
                days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
                daysMin: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
                months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
                monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                today: 'Today',
                clear: 'Clear',
                dateFormat: 'MMM dd, yyyy',
                timeFormat: 'hh:mm aa',
                firstDay: 0
            },
            dateFormat: 'MMM dd, yyyy',
            autoClose: true,
            position: 'bottom left'
        });
        // Store instance on element for easy access
        document.getElementById("editTransactionDate")._datepicker = editDatePicker;
    }

    // Save Transaction
    if (btnSaveTransaction) {
        btnSaveTransaction.addEventListener('click', async () => {
            if (!currentEditingTransactionId) return;

            const btnCategoryText = btnEditCategorySelect.querySelector('span.truncate');
            const categoryId = btnCategoryText.dataset.categoryId;
            const dateStr = document.getElementById('editTransactionDate').value;
            const note = document.getElementById('editTransactionNote').value;
            const amountStr = document.getElementById('editTransactionAmount').value;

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

            // Determine type
            let type = 'expense';
            for (const t of ['expense', 'income']) {
                const found = categories[t].find(c => c.id == categoryId);
                if (found) {
                    type = t;
                    break;
                }
            }

            const payload = {
                category_id: parseInt(categoryId),
                amount: parseFloat(amountStr),
                type: type,
                recurrence: selectedRecurrence,
                date: new Date(dateStr).toLocaleDateString('en-CA'),
                note: note,
                label: "Personal"
            };

            try {
                const res = await apiFetch(`/api/transactions/${currentEditingTransactionId}`, {
                    method: 'PUT', // or PATCH
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.detail || 'Failed to update transaction');
                }

                closeEditModal();
                updateDashboard();
                updateTransactionsList();

            } catch (err) {
                Toast.error('Error: ' + err.message);
            }
        });
    }

    // Delete Transaction
    if (btnDeleteTransaction) {
        btnDeleteTransaction.addEventListener('click', async () => {
            if (!currentEditingTransactionId) return;

            // if (!confirm('Are you sure you want to delete this transaction?')) return;

            try {
                const res = await apiFetch(`/api/transactions/${currentEditingTransactionId}`, {
                    method: 'DELETE'
                });

                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.detail || 'Failed to delete transaction');
                }

                closeEditModal();
                updateDashboard();
                updateTransactionsList();
                updateRecurringTransactions();

            } catch (err) {
                Toast.error('Error: ' + err.message);
            }
        });
    }

    async function updateRecurringTransactions() {
        try {
            // Pass the current date range as query parameters
            const startDateStr = startDate.toLocaleDateString('en-CA');
            const endDateStr = endDate.toLocaleDateString('en-CA');
            const res = await apiFetch(
                `/api/transactions/active-recurring?start_date=${startDateStr}&end_date=${endDateStr}`
            );
            if (!res.ok) {
                console.warn('Failed to fetch recurring transactions');
                return;
            }
            const transactions = await res.json();
            const recurringSection = document.getElementById('recurringSection');
            const recurringList = document.getElementById('recurringTransactionsList');
            const recurringCount = document.getElementById('recurringCount');
            if (transactions.length === 0) {
                recurringSection.classList.add('hidden');
                return;
            }
            recurringSection.classList.remove('hidden');
            recurringCount.textContent = transactions.length;
            recurringList.innerHTML = '';
            transactions.forEach(tx => {
                const isIncome = tx.type.toLowerCase() === 'income';
                const amountClass = isIncome ? 'text-emerald-600' : 'text-rose-600';
                const amountSign = isIncome ? '+' : '-';
                // Recurrence badge color
                const recurrenceBadges = {
                    'Every Min': 'bg-purple-100 text-purple-700',
                    'Every Day': 'bg-blue-100 text-blue-700',
                    'Every Week': 'bg-indigo-100 text-indigo-700',
                    'Every Month': 'bg-pink-100 text-pink-700'
                };
                const badgeClass = recurrenceBadges[tx.recurrence] || 'bg-slate-100 text-slate-700';
                const row = document.createElement('div');
                row.className = 'flex items-center justify-between p-4 bg-white rounded-lg border border-emerald-100 hover:border-emerald-300 transition-all cursor-pointer';

                // ✅ ADD CLICK HANDLER
                row.addEventListener('click', () => {
                    tx.date = tx.next_run_date;
                    openEditModal(tx);
                });
                row.innerHTML = `
                <div class="flex items-center gap-4 flex-1">
                    <!-- Category Icon -->
                    <div class="w-12 h-12 rounded-full flex items-center justify-center" style="background-color: ${tx.category_color}20; color: ${tx.category_color};">
                        <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            ${tx.category_icon}
                        </svg>
                    </div>
                    <!-- Transaction Info -->
                    <div class="flex-1">
                        <div class="flex items-center gap-2 flex-wrap">
                            <span class="font-semibold text-slate-700">${tx.category_name}</span>
                            <span class="px-2 py-0.5 ${badgeClass} text-xs font-medium rounded">${tx.recurrence}</span>
                        </div>
                        <div class="text-sm text-slate-500 mt-1">
                            ${tx.note || 'No note'}
                        </div>
                    </div>
                    <!-- Amount -->
                    <div class="text-right min-w-[120px]">
                        <div class="text-lg font-bold ${amountClass}">
                            ${amountSign}${parseFloat(tx.amount).toFixed(2)} USD
                        </div>
                        <div class="text-xs text-slate-400">per occurrence</div>
                    </div>
                </div>
            `;
                recurringList.appendChild(row);
            });
        } catch (err) {
            console.error('Error updating recurring transactions:', err);
        }
    }
    // Auto-refresh every 30 seconds to update "next run" times
    updateRecurringTransactions()
    setInterval(updateRecurringTransactions, 5000);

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
