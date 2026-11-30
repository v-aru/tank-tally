function drawPieChart(summary) {
  const canvas = document.getElementById('pie-chart');
  const legend = document.getElementById('chart-legend');
  const ctx = canvas.getContext('2d');
  const total = summary.reduce((s, r) => s + r.total_eur, 0);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  legend.innerHTML = '';

  if (total === 0) {
    document.getElementById('chart-card').style.display = 'none';
    return;
  }

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const radius = Math.min(cx, cy) - 4;
  let angle = -Math.PI / 2;

  summary.forEach((row, i) => {
    const slice = (row.total_eur / total) * Math.PI * 2;
    const color = CHART_COLORS[i % CHART_COLORS.length];

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + slice);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    angle += slice;

    const pct = ((row.total_eur / total) * 100).toFixed(0);
    const item = document.createElement('div');
    item.className = 'legend-item';
    item.innerHTML = `<span class="legend-swatch" style="background:${color}"></span>${monthLabel(row.month)} — ${fmtEur(row.total_eur)} (${pct}%)`;
    item.addEventListener('click', () => {
      window.location.href = `month.html?month=${row.month}`;
    });
    legend.appendChild(item);
  });
}

async function loadSummary() {
  const summary = await fetch('/api/summary').then((r) => r.json());
  const cardsEl = document.getElementById('totals-cards');
  const tbody = document.querySelector('#summary-table tbody');

  const totalLitres = summary.reduce((s, r) => s + r.total_litres, 0);
  const totalEur = summary.reduce((s, r) => s + r.total_eur, 0);

  cardsEl.innerHTML = `
    <div class="card">
      <div class="label">Total litres (all time)</div>
      <div class="value">${fmtLitres(totalLitres)}</div>
    </div>
    <div class="card">
      <div class="label">Total spent (all time)</div>
      <div class="value">${fmtEur(totalEur)}</div>
    </div>
    <div class="card">
      <div class="label">Fill-ups logged</div>
      <div class="value">${summary.reduce((s, r) => s + r.fill_ups, 0)}</div>
    </div>
  `;

  drawPieChart(summary);

  if (summary.length === 0) {
    document.getElementById('summary-table').outerHTML =
      '<p class="empty">No bills yet. <a href="add.html">Add your first one</a>.</p>';
    return;
  }

  const maxEur = Math.max(...summary.map((r) => r.total_eur));
  tbody.innerHTML = summary
    .map(
      (r) => `
    <tr data-month="${r.month}">
      <td>${monthLabel(r.month)}</td>
      <td>${fmtLitres(r.total_litres)}</td>
      <td>
        <div class="bar-row">
          <span>${fmtEur(r.total_eur)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${(r.total_eur / maxEur) * 100}%"></div></div>
        </div>
      </td>
      <td>${r.fill_ups}</td>
    </tr>
  `
    )
    .join('');

  tbody.querySelectorAll('tr[data-month]').forEach((tr) => {
    tr.addEventListener('click', () => {
      window.location.href = `month.html?month=${tr.dataset.month}`;
    });
  });
}

loadSummary();
