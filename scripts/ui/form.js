(function(){
  function bindForm(onAdded){
    const form = document.getElementById('expense-form');
    if(!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      const { valid, errors } = Validators.validateExpenseInput(data);
      clearErrors(form);
      if(!valid){
        showErrors(form, errors);
        Toast.showToast('Please fix validation errors', { type: 'error' });
        return;
      }
      try {
        const expense = Store.createExpense(data);
        Store.add(expense);
        form.reset();
        const dateInput = document.getElementById('date');
        if(dateInput) dateInput.value = expense.date;
        Toast.showToast('Expense added', { type: 'success' });
        onAdded && onAdded(expense);
      } catch (err){
        Toast.showToast(err.message || 'Failed to save expense', { type: 'error' });
      }
    });
  }

  function clearErrors(form){
    Dom.qsa('.error', form).forEach(e => e.textContent = '');
  }
  function showErrors(form, errors){
    Object.entries(errors).forEach(([field,msg]) => {
      const el = form.querySelector(`[data-error-for="${field}"]`);
      if(el) el.textContent = msg;
    });
  }

  window.UIForm = { bindForm };
})();


