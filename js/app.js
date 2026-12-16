/* Router, dashboard, sidebar, export/import. */
(function () {
  const sidebar = document.getElementById('sidebar');
  const main = document.getElementById('view');

  /* Sidebar */
  const groups = {};
  MODULES.forEach(m => { (groups[m.group] = groups[m.group] || []).push(m); });
  sidebar.innerHTML = Object.entries(groups).map(([g, mods]) =>
    `<p class="group-label">${g}</p>` + mods.map(m =>
      `<a href="#/${m.key}" data-key="${m.key}">${m.label}</a>`).join('')).join('') +
    `<p class="group-label">Data</p><a href="#/export">Export / Import</a>`;
  document.getElementById('menu-btn').addEventListener('click', () => sidebar.classList.toggle('open'));
  sidebar.addEventListener('click', () => sidebar.classList.remove('open'));

  function route() {
    const hash = location.hash || '#/dashboard';
    const parts = hash.replace(/^#\//, '').split('/');
    sidebar.querySelectorAll('a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === hash));
    if (parts[0] === 'dashboard') return dashboard();
    if (parts[0] === 'export') return exportScreen();
    const mod = MODULE_BY_KEY[parts[0]];
    if (!mod) return dashboard();
    if (parts[1]) CRUD.renderDetail(mod, parts[1]); else CRUD.render(mod);
  }
  window.route = route;

  function dashboard() {
    const sum = (k, f) => DB.list(k).filter(r => r.status !== 'Cancelled').reduce((a, r) => a + (Number(r[f]) || 0), 0);
    main.innerHTML = `
      <h1>Dashboard</h1>
      <div class="banner">
        <span>Your data lives only in this browser right now.</span>
        <a class="btn btn-primary" href="upgrade.html">Do you want to make this DYNAMIC?</a>
      </div>
      <div class="kpis">
        <div class="card kpi"><div class="num">${DB.list('patients').length}</div>Patients</div>
        <div class="card kpi"><div class="num">${DB.list('appointments').length}</div>Appointments</div>
        <div class="card kpi"><div class="num">${sum('invoices', 'amount').toLocaleString()}</div>Invoiced (PKR)</div>
        <div class="card kpi"><div class="num">${sum('payments', 'amount').toLocaleString()}</div>Collected (PKR)</div>
        <div class="card kpi"><div class="num">${sum('expenses', 'amount').toLocaleString()}</div>Expenses (PKR)</div>
      </div>
      <h2 style="margin-top:28px">Recent activity</h2>
      <div style="overflow-x:auto"><table class="data"><thead><tr><th>When</th><th>Action</th><th>Module</th><th>Detail</th></tr></thead>
      <tbody>${DB.list('auditlog').slice(-6).reverse().map(l => `<tr><td>${l.at.slice(0, 10)}</td><td>${CRUD.escapeHTML(l.action)}</td><td>${CRUD.escapeHTML(l.module)}</td><td>${CRUD.escapeHTML(l.detail)}</td></tr>`).join('')}</tbody></table></div>
      <p><button class="btn btn-outline" onclick="window.print()">Print this report</button></p>`;
  }

  function exportScreen() {
    main.innerHTML = `
      <h1>Export / Import data</h1>
      <p>All data is stored in this browser's localStorage. Export keeps a JSON backup; import replaces current data.</p>
      <div class="toolbar">
        <button class="btn btn-primary" id="exp">Export JSON</button>
        <label class="btn btn-outline" style="cursor:pointer">Import JSON<input id="imp" type="file" accept="application/json" hidden></label>
        <button class="btn btn-ghost" id="reset">Reset demo data</button>
      </div>
      <div class="card"><h2>Module counts</h2><ul>${MODULES.map(m => `<li>${m.label}: ${DB.list(m.key).length}</li>`).join('')}</ul></div>`;
    document.getElementById('exp').addEventListener('click', () => {
      const blob = new Blob([DB.exportJSON()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'clinic-data.json'; a.click();
      CRUD.toast('Exported.');
    });
    document.getElementById('imp').addEventListener('change', e => {
      const file = e.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = () => { try { DB.importJSON(reader.result); CRUD.toast('Imported.'); route(); } catch (err) { CRUD.toast(err.message, true); } };
      reader.readAsText(file);
    });
    document.getElementById('reset').addEventListener('click', function () {
      if (confirm('Replace all data with the original demo data?')) { DB.reset(); CRUD.toast('Demo data restored.'); route(); }
    });
  }

  window.addEventListener('hashchange', route);
  route();
})();