const expenseForm = document.getElementById('expense-form');
const transactionList = document.getElementById('transaction-list');
const categorySummary = document.getElementById('category-summary');
const filterSelect = document.getElementById('filter-cat');
const searchInput = document.getElementById('search-input');

const BUDGET_LIMIT = 10000;
let transactions = JSON.parse(localStorage.getItem('finData')) || [];

function render() {
    transactionList.innerHTML = '';
    categorySummary.innerHTML = '';
    
    let totalSpent = 0;
    
    const catTotals = { 
        "Living Essentials": 0, 
        "Transport": 0, 
        "Shopping": 0, 
        "Entertainment": 0, 
        "Food": 0, 
        "Health & Wellness": 0, 
        "Miscellaneous": 0 
    };

    const search = searchInput.value.toLowerCase();
    const filter = filterSelect.value;

    transactions.forEach(t => {
        totalSpent += t.amount;
        if (catTotals.hasOwnProperty(t.category)) {
            catTotals[t.category] += t.amount;
        }
    });

    const filtered = transactions.filter(t => {
        const matchesSearch = t.name.toLowerCase().includes(search);
        const matchesFilter = filter === 'All' || t.category === filter;
        return matchesSearch && matchesFilter;
    });

    filtered.forEach((t, index) => {
        const li = document.createElement('li');
        li.className = 'item-row';
        li.innerHTML = `
            <div>
                <strong>${t.name}</strong><br>
                <small>${t.category} | ${t.date}</small>
            </div>
            <div>
                <span>₹${t.amount.toLocaleString('en-IN')}</span>
                <button onclick="deleteTx(${index})" style="color:red; background:none; border:none; cursor:pointer; margin-left:15px;">✕</button>
            </div>
        `;
        transactionList.appendChild(li);
    });

    Object.keys(catTotals).forEach(cat => {
        const div = document.createElement('div');
        div.className = 'cat-row';
        div.innerHTML = `<span>${cat}</span> <strong>₹${catTotals[cat].toLocaleString('en-IN')}</strong>`;
        categorySummary.appendChild(div);
    });

    const balance = BUDGET_LIMIT - totalSpent;
    document.getElementById('total-spent').innerText = `₹${totalSpent.toLocaleString('en-IN')}`;
    document.getElementById('current-balance').innerText = `₹${balance.toLocaleString('en-IN')}`;
    
    const usagePercent = Math.min((totalSpent / BUDGET_LIMIT) * 100, 100);
    document.getElementById('progress-bar').style.width = usagePercent + '%';
    document.getElementById('progress-status').innerText = `${usagePercent.toFixed(1)}% of budget used`;

    localStorage.setItem('finData', JSON.stringify(transactions));
}

expenseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newTx = {
        name: document.getElementById('t-name').value,
        amount: parseFloat(document.getElementById('t-amount').value),
        category: document.getElementById('t-cat').value,
        date: new Date().toLocaleDateString('en-IN')
    };
    transactions.push(newTx);
    expenseForm.reset();
    render();
});

window.deleteTx = (i) => {
    transactions.splice(i, 1);
    render();
};

filterSelect.addEventListener('change', render);
searchInput.addEventListener('input', render);

render();