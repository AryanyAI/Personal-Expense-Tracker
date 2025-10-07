(function(){
  const MAX_AMOUNT = 1000000;
  const MAX_DESC = 200;
  const CATS = ['Food','Transport','Entertainment','Bills','Shopping','Other'];

  function validateExpenseInput({ amount, category, date, description }){
    const errors = {};
    const amt = Number(amount);
    if(!amount && amount !== 0) errors.amount = 'Amount is required';
    else if(Number.isNaN(amt)) errors.amount = 'Amount must be numeric';
    else if(!(amt > 0)) errors.amount = 'Amount must be positive';
    else if(!/^\d+(?:\.\d{1,2})?$/.test(String(amount))) errors.amount = 'Max two decimals allowed';
    else if(amt > MAX_AMOUNT) errors.amount = `Amount must be ≤ ${MAX_AMOUNT}`;

    if(!category) errors.category = 'Category is required';
    else if(!CATS.includes(category)) errors.category = 'Invalid category';

    if(!date) errors.date = 'Date is required';
    else if(!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.date = 'Invalid date format';
    else if(date > todayStr()) errors.date = 'Date cannot be in the future';

    if(description && String(description).trim().length > MAX_DESC) errors.description = `Max ${MAX_DESC} chars`;

    return { valid: Object.keys(errors).length === 0, errors };
  }

  function todayStr(){
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2,'0');
    const dd = String(d.getDate()).padStart(2,'0');
    return `${yyyy}-${mm}-${dd}`;
  }

  window.Validators = { validateExpenseInput };
})();


