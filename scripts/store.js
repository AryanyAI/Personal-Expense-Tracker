(function(){
  const STORAGE_KEY = 'pet:expenses:v1';
  const ALLOWED_CATEGORIES = ['Food','Transport','Entertainment','Bills','Shopping','Other'];
  let useBackend = false;

  // Probe backend
  (async function probe(){
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      useBackend = res.ok;
    } catch { useBackend = false; }
  })();

  async function loadAll(){
    if(useBackend){
      const res = await fetch('/api/expenses');
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if(!raw) return [];
      const data = JSON.parse(raw);
      if(!Array.isArray(data)) return [];
      return data.filter(validExpenseShape);
    } catch { return []; }
  }

  function saveAll(expenses){
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses)); }
    catch (e) { throw new Error('Unable to save data. Storage full?'); }
  }

  async function add(expense){
    if(useBackend){
      const res = await fetch('/api/expenses', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(expense) });
      if(!res.ok) throw new Error('Failed to save');
      return await res.json();
    }
    const expenses = await loadAll();
    expenses.push(expense);
    saveAll(expenses);
    return expense;
  }

  async function removeById(id){
    if(useBackend){
      const res = await fetch(`/api/expenses/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if(!res.ok) throw new Error('Failed to delete');
      return true;
    }
    const expenses = (await loadAll()).filter(e => e.id !== id);
    saveAll(expenses);
    return true;
  }

  function replaceAll(newExpenses){ saveAll(newExpenses); }

  function validExpenseShape(e){
    if(!e || typeof e !== 'object') return false;
    if(typeof e.id !== 'string') return false;
    if(typeof e.amount !== 'number' || !(e.amount > 0)) return false;
    if(typeof e.category !== 'string' || !ALLOWED_CATEGORIES.includes(e.category)) return false;
    if(typeof e.date !== 'string') return false;
    return true;
  }

  function createExpense({ amount, category, date, description }){
    const id = generateId();
    return {
      id,
      amount: Number(amount),
      category,
      date,
      description: (description || '').trim(),
      createdAt: new Date().toISOString()
    };
  }

  function generateId(){
    // Timestamp + random for uniqueness
    return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`;
  }

  window.Store = { loadAll, add, removeById, replaceAll, createExpense, ALLOWED_CATEGORIES };
})();


