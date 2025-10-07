(function(){
  const currency = new Intl.NumberFormat(undefined, { style: 'currency', currency: guessCurrency() });

  function guessCurrency(){
    // Basic heuristic; fall back to USD
    try {
      const region = Intl.DateTimeFormat().resolvedOptions().locale.split('-')[1] || 'US';
      const mapping = { US:'USD', GB:'GBP', IN:'INR', EU:'EUR', CA:'CAD', AU:'AUD' };
      return mapping[region] || 'USD';
    } catch { return 'USD'; }
  }

  function formatCurrency(amount){
    return currency.format(Number(amount || 0));
  }

  function formatDate(yyyyMmDd){
    if(!yyyyMmDd) return '';
    try { return new Date(yyyyMmDd + 'T00:00:00').toLocaleDateString(); } catch { return yyyyMmDd; }
  }

  function formatDateForCsv(yyyyMmDd){
    if(!yyyyMmDd) return '';
    // Use ISO 8601 format (YYYY-MM-DD) which is universally recognized by Excel
    // This format is less prone to regional interpretation issues
    try {
      // Validate the input format first
      if(!/^\d{4}-\d{2}-\d{2}$/.test(yyyyMmDd)) {
        // If not in YYYY-MM-DD format, try to parse and convert
        const date = new Date(yyyyMmDd + 'T00:00:00');
        if(isNaN(date.getTime())) return yyyyMmDd;
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
      }
      // Already in correct format, return as-is
      return yyyyMmDd;
    } catch { return yyyyMmDd; }
  }

  window.Format = { formatCurrency, formatDate, formatDateForCsv };
})();


