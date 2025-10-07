document.addEventListener('DOMContentLoaded', () => {
  // Initialize date default to today for convenience
  const dateInput = document.getElementById('date');
  if (dateInput && !dateInput.value) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.value = `${yyyy}-${mm}-${dd}`;
  }
  const App = createApp();
  App.init();
});

function createApp(){
  let allExpenses = [];
  let currentFilters = { category: 'all', from: '', to: '' };

  function init(){
    UIForm.bindForm(async () => await refresh());
    UIList.bindList(async () => await refresh());
    UIFilters.bindFilters(async (filters) => { currentFilters = filters; await refresh(); });
    const exportBtn = document.getElementById('export-csv');
    exportBtn?.addEventListener('click', onExportCsv);
    const importInput = document.getElementById('import-csv');
    importInput?.addEventListener('change', onImportCsv);
    bindTheme();
    bindName();
    maybeRunSmokeTests();
    bindPresets();
    bindBudgets();
    refresh();
  }

  async function refresh(){
    allExpenses = await Store.loadAll();
    const visible = ExpenseFilters.applyFilters(allExpenses, currentFilters);
    UIList.renderList(visible);
    UIStats.renderStats(visible);
    renderBudgets(visible);
  }

  async function onExportCsv(){
    const visible = ExpenseFilters.applyFilters(await Store.loadAll(), currentFilters);
    const rows = [
      ['id','amount','category','date','description'],
      ...visible.map(e => [e.id, e.amount, e.category, Format.formatDateForCsv(e.date), e.description || ''])
    ];
    Csv.downloadCsv('expenses.csv', rows);
  }

  async function onImportCsv(e){
    const file = e.target.files?.[0];
    if(!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(Boolean);
    const header = lines.shift();
    const cols = header?.split(',').map(s=>s.trim().replace(/^"|"$/g,'')) || [];
    const idx = Object.fromEntries(cols.map((c,i)=>[c,i]));
    const toAdd = [];
    for(const line of lines){
      const cells = parseCsvLine(line);
      const amount = cells[idx.amount] || cells[idx.Amount];
      const category = cells[idx.category] || cells[idx.Category];
      let date = cells[idx.date] || cells[idx.Date];
      const description = cells[idx.description] || cells[idx.Description] || '';
      
      // Normalize date format for import (handle MM/DD/YYYY, DD/MM/YYYY, etc.)
      date = normalizeDateForImport(date);
      
      const { valid } = Validators.validateExpenseInput({ amount, category, date, description });
      if(valid) toAdd.push(Store.createExpense({ amount, category, date, description }));
    }
    for(const exp of toAdd){ await Store.add(exp); }
    Toast.showToast(`Imported ${toAdd.length} expenses`, { type: 'success' });
    await refresh();
    e.target.value = '';
  }

  function normalizeDateForImport(dateStr){
    if(!dateStr) return '';
    // Handle various date formats and convert to YYYY-MM-DD
    try {
      // If already in YYYY-MM-DD format, return as is
      if(/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
      
      // Try to parse as Date and convert to YYYY-MM-DD
      const date = new Date(dateStr);
      if(isNaN(date.getTime())) return dateStr; // Return original if can't parse
      
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    } catch {
      return dateStr; // Return original if any error
    }
  }

  function parseCsvLine(line){
    const out = []; let cur=''; let inQ=false;
    for(let i=0;i<line.length;i++){
      const ch=line[i];
      if(ch==='"'){
        if(inQ && line[i+1]==='"'){ cur+='"'; i++; }
        else inQ = !inQ;
      } else if(ch===',' && !inQ){ out.push(cur); cur=''; }
      else cur+=ch;
    }
    out.push(cur);
    return out.map(s=>s.trim());
  }

  function bindTheme(){
    const btn = document.getElementById('theme-toggle');
    const saved = localStorage.getItem('pet:theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    updateThemeButton(saved);
    btn?.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('pet:theme', next);
      updateThemeButton(next);
    });
  }
  function updateThemeButton(theme){
    const icon = document.querySelector('#theme-toggle .toggle-icon');
    const text = document.querySelector('#theme-toggle .toggle-text');
    if(icon) icon.textContent = theme === 'dark' ? '🌙' : '☀️';
    if(text) text.textContent = theme === 'dark' ? 'Dark' : 'Light';
  }

  function bindName(){
    const greet = document.getElementById('greeting');
    const btn = document.getElementById('edit-name');
    const saved = localStorage.getItem('pet:name') || '';
    if(greet) greet.textContent = saved ? `Hi, ${saved}` : '';
    btn?.addEventListener('click', () => {
      const cur = localStorage.getItem('pet:name') || '';
      const val = prompt('Enter your name', cur) || '';
      localStorage.setItem('pet:name', val.trim());
      if(greet) greet.textContent = val.trim() ? `Hi, ${val.trim()}` : '';
    });
  }

  function maybeRunSmokeTests(){
    const params = new URLSearchParams(location.search);
    if(params.get('test') !== '1') return;
    (async () => {
      const before = (await Store.loadAll()).length;
      const exp = Store.createExpense({ amount: 12.34, category: 'Food', date: todayStr(), description: 'Test' });
      await Store.add(exp);
      const afterAdd = (await Store.loadAll()).length;
      await Store.removeById(exp.id);
      const afterDel = (await Store.loadAll()).length;
      console.log('Smoke test:', { before, afterAdd, afterDel });
      Toast.showToast('Smoke tests ran. See console.', { type: 'success' });
    })();
  }

  function todayStr(){
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth()+1).padStart(2,'0');
    const dd = String(d.getDate()).padStart(2,'0');
    return `${yyyy}-${mm}-${dd}`;
  }

  // Presets
  function bindPresets(){
    const addBtn = document.getElementById('add-preset');
    const manageBtn = document.getElementById('manage-presets');
    const list = document.getElementById('presets-list');
    if(addBtn){ addBtn.addEventListener('click', onAddPreset); }
    if(manageBtn){ manageBtn.addEventListener('click', onManagePresets); }
    renderPresets(list);
  }
  function getPresets(){
    try { return JSON.parse(localStorage.getItem('pet:presets')||'[]'); } catch { return []; }
  }
  function setPresets(p){ localStorage.setItem('pet:presets', JSON.stringify(p)); }
  function renderPresets(container){
    if(!container) return;
    Dom.clear(container);
    const presets = getPresets();
    if(!presets.length){ container.appendChild(Dom.el('div', { class:'empty' }, 'No presets yet')); return; }
    presets.forEach((p, idx) => {
      const chip = Dom.el('div', { class:'preset' });
      chip.append(
        Dom.el('span', { class:'name' }, `${p.name} • ${p.category} • ${Format.formatCurrency(p.amount)}`),
        Dom.el('button', { class:'btn apply' }, 'Apply')
      );
      chip.querySelector('.apply').addEventListener('click', async () => {
        const exp = Store.createExpense({ amount: p.amount, category: p.category, date: todayStr(), description: p.description||'' });
        await Store.add(exp); Toast.showToast('Preset added', { type:'success' }); await refresh();
      });
      container.appendChild(chip);
    });
  }
  function onAddPreset(){
    const name = prompt('Preset name'); if(!name) return;
    const amount = Number(prompt('Amount')); if(!(amount>0)) return alert('Invalid amount');
    const category = prompt('Category (Food, Transport, Entertainment, Bills, Shopping, Other)');
    const description = prompt('Description (optional)')||'';
    const presets = getPresets(); presets.push({ name, amount, category, description }); setPresets(presets);
    renderPresets(document.getElementById('presets-list'));
  }
  function onManagePresets(){
    const presets = getPresets();
    if(!presets.length){ return alert('No presets to manage'); }
    const names = presets.map((p,i)=> `${i+1}. ${p.name} (${p.category})`).join('\n');
    const choice = prompt(`Delete which preset?\n${names}\nEnter number, or 0 to clear all, or Cancel`, '');
    if(choice == null) return; // cancel
    const idx = Number(choice) - 1;
    if(choice === '0'){
      if(confirm('Clear all presets?')) setPresets([]);
    } else if(Number.isInteger(idx) && idx>=0 && idx<presets.length){
      presets.splice(idx,1); setPresets(presets);
    }
    renderPresets(document.getElementById('presets-list'));
  }

  // loader removed

  // Budgets
  function bindBudgets(){
    document.getElementById('edit-budgets')?.addEventListener('click', onEditBudgets);
  }
  function getBudgets(){ try { return JSON.parse(localStorage.getItem('pet:budgets')||'{}'); } catch { return {}; } }
  function setBudgets(b){ localStorage.setItem('pet:budgets', JSON.stringify(b)); }
  function renderBudgets(expenses){
    const container = document.getElementById('budgets-list'); if(!container) return;
    Dom.clear(container);
    const budgets = getBudgets();
    const spendByCat = expenses.reduce((m,e)=>{ m[e.category]=(m[e.category]||0)+Number(e.amount||0); return m; },{});
    const cats = Object.keys({ ...budgets, ...spendByCat });
    if(!cats.length){ container.appendChild(Dom.el('div', { class:'empty' }, 'No budgets set')); return; }
    cats.forEach(cat => {
      const target = Number(budgets[cat]||0);
      const spent = Number(spendByCat[cat]||0);
      const pct = target>0 ? Math.min(100, Math.round((spent/target)*100)) : 0;
      const row = Dom.el('div', { class:'budget-item' });
      row.append(
        Dom.el('div', { class:'label' }, cat),
        (()=>{ const t=Dom.el('div',{class:'track'}); const f=Dom.el('div',{class:'fill'}); f.style.width=pct+'%'; t.appendChild(f); return t; })(),
        Dom.el('div', { class:'value' }, `${Format.formatCurrency(spent)} / ${target?Format.formatCurrency(target):'—'}`)
      );
      container.appendChild(row);
    });
  }
  function onEditBudgets(){
    const cur = getBudgets();
    const input = prompt('Set budgets as JSON, e.g. {"Food": 300, "Transport": 100}', JSON.stringify(cur));
    if(!input) return;
    try { const parsed = JSON.parse(input); setBudgets(parsed); refresh(); }
    catch { alert('Invalid JSON'); }
  }

  return { init };
}


