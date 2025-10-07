(function(){
  function computeStats(expenses){
    const count = expenses.length;
    const total = expenses.reduce((s,e)=> s + Number(e.amount || 0), 0);
    const average = count ? total / count : 0;
    const byCategory = expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + Number(e.amount || 0);
      return acc;
    }, {});
    return { total, count, average, byCategory };
  }
  window.Stats = { computeStats };
})();


