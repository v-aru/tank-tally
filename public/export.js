(function () {
  const monthParam = new URLSearchParams(window.location.search).get('month');
  const formatSelect = document.getElementById('export-format');
  const downloadLink = document.getElementById('export-download');
  const emailBtn = document.getElementById('export-email');
  const statusEl = document.getElementById('export-status');

  function buildQuery() {
    const params = new URLSearchParams({ format: formatSelect.value });
    if (monthParam) params.set('month', monthParam);
    return params.toString();
  }

  function updateDownloadLink() {
    downloadLink.href = `/api/export?${buildQuery()}`;
  }

  formatSelect.addEventListener('change', updateDownloadLink);
  updateDownloadLink();

  emailBtn.addEventListener('click', async () => {
    emailBtn.disabled = true;
    statusEl.textContent = 'Sending…';
    try {
      const res = await fetch(`/api/export/email?${buildQuery()}`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send');
      statusEl.textContent = 'Sent!';
    } catch (err) {
      statusEl.textContent = '';
      alert(`Could not send email: ${err.message}`);
    } finally {
      emailBtn.disabled = false;
      setTimeout(() => {
        statusEl.textContent = '';
      }, 3000);
    }
  });
})();
