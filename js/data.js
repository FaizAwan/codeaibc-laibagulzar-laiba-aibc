/* Single storage layer. Replace these functions with API calls later. */
const DB = (function () {
  const KEY = 'clinic_db_v1';
  const CANCELLABLE = ['invoices', 'payments', 'expenses', 'auditlog', 'subscriptions', 'subpayments'];
  let cache = load();

  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) { /* fall through to seed */ }
    return seed();
  }
  function persist() { localStorage.setItem(KEY, JSON.stringify(cache)); }
  function nextId(rows) { return rows.length ? Math.max(...rows.map(r => Number(r.id) || 0)) + 1 : 1; }
  function log(action, module, detail) {
    if (module === 'auditlog') return;
    cache.auditlog.push({ id: nextId(cache.auditlog), action, module, detail, at: new Date().toISOString(), user: 'demo user' });
  }

  return {
    list(name) { return cache[name] || []; },
    get(name, id) { return (cache[name] || []).find(r => String(r.id) === String(id)) || null; },
    create(name, data) {
      const row = Object.assign({ id: nextId(cache[name]) }, data);
      cache[name].push(row); persist(); log('create', name, '#' + row.id); return row;
    },
    update(name, id, data) {
      const row = this.get(name, id); if (!row) return null;
      Object.assign(row, data); persist(); log('update', name, '#' + id); return row;
    },
    remove(name, id) {
      if (CANCELLABLE.includes(name)) throw new Error('This record cannot be deleted. Use Cancel/Reverse instead.');
      cache[name] = cache[name].filter(r => String(r.id) !== String(id));
      persist(); log('delete', name, '#' + id);
    },
    cancel(name, id, reason) {
      const row = this.get(name, id); if (!row) return null;
      row.status = 'Cancelled'; row.cancelReason = reason; row.cancelledAt = new Date().toISOString();
      persist(); log('cancel', name, '#' + id + ' (' + reason + ')'); return row;
    },
    /* Appointment slot rule: one booking per doctor+date+time. */
    slotTaken(doctorId, date, time, ignoreId) {
      return cache.appointments.some(a =>
        String(a.doctorId) === String(doctorId) && a.date === date && a.time === time &&
        String(a.id) !== String(ignoreId || -1) && a.status !== 'Cancelled');
    },
    exportJSON() { return JSON.stringify(cache, null, 2); },
    importJSON(text) {
      const parsed = JSON.parse(text);
      if (typeof parsed !== 'object' || !parsed.patients) throw new Error('Not a valid clinic data file.');
      cache = parsed; persist();
    },
    reset() { cache = seed(); persist(); }
  };

  function seed() {
    const s = {
      patients: [
        { id: 1, name: 'Ayesha Khan', phone: '0300-1112233', gender: 'Female', dob: '1992-04-12', address: 'House 12, Model Town, Lahore' },
        { id: 2, name: 'Bilal Ahmed', phone: '0321-4455667', gender: 'Male', dob: '1985-09-03', address: 'Flat 4B, Clifton, Karachi' },
        { id: 3, name: 'Sana Malik', phone: '0333-7788990', gender: 'Female', dob: '1998-01-25', address: 'Street 7, F-11, Islamabad' }
      ],
      doctors: [
        { id: 1, name: 'Dr. Usman Tariq', specialty: 'General Medicine', phone: '0300-9998881', fee: 2000 },
        { id: 2, name: 'Dr. Hina Raza', specialty: 'Pediatrics', phone: '0300-9998882', fee: 2500 }
      ],
      schedules: [
        { id: 1, doctorId: 1, day: 'Monday', startTime: '09:00', endTime: '13:00' },
        { id: 2, doctorId: 2, day: 'Tuesday', startTime: '10:00', endTime: '14:00' }
      ],
      appointments: [
        { id: 1, patientId: 1, doctorId: 1, date: '2026-02-02', time: '09:30', status: 'Booked', reason: 'Fever and body aches' },
        { id: 2, patientId: 2, doctorId: 2, date: '2026-02-03', time: '10:30', status: 'Booked', reason: 'Child checkup' }
      ],
      tokens: [
        { id: 1, appointmentId: 1, tokenNo: 1, issuedAt: '2026-02-02', status: 'Waiting' }
      ],
      visits: [
        { id: 1, patientId: 1, doctorId: 1, date: '2026-02-02', notes: 'Viral fever, advised rest and fluids' }
      ],
      vitals: [
        { id: 1, visitId: 1, bp: '120/80', pulse: 78, temperature: '101.2 F', weight: '64 kg' }
      ],
      diagnoses: [
        { id: 1, visitId: 1, code: 'J06.9', description: 'Acute upper respiratory infection' }
      ],
      prescriptions: [
        { id: 1, visitId: 1, medicineId: 1, dosage: '1 tablet twice daily', days: 5 }
      ],
      medicines: [
        { id: 1, name: 'Paracetamol 500mg', stock: 240, unitPrice: 15 },
        { id: 2, name: 'Amoxicillin 250mg', stock: 90, unitPrice: 40 }
      ],
      labrequests: [
        { id: 1, visitId: 1, test: 'CBC', status: 'Requested' }
      ],
      documents: [
        { id: 1, patientId: 1, title: 'Referral letter', uploadedAt: '2026-02-02', notes: 'Scanned copy' }
      ],
      followups: [
        { id: 1, patientId: 1, dueDate: '2026-02-09', note: 'Recheck fever', status: 'Open' }
      ],
      services: [
        { id: 1, name: 'General consultation', fee: 2000 },
        { id: 2, name: 'Blood test (CBC)', fee: 1200 }
      ],
      invoices: [
        { id: 1, patientId: 1, date: '2026-02-02', amount: 3200, status: 'Paid' }
      ],
      payments: [
        { id: 1, invoiceId: 1, date: '2026-02-02', amount: 3200, method: 'Cash', status: 'Completed' }
      ],
      expenses: [
        { id: 1, date: '2026-02-01', category: 'Medicines', amount: 15000, status: 'Recorded', note: 'Monthly stock purchase' }
      ],
      certificates: [
        { id: 1, patientId: 1, type: 'Medical leave', issuedOn: '2026-02-02', text: 'Advised 3 days rest.' }
      ],
      users: [
        { id: 1, name: 'Reception Demo', username: 'reception', role: 'Receptionist', status: 'Active' },
        { id: 2, name: 'Doctor Demo', username: 'doctor', role: 'Doctor', status: 'Active' }
      ],
      branches: [
        { id: 1, name: 'Main branch', city: 'Lahore', phone: '042-111222333', status: 'Active' }
      ],
      settings: [
        { id: 1, key: 'clinic_name', value: 'City Care Clinic' },
        { id: 2, key: 'currency', value: 'PKR' }
      ],
      notifications: [
        { id: 1, message: 'Invoice #1 was paid', read: false, createdAt: '2026-02-02' }
      ],
      auditlog: [
        { id: 1, action: 'seed', module: 'system', detail: 'Sample data loaded', at: '2026-02-01T09:00:00Z', user: 'system' }
      ],
      messages: [
        { id: 1, name: 'Imran Ali', email: 'imran@example.com', subject: 'Appointment question', body: 'Do you offer evening clinics?', status: 'New' }
      ],
      tenants: [
        { id: 1, name: 'City Care Clinic', planId: 1, status: 'Active', ownerEmail: 'owner@citycare.example' }
      ],
      plans: [
        { id: 1, name: 'Clinic Starter', price: 6000, billing: 'Monthly' },
        { id: 2, name: 'Clinic Growth', price: 6000, billing: 'Monthly' }
      ],
      subscriptions: [
        { id: 1, tenantId: 1, planId: 1, startDate: '2026-01-01', status: 'Active' }
      ],
      subpayments: [
        { id: 1, subscriptionId: 1, date: '2026-01-01', amount: 6000, method: 'Bank transfer', status: 'Completed' }
      ]
    };
    return s;
  }
})();