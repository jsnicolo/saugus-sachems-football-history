/* Search the published roster without changing its source fields. */
(() => {
 const query=document.getElementById('hof-query'),year=document.getElementById('hof-year'),order=document.getElementById('hof-order'),body=document.getElementById('hof-rows');
 const rows=[...body.rows];
 const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const update=()=>{
  const terms=normalize(query.value).trim().split(/\s+/).filter(Boolean);
  const sorted=[...rows].sort((a,b)=>order.value==='name'?a.cells[0].textContent.localeCompare(b.cells[0].textContent): (Number(a.dataset.induction)-Number(b.dataset.induction))*(order.value==='newest'?-1:1));
  let shown=0;
  sorted.forEach(row=>{row.hidden=(year.value!=='all'&&row.dataset.induction!==year.value)||!terms.every(term=>normalize(row.textContent).includes(term));if(!row.hidden)shown++;body.append(row);});
  document.getElementById('hof-count').textContent=`${shown} of ${rows.length} entries`;
  document.getElementById('hof-empty').hidden=shown!==0;
 };
 [query,year,order].forEach(control=>control.addEventListener('input',update));update();
})();
