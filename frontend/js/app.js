document.addEventListener('DOMContentLoaded', () => {
  const panel = document.getElementById('panel');
  const byId = id => document.getElementById(id);

  function setPanel(html){ panel.innerHTML = html; }

  async function fetchStudents(){ let res = await fetch('../backend/get_students.php'); return res.json(); }
  async function fetchLostItems(){ let res = await fetch('../backend/get_lost_items.php'); return res.json(); }

  document.getElementById('show-add-student').addEventListener('click', async () => {
    setPanel(`
      <h2>Add Student</h2>
      <form id="form-student">
        <input class="input" name="name" placeholder="Full name" required />
        <input class="input" name="student_id" placeholder="Student ID (e.g. LU-2025-001)" required />
        <label>Batch <small class="small">select 50-66</small></label>
        <select class="input" name="batch" id="batchSelect" required></select>
        <div><button class="btn-primary" type="submit">Add Student</button></div>
      </form>
      <div id="student-msg" class="small"></div>
      <h3>Added Students</h3>
      <div id="students-list" class="small">Loading...</div>
    `);
    const batchSelect = byId('batchSelect');
    for(let b=50;b<=66;b++){ let o=document.createElement('option'); o.value=b; o.textContent=b; batchSelect.appendChild(o); }
    byId('form-student').addEventListener('submit', async e=>{
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = await fetch('../backend/add_student.php', { method:'POST', body:fd });
      const txt = await res.text();
      byId('student-msg').innerText = txt;
      e.target.reset();
      loadStudentsList();
    });
    loadStudentsList();
  });

  async function loadStudentsList(){
    const el = byId('students-list');
    el.innerText = 'Loading...';
    const students = await fetchStudents();
    if(!students.length){ el.innerHTML = '<p class="small">No students added yet.</p>'; return; }
    let html = '<table class="table"><thead><tr><th>Student ID</th><th>Name</th><th>Batch</th></tr></thead><tbody>';
    students.forEach(s=> html += `<tr><td>${escapeHtml(s.student_id)}</td><td>${escapeHtml(s.name)}</td><td>${escapeHtml(s.batch)}</td></tr>`);
    html += '</tbody></table>';
    el.innerHTML = html;
  }

  document.getElementById('show-lost').addEventListener('click', async ()=>{
    const students = await fetchStudents();
    if(!students.length){ setPanel('<p class="small">Add students first (Dashboard → Add Student).</p>'); return; }
    let options = students.map(s=>`<option value="${s.student_id}">${escapeHtml(s.name)} (${escapeHtml(s.student_id)})</option>`).join('');
    setPanel(`
      <h2>Report Lost Item</h2>
      <form id="form-lost">
        <label>Student</label>
        <select class="input" name="student_id" required>${options}</select>
        <input class="input" name="product" placeholder="Product description" required />
        <input class="input" name="date_lost" type="date" required />
        <input class="input" name="location" placeholder="Location where it was lost" required />
        <textarea class="input" name="notes" placeholder="Notes (optional)"></textarea>
        <div><button class="btn-primary" type="submit">Report Lost</button></div>
      </form>
      <div id="lost-msg" class="small"></div>
    `);
    byId('form-lost').addEventListener('submit', async e=>{
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = await fetch('../backend/add_lost.php', { method:'POST', body:fd });
      const txt = await res.text();
      byId('lost-msg').innerText = txt;
      e.target.reset();
    });
  });

  document.getElementById('show-found').addEventListener('click', async ()=>{
    const students = await fetchStudents();
    const lostItems = await fetchLostItems();
    if(!students.length){ setPanel('<p class="small">Add students first.</p>'); return; }
    if(!lostItems.length){ setPanel('<p class="small">No reported lost items to return.</p>'); return; }
    let sOptions = students.map(s=>`<option value="${s.student_id}">${escapeHtml(s.name)} (${escapeHtml(s.student_id)})</option>`).join('');
    let lOptions = lostItems.map(l=>`<option value="${l.id}">${escapeHtml(l.product)} — reported by ${escapeHtml(l.student_id)}</option>`).join('');
    setPanel(`
      <h2>Return Found Item</h2>
      <form id="form-found">
        <label>Processed by (student)</label>
        <select class="input" name="student_id" required>${sOptions}</select>
        <label>Select lost item to return</label>
        <select class="input" name="lost_id" required>${lOptions}</select>
        <input class="input" name="date_found" type="date" required />
        <input class="input" name="location" placeholder="Where it was found/returned" required />
        <textarea class="input" name="notes" placeholder="Notes (optional)"></textarea>
        <div style="display:flex;gap:8px"><button class="btn-primary" type="submit">Record Found</button></div>
      </form>
      <div id="found-msg" class="small"></div>
    `);
    byId('form-found').addEventListener('submit', async e=>{
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = await fetch('../backend/add_found.php', { method:'POST', body:fd });
      const txt = await res.text();
      byId('found-msg').innerText = txt;
      e.target.reset();
    });
  });

  document.getElementById('show-trans').addEventListener('click', async ()=>{
    setPanel(`<h2>Transactions</h2>
      <div class="search">
        <input id="tx-search" class="input" placeholder="Search by student, product, type, or location" />
        <select id="tx-filter" class="input"><option value="">All</option><option value="lost">Lost</option><option value="found">Found</option></select>
        <button id="tx-go" class="btn-primary">Search</button>
      </div>
      <div id="tx-list">Loading...</div>
    `);
    await loadTransactions();
    byId('tx-go').addEventListener('click', loadTransactions);
  });

  async function loadTransactions(){
    const q = byId('tx-search') ? byId('tx-search').value : '';
    const filter = byId('tx-filter') ? byId('tx-filter').value : '';
    const params = new URLSearchParams();
    if(q) params.append('q', q);
    if(filter) params.append('type', filter);
    const res = await fetch('../backend/get_transactions.php?' + params.toString());
    const txs = await res.json();
    const el = byId('tx-list');
    if(!txs.length){ el.innerHTML = '<p class="small">No transactions found.</p>'; return; }
    let html = `<table class="table"><thead><tr><th>ID</th><th>Student ID</th><th>Product</th><th>Type</th><th>Date</th><th>Location</th><th>Action</th></tr></thead><tbody>`;
    txs.forEach(t=>{
      html += `<tr>
        <td>${t.id}</td>
        <td>${escapeHtml(t.student_id)}</td>
        <td>${escapeHtml(t.product)}</td>
        <td>${escapeHtml(t.type)}</td>
        <td>${escapeHtml(t.event_date)}</td>
        <td>${escapeHtml(t.location)}</td>
        <td><button class="btn-danger" onclick="deleteTx(${t.id})">Delete</button></td>
      </tr>`;
    });
    html += '</tbody></table>';
    el.innerHTML = html;
  }

  window.deleteTx = async function(id){
    if(!confirm('Delete transaction #' + id + '?')) return;
    const fd = new FormData(); fd.append('id', id);
    const res = await fetch('../backend/delete_transaction.php', { method:'POST', body:fd });
    const txt = await res.text();
    alert(txt);
    if(document.getElementById('tx-list')) loadTransactions();
  };

  function escapeHtml(s){ return String(s||'').replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

  document.getElementById('show-add-student').click();
});
