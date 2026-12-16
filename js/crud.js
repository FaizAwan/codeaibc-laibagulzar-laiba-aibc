/* Generic CRUD screen: list, search, sort, paginate, detail, form, delete confirm. */
const CRUD = (function () {
  const state = { q: '', sort: null, dir: 1, page: 1, perPage: 8 };
  const PER = 8;

  function refLabel(modKey, id) {
    const ref = MODULE_BY_KEY[modKey];
    const row = DB.list(modKey).find(r => String(r.id) === String(id));
    if (!row) return '#' + id;
    return row.name || row.action || '#' + id;
  }
  function cell(row, f) {
    const v = row[f.n];
    if (f.t === 'ref') return refLabel(f.ref, v);
    return v == null || v === '' ? '—' : String(v);
  }
  function render(mod) {
    const main = document.getElementById('view');
    let rows = DB.list(mod.key);
    if (state.q) {
      const q = state.q.toLowerCase();
      rows = rows.filter(r => mod.fields.some(f => String(r[f.n] ?? '').toLowerCase().includes(q)));
    }
    if (state.sort) rows = rows.slice().sort((a, b) => String(a[state.sort] ?? '').localeCompare(String(b[state.sort] ?? '')) * state.dir);
    const pages = Math.max(1, Math.ceil(rows.length / PER));
    state.page = Math.min(state.page, pages);
    const slice = rows.slice((state.page - 1) * PER, state.page * PER);

    main.innerHTML = `
      <h1>${mod.label}</h1>
      <div class="toolbar">
        <label class="sr-only" for="q">Search</label>
        <input id="q" type="search" placeholder="Search ${mod.label.toLowerCase()}..." value="${escapeHTML(state.q)}">
        <select id="sort" aria-label="Sort by">
          <option value="">Sort by…</option>
          ${mod.fields.map(f => `<option value="${f.n}" ${state.sort === f.n ? 'selected' : ''}>${f.l}</option>`).join('')}
        </select>
        ${mod.readonly ? '' : '<button class="btn btn-primary" id="new-btn">New record</button>'}
      </div>
      ${slice.length === 0 ? `<p class="empty">No records yet. ${mod.readonly ? '' : 'Use “New record” to add one.'}</p>` : `
      <div style="overflow-x:auto"><table class="data">
        <thead><tr><th>#</th>${mod.fields.slice(0, 4).map(f => `<th>${f.l}</th>`).join('')}<th>Actions</th></tr></thead>
        <tbody>${slice.map(r => `
          <tr>
            <td>${r.id}</td>
            ${mod.fields.slice(0, 4).map(f => `<td>${escapeHTML(cell(r, f))}</td>`).join('')}
            <td><a href="#/${mod.key}/${r.id}">View</a></td>
          </tr>`).join('')}
        </tbody>
      </table></div>
      <div class="pager">
        <button class="btn btn-ghost" id="prev" ${state.page <= 1 ? 'disabled' : ''}>Previous</button>
        <span>Page ${state.page} of ${pages}</span>
        <button class="btn btn-ghost" id="next" ${state.page >= pages ? 'disabled' : ''}>Next</button>
        <span>${rows.length} records</span>
      </div>`}
    `;
    const q = main.querySelector('#q'); if (q) q.addEventListener('input', e => { state.q = e.target.value; state.page = 1; render(mod); });
    const sort = main.querySelector('#sort'); if (sort) sort.addEventListener('change', e => { state.sort = e.target.value || null; render(mod); });
    const nb = main.querySelector('#new-btn'); if (nb) nb.addEventListener('click', () => openForm(mod));
    const prev = main.querySelector('#prev'); if (prev) prev.addEventListener('click', () => { state.page--; render(mod); });
    const next = main.querySelector('#next'); if (next) next.addEventListener('click', () => { state.page++; render(mod); });
  }

  function renderDetail(mod, id) {
    const row = DB.get(mod.key, id);
    const main = document.getElementById('view');
    if (!row) { main.innerHTML = '<p class="empty">Record not found.</p>'; return; }
    main.innerHTML = `
      <p><a href="#/${mod.key}">Back to ${mod.label}</a></p>
      <h1>${mod.label} #${row.id}</h1>
      <dl style="display:grid;gap:8px;grid-template-columns:max-content 1fr;">
        ${mod.fields.map(f => `<dt style="color:var(--muted)">${f.l}</dt><dd style="margin:0">${escapeHTML(cell(row, f))}</dd>`).join('')}
        ${row.cancelReason ? `<dt style="color:var(--muted)">Cancel reason</dt><dd style="margin:0">${escapeHTML(row.cancelReason)}</dd>` : ''}
      </dl>
      <div class="toolbar">
        ${mod.readonly ? '' : `<button class="btn btn-outline" id="edit-btn">Edit</button>
        ${mod.cancellable ? '<button class="btn btn-danger" id="cancel-btn">Cancel / Reverse</button>' : '<button class="btn btn-danger" id="del-btn">Delete</button>'}`}
      </div>`;
    const eb = main.querySelector('#edit-btn'); if (eb) eb.addEventListener('click', () => openForm(mod, row));
    const db_ = main.querySelector('#del-btn'); if (db_) db_.addEventListener('click', () => confirmDelete(mod, row));
    const cb = main.querySelector('#cancel-btn'); if (cb) cb.addEventListener('click', () => confirmCancel(mod, row));
  }

  function openForm(mod, existing) {
    const dlg = dialog(`
      <h2>${existing ? 'Edit' : 'New'} ${mod.label.slice(0, -1) || mod.label}</h2>
      <form id="f">
        <div class="form-grid">
        ${mod.fields.map(f => fieldHTML(f, existing)).join('')}
        </div>
        <p class="err" id="form-err" role="alert"></p>
        <div class="toolbar"><button class="btn btn-primary" type="submit">Save</button>
        <button class="btn btn-ghost" type="button" id="close">Close</button></div>
      </form>`);
    dlg.querySelector('#close').addEventListener('click', dlg.close);
    dlg.querySelector('#f').addEventListener('submit', e => {
      e.preventDefault();
      const data = {}; let firstErr = '';
      for (const f of mod.fields) {
        const el = dlg.querySelector('[name="' + f.n + '"]');
        let v = el.value.trim();
        if (f.req && !v) { firstErr = firstErr || f.l + ' is required.'; }
        if (f.t === 'number' && v !== '') v = Number(v);
        if (f.t === 'ref' && v !== '') v = Number(v);
        data[f.n] = v;
      }
      if (firstErr) { dlg.querySelector('#form-err').textContent = firstErr; return; }
      if (mod.slot) {
        const [a, b, c] = mod.slot;
        if (DB.slotTaken(data[a], data[b], data[c], existing && existing.id)) {
          dlg.querySelector('#form-err').textContent = 'This time slot is already booked for that doctor. Pick another slot.';
          return;
        }
      }
      try {
        if (existing) DB.update(mod.key, existing.id, data); else DB.create(mod.key, data);
        dlg.close(); toast('Saved successfully.'); route();
      } catch (err) { dlg.querySelector('#form-err').textContent = err.message; }
    });
  }
  function fieldHTML(f, existing) {
    const v = existing ? (existing[f.n] ?? '') : '';
    let control;
    if (f.t === 'select' || f.t === 'ref') {
      const opts = f.t === 'ref' ? DB.list(f.ref).map(r => `<option value="${r.id}" ${String(v) === String(r.id) ? 'selected' : ''}>${escapeHTML(r.name)}</option>`)
        : f.opts.map(o => `<option ${v === o ? 'selected' : ''}>${o}</option>`);
      control = `<select name="${f.n}" required="${f.req}">${opts}</select>`;
    } else if (f.t === 'textarea') control = `<textarea name="${f.n}" rows="3">${escapeHTML(v)}</textarea>`;
    else control = `<input name="${f.n}" type="${f.t}" value="${escapeHTML(v)}" ${f.req ? 'required' : ''}>`;
    return `<label class="field"><span>${f.l}${f.req ? ' *' : ''}</span>${control}</label>`;
  }
  function confirmDelete(mod, row) {
    const dlg = dialog(`<h2>Delete this record?</h2><p>This permanently removes record #${row.id} from ${mod.label}.</p>
      <div class="toolbar"><button class="btn btn-danger" id="yes">Yes, delete</button><button class="btn btn-ghost" id="no">Keep it</button></div>`);
    dlg.querySelector('#no').addEventListener('click', dlg.close);
    dlg.querySelector('#yes').addEventListener('click', () => {
      try { DB.remove(mod.key, row.id); dlg.close(); toast('Deleted.'); location.hash = '#/' + mod.key; }
      catch (err) { dlg.close(); toast(err.message, true); }
    });
  }
  function confirmCancel(mod, row) {
    const dlg = dialog(`<h2>Cancel / reverse this record?</h2>
      <p>Records in ${mod.label} are never erased. Cancelling keeps the history and marks it reversed.</p>
      <label class="field"><span>Reason *</span><textarea id="reason" rows="2" required></textarea></label>
      <p class="err" id="cerr" role="alert"></p>
      <div class="toolbar"><button class="btn btn-danger" id="yes">Confirm cancel</button><button class="btn btn-ghost" id="no">Go back</button></div>`);
    dlg.querySelector('#no').addEventListener('click', dlg.close);
    dlg.querySelector('#yes').addEventListener('click', () => {
      const reason = dlg.querySelector('#reason').value.trim();
      if (!reason) { dlg.querySelector('#cerr').textContent = 'A reason is required.'; return; }
      DB.cancel(mod.key, row.id, reason); dlg.close(); toast('Record cancelled.'); route();
    });
  }
  function dialog(inner) {
    const wrap = document.createElement('div');
    wrap.className = 'dialog-backdrop';
    wrap.innerHTML = `<div class="dialog" role="dialog" aria-modal="true">${inner}</div>`;
    document.body.appendChild(wrap);
    const close = () => wrap.remove();
    wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
    return { close, querySelector: s => wrap.querySelector(s) };
  }
  function toast(msg, isErr) {
    const t = document.createElement('div');
    t.className = 'toast' + (isErr ? ' error' : '');
    t.textContent = msg; document.body.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }
  function escapeHTML(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  return { render, renderDetail, toast, escapeHTML };
})();