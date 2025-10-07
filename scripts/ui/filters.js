(function(){
  function getFilters(){
    const cat = document.getElementById('filter-category');
    const from = document.getElementById('filter-from');
    const to = document.getElementById('filter-to');
    return { category: cat?.value || 'all', from: from?.value || '', to: to?.value || '' };
  }

  function bindFilters(onChange){
    const form = document.getElementById('filters-form');
    const clearBtn = document.getElementById('filters-clear');
    if(form){
      form.addEventListener('submit', e => { e.preventDefault(); onChange && onChange(getFilters()); });
    }
    if(clearBtn){
      clearBtn.addEventListener('click', () => {
        form?.reset();
        onChange && onChange({ category: 'all', from: '', to: '' });
      });
    }
  }

  window.UIFilters = { bindFilters, getFilters };
})();


