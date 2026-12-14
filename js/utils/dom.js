export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function toast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const icons = { info: 'ℹ️', success: '✅', warning: '⚠️', error: '❌' };
  const node = document.createElement('div');
  node.className = 'toast';
  node.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${escapeHtml(message)}</span>`;
  container.appendChild(node);
  setTimeout(() => {
    node.style.opacity = '0';
    node.style.transform = 'translateY(8px)';
    node.style.transition = 'all 0.2s ease';
    setTimeout(() => node.remove(), 220);
  }, 2800);
}

export function downloadReport(filename, title, sections) {
  const lines = [
    `CSVERSE SIMULATION REPORT`,
    `Title: ${title}`,
    `Generated: ${new Date().toLocaleString()}`,
    `============================================================`,
    ''
  ];
  for (const sec of sections) {
    lines.push(`## ${sec.heading}`);
    lines.push(sec.body);
    lines.push('');
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast(`Report downloaded: ${filename}`, 'success');
}
