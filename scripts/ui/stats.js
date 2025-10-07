(function(){
  function renderStats(expenses){
    const { total, count, average, byCategory } = Stats.computeStats(expenses);
    const totalEl = document.getElementById('stat-total');
    const countEl = document.getElementById('stat-count');
    const avgEl = document.getElementById('stat-average');
    if(totalEl) totalEl.textContent = Format.formatCurrency(total);
    if(countEl) countEl.textContent = String(count);
    if(avgEl) avgEl.textContent = count ? Format.formatCurrency(average) : '—';

    const chart = document.getElementById('category-chart');
    if(!chart) return;
    Dom.clear(chart);
    const entries = Object.entries(byCategory);
    if(!entries.length){
      chart.appendChild(Dom.el('div', { class: 'empty' }, 'No data to visualize'));
      return;
    }
    const max = Math.max(...entries.map(([,v]) => v));
    entries.sort((a,b)=> b[1]-a[1]).forEach(([cat, val]) => {
      const pct = max ? Math.round((val / max) * 100) : 0;
      const row = Dom.el('div', { class: 'bar' });
      const label = Dom.el('div', { class: 'label' }, cat);
      const track = Dom.el('div', { class: 'track' });
      const fill = Dom.el('div', { class: 'fill' });
      fill.style.width = pct + '%';
      track.appendChild(fill);
      const value = Dom.el('div', { class: 'value' }, Format.formatCurrency(val));
      row.append(label, track, value);
      chart.appendChild(row);
    });

    // Also render budgets if available (hook in app.js will call renderBudgets)
  }

  window.UIStats = { renderStats };
})();


