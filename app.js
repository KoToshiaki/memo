const STORAGE_KEY = 'claude-memo-app';
const CALENDAR_KEY = 'claude-memo-calendar';

// ---------- Memo State ----------
let memos = [];
let currentId = null;
let searchQuery = '';

// ---------- Calendar State ----------
let calEvents = [];
const _now = new Date();
let calYear = _now.getFullYear();
let calMonth = _now.getMonth();
let selectedDate = null;

// ---------- Memo Storage ----------

function loadMemos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    memos = raw ? JSON.parse(raw) : [];
  } catch {
    memos = [];
  }
}

function saveMemos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(memos));
}

// ---------- Calendar Storage ----------

function loadCalEvents() {
  try {
    const raw = localStorage.getItem(CALENDAR_KEY);
    calEvents = raw ? JSON.parse(raw) : [];
  } catch {
    calEvents = [];
  }
}

function saveCalEvents() {
  localStorage.setItem(CALENDAR_KEY, JSON.stringify(calEvents));
}

// ---------- Shared Helpers ----------

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString('ja-JP', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  });
}

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlight(str, query) {
  if (!query) return escapeHtml(str);
  const escaped = escapeHtml(str);
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return escaped.replace(new RegExp(escapedQuery, 'gi'), m => `<mark>${m}</mark>`);
}

function filteredMemos() {
  if (!searchQuery) return memos;
  const q = searchQuery.toLowerCase();
  return memos.filter(m =>
    m.title.toLowerCase().includes(q) || m.body.toLowerCase().includes(q)
  );
}

// ---------- Memo Render ----------

function renderList() {
  const ul = document.getElementById('memo-list');
  ul.innerHTML = '';

  const results = filteredMemos();

  if (results.length === 0) {
    ul.innerHTML = '<li id="search-empty">該当するメモがありません</li>';
    return;
  }

  results.forEach(memo => {
    const li = document.createElement('li');
    if (memo.id === currentId) li.classList.add('active');

    const titleHtml = highlight(memo.title, searchQuery) || '（タイトルなし）';
    li.innerHTML = `
      <div class="list-title">${titleHtml}</div>
      <div class="list-date">${formatDate(memo.updatedAt)}</div>
    `;
    li.addEventListener('click', () => selectMemo(memo.id));
    ul.appendChild(li);
  });
}

function renderEditor() {
  const placeholder = document.getElementById('editor-placeholder');
  const area = document.getElementById('editor-area');

  const memo = memos.find(m => m.id === currentId);
  if (!memo) {
    placeholder.hidden = false;
    area.hidden = true;
    return;
  }

  placeholder.hidden = true;
  area.hidden = false;

  document.getElementById('memo-title').value = memo.title;
  document.getElementById('memo-body').value = memo.body;
  document.getElementById('memo-date').textContent = `更新: ${formatDate(memo.updatedAt)}`;
}

// ---------- Memo Actions ----------

function createMemo() {
  const memo = {
    id: generateId(),
    title: '',
    body: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  memos.unshift(memo);
  saveMemos();
  currentId = memo.id;
  renderList();
  renderEditor();
  document.getElementById('memo-title').focus();
}

function selectMemo(id) {
  currentId = id;
  renderList();
  renderEditor();
}

function deleteMemo() {
  if (!currentId) return;
  if (!confirm('このメモを削除しますか？')) return;

  memos = memos.filter(m => m.id !== currentId);
  currentId = memos.length > 0 ? memos[0].id : null;
  saveMemos();
  renderList();
  renderEditor();
}

function updateCurrentMemo() {
  const memo = memos.find(m => m.id === currentId);
  if (!memo) return;

  memo.title = document.getElementById('memo-title').value;
  memo.body = document.getElementById('memo-body').value;
  memo.updatedAt = new Date().toISOString();

  // 一覧の順序を更新日時順に保つ
  memos.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  saveMemos();
  renderList();
  document.getElementById('memo-date').textContent = `更新: ${formatDate(memo.updatedAt)}`;
}

// ---------- Calendar Helpers ----------

function toDateStr(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatCalDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  return `${y}年${parseInt(m)}月${parseInt(d)}日`;
}

// ---------- Calendar Render ----------

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

function renderCalendar() {
  const today = new Date();
  const todayStr = toDateStr(today.getFullYear(), today.getMonth(), today.getDate());

  document.getElementById('cal-month-label').textContent = `${calYear}年${calMonth + 1}月`;

  const weekdaysEl = document.getElementById('cal-weekdays');
  weekdaysEl.innerHTML = WEEKDAYS.map(d => `<div class="cal-weekday">${d}</div>`).join('');

  const grid = document.getElementById('cal-grid');
  grid.innerHTML = '';

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const monthPrefix = `${calYear}-${String(calMonth + 1).padStart(2, '0')}`;

  const daysWithEvents = new Set(
    calEvents.filter(e => e.date.startsWith(monthPrefix)).map(e => e.date)
  );

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-cell cal-cell--empty';
    grid.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = toDateStr(calYear, calMonth, d);
    const cell = document.createElement('div');
    cell.className = 'cal-cell';
    if (dateStr === todayStr) cell.classList.add('cal-cell--today');
    if (dateStr === selectedDate) cell.classList.add('cal-cell--selected');

    cell.innerHTML = `<span class="cal-day-num">${d}</span>${daysWithEvents.has(dateStr) ? '<span class="cal-dot"></span>' : ''}`;
    cell.addEventListener('click', () => selectCalDate(dateStr));
    grid.appendChild(cell);
  }
}

function renderCalEvents() {
  const labelEl = document.getElementById('cal-date-label');
  const listEl = document.getElementById('cal-events-list');
  const formEl = document.getElementById('cal-add-form');

  if (!selectedDate) {
    labelEl.textContent = '日付を選択してください';
    listEl.innerHTML = '';
    formEl.hidden = true;
    return;
  }

  labelEl.textContent = formatCalDate(selectedDate);
  formEl.hidden = false;

  const events = calEvents.filter(e => e.date === selectedDate);
  listEl.innerHTML = '';

  if (events.length === 0) {
    listEl.innerHTML = '<li class="cal-empty">予定はありません</li>';
    return;
  }

  events.forEach(ev => {
    const li = document.createElement('li');
    li.className = 'cal-event-item';
    li.innerHTML = `
      <div class="cal-event-title">${escapeHtml(ev.title)}</div>
      ${ev.note ? `<div class="cal-event-note">${escapeHtml(ev.note)}</div>` : ''}
      <button class="cal-event-delete" data-id="${ev.id}">削除</button>
    `;
    li.querySelector('.cal-event-delete').addEventListener('click', () => deleteCalEvent(ev.id));
    listEl.appendChild(li);
  });
}

// ---------- Calendar Actions ----------

function selectCalDate(dateStr) {
  selectedDate = dateStr;
  renderCalendar();
  renderCalEvents();
  document.getElementById('cal-event-title').focus();
}

function addCalEvent() {
  const titleEl = document.getElementById('cal-event-title');
  const noteEl = document.getElementById('cal-event-note');
  const title = titleEl.value.trim();
  if (!title || !selectedDate) return;

  calEvents.push({
    id: generateId(),
    date: selectedDate,
    title,
    note: noteEl.value.trim(),
    createdAt: new Date().toISOString(),
  });
  saveCalEvents();
  titleEl.value = '';
  noteEl.value = '';
  renderCalendar();
  renderCalEvents();
}

function deleteCalEvent(id) {
  calEvents = calEvents.filter(e => e.id !== id);
  saveCalEvents();
  renderCalendar();
  renderCalEvents();
}

// ---------- Init ----------

function init() {
  // Memo
  loadMemos();
  if (memos.length === 0) {
    memos.push({
      id: generateId(),
      title: 'はじめてのメモ',
      body: 'このメモアプリは localStorage に保存します。\n自由に編集・削除してください。',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    saveMemos();
  }
  currentId = memos[0].id;
  renderList();
  renderEditor();

  document.getElementById('btn-new').addEventListener('click', createMemo);
  document.getElementById('btn-delete').addEventListener('click', deleteMemo);
  document.getElementById('memo-title').addEventListener('input', updateCurrentMemo);
  document.getElementById('memo-body').addEventListener('input', updateCurrentMemo);
  document.getElementById('search-input').addEventListener('input', e => {
    searchQuery = e.target.value.trim();
    renderList();
  });

  // Calendar
  loadCalEvents();
  renderCalendar();
  renderCalEvents();

  document.getElementById('cal-prev').addEventListener('click', () => {
    calMonth--;
    if (calMonth < 0) { calMonth = 11; calYear--; }
    renderCalendar();
  });
  document.getElementById('cal-next').addEventListener('click', () => {
    calMonth++;
    if (calMonth > 11) { calMonth = 0; calYear++; }
    renderCalendar();
  });
  document.getElementById('cal-btn-add').addEventListener('click', addCalEvent);
  document.getElementById('cal-event-title').addEventListener('keydown', e => {
    if (e.key === 'Enter') addCalEvent();
  });

  // Tabs
  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tab-panel').forEach(p => {
        p.hidden = p.id !== `tab-${btn.dataset.tab}`;
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', init);
