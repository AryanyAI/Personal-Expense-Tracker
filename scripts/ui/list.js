(function(){
  function renderList(expenses){
    const list = document.getElementById('expenses-list');
    const empty = document.getElementById('expenses-empty');
    if(!list || !empty) return;
    Dom.clear(list);
    if(!expenses.length){ empty.style.display = 'block'; return; }
    empty.style.display = 'none';
    const frag = document.createDocumentFragment();
    expenses.forEach(e => frag.appendChild(renderItem(e)));
    list.appendChild(frag);
  }

  function renderItem(e){
    const li = Dom.el('li', { class: 'list-item', 'data-id': e.id });
    const left = Dom.el('div');
    const title = Dom.el('div', { class: 'amount' }, Format.formatCurrency(e.amount));
    const meta = Dom.el('div', { class: 'meta' }, `${e.category} • ${Format.formatDate(e.date)}${e.description ? ' • ' + e.description : ''}`);
    left.append(title, meta);
    const actions = Dom.el('div', { class: 'actions' });
    const del = Dom.el('button', { class: 'btn', 'data-action': 'delete', title: 'Delete' }, 'Delete');
    actions.appendChild(del);
    li.append(left, actions);
    return li;
  }

  function bindList(onDeleted){
    const list = document.getElementById('expenses-list');
    if(!list) return;
    Dom.delegate(list, 'button[data-action="delete"]', 'click', (e, btn) => {
      const li = btn.closest('.list-item');
      const id = li && li.getAttribute('data-id');
      if(!id) return;
      if(confirm('Delete this expense?')){
        Store.removeById(id);
        Toast.showToast('Expense deleted', { type: 'success' });
        onDeleted && onDeleted(id);
      }
    });
  }

  window.UIList = { renderList, bindList };
})();


