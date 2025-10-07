(function(){
  function toCsv(rows){
    return rows.map(row => row.map(escapeCell).join(',')).join('\n');
  }
  function escapeCell(v){
    if(v == null) return '';
    const s = String(v).replace(/"/g, '""');
    if(/[",\n]/.test(s)) return `"${s}"`;
    return s;
  }
  function downloadCsv(filename, rows){
    const csv = toCsv(rows);
    // Add UTF-8 BOM to help Excel recognize the encoding and format correctly
    const csvWithBom = '\uFEFF' + csv;
    const blob = new Blob([csvWithBom], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 0);
  }
  window.Csv = { toCsv, downloadCsv };
})();


