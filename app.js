'use strict';

/* =====================================================================
   Nexus — Role-Based Dashboard
   Pure front-end app: data persists in localStorage.
   Roles: admin, manager, employee — each with its own permissions,
   navigation, data scope and dashboard.
   ===================================================================== */

/* ---------------- Utilities ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const isoDay = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
const today = () => isoDay(new Date());
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDay(d); };
const fmtDate = (d) => new Date(d + (d.length === 10 ? 'T00:00:00' : ''))
  .toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const initials = (n) => n.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24); return d < 30 ? `${d}d ago` : fmtDate(isoDay(ts));
}

/* ---------------- Icons ---------------- */
const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  check: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',
  ok: '<path d="M20 6L9 17l-5-5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  trend: '<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  userCheck: '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><path d="M17 11l2 2 4-4"/>',
  sparkle: '<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/>',
  refresh: '<path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
};
const icon = (name, cls = 'icon') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;

/* ---------------- Roles & permissions ---------------- */
const ROLES = {
  admin:    { label: 'Administrator', color: '#7c3aed', bg: 'rgba(124,58,237,.12)', desc: 'Full system access' },
  manager:  { label: 'Manager',       color: '#2563eb', bg: 'rgba(37,99,235,.12)',  desc: 'Manages own department' },
  employee: { label: 'Employee',      color: '#059669', bg: 'rgba(5,150,105,.12)',  desc: 'Works on assigned tasks' },
};

const PERMISSION_LABELS = {
  'dashboard.view': 'View dashboard',
  'tasks.view':     'View tasks',
  'tasks.create':   'Create & assign tasks',
  'tasks.edit':     'Edit / delete tasks',
  'tasks.status':   'Update task status',
  'users.view':     'View users',
  'users.manage':   'Create / edit / delete users',
  'reports.view':   'View reports',
  'reports.export': 'Export reports',
  'activity.view':  'View audit log',
  'settings.manage':'Manage system settings',
};

const PERMISSIONS = {
  admin: Object.keys(PERMISSION_LABELS),
  manager: ['dashboard.view', 'tasks.view', 'tasks.create', 'tasks.edit', 'tasks.status',
            'users.view', 'reports.view', 'reports.export'],
  employee: ['dashboard.view', 'tasks.view', 'tasks.status'],
};

const can = (user, perm) => !!user && (PERMISSIONS[user.role] || []).includes(perm);

const NAV = [
  { id: 'dashboard', label: 'Dashboard',    icon: 'grid',  perm: 'dashboard.view', section: 'Main' },
  { id: 'tasks',     label: 'Tasks',        icon: 'check', perm: 'tasks.view',     section: 'Main' },
  { id: 'users',     label: 'Users',        icon: 'users', perm: 'users.view',     section: 'Main' },
  { id: 'reports',   label: 'Reports',      icon: 'chart', perm: 'reports.view',   section: 'Insights' },
  { id: 'activity',  label: 'Audit Log',    icon: 'clock', perm: 'activity.view',  section: 'Insights' },
  { id: 'settings',  label: 'Settings',     icon: 'cog',   perm: 'settings.manage',section: 'System' },
  { id: 'profile',   label: 'My Profile',   icon: 'user',  perm: null,             section: 'System' },
];

const STATUS = {
  todo:        { label: 'To Do',       color: '#64748b', bg: 'rgba(100,116,139,.14)' },
  in_progress: { label: 'In Progress', color: '#2563eb', bg: 'rgba(37,99,235,.12)' },
  review:      { label: 'In Review',   color: '#d97706', bg: 'rgba(217,119,6,.13)' },
  done:        { label: 'Done',        color: '#059669', bg: 'rgba(5,150,105,.12)' },
};
const PRIORITY = {
  low:    { label: 'Low',    color: '#64748b', bg: 'rgba(100,116,139,.14)' },
  medium: { label: 'Medium', color: '#d97706', bg: 'rgba(217,119,6,.13)' },
  high:   { label: 'High',   color: '#dc2626', bg: 'rgba(220,38,38,.12)' },
};
const DEPARTMENTS = ['Engineering', 'Marketing', 'Operations', 'Executive'];
const AVATAR_COLORS = ['#6366f1', '#0ea5e9', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#10b981', '#f97316'];

const badge = (map, key) => {
  const m = map[key] || { label: key, color: '#64748b', bg: 'rgba(100,116,139,.14)' };
  return `<span class="badge" style="color:${m.color};background:${m.bg}">${esc(m.label)}</span>`;
};
const roleBadge = (role) => {
  const r = ROLES[role];
  return `<span class="badge plain" style="color:${r.color};background:${r.bg}">${icon('shield', 'icon icon-xs')}${r.label}</span>`;
};
const avatar = (u, cls = '') =>
  `<div class="avatar ${cls}" style="background:${u ? u.color : '#94a3b8'}">${u ? esc(initials(u.name)) : '?'}</div>`;

/* ---------------- Data store ---------------- */
const STORE_KEY = 'nexus.rbd.v2';
const SESSION_KEY = 'nexus.rbd.session';
const THEME_KEY = 'nexus.rbd.theme';

function seed() {
  const mk = (name, email, role, dept, i, status = 'active') => ({
    id: uid(), name, email, password: 'password123', role, dept, status,
    color: AVATAR_COLORS[i % AVATAR_COLORS.length], createdAt: Date.now() - (40 - i) * 86400000,
  });
  const users = [
    mk('John Israel',    'admin@nexus.io',   'admin',    'Executive',   0),
    mk('Clyde Tiu',      'manager@nexus.io', 'manager',  'Engineering', 1),
    mk('Daniel Reyes',   'dreyes@nexus.io',  'manager',  'Marketing',   2),
    mk('John Molejon',   'employee@nexus.io','employee', 'Engineering', 3),
    mk('Sofia Martins',  'sofia@nexus.io',   'employee', 'Engineering', 4),
    mk('Liam Chen',      'liam@nexus.io',    'employee', 'Engineering', 5),
    mk('Emma Wilson',    'emma@nexus.io',    'employee', 'Marketing',   6),
    mk('Noah Kim',       'noah@nexus.io',    'employee', 'Marketing',   7, 'inactive'),
    mk('Grace Okafor',   'grace@nexus.io',   'employee', 'Operations',  8),
  ];
  const by = (email) => users.find((u) => u.email === email).id;
  const T = (title, assignee, creator, status, priority, due, ageDays, desc = '') => ({
    id: uid(), title, desc, assigneeId: by(assignee), createdBy: by(creator), status, priority,
    due: addDays(due), createdAt: Date.now() - ageDays * 86400000,
    completedAt: status === 'done' ? Date.now() - Math.max(0, ageDays - 2) * 86400000 : null,
  });
  const tasks = [
    T('Migrate auth service to OAuth 2.1', 'employee@nexus.io', 'manager@nexus.io', 'in_progress', 'high', 3, 6, 'Replace legacy session tokens with OAuth 2.1 + PKCE.'),
    T('Fix pagination bug on orders API', 'employee@nexus.io', 'manager@nexus.io', 'todo', 'medium', 5, 2),
    T('Write unit tests for billing module', 'employee@nexus.io', 'manager@nexus.io', 'done', 'medium', -2, 9),
    T('Upgrade Postgres to v17', 'sofia@nexus.io', 'manager@nexus.io', 'review', 'high', 1, 5),
    T('Set up staging CI pipeline', 'sofia@nexus.io', 'manager@nexus.io', 'done', 'high', -4, 12),
    T('Design system: button variants', 'liam@nexus.io', 'manager@nexus.io', 'in_progress', 'low', 7, 3),
    T('Investigate memory leak in worker', 'liam@nexus.io', 'manager@nexus.io', 'todo', 'high', -1, 4),
    T('Code review guidelines doc', 'manager@nexus.io', 'admin@nexus.io', 'done', 'low', -6, 14),
    T('Q1 campaign landing page copy', 'emma@nexus.io', 'dreyes@nexus.io', 'in_progress', 'high', 2, 4),
    T('Social media calendar — January', 'emma@nexus.io', 'dreyes@nexus.io', 'done', 'medium', -3, 8),
    T('Competitor pricing analysis', 'noah@nexus.io', 'dreyes@nexus.io', 'todo', 'medium', 10, 1),
    T('Newsletter A/B test results', 'dreyes@nexus.io', 'admin@nexus.io', 'review', 'medium', 0, 3),
    T('Vendor contract renewals', 'grace@nexus.io', 'admin@nexus.io', 'in_progress', 'high', 4, 5),
    T('Office equipment inventory', 'grace@nexus.io', 'admin@nexus.io', 'done', 'low', -5, 10),
    T('Quarterly security audit', 'admin@nexus.io', 'admin@nexus.io', 'todo', 'high', 12, 1),
    T('Refactor notification service', 'sofia@nexus.io', 'manager@nexus.io', 'done', 'medium', -1, 6),
    T('Onboarding checklist for new hires', 'liam@nexus.io', 'manager@nexus.io', 'done', 'low', -2, 7),
  ];
  const activity = [
    { id: uid(), userId: by('admin@nexus.io'), text: 'created the workspace', at: Date.now() - 40 * 86400000 },
    { id: uid(), userId: by('manager@nexus.io'), text: 'assigned "Migrate auth service to OAuth 2.1" to John Molejon', at: Date.now() - 6 * 86400000 },
    { id: uid(), userId: by('sofia@nexus.io'), text: 'moved "Upgrade Postgres to v17" to In Review', at: Date.now() - 5 * 3600000 },
    { id: uid(), userId: by('emma@nexus.io'), text: 'completed "Social media calendar — January"', at: Date.now() - 3 * 3600000 },
    { id: uid(), userId: by('employee@nexus.io'), text: 'moved "Migrate auth service to OAuth 2.1" to In Progress', at: Date.now() - 50 * 60000 },
  ];
  const settings = { allowRegistration: true, requireApproval: false };
  return { users, tasks, activity, settings };
}

const db = {
  data: null,
  load() {
    try { this.data = JSON.parse(localStorage.getItem(STORE_KEY)); } catch { this.data = null; }
    if (!this.data || !Array.isArray(this.data.users)) { this.data = seed(); this.save(); }
    if (!this.data.settings) this.data.settings = { allowRegistration: true, requireApproval: false };
  },
  save() { localStorage.setItem(STORE_KEY, JSON.stringify(this.data)); },
  reset() { this.data = seed(); this.save(); },
  get users() { return this.data.users; },
  get tasks() { return this.data.tasks; },
  get activity() { return this.data.activity; },
  user(id) { return this.data.users.find((u) => u.id === id); },
  log(text) {
    if (!state.user) return;
    this.data.activity.unshift({ id: uid(), userId: state.user.id, text, at: Date.now() });
    this.data.activity = this.data.activity.slice(0, 300);
  },
};

/* ---------------- Data scope (row-level access) ---------------- */
function scopeUsers(u) {
  if (u.role === 'admin') return db.users;
  if (u.role === 'manager') return db.users.filter((x) => x.dept === u.dept);
  return db.users.filter((x) => x.id === u.id);
}
function scopeTasks(u) {
  if (u.role === 'admin') return db.tasks;
  if (u.role === 'manager') {
    const team = new Set(scopeUsers(u).map((x) => x.id));
    return db.tasks.filter((t) => team.has(t.assigneeId) || t.createdBy === u.id);
  }
  return db.tasks.filter((t) => t.assigneeId === u.id);
}
const canEditTask = (u, t) => can(u, 'tasks.edit') && scopeTasks(u).some((x) => x.id === t.id);
const canChangeStatus = (u, t) => can(u, 'tasks.status') &&
  (u.role === 'employee' ? t.assigneeId === u.id : scopeTasks(u).some((x) => x.id === t.id));
const assignableUsers = (u) => scopeUsers(u).filter((x) => x.status === 'active');
const isOverdue = (t) => t.status !== 'done' && t.due < today();

/* ---------------- App state ---------------- */
const state = { user: null, route: 'dashboard', filters: {} };

function getSessionUser() {
  const id = localStorage.getItem(SESSION_KEY);
  const u = id && db.user(id);
  return u && u.status === 'active' ? u : null;
}

/* ---------------- Toasts & modals ---------------- */
function toast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `${icon(type === 'error' ? 'alert' : 'ok')}<span>${esc(msg)}</span>`;
  $('#toast-root').appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 2600);
  setTimeout(() => el.remove(), 3000);
}

function openModal({ title, body, submitLabel = 'Save', danger = false, onSubmit }) {
  const root = $('#modal-root');
  root.innerHTML = `
    <div class="modal-backdrop">
      <form class="modal" novalidate>
        <div class="modal-head"><h3>${esc(title)}</h3>
          <button type="button" class="btn btn-icon" data-close>${icon('x')}</button></div>
        <div class="modal-body"><div class="form-error" hidden></div>${body}</div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" data-close>Cancel</button>
          <button type="submit" class="btn ${danger ? 'btn-danger' : 'btn-primary'}">${esc(submitLabel)}</button>
        </div>
      </form>
    </div>`;
  const form = $('form', root);
  const close = () => { root.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  $$('[data-close]', root).forEach((b) => b.addEventListener('click', close));
  $('.modal-backdrop', root).addEventListener('mousedown', (e) => { if (e.target.classList.contains('modal-backdrop')) close(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    const err = onSubmit(values);
    if (err) { const box = $('.form-error', root); box.textContent = err; box.hidden = false; return; }
    close();
  });
  const first = $('input, select, textarea', form);
  if (first) first.focus();
}

function confirmDialog(title, message, onOk) {
  openModal({ title, body: `<p style="margin:0 0 16px;color:var(--text-2);line-height:1.6">${message}</p>`,
    submitLabel: 'Delete', danger: true, onSubmit: () => { onOk(); } });
}

/* ---------------- Charts ---------------- */
function donutChart(items, centerLabel) {
  const size = 170, th = 22, r = (size - th) / 2, c = 2 * Math.PI * r;
  const total = items.reduce((a, b) => a + b.value, 0);
  let off = 0;
  const segs = total ? items.filter((i) => i.value > 0).map((it) => {
    const len = (it.value / total) * c;
    const s = `<circle r="${r}" cx="${size / 2}" cy="${size / 2}" fill="none" stroke="${it.color}" stroke-width="${th}"
      stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-off}" transform="rotate(-90 ${size / 2} ${size / 2})"><title>${esc(it.label)}: ${it.value}</title></circle>`;
    off += len; return s;
  }).join('') : '';
  return `<div class="donut-wrap">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle r="${r}" cx="${size / 2}" cy="${size / 2}" fill="none" stroke="var(--surface-2)" stroke-width="${th}"/>
      ${segs}
      <text x="50%" y="48%" text-anchor="middle" class="donut-center">${total}</text>
      <text x="50%" y="60%" text-anchor="middle" class="donut-sub">${esc(centerLabel)}</text>
    </svg>
    <div class="legend">${items.map((it) => `
      <div class="legend-item"><span class="sw" style="background:${it.color}"></span>${esc(it.label)}<b>${it.value}</b></div>`).join('')}
    </div></div>`;
}

function columnChart(items) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return `<div class="columns">${items.map((i) => `
    <div class="col"><div class="bar" style="height:${(i.value / max) * 85}%"><span>${i.value}</span></div>
    <div class="lbl">${esc(i.label)}</div></div>`).join('')}</div>`;
}

function stackedBars(rows) {
  if (!rows.length) return emptyState('No data to display');
  return `<div class="hbars">${rows.map((r) => {
    const total = r.parts.reduce((a, b) => a + b.value, 0);
    return `<div class="hbar-row">
      <div class="hbar-top"><b>${esc(r.label)}</b><span>${r.right ?? total + ' tasks'}</span></div>
      <div class="stack">${r.parts.map((p) => `<div title="${esc(p.label)}: ${p.value}" style="width:${total ? (p.value / total) * 100 : 0}%;background:${p.color}"></div>`).join('')}</div>
    </div>`;
  }).join('')}</div>`;
}

function statusBreakdown(tasks) {
  return Object.entries(STATUS).map(([k, s]) => ({ label: s.label, color: s.color, value: tasks.filter((t) => t.status === k).length }));
}

function last7DaysCompleted(tasks) {
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(-i);
    const label = new Date(d + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short' });
    out.push({ label, value: tasks.filter((t) => t.completedAt && isoDay(t.completedAt) === d).length });
  }
  return out;
}

/* ---------------- Shared view pieces ---------------- */
const kpi = (label, value, sub, ic, tone) => `
  <div class="card kpi"><div class="kpi-icon tone-${tone}">${icon(ic)}</div>
  <div><div class="kpi-label">${esc(label)}</div><div class="kpi-value">${value}</div><div class="kpi-sub">${sub}</div></div></div>`;

const emptyState = (msg) => `<div class="empty">${icon('inbox')}<div>${esc(msg)}</div></div>`;

const card = (title, sub, body, action = '') => `
  <div class="card"><div class="card-head"><div><h3>${esc(title)}</h3>${sub ? `<p>${esc(sub)}</p>` : ''}</div>${action}</div>
  <div class="card-body">${body}</div></div>`;

function activityList(items, limit = 8) {
  if (!items.length) return emptyState('No recent activity');
  return `<ul class="activity">${items.slice(0, limit).map((a) => {
    const u = db.user(a.userId);
    return `<li>${avatar(u, 'sm')}<div class="txt"><b>${esc(u ? u.name : 'Deleted user')}</b> ${esc(a.text)}</div><div class="time">${timeAgo(a.at)}</div></li>`;
  }).join('')}</ul>`;
}

function taskMiniList(tasks, limit = 6) {
  if (!tasks.length) return emptyState('Nothing here — nice work!');
  return `<div class="task-list">${tasks.slice(0, limit).map((t) => {
    const a = db.user(t.assigneeId);
    return `<div class="task-item">${avatar(a, 'sm')}
      <div class="t"><b>${esc(t.title)}</b><span class="${isOverdue(t) ? 'overdue' : ''}">Due ${fmtDate(t.due)}${isOverdue(t) ? ' · Overdue' : ''}</span></div>
      ${badge(PRIORITY, t.priority)} ${badge(STATUS, t.status)}</div>`;
  }).join('')}</div>`;
}

function visibleActivity(u) {
  if (u.role === 'admin') return db.activity;
  const ids = new Set(scopeUsers(u).map((x) => x.id));
  return db.activity.filter((a) => ids.has(a.userId));
}

/* ---------------- Views: Dashboards ---------------- */
function viewDashboard() {
  const u = state.user;
  if (u.role === 'admin') return adminDashboard(u);
  if (u.role === 'manager') return managerDashboard(u);
  return employeeDashboard(u);
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function heroBanner(u, title, sub, actions, chips = []) {
  return `<section class="hero-banner role-${u.role}">
    <div class="hb-shape s1"></div><div class="hb-shape s2"></div>
    <div class="hb-main">
      <span class="hb-tag">${icon('sparkle', 'icon icon-xs')}${ROLES[u.role].label} workspace</span>
      <h2>${title}</h2><p>${sub}</p>
      <div class="hb-actions">${actions}</div>
    </div>
    ${chips.length ? `<div class="hb-chips">${chips.map((c) => `<div><b>${c.v}</b><span>${esc(c.l)}</span></div>`).join('')}</div>` : ''}
  </section>`;
}

function adminDashboard(u) {
  const users = db.users, tasks = db.tasks;
  const active = users.filter((x) => x.status === 'active').length;
  const open = tasks.filter((t) => t.status !== 'done').length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const overdue = tasks.filter(isOverdue).length;
  const roleData = Object.entries(ROLES).map(([k, r]) => ({ label: r.label, color: r.color, value: users.filter((x) => x.role === k).length }));
  const deptRows = DEPARTMENTS.map((d) => {
    const ids = new Set(users.filter((x) => x.dept === d).map((x) => x.id));
    const dt = tasks.filter((t) => ids.has(t.assigneeId));
    return { label: d, parts: statusBreakdown(dt) };
  }).filter((r) => r.parts.some((p) => p.value));

  const pending = users.filter((x) => x.status === 'pending');
  const newSignups = users.filter((x) => x.source === 'self' && x.createdAt > Date.now() - 7 * 86400000).length;
  return `
    ${heroBanner(u, `${greeting()}, ${esc(u.name.split(' ')[0])}`, 'Here is the organization-wide overview across all departments.',
      `<button class="btn btn-light" data-go="users">${icon('users')}Manage users</button>
       <button class="btn btn-glass" data-go="reports">${icon('chart')}View reports</button>`,
      [{ v: DEPARTMENTS.length, l: 'Departments' }, { v: newSignups, l: 'New sign-ups (7d)' }, { v: db.activity.length, l: 'Audit events' }])}
    ${pending.length ? `<div class="alert-bar">${icon('userCheck')}<span><b>${pending.length} new registration${pending.length > 1 ? 's' : ''}</b> waiting for your approval.</span>
      <button class="btn btn-primary btn-sm" data-go="users">Review now</button></div>` : ''}
    <div class="grid grid-4">
      ${kpi('Total users', users.length, `${active} active · ${users.length - active} inactive/pending`, 'users', 'primary')}
      ${kpi('Open tasks', open, `${tasks.length} total tasks`, 'check', 'info')}
      ${kpi('Completion rate', pct(done, tasks.length) + '%', `${done} tasks completed`, 'trend', 'success')}
      ${kpi('Overdue', overdue, overdue ? 'Needs attention' : 'All on track', 'alert', overdue ? 'danger' : 'warning')}
    </div>
    <div class="grid grid-2-1 mt">
      ${card('Tasks by department', 'Status distribution per department', stackedBars(deptRows) + legendRow())}
      ${card('Users by role', 'Access level distribution', donutChart(roleData, 'users'))}
    </div>
    <div class="grid grid-2 mt">
      ${card('Tasks completed', 'Last 7 days', columnChart(last7DaysCompleted(tasks)))}
      ${card('Recent activity', 'Latest actions across the system', activityList(db.activity, 6),
        `<button class="btn btn-ghost btn-sm" data-go="activity">View all</button>`)}
    </div>`;
}

function legendRow() {
  return `<div class="legend" style="display:flex;gap:16px;flex-wrap:wrap;margin-top:18px">${Object.values(STATUS).map((s) =>
    `<div class="legend-item"><span class="sw" style="background:${s.color}"></span>${s.label}</div>`).join('')}</div>`;
}

function managerDashboard(u) {
  const team = scopeUsers(u).filter((x) => x.id !== u.id);
  const tasks = scopeTasks(u);
  const done = tasks.filter((t) => t.status === 'done').length;
  const inReview = tasks.filter((t) => t.status === 'review');
  const overdue = tasks.filter(isOverdue);
  const workload = team.map((m) => {
    const mt = tasks.filter((t) => t.assigneeId === m.id);
    const md = mt.filter((t) => t.status === 'done').length;
    return { label: m.name, right: `${md}/${mt.length} done`, parts: statusBreakdown(mt) };
  });
  return `
    ${heroBanner(u, `${greeting()}, ${esc(u.name.split(' ')[0])}`, `Track workload, progress and blockers for the ${esc(u.dept)} team.`,
      `<button class="btn btn-light" data-action="new-task">${icon('plus')}Assign task</button>
       <button class="btn btn-glass" data-go="tasks">${icon('check')}Team tasks</button>`,
      [{ v: pct(done, tasks.length) + '%', l: 'Team completion' }, { v: team.length, l: 'Team members' }])}
    <div class="grid grid-4">
      ${kpi('Team members', team.length, `${team.filter((x) => x.status === 'active').length} active`, 'users', 'primary')}
      ${kpi('Team tasks', tasks.length, `${tasks.length - done} open`, 'check', 'info')}
      ${kpi('Awaiting review', inReview.length, 'Ready for your approval', 'clock', 'warning')}
      ${kpi('Overdue', overdue.length, overdue.length ? 'Follow up needed' : 'All on track', 'alert', overdue.length ? 'danger' : 'success')}
    </div>
    <div class="grid grid-2-1 mt">
      ${card('Team workload', 'Task status per team member', stackedBars(workload) + legendRow())}
      ${card('Status breakdown', 'All department tasks', donutChart(statusBreakdown(tasks), 'tasks'))}
    </div>
    <div class="grid grid-2 mt">
      ${card('Needs attention', 'Overdue and in-review tasks', taskMiniList([...overdue, ...inReview.filter((t) => !isOverdue(t))]),
        `<button class="btn btn-ghost btn-sm" data-go="tasks">All tasks</button>`)}
      ${card('Team activity', 'Recent actions by your team', activityList(visibleActivity(u), 6))}
    </div>`;
}

function employeeDashboard(u) {
  const tasks = scopeTasks(u);
  const done = tasks.filter((t) => t.status === 'done').length;
  const open = tasks.filter((t) => t.status !== 'done').sort((a, b) => a.due.localeCompare(b.due));
  const overdue = open.filter(isOverdue).length;
  const dueWeek = open.filter((t) => t.due >= today() && t.due <= addDays(7)).length;
  const rate = pct(done, tasks.length);
  const mgr = db.users.find((x) => x.role === 'manager' && x.dept === u.dept);
  return `
    ${heroBanner(u, `${greeting()}, ${esc(u.name.split(' ')[0])}`, open.length ? `You have <b>${open.length}</b> open task${open.length > 1 ? 's' : ''}. Let's get things done today.` : 'You are all caught up — great work!',
      `<button class="btn btn-light" data-go="tasks">${icon('check')}Open my tasks</button>
       <button class="btn btn-glass" data-go="profile">${icon('user')}My profile</button>`,
      [{ v: rate + '%', l: 'Completion' }, { v: esc(u.dept), l: 'Department' }])}
    <div class="grid grid-4">
      ${kpi('Assigned to me', tasks.length, `${open.length} still open`, 'check', 'primary')}
      ${kpi('Completed', done, `${rate}% completion rate`, 'ok', 'success')}
      ${kpi('Due this week', dueWeek, 'Next 7 days', 'clock', 'info')}
      ${kpi('Overdue', overdue, overdue ? 'Please prioritize' : 'You are on track', 'alert', overdue ? 'danger' : 'warning')}
    </div>
    <div class="grid grid-2-1 mt">
      ${card('Up next', 'Your open tasks sorted by due date', taskMiniList(open, 6),
        `<button class="btn btn-ghost btn-sm" data-go="tasks">View all</button>`)}
      <div class="grid" style="align-content:start">
        ${card('My progress', '', donutChart(statusBreakdown(tasks), 'tasks'))}
        ${card('My team', '', `<div class="cell-user">${avatar(mgr)}<div><b>${esc(mgr ? mgr.name : 'Unassigned')}</b>
          <span>${esc(u.dept)} Manager</span></div></div>`)}
      </div>
    </div>`;
}

/* ---------------- Views: Tasks ---------------- */
function viewTasks() {
  const u = state.user;
  const f = state.filters.tasks || (state.filters.tasks = { q: '', status: '', priority: '', assignee: '' });
  let rows = scopeTasks(u).slice();
  if (f.q) rows = rows.filter((t) => t.title.toLowerCase().includes(f.q.toLowerCase()));
  if (f.status) rows = rows.filter((t) => t.status === f.status);
  if (f.priority) rows = rows.filter((t) => t.priority === f.priority);
  if (f.assignee) rows = rows.filter((t) => t.assigneeId === f.assignee);
  rows.sort((a, b) => (a.status === 'done') - (b.status === 'done') || a.due.localeCompare(b.due));

  const showAssignee = u.role !== 'employee';
  const opt = (map, sel) => Object.entries(map).map(([k, v]) => `<option value="${k}" ${sel === k ? 'selected' : ''}>${v.label}</option>`).join('');

  return `
    <div class="page-head"><div><h2>${u.role === 'employee' ? 'My tasks' : u.role === 'manager' ? `${esc(u.dept)} tasks` : 'All tasks'}</h2>
      <p>${u.role === 'employee' ? 'Update the status of tasks assigned to you.' : 'Create, assign and track work.'}</p></div>
      ${can(u, 'tasks.create') ? `<button class="btn btn-primary" data-action="new-task">${icon('plus')}New task</button>` : ''}</div>
    <div class="card">
      <div class="toolbar">
        <div class="input-icon">${icon('search')}<input class="input" placeholder="Search tasks…" data-filter="tasks.q" value="${esc(f.q)}"></div>
        <select class="select" data-filter="tasks.status"><option value="">All statuses</option>${opt(STATUS, f.status)}</select>
        <select class="select" data-filter="tasks.priority"><option value="">All priorities</option>${opt(PRIORITY, f.priority)}</select>
        ${showAssignee ? `<select class="select" data-filter="tasks.assignee"><option value="">All assignees</option>
          ${scopeUsers(u).map((x) => `<option value="${x.id}" ${f.assignee === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>` : ''}
        <span style="margin-left:auto;color:var(--muted);font-size:12px">${rows.length} result${rows.length === 1 ? '' : 's'}</span>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>Task</th>${showAssignee ? '<th>Assignee</th>' : ''}<th>Priority</th><th>Due date</th><th>Status</th><th></th></tr></thead>
        <tbody>${rows.length ? rows.map((t) => {
          const a = db.user(t.assigneeId);
          const editable = canEditTask(u, t);
          const statusCell = canChangeStatus(u, t)
            ? `<select class="status-select" data-status="${t.id}" style="color:${STATUS[t.status].color};background:${STATUS[t.status].bg}">${opt(STATUS, t.status)}</select>`
            : badge(STATUS, t.status);
          return `<tr>
            <td><div style="font-weight:600">${esc(t.title)}</div>${t.desc ? `<div style="color:var(--text-2);font-size:12px;margin-top:2px;max-width:420px">${esc(t.desc)}</div>` : ''}</td>
            ${showAssignee ? `<td><div class="cell-user">${avatar(a, 'sm')}<span style="color:var(--text);font-size:13px">${esc(a ? a.name : 'Unassigned')}</span></div></td>` : ''}
            <td>${badge(PRIORITY, t.priority)}</td>
            <td class="${isOverdue(t) ? 'overdue' : ''}">${fmtDate(t.due)}</td>
            <td>${statusCell}</td>
            <td><div class="actions">${editable ? `
              <button class="btn btn-icon" title="Edit" data-action="edit-task" data-id="${t.id}">${icon('edit')}</button>
              <button class="btn btn-icon danger" title="Delete" data-action="delete-task" data-id="${t.id}">${icon('trash')}</button>` : ''}</div></td>
          </tr>`;
        }).join('') : `<tr><td colspan="6">${emptyState('No tasks match your filters')}</td></tr>`}</tbody>
      </table></div>
    </div>`;
}

function taskForm(t = {}) {
  const u = state.user;
  const opts = (map, sel) => Object.entries(map).map(([k, v]) => `<option value="${k}" ${sel === k ? 'selected' : ''}>${v.label}</option>`).join('');
  return `
    <div class="field"><label>Title</label><input class="input" name="title" value="${esc(t.title)}" maxlength="120" required></div>
    <div class="field"><label>Description</label><textarea class="textarea" name="desc" maxlength="500">${esc(t.desc)}</textarea></div>
    <div class="field-row">
      <div class="field"><label>Assignee</label><select class="select" name="assigneeId">
        ${assignableUsers(u).map((x) => `<option value="${x.id}" ${t.assigneeId === x.id ? 'selected' : ''}>${esc(x.name)} (${ROLES[x.role].label})</option>`).join('')}
      </select></div>
      <div class="field"><label>Due date</label><input class="input" type="date" name="due" value="${esc(t.due || addDays(7))}" required></div>
    </div>
    <div class="field-row">
      <div class="field"><label>Priority</label><select class="select" name="priority">${opts(PRIORITY, t.priority || 'medium')}</select></div>
      <div class="field"><label>Status</label><select class="select" name="status">${opts(STATUS, t.status || 'todo')}</select></div>
    </div>`;
}

function validateTask(v) {
  if (!v.title.trim()) return 'Title is required.';
  if (!v.due) return 'Due date is required.';
  if (!assignableUsers(state.user).some((x) => x.id === v.assigneeId)) return 'You cannot assign tasks to this user.';
  if (!STATUS[v.status] || !PRIORITY[v.priority]) return 'Invalid status or priority.';
  return null;
}

function newTask() {
  if (!can(state.user, 'tasks.create')) return toast('You do not have permission to create tasks.', 'error');
  openModal({ title: 'Create task', body: taskForm(), submitLabel: 'Create task', onSubmit: (v) => {
    const err = validateTask(v); if (err) return err;
    const t = { id: uid(), title: v.title.trim(), desc: v.desc.trim(), assigneeId: v.assigneeId, createdBy: state.user.id,
      status: v.status, priority: v.priority, due: v.due, createdAt: Date.now(), completedAt: v.status === 'done' ? Date.now() : null };
    db.tasks.unshift(t);
    db.log(`assigned "${t.title}" to ${db.user(t.assigneeId).name}`);
    db.save(); render(); toast('Task created');
  } });
}

function editTask(id) {
  const t = db.tasks.find((x) => x.id === id);
  if (!t || !canEditTask(state.user, t)) return toast('You do not have permission to edit this task.', 'error');
  openModal({ title: 'Edit task', body: taskForm(t), onSubmit: (v) => {
    const err = validateTask(v); if (err) return err;
    const wasDone = t.status === 'done';
    Object.assign(t, { title: v.title.trim(), desc: v.desc.trim(), assigneeId: v.assigneeId, status: v.status, priority: v.priority, due: v.due });
    if (t.status === 'done' && !wasDone) t.completedAt = Date.now();
    if (t.status !== 'done') t.completedAt = null;
    db.log(`updated task "${t.title}"`);
    db.save(); render(); toast('Task updated');
  } });
}

function deleteTask(id) {
  const t = db.tasks.find((x) => x.id === id);
  if (!t || !canEditTask(state.user, t)) return toast('You do not have permission to delete this task.', 'error');
  confirmDialog('Delete task', `Are you sure you want to delete <b>${esc(t.title)}</b>? This cannot be undone.`, () => {
    db.data.tasks = db.tasks.filter((x) => x.id !== id);
    db.log(`deleted task "${t.title}"`);
    db.save(); render(); toast('Task deleted');
  });
}

function changeStatus(id, status) {
  const t = db.tasks.find((x) => x.id === id);
  if (!t || !STATUS[status] || !canChangeStatus(state.user, t)) return toast('You cannot change this task.', 'error');
  t.status = status;
  t.completedAt = status === 'done' ? Date.now() : null;
  db.log(status === 'done' ? `completed "${t.title}"` : `moved "${t.title}" to ${STATUS[status].label}`);
  db.save(); render(); toast(`Status changed to ${STATUS[status].label}`);
}

/* ---------------- Views: Users ---------------- */
function viewUsers() {
  const u = state.user;
  const manage = can(u, 'users.manage');
  const f = state.filters.users || (state.filters.users = { q: '', role: '', dept: '' });
  let rows = scopeUsers(u).slice();
  if (f.q) { const q = f.q.toLowerCase(); rows = rows.filter((x) => x.name.toLowerCase().includes(q) || x.email.toLowerCase().includes(q)); }
  if (f.role) rows = rows.filter((x) => x.role === f.role);
  if (f.dept) rows = rows.filter((x) => x.dept === f.dept);

  return `
    <div class="page-head"><div><h2>${u.role === 'admin' ? 'User management' : `${esc(u.dept)} team`}</h2>
      <p>${manage ? 'Create accounts, assign roles and control access.' : 'Read-only view of your department members.'}</p></div>
      ${manage ? `<button class="btn btn-primary" data-action="new-user">${icon('plus')}Add user</button>` : ''}</div>
    <div class="card">
      <div class="toolbar">
        <div class="input-icon">${icon('search')}<input class="input" placeholder="Search by name or email…" data-filter="users.q" value="${esc(f.q)}"></div>
        <select class="select" data-filter="users.role"><option value="">All roles</option>
          ${Object.entries(ROLES).map(([k, r]) => `<option value="${k}" ${f.role === k ? 'selected' : ''}>${r.label}</option>`).join('')}</select>
        ${u.role === 'admin' ? `<select class="select" data-filter="users.dept"><option value="">All departments</option>
          ${DEPARTMENTS.map((d) => `<option ${f.dept === d ? 'selected' : ''}>${d}</option>`).join('')}</select>` : ''}
        <span style="margin-left:auto;color:var(--muted);font-size:12px">${rows.length} user${rows.length === 1 ? '' : 's'}</span>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>User</th><th>Role</th><th>Department</th><th>Status</th><th>Open tasks</th><th>Joined</th>${manage ? '<th></th>' : ''}</tr></thead>
        <tbody>${rows.length ? rows.map((x) => {
          const open = db.tasks.filter((t) => t.assigneeId === x.id && t.status !== 'done').length;
          return `<tr>
            <td><div class="cell-user">${avatar(x)}<div><b>${esc(x.name)}${x.id === u.id ? ' <span style="color:var(--muted);font-weight:500">(you)</span>' : ''}${x.source === 'self' ? ' <span class="tag">Self-registered</span>' : ''}</b><span>${esc(x.email)}</span></div></div></td>
            <td>${roleBadge(x.role)}</td>
            <td>${esc(x.dept)}</td>
            <td>${userStatusBadge(x.status)}</td>
            <td>${open}</td>
            <td style="color:var(--text-2)">${fmtDate(isoDay(x.createdAt))}</td>
            ${manage ? `<td><div class="actions">
              ${x.status === 'pending' ? `<button class="btn btn-primary btn-sm" data-action="approve-user" data-id="${x.id}">${icon('userCheck')}Approve</button>` : ''}
              <button class="btn btn-icon" title="Edit" data-action="edit-user" data-id="${x.id}">${icon('edit')}</button>
              ${x.id !== u.id ? `<button class="btn btn-icon danger" title="Delete" data-action="delete-user" data-id="${x.id}">${icon('trash')}</button>` : ''}
            </div></td>` : ''}
          </tr>`;
        }).join('') : `<tr><td colspan="7">${emptyState('No users match your filters')}</td></tr>`}</tbody>
      </table></div>
    </div>`;
}

const USER_STATUS = {
  active:   { label: 'Active',   color: 'var(--success)', bg: 'var(--success-50)' },
  pending:  { label: 'Pending',  color: 'var(--warning)', bg: 'var(--warning-50)' },
  inactive: { label: 'Inactive', color: 'var(--muted)',   bg: 'var(--surface-2)' },
};
const userStatusBadge = (s) => badge(USER_STATUS, s);

function approveUser(id) {
  const x = db.user(id);
  if (!x || !can(state.user, 'users.manage')) return toast('Permission denied.', 'error');
  x.status = 'active';
  db.log(`approved the registration of ${x.name}`);
  db.save(); render(); toast(`${x.name} can now sign in`);
}

function toggleSetting(key) {
  if (!can(state.user, 'settings.manage')) return toast('Permission denied.', 'error');
  db.data.settings[key] = !db.data.settings[key];
  db.log(`${db.data.settings[key] ? 'enabled' : 'disabled'} "${key === 'allowRegistration' ? 'public registration' : 'registration approval'}"`);
  db.save(); render(); toast('Setting saved');
}

function userForm(x = {}) {
  const isSelf = x.id === state.user.id;
  return `
    <div class="field-row">
      <div class="field"><label>Full name</label><input class="input" name="name" value="${esc(x.name)}" maxlength="60" required></div>
      <div class="field"><label>Email</label><input class="input" type="email" name="email" value="${esc(x.email)}" required></div>
    </div>
    <div class="field-row">
      <div class="field"><label>Role</label><select class="select" name="role" ${isSelf ? 'disabled' : ''}>
        ${Object.entries(ROLES).map(([k, r]) => `<option value="${k}" ${(x.role || 'employee') === k ? 'selected' : ''}>${r.label}</option>`).join('')}
      </select>${isSelf ? `<input type="hidden" name="role" value="${x.role}">` : ''}</div>
      <div class="field"><label>Department</label><select class="select" name="dept">
        ${DEPARTMENTS.map((d) => `<option ${x.dept === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
    </div>
    <div class="field-row">
      <div class="field"><label>Status</label><select class="select" name="status" ${isSelf ? 'disabled' : ''}>
        <option value="active" ${x.status !== 'inactive' ? 'selected' : ''}>Active</option>
        <option value="pending" ${x.status === 'pending' ? 'selected' : ''}>Pending approval</option>
        <option value="inactive" ${x.status === 'inactive' ? 'selected' : ''}>Inactive</option>
      </select>${isSelf ? '<input type="hidden" name="status" value="active">' : ''}</div>
      <div class="field"><label>${x.id ? 'New password' : 'Password'}</label>
        <input class="input" type="password" name="password" placeholder="${x.id ? 'Leave blank to keep' : 'Min. 6 characters'}" autocomplete="new-password"></div>
    </div>
    ${isSelf ? '<p style="color:var(--muted);font-size:12px;margin:-4px 0 12px">You cannot change your own role or status.</p>' : ''}`;
}

function validateUser(v, existing) {
  if (!v.name.trim()) return 'Name is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) return 'Enter a valid email address.';
  const email = v.email.trim().toLowerCase();
  if (db.users.some((x) => x.email.toLowerCase() === email && x.id !== existing?.id)) return 'That email is already in use.';
  if (!ROLES[v.role]) return 'Invalid role.';
  if (!USER_STATUS[v.status]) return 'Invalid status.';
  if (!existing && (v.password || '').length < 6) return 'Password must be at least 6 characters.';
  if (existing && v.password && v.password.length < 6) return 'Password must be at least 6 characters.';
  if (existing && existing.role === 'admin' && (v.role !== 'admin' || v.status !== 'active')) {
    const admins = db.users.filter((x) => x.role === 'admin' && x.status === 'active');
    if (admins.length <= 1) return 'At least one active administrator is required.';
  }
  return null;
}

function newUser() {
  if (!can(state.user, 'users.manage')) return toast('Permission denied.', 'error');
  openModal({ title: 'Add user', body: userForm(), submitLabel: 'Create user', onSubmit: (v) => {
    const err = validateUser(v); if (err) return err;
    const x = { id: uid(), name: v.name.trim(), email: v.email.trim().toLowerCase(), password: v.password, role: v.role,
      dept: v.dept, status: v.status, color: AVATAR_COLORS[db.users.length % AVATAR_COLORS.length], createdAt: Date.now() };
    db.users.push(x);
    db.log(`created user ${x.name} as ${ROLES[x.role].label}`);
    db.save(); render(); toast('User created');
  } });
}

function editUser(id) {
  const x = db.user(id);
  if (!x || !can(state.user, 'users.manage')) return toast('Permission denied.', 'error');
  openModal({ title: `Edit ${x.name}`, body: userForm(x), onSubmit: (v) => {
    const err = validateUser(v, x); if (err) return err;
    const roleChanged = x.role !== v.role;
    Object.assign(x, { name: v.name.trim(), email: v.email.trim().toLowerCase(), role: v.role, dept: v.dept, status: v.status });
    if (v.password) x.password = v.password;
    db.log(roleChanged ? `changed ${x.name}'s role to ${ROLES[x.role].label}` : `updated user ${x.name}`);
    db.save(); render(); toast('User updated');
  } });
}

function deleteUser(id) {
  const x = db.user(id);
  if (!x || !can(state.user, 'users.manage') || x.id === state.user.id) return toast('Permission denied.', 'error');
  if (x.role === 'admin' && db.users.filter((y) => y.role === 'admin').length <= 1) return toast('Cannot delete the last administrator.', 'error');
  const n = db.tasks.filter((t) => t.assigneeId === id).length;
  confirmDialog('Delete user', `Delete <b>${esc(x.name)}</b>? ${n ? `Their ${n} assigned task(s) will be reassigned to you.` : ''}`, () => {
    db.tasks.forEach((t) => { if (t.assigneeId === id) t.assigneeId = state.user.id; });
    db.data.users = db.users.filter((y) => y.id !== id);
    db.log(`deleted user ${x.name}`);
    db.save(); render(); toast('User deleted');
  });
}

/* ---------------- Views: Reports ---------------- */
function viewReports() {
  const u = state.user;
  const users = scopeUsers(u);
  const tasks = scopeTasks(u);
  const perf = users.map((x) => {
    const mt = tasks.filter((t) => t.assigneeId === x.id);
    const d = mt.filter((t) => t.status === 'done').length;
    return { x, total: mt.length, done: d, overdue: mt.filter(isOverdue).length, rate: pct(d, mt.length) };
  }).filter((r) => r.total).sort((a, b) => b.rate - a.rate);
  const prio = Object.entries(PRIORITY).map(([k, p]) => ({ label: p.label, color: p.color, value: tasks.filter((t) => t.priority === k).length }));

  return `
    <div class="page-head"><div><h2>Reports</h2><p>${u.role === 'admin' ? 'Organization-wide' : esc(u.dept) + ' department'} performance insights.</p></div>
      ${can(u, 'reports.export') ? `<button class="btn btn-ghost" data-action="export">${icon('download')}Export CSV</button>` : ''}</div>
    <div class="grid grid-3">
      ${kpi('Tasks in scope', tasks.length, `${users.length} people`, 'check', 'primary')}
      ${kpi('Completion rate', pct(tasks.filter((t) => t.status === 'done').length, tasks.length) + '%', 'Across all tasks', 'trend', 'success')}
      ${kpi('High priority open', tasks.filter((t) => t.priority === 'high' && t.status !== 'done').length, 'Critical work remaining', 'alert', 'danger')}
    </div>
    <div class="grid grid-2 mt">
      ${card('Completed per day', 'Last 7 days', columnChart(last7DaysCompleted(tasks)))}
      ${card('Tasks by priority', 'All tasks in scope', donutChart(prio, 'tasks'))}
    </div>
    <div class="card mt"><div class="card-head"><div><h3>Individual performance</h3><p>Completion rate by assignee</p></div></div>
      <div class="table-wrap" style="margin-top:14px"><table>
        <thead><tr><th>Member</th><th>Assigned</th><th>Completed</th><th>Overdue</th><th style="width:30%">Completion</th></tr></thead>
        <tbody>${perf.length ? perf.map((r) => `<tr>
          <td><div class="cell-user">${avatar(r.x, 'sm')}<div><b>${esc(r.x.name)}</b><span>${esc(r.x.dept)}</span></div></div></td>
          <td>${r.total}</td><td>${r.done}</td>
          <td class="${r.overdue ? 'overdue' : ''}">${r.overdue}</td>
          <td><div style="display:flex;align-items:center;gap:10px"><div class="progress" style="flex:1"><div style="width:${r.rate}%"></div></div><b style="width:38px;text-align:right">${r.rate}%</b></div></td>
        </tr>`).join('') : `<tr><td colspan="5">${emptyState('No data')}</td></tr>`}</tbody>
      </table></div></div>`;
}

function exportCSV() {
  if (!can(state.user, 'reports.export')) return toast('Permission denied.', 'error');
  const q = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const lines = [['Title', 'Assignee', 'Department', 'Priority', 'Status', 'Due', 'Overdue'].join(',')];
  scopeTasks(state.user).forEach((t) => {
    const a = db.user(t.assigneeId);
    lines.push([q(t.title), q(a?.name), q(a?.dept), PRIORITY[t.priority].label, STATUS[t.status].label, t.due, isOverdue(t) ? 'Yes' : 'No'].join(','));
  });
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `tasks-report-${today()}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
  db.log('exported a task report'); db.save();
  toast('Report exported');
}

/* ---------------- Views: Activity ---------------- */
function viewActivity() {
  return `
    <div class="page-head"><div><h2>Audit log</h2><p>Every action taken in the system, newest first.</p></div></div>
    ${card('All activity', `${db.activity.length} events`, activityList(db.activity, 200))}`;
}

/* ---------------- Views: Settings ---------------- */
function viewSettings() {
  const roles = Object.keys(ROLES);
  return `
    <div class="page-head"><div><h2>System settings</h2><p>Role permissions and workspace maintenance.</p></div></div>
    <div class="card"><div class="card-head"><div><h3>Permission matrix</h3><p>What each role is allowed to do</p></div></div>
      <div class="table-wrap" style="margin-top:14px"><table class="matrix">
        <thead><tr><th>Permission</th>${roles.map((r) => `<th>${roleBadge(r)}</th>`).join('')}</tr></thead>
        <tbody>${Object.entries(PERMISSION_LABELS).map(([k, label]) => `<tr><td>${esc(label)}<div style="color:var(--muted);font-size:11px;font-family:monospace">${k}</div></td>
          ${roles.map((r) => `<td>${PERMISSIONS[r].includes(k) ? icon('ok', 'icon check') : icon('x', 'icon cross')}</td>`).join('')}</tr>`).join('')}
        </tbody></table></div></div>
    <div class="grid grid-2 mt">
      ${card('Data scope', 'Row-level access rules', `
        <div class="hbars">
          <div>${roleBadge('admin')}<p style="color:var(--text-2);margin:6px 0 0">Sees every user, task and event in the organization.</p></div>
          <div>${roleBadge('manager')}<p style="color:var(--text-2);margin:6px 0 0">Sees users and tasks in their own department only.</p></div>
          <div>${roleBadge('employee')}<p style="color:var(--text-2);margin:6px 0 0">Sees only tasks assigned to them.</p></div>
        </div>`)}
      ${card('Registration', 'Control how new people join', `
        <div class="toggle-row"><div><b>Allow public registration</b><span>Show the "Create account" form on the sign-in page.</span></div>
          <button class="switch-btn ${settings().allowRegistration ? 'on' : ''}" data-action="toggle-setting" data-id="allowRegistration" aria-label="Toggle registration"><i></i></button></div>
        <div class="toggle-row"><div><b>Require admin approval</b><span>New accounts stay <i>Pending</i> until an admin approves them.</span></div>
          <button class="switch-btn ${settings().requireApproval ? 'on' : ''}" data-action="toggle-setting" data-id="requireApproval" aria-label="Toggle approval"><i></i></button></div>`)}
    </div>
    <div class="grid grid-2 mt">
      ${card('Danger zone', 'Workspace maintenance', `
        <p style="color:var(--text-2);margin:0 0 16px;line-height:1.6">Reset all users, tasks and activity to the original demo data. You will be signed out.</p>
        <button class="btn btn-danger" data-action="reset">${icon('refresh')}Reset demo data</button>`)}
    </div>`;
}

/* ---------------- Views: Profile ---------------- */
function viewProfile() {
  const u = state.user;
  const perms = PERMISSIONS[u.role].map((p) => `<span class="badge plain" style="background:var(--surface-2);color:var(--text-2)">${esc(PERMISSION_LABELS[p])}</span>`).join(' ');
  return `
    <div class="page-head"><div><h2>My profile</h2><p>Manage your account details and password.</p></div></div>
    <div class="card"><div class="profile-head">${avatar(u, 'lg')}<div>
      <h3>${esc(u.name)}</h3><p>${esc(u.email)} · ${esc(u.dept)}</p><div style="margin-top:8px">${roleBadge(u.role)}</div></div></div></div>
    <div class="grid grid-2 mt">
      <div class="card"><div class="card-head"><div><h3>Account details</h3></div></div><div class="card-body">
        <form id="profile-form">
          <div class="field"><label>Full name</label><input class="input" name="name" value="${esc(u.name)}" maxlength="60" required></div>
          <div class="field"><label>Email</label><input class="input" value="${esc(u.email)}" disabled></div>
          <button class="btn btn-primary" type="submit">Save changes</button>
        </form></div></div>
      <div class="card"><div class="card-head"><div><h3>Change password</h3></div></div><div class="card-body">
        <form id="password-form">
          <div class="field"><label>Current password</label><input class="input" type="password" name="current" required autocomplete="current-password"></div>
          <div class="field"><label>New password</label><input class="input" type="password" name="next" required autocomplete="new-password"></div>
          <button class="btn btn-primary" type="submit">Update password</button>
        </form></div></div>
    </div>
    ${card('Your permissions', `Granted by the ${ROLES[u.role].label} role`, `<div style="display:flex;flex-wrap:wrap;gap:8px">${perms}</div>`).replace('class="card"', 'class="card mt"')}`;
}

/* ---------------- Views: 403 ---------------- */
const viewForbidden = () => `
  <div class="card forbidden"><div class="code">403</div><h2>Access denied</h2>
  <p style="color:var(--text-2);max-width:420px;margin:10px auto 22px">Your role (<b>${ROLES[state.user.role].label}</b>) does not have permission to view this page.</p>
  <button class="btn btn-primary" data-go="dashboard">Back to dashboard</button></div>`;

const VIEWS = { dashboard: viewDashboard, tasks: viewTasks, users: viewUsers, reports: viewReports, activity: viewActivity, settings: viewSettings, profile: viewProfile };

/* ---------------- Auth: Sign in & Registration ---------------- */
const REG_DEPARTMENTS = DEPARTMENTS.filter((d) => d !== 'Executive');
const settings = () => db.data.settings;

function passwordScore(p) {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return p ? Math.max(1, s) : 0;
}
const STRENGTH = ['', 'Weak', 'Fair', 'Good', 'Strong'];

const pwField = (name, label, placeholder, auto) => `
  <div class="field"><label>${label}</label>
    <div class="input-icon pw-wrap">${icon('lock')}
      <input class="input" type="password" name="${name}" placeholder="${placeholder}" autocomplete="${auto}" required>
      <button type="button" class="pw-toggle" data-toggle-pw tabindex="-1" aria-label="Show password">${icon('eye')}</button>
    </div></div>`;

function renderAuth(mode = 'login', error = '', prefill = {}) {
  const isReg = mode === 'register';
  const regOpen = settings().allowRegistration;
  const demos = [
    { email: 'admin@nexus.io', role: 'admin' },
    { email: 'manager@nexus.io', role: 'manager' },
    { email: 'employee@nexus.io', role: 'employee' },
  ].map((d) => ({ ...d, u: db.users.find((x) => x.email === d.email) })).filter((d) => d.u && d.u.role === d.role);

  const loginForm = `
    <form id="login-form" novalidate>
      <div class="field"><label>Email address</label><div class="input-icon">${icon('mail')}
        <input class="input" type="email" name="email" placeholder="you@company.com" autocomplete="username" value="${esc(prefill.email)}" required></div></div>
      ${pwField('password', 'Password', 'Enter your password', 'current-password')}
      <button class="btn btn-primary btn-block" type="submit">Sign in ${icon('arrow')}</button>
    </form>
    ${demos.length ? `<div class="demo-accounts"><div class="divider"><span>Quick demo access · password123</span></div>
      ${demos.map((d) => `<button class="demo-btn" data-demo="${d.u.email}">${avatar(d.u)}
        <div class="meta"><b>${esc(d.u.name)}</b><span>${esc(d.u.email)}</span></div>${roleBadge(d.role)}</button>`).join('')}
    </div>` : ''}`;

  const regForm = regOpen ? `
    <form id="register-form" novalidate>
      <div class="field"><label>Full name</label><div class="input-icon">${icon('user')}
        <input class="input" name="name" placeholder="Juan Dela Cruz" maxlength="60" value="${esc(prefill.name)}" autocomplete="name" required></div></div>
      <div class="field-row">
        <div class="field"><label>Email address</label><div class="input-icon">${icon('mail')}
          <input class="input" type="email" name="email" placeholder="you@company.com" value="${esc(prefill.email)}" autocomplete="email" required></div></div>
        <div class="field"><label>Department</label><select class="select" name="dept">
          ${REG_DEPARTMENTS.map((d) => `<option ${prefill.dept === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
      </div>
      ${pwField('password', 'Password', 'At least 8 characters', 'new-password')}
      <div class="strength" id="strength"><div class="bars"><i></i><i></i><i></i><i></i></div><span>Use 8+ characters with letters, numbers & symbols</span></div>
      ${pwField('confirm', 'Confirm password', 'Re-enter your password', 'new-password')}
      <label class="checkbox"><input type="checkbox" name="terms"><span>I agree to the <a href="#" onclick="return false">Terms of Service</a> and <a href="#" onclick="return false">Privacy Policy</a></span></label>
      <div class="note">${icon('shield')}<span>New accounts get the <b>Employee</b> role${settings().requireApproval ? ' and need <b>administrator approval</b> before signing in' : ''}. An administrator can upgrade your access.</span></div>
      <button class="btn btn-primary btn-block" type="submit">Create account ${icon('arrow')}</button>
    </form>` : `<div class="note">${icon('lock')}<span>Public registration is currently disabled. Please contact your administrator for an account.</span></div>`;

  $('#app').innerHTML = `
    <div class="auth">
      <section class="auth-hero">
        <div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
        <div class="brand"><div class="brand-logo">N</div>Nexus</div>
        <div class="hero-copy">
          <span class="pill">${icon('shield')}Role-based workspace</span>
          <h1>The right dashboard for <em>every role</em> on your team.</h1>
          <p>Administrators govern the organization, managers lead their departments, and employees focus on their work — each with a view built just for them.</p>
          <div class="hero-stats">
            <div><b>${db.users.length}</b><span>Members</span></div>
            <div><b>${db.tasks.length}</b><span>Tasks tracked</span></div>
            <div><b>3</b><span>Access levels</span></div>
          </div>
        </div>
        <div class="hero-quote">
          <p>“Everyone sees exactly what they need — nothing more, nothing less.”</p>
          <div class="cell-user">${avatar(db.users.find((x) => x.role === 'admin'), 'sm')}<div><b>${esc((db.users.find((x) => x.role === 'admin') || {}).name || 'Admin')}</b><span>Administrator</span></div></div>
        </div>
      </section>
      <section class="auth-panel"><div class="auth-card">
        <div class="brand mobile-brand"><div class="brand-logo">N</div>Nexus</div>
        <h2>${isReg ? 'Create your account' : 'Welcome back'}</h2>
        <p class="sub">${isReg ? 'Join your team workspace in less than a minute.' : 'Sign in to continue to your dashboard.'}</p>
        <div class="seg">
          <button type="button" class="${!isReg ? 'on' : ''}" data-auth="login">Sign in</button>
          <button type="button" class="${isReg ? 'on' : ''}" data-auth="register">Create account</button>
        </div>
        ${error ? `<div class="form-error">${icon('alert')}<span>${esc(error)}</span></div>` : ''}
        ${isReg ? regForm : loginForm}
        <p class="switch">${isReg ? 'Already have an account? <a href="#" data-auth="login">Sign in</a>' : `Don't have an account? <a href="#" data-auth="register">Create one</a>`}</p>
      </div></section>
    </div>`;

  $$('[data-auth]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); renderAuth(b.dataset.auth); }));
  $$('[data-toggle-pw]').forEach((b) => b.addEventListener('click', () => {
    const inp = b.parentElement.querySelector('input');
    const show = inp.type === 'password';
    inp.type = show ? 'text' : 'password';
    b.innerHTML = icon(show ? 'eyeOff' : 'eye');
  }));

  const lf = $('#login-form');
  if (lf) {
    lf.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(lf).entries());
      login(v.email, v.password);
    });
    $$('[data-demo]').forEach((b) => b.addEventListener('click', () => login(b.dataset.demo, 'password123')));
  }

  const rf = $('#register-form');
  if (rf) {
    const pw = $('[name=password]', rf), meter = $('#strength');
    pw.addEventListener('input', () => {
      const s = passwordScore(pw.value);
      meter.dataset.level = s;
      $('span', meter).textContent = s ? `Password strength: ${STRENGTH[s]}` : 'Use 8+ characters with letters, numbers & symbols';
    });
    rf.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(rf).entries());
      register(v);
    });
  }
}
const renderLogin = (error = '', prefill) => renderAuth('login', error, prefill);

function register(v) {
  const back = (err) => renderAuth('register', err, v);
  if (!settings().allowRegistration) return back('Registration is disabled.');
  const name = (v.name || '').trim().replace(/\s+/g, ' ');
  const email = (v.email || '').trim().toLowerCase();
  if (name.length < 2) return back('Please enter your full name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return back('Please enter a valid email address.');
  if (db.users.some((x) => x.email.toLowerCase() === email)) return back('An account with this email already exists.');
  if (!REG_DEPARTMENTS.includes(v.dept)) return back('Please choose a department.');
  if ((v.password || '').length < 8) return back('Password must be at least 8 characters.');
  if (passwordScore(v.password) < 2) return back('Password is too weak — mix letters with numbers or symbols.');
  if (v.password !== v.confirm) return back('Passwords do not match.');
  if (!v.terms) return back('You must accept the Terms of Service to continue.');

  const pending = settings().requireApproval;
  const u = { id: uid(), name, email, password: v.password, role: 'employee', dept: v.dept,
    status: pending ? 'pending' : 'active', color: AVATAR_COLORS[db.users.length % AVATAR_COLORS.length],
    createdAt: Date.now(), source: 'self' };
  db.users.push(u);
  db.data.activity.unshift({ id: uid(), userId: u.id, text: `registered an account (${u.dept})`, at: Date.now() });
  db.save();

  if (pending) {
    renderLogin('', { email });
    toast('Account created — waiting for administrator approval');
    return;
  }
  login(email, v.password, true);
}

function login(email, password, isNew = false) {
  const u = db.users.find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase());
  if (!u || u.password !== password) return renderLogin('Invalid email or password.', { email });
  if (u.status === 'pending') return renderLogin('Your account is awaiting administrator approval.', { email });
  if (u.status !== 'active') return renderLogin('This account has been deactivated. Contact your administrator.', { email });
  localStorage.setItem(SESSION_KEY, u.id);
  state.user = u;
  state.filters = {};
  db.log('signed in'); db.save();
  location.hash = '#/dashboard';
  render();
  toast(isNew ? `Welcome to Nexus, ${u.name.split(' ')[0]}!` : `Signed in as ${ROLES[u.role].label}`);
}

function logout() {
  db.log('signed out'); db.save();
  localStorage.removeItem(SESSION_KEY);
  state.user = null;
  location.hash = '';
  renderLogin();
}

/* ---------------- Shell & router ---------------- */
function routeFromHash() {
  const r = location.hash.replace(/^#\/?/, '').split('/')[0];
  return VIEWS[r] ? r : 'dashboard';
}

function render() {
  state.user = getSessionUser();
  if (!state.user) return renderLogin();
  const u = state.user;
  state.route = routeFromHash();
  const navItem = NAV.find((n) => n.id === state.route);
  const allowed = !navItem.perm || can(u, navItem.perm);
  const visibleNav = NAV.filter((n) => !n.perm || can(u, n.perm));
  const overdue = scopeTasks(u).filter(isOverdue);
  const openMine = db.tasks.filter((t) => t.assigneeId === u.id && t.status !== 'done').length;
  const pendingUsers = can(u, 'users.manage') ? db.users.filter((x) => x.status === 'pending').length : 0;
  const sections = [...new Set(visibleNav.map((n) => n.section))];
  const theme = document.documentElement.dataset.theme === 'dark';

  $('#app').innerHTML = `
    <div class="shell">
      <aside class="sidebar" id="sidebar">
        <div class="brand"><div class="brand-logo">N</div>Nexus</div>
        <nav>${sections.map((s) => `<div class="nav-label">${s}</div>${visibleNav.filter((n) => n.section === s).map((n) => `
          <a class="nav-item ${n.id === state.route ? 'active' : ''}" href="#/${n.id}">${icon(n.icon)}${n.label}
          ${n.id === 'tasks' && openMine ? `<span class="count">${openMine}</span>` : ''}
          ${n.id === 'users' && pendingUsers ? `<span class="count warn">${pendingUsers}</span>` : ''}</a>`).join('')}`).join('')}
        </nav>
        <div class="sidebar-footer">
          <div class="role-card"><div class="rc-top">${icon('shield')}<b>${ROLES[u.role].label}</b></div>
            <span>${ROLES[u.role].desc}</span>
            <div class="progress"><div style="width:${pct(PERMISSIONS[u.role].length, Object.keys(PERMISSION_LABELS).length)}%"></div></div>
            <small>${PERMISSIONS[u.role].length} of ${Object.keys(PERMISSION_LABELS).length} permissions</small></div>
          <div class="side-user">${avatar(u)}<div><b>${esc(u.name)}</b><span>${esc(u.email)}</span></div>
            <button class="btn btn-icon" id="logout-side" title="Sign out">${icon('logout')}</button></div>
        </div>
      </aside>
      <div class="overlay" id="overlay"></div>
      <div class="main">
        <header class="topbar">
          <button class="icon-btn menu-btn" id="menu-btn" aria-label="Menu">${icon('menu')}</button>
          <div class="title"><h1>${navItem.label}</h1><p>${new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p></div>
          <div class="spacer"></div>
          <button class="icon-btn" id="theme-btn" title="Toggle theme">${icon(theme ? 'sun' : 'moon')}</button>
          <button class="icon-btn" id="bell-btn" title="${overdue.length} overdue task(s)">${icon('bell')}${overdue.length ? `<span class="badge-dot">${overdue.length}</span>` : ''}</button>
          <div class="user-chip" id="user-chip">${avatar(u)}<div class="info"><b>${esc(u.name)}</b><span>${ROLES[u.role].label}</span></div>
            <div class="dropdown" id="user-menu">
              <button data-go="profile">${icon('user')}My profile</button>
              <button id="theme-btn-2">${icon(theme ? 'sun' : 'moon')}${theme ? 'Light' : 'Dark'} mode</button>
              <hr><button class="danger" id="logout-btn">${icon('logout')}Sign out</button>
            </div>
          </div>
        </header>
        <main class="content">${allowed ? VIEWS[state.route]() : viewForbidden()}</main>
      </div>
    </div>`;
  bindShell();
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem(THEME_KEY, next);
  render();
}

function bindShell() {
  const sidebar = $('#sidebar'), overlay = $('#overlay');
  $('#menu-btn').onclick = () => { sidebar.classList.add('open'); overlay.classList.add('open'); };
  overlay.onclick = () => { sidebar.classList.remove('open'); overlay.classList.remove('open'); };
  $('#theme-btn').onclick = toggleTheme;
  $('#theme-btn-2').onclick = (e) => { e.stopPropagation(); toggleTheme(); };
  $('#logout-btn').onclick = (e) => { e.stopPropagation(); logout(); };
  $('#logout-side').onclick = logout;
  $('#user-chip').onclick = (e) => { e.stopPropagation(); $('#user-menu').classList.toggle('open'); };
  $('#bell-btn').onclick = () => {
    const n = scopeTasks(state.user).filter(isOverdue).length;
    if (!n) return toast('No overdue tasks — all caught up!');
    state.filters.tasks = { q: '', status: '', priority: '', assignee: '' };
    location.hash = '#/tasks';
    toast(`${n} overdue task(s) highlighted in red`, 'error');
  };

  const pf = $('#profile-form');
  if (pf) pf.onsubmit = (e) => {
    e.preventDefault();
    const name = new FormData(pf).get('name').trim();
    if (!name) return toast('Name is required.', 'error');
    state.user.name = name; db.log('updated their profile'); db.save(); render(); toast('Profile updated');
  };
  const pw = $('#password-form');
  if (pw) pw.onsubmit = (e) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(pw).entries());
    if (v.current !== state.user.password) return toast('Current password is incorrect.', 'error');
    if (v.next.length < 6) return toast('New password must be at least 6 characters.', 'error');
    state.user.password = v.next; db.log('changed their password'); db.save(); pw.reset(); toast('Password updated');
  };
}

/* Global delegated events (survive re-renders) */
document.addEventListener('click', (e) => {
  const menu = $('#user-menu');
  if (menu && !e.target.closest('#user-chip')) menu.classList.remove('open');

  const go = e.target.closest('[data-go]');
  if (go) { location.hash = `#/${go.dataset.go}`; return; }

  const act = e.target.closest('[data-action]');
  if (!act || !state.user) return;
  const id = act.dataset.id;
  ({
    'new-task': newTask, 'edit-task': () => editTask(id), 'delete-task': () => deleteTask(id),
    'new-user': newUser, 'edit-user': () => editUser(id), 'delete-user': () => deleteUser(id),
    'approve-user': () => approveUser(id), 'toggle-setting': () => toggleSetting(id),
    export: exportCSV,
    reset: () => openModal({ title: 'Reset demo data', danger: true, submitLabel: 'Reset everything',
      body: '<p style="margin:0 0 16px;color:var(--text-2)">All changes will be lost and you will be signed out.</p>',
      onSubmit: () => { db.reset(); localStorage.removeItem(SESSION_KEY); location.hash = ''; render(); toast('Demo data restored'); } }),
  }[act.dataset.action] || (() => {}))();
});

document.addEventListener('change', (e) => {
  const s = e.target.closest('[data-status]');
  if (s) return changeStatus(s.dataset.status, s.value);
  const f = e.target.closest('select[data-filter]');
  if (f) applyFilter(f);
});

let searchTimer;
document.addEventListener('input', (e) => {
  const f = e.target.closest('input[data-filter]');
  if (!f) return;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    applyFilter(f);
    const el = $(`input[data-filter="${f.dataset.filter}"]`);
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }, 200);
});

function applyFilter(el) {
  const [view, key] = el.dataset.filter.split('.');
  state.filters[view] = { ...(state.filters[view] || {}), [key]: el.value };
  render();
}

window.addEventListener('hashchange', render);
// Keep tabs in sync if data changes in another tab
window.addEventListener('storage', (e) => { if (e.key === STORE_KEY || e.key === SESSION_KEY) { db.load(); render(); } });

/* ---------------- Boot ---------------- */
document.documentElement.dataset.theme = localStorage.getItem(THEME_KEY) ||
  (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
db.load();
render();
