const month = new URLSearchParams(window.location.search).get('month');
if (!month) window.location.href = 'index.html';

let billsCache = [];
let editingId = null;

function displayRow(b) {
  return `
    <tr>
      <td>${b.date}</td>
      <td>${escapeHtml(b.station || '—')}</td>
      <td>${fmtLitres(b.litres)}</td>
      <td>${b.amount.toFixed(2)} ${b.currency}</td>
      <td>${fmtEur(b.amount_eur)}</td>
      <td>${b.receipt_image ? `<a href="${b.receipt_image}" target="_blank">view</a>` : '—'}</td>
      <td>
        <button class="btn secondary" data-edit="${b.id}">Edit</button>
        <button class="btn danger" data-delete="${b.id}">Delete</button>
      </td>
    </tr>
  `;
}

function editRow(b) {
  return `
    <tr data-editing="${b.id}">
      <td><input type="date" class="edit-date" value="${b.date}" /></td>
      <td><input type="text" class="edit-station" value="${escapeHtml(b.station || '')}" /></td>
      <td><input type="number" step="0.01" min="0" class="edit-litres" value="${b.litres}" /></td>
      <td>
        <input type="number" step="0.01" min="0" class="edit-amount" value="${b.amount}" style="width:80px" />
        <input type="text" maxlength="3" class="edit-currency" value="${b.currency}" style="width:50px" />
      </td>
      <td>${fmtEur(b.amount_eur)}</td>
      <td>${b.receipt_image ? `<a href="${b.receipt_image}" target="_blank">view</a>` : '—'}</td>
      <td>
        <button class="btn" data-save="${b.id}">Save</button>
        <button class="btn secondary" data-cancel="${b.id}">Cancel</button>
      </td>
    </tr>
  `;
}

function renderTotals() {
  const totalLitres = billsCache.reduce((s, b) => s + b.litres, 0);
  const totalEur = billsCache.reduce((s, b) => s + b.amount_eur, 0);
  document.getElementById('totals-cards').innerHTML = `
    <div class="card">
      <div class="label">Litres this month</div>
      <div class="value">${fmtLitres(totalLitres)}</div>
    </div>
    <div class="card">
      <div class="label">Spent this month</div>
      <div class="value">${fmtEur(totalEur)}</div>
    </div>
    <div class="card">
      <div class="label">Fill-ups</div>
      <div class="value">${billsCache.length}</div>
    </div>
  `;
}

function renderBillsTable() {
  const tbody = document.querySelector('#bills-table tbody');

  if (billsCache.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty">No bills this month.</td></tr>';
    return;
  }

  tbody.innerHTML = billsCache.map((b) => (editingId === b.id ? editRow(b) : displayRow(b))).join('');

  tbody.querySelectorAll('button[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      editingId = Number(btn.dataset.edit);
      renderBillsTable();
    });
  });

  tbody.querySelectorAll('button[data-cancel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      editingId = null;
      renderBillsTable();
    });
  });

  tbody.querySelectorAll('button[data-delete]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this bill?')) return;
      await fetch(`/api/bills/${btn.dataset.delete}`, { method: 'DELETE' });
      loadBills();
    });
  });

  tbody.querySelectorAll('button[data-save]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const row = tbody.querySelector(`tr[data-editing="${btn.dataset.save}"]`);
      const payload = {
        date: row.querySelector('.edit-date').value,
        station: row.querySelector('.edit-station').value,
        litres: row.querySelector('.edit-litres').value,
        amount: row.querySelector('.edit-amount').value,
        currency: row.querySelector('.edit-currency').value,
      };

      try {
        const res = await fetch(`/api/bills/${btn.dataset.save}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed to save');
        editingId = null;
        loadBills();
      } catch (err) {
        alert(`Error saving: ${err.message}`);
      }
    });
  });
}

async function loadBills() {
  billsCache = await fetch(`/api/bills?month=${month}`).then((r) => r.json());
  renderTotals();
  renderBillsTable();
}

document.getElementById('month-title').textContent = monthLabel(month);
loadBills();
