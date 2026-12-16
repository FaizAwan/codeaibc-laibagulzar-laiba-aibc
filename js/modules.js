/* Module registry: field configs drive the generic CRUD screens. */
const MODULES = [
  { key: 'patients', label: 'Patients', group: 'Clinical', fields: [
    { n: 'name', l: 'Full name', t: 'text', req: true }, { n: 'phone', l: 'Phone', t: 'text', req: true },
    { n: 'gender', l: 'Gender', t: 'select', opts: ['Female', 'Male', 'Other'] }, { n: 'dob', l: 'Date of birth', t: 'date' },
    { n: 'address', l: 'Address', t: 'textarea' }] },
  { key: 'doctors', label: 'Doctors', group: 'Clinical', fields: [
    { n: 'name', l: 'Name', t: 'text', req: true }, { n: 'specialty', l: 'Specialty', t: 'text', req: true },
    { n: 'phone', l: 'Phone', t: 'text' }, { n: 'fee', l: 'Consultation fee (PKR)', t: 'number' }] },
  { key: 'schedules', label: 'Doctor schedules', group: 'Clinical', fields: [
    { n: 'doctorId', l: 'Doctor', t: 'ref', ref: 'doctors', req: true }, { n: 'day', l: 'Day', t: 'select', opts: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], req: true },
    { n: 'startTime', l: 'Start time', t: 'time', req: true }, { n: 'endTime', l: 'End time', t: 'time', req: true }] },
  { key: 'appointments', label: 'Appointments', group: 'Clinical', slot: ['doctorId', 'date', 'time'], fields: [
    { n: 'patientId', l: 'Patient', t: 'ref', ref: 'patients', req: true }, { n: 'doctorId', l: 'Doctor', t: 'ref', ref: 'doctors', req: true },
    { n: 'date', l: 'Date', t: 'date', req: true }, { n: 'time', l: 'Time', t: 'time', req: true },
    { n: 'status', l: 'Status', t: 'select', opts: ['Booked', 'Completed', 'Cancelled'] }, { n: 'reason', l: 'Reason', t: 'text' }] },
  { key: 'tokens', label: 'Tokens', group: 'Clinical', fields: [
    { n: 'appointmentId', l: 'Appointment', t: 'ref', ref: 'appointments', req: true }, { n: 'tokenNo', l: 'Token number', t: 'number', req: true },
    { n: 'issuedAt', l: 'Issued on', t: 'date', req: true }, { n: 'status', l: 'Status', t: 'select', opts: ['Waiting', 'Called', 'Done'] }] },
  { key: 'visits', label: 'Visits', group: 'Clinical', fields: [
    { n: 'patientId', l: 'Patient', t: 'ref', ref: 'patients', req: true }, { n: 'doctorId', l: 'Doctor', t: 'ref', ref: 'doctors', req: true },
    { n: 'date', l: 'Date', t: 'date', req: true }, { n: 'notes', l: 'Notes', t: 'textarea' }] },
  { key: 'vitals', label: 'Vitals', group: 'Clinical', fields: [
    { n: 'visitId', l: 'Visit', t: 'ref', ref: 'visits', req: true }, { n: 'bp', l: 'Blood pressure', t: 'text' },
    { n: 'pulse', l: 'Pulse', t: 'number' }, { n: 'temperature', l: 'Temperature', t: 'text' }, { n: 'weight', l: 'Weight', t: 'text' }] },
  { key: 'diagnoses', label: 'Diagnoses', group: 'Clinical', fields: [
    { n: 'visitId', l: 'Visit', t: 'ref', ref: 'visits', req: true }, { n: 'code', l: 'ICD code', t: 'text' },
    { n: 'description', l: 'Description', t: 'text', req: true }] },
  { key: 'prescriptions', label: 'Prescriptions', group: 'Clinical', fields: [
    { n: 'visitId', l: 'Visit', t: 'ref', ref: 'visits', req: true }, { n: 'medicineId', l: 'Medicine', t: 'ref', ref: 'medicines', req: true },
    { n: 'dosage', l: 'Dosage', t: 'text', req: true }, { n: 'days', l: 'Days', t: 'number' }] },
  { key: 'medicines', label: 'Medicines list', group: 'Pharmacy', fields: [
    { n: 'name', l: 'Medicine name', t: 'text', req: true }, { n: 'stock', l: 'Stock', t: 'number' }, { n: 'unitPrice', l: 'Unit price (PKR)', t: 'number' }] },
  { key: 'labrequests', label: 'Lab requests', group: 'Pharmacy', fields: [
    { n: 'visitId', l: 'Visit', t: 'ref', ref: 'visits', req: true }, { n: 'test', l: 'Test', t: 'text', req: true },
    { n: 'status', l: 'Status', t: 'select', opts: ['Requested', 'Sample taken', 'Reported'] }] },
  { key: 'documents', label: 'Patient documents', group: 'Pharmacy', fields: [
    { n: 'patientId', l: 'Patient', t: 'ref', ref: 'patients', req: true }, { n: 'title', l: 'Title', t: 'text', req: true },
    { n: 'uploadedAt', l: 'Uploaded on', t: 'date' }, { n: 'notes', l: 'Notes', t: 'textarea' }] },
  { key: 'followups', label: 'Follow-ups', group: 'Pharmacy', fields: [
    { n: 'patientId', l: 'Patient', t: 'ref', ref: 'patients', req: true }, { n: 'dueDate', l: 'Due date', t: 'date', req: true },
    { n: 'note', l: 'Note', t: 'text' }, { n: 'status', l: 'Status', t: 'select', opts: ['Open', 'Closed'] }] },
  { key: 'services', label: 'Services and fees', group: 'Billing', fields: [
    { n: 'name', l: 'Service', t: 'text', req: true }, { n: 'fee', l: 'Fee (PKR)', t: 'number', req: true }] },
  { key: 'invoices', label: 'Invoices', group: 'Billing', cancellable: true, fields: [
    { n: 'patientId', l: 'Patient', t: 'ref', ref: 'patients', req: true }, { n: 'date', l: 'Date', t: 'date', req: true },
    { n: 'amount', l: 'Amount (PKR)', t: 'number', req: true }, { n: 'status', l: 'Status', t: 'select', opts: ['Paid', 'Unpaid'] }] },
  { key: 'payments', label: 'Payments', group: 'Billing', cancellable: true, fields: [
    { n: 'invoiceId', l: 'Invoice', t: 'ref', ref: 'invoices', req: true }, { n: 'date', l: 'Date', t: 'date', req: true },
    { n: 'amount', l: 'Amount (PKR)', t: 'number', req: true }, { n: 'method', l: 'Method', t: 'select', opts: ['Cash', 'Card', 'Bank transfer'] },
    { n: 'status', l: 'Status', t: 'select', opts: ['Completed', 'Cancelled'] }] },
  { key: 'expenses', label: 'Expenses', group: 'Billing', cancellable: true, fields: [
    { n: 'date', l: 'Date', t: 'date', req: true }, { n: 'category', l: 'Category', t: 'text', req: true },
    { n: 'amount', l: 'Amount (PKR)', t: 'number', req: true }, { n: 'note', l: 'Note', t: 'text' }, { n: 'status', l: 'Status', t: 'select', opts: ['Recorded', 'Cancelled'] }] },
  { key: 'certificates', label: 'Certificates', group: 'Billing', fields: [
    { n: 'patientId', l: 'Patient', t: 'ref', ref: 'patients', req: true }, { n: 'type', l: 'Type', t: 'select', opts: ['Medical leave', 'Fitness'] },
    { n: 'issuedOn', l: 'Issued on', t: 'date', req: true }, { n: 'text', l: 'Text', t: 'textarea' }] },
  { key: 'users', label: 'Users and roles', group: 'Administration', fields: [
    { n: 'name', l: 'Full name', t: 'text', req: true }, { n: 'username', l: 'Username', t: 'text', req: true },
    { n: 'role', l: 'Role', t: 'select', opts: ['Receptionist', 'Doctor', 'Patient', 'Super admin'], req: true },
    { n: 'status', l: 'Status', t: 'select', opts: ['Active', 'Disabled'] }] },
  { key: 'branches', label: 'Branches', group: 'Administration', fields: [
    { n: 'name', l: 'Branch name', t: 'text', req: true }, { n: 'city', l: 'City', t: 'text', req: true },
    { n: 'phone', l: 'Phone', t: 'text' }, { n: 'status', l: 'Status', t: 'select', opts: ['Active', 'Closed'] }] },
  { key: 'settings', label: 'Settings', group: 'Administration', fields: [
    { n: 'key', l: 'Setting key', t: 'text', req: true }, { n: 'value', l: 'Value', t: 'text', req: true }] },
  { key: 'notifications', label: 'Notifications', group: 'Administration', fields: [
    { n: 'message', l: 'Message', t: 'text', req: true }, { n: 'read', l: 'Read', t: 'select', opts: ['Yes', 'No'] },
    { n: 'createdAt', l: 'Created on', t: 'date', req: true }] },
  { key: 'auditlog', label: 'Audit log', group: 'Administration', readonly: true, fields: [
    { n: 'action', l: 'Action', t: 'text' }, { n: 'module', l: 'Module', t: 'text' },
    { n: 'detail', l: 'Detail', t: 'text' }, { n: 'user', l: 'User', t: 'text' }, { n: 'at', l: 'When', t: 'text' }] },
  { key: 'messages', label: 'Contact messages', group: 'SaaS', fields: [
    { n: 'name', l: 'From', t: 'text', req: true }, { n: 'email', l: 'Email', t: 'text', req: true },
    { n: 'subject', l: 'Subject', t: 'text', req: true }, { n: 'body', l: 'Message', t: 'textarea', req: true },
    { n: 'status', l: 'Status', t: 'select', opts: ['New', 'Handled'] }] },
  { key: 'tenants', label: 'Tenants', group: 'SaaS', fields: [
    { n: 'name', l: 'Clinic name', t: 'text', req: true }, { n: 'planId', l: 'Plan', t: 'ref', ref: 'plans', req: true },
    { n: 'ownerEmail', l: 'Owner email', t: 'text', req: true }, { n: 'status', l: 'Status', t: 'select', opts: ['Active', 'Suspended'] }] },
  { key: 'plans', label: 'Plans', group: 'SaaS', fields: [
    { n: 'name', l: 'Plan name', t: 'text', req: true }, { n: 'price', l: 'Price (PKR)', t: 'number', req: true },
    { n: 'billing', l: 'Billing', t: 'select', opts: ['Monthly', 'Yearly'] }] },
  { key: 'subscriptions', label: 'Subscriptions', group: 'SaaS', cancellable: true, fields: [
    { n: 'tenantId', l: 'Tenant', t: 'ref', ref: 'tenants', req: true }, { n: 'planId', l: 'Plan', t: 'ref', ref: 'plans', req: true },
    { n: 'startDate', l: 'Start date', t: 'date', req: true }, { n: 'status', l: 'Status', t: 'select', opts: ['Active', 'Cancelled'] }] },
  { key: 'subpayments', label: 'Subscription payments', group: 'SaaS', cancellable: true, fields: [
    { n: 'subscriptionId', l: 'Subscription', t: 'ref', ref: 'subscriptions', req: true }, { n: 'date', l: 'Date', t: 'date', req: true },
    { n: 'amount', l: 'Amount (PKR)', t: 'number', req: true }, { n: 'method', l: 'Method', t: 'select', opts: ['Bank transfer', 'Card'] },
    { n: 'status', l: 'Status', t: 'select', opts: ['Completed', 'Cancelled'] }] }
];
const MODULE_BY_KEY = Object.fromEntries(MODULES.map(m => [m.key, m]));