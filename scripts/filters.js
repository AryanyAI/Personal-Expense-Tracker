(function(){
  function applyFilters(expenses, { category='all', from='', to='' }={}){
    return expenses.filter(e => {
      if(category !== 'all' && e.category !== category) return false;
      if(from && e.date < from) return false;
      if(to && e.date > to) return false;
      return true;
    });
  }
  window.ExpenseFilters = { applyFilters };
})();


