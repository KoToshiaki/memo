const STORAGE_KEY = 'claude-memo-app';

let memos = [];
let currentId = null;

// ---------- Storage ----------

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

// ---------- Helpers ----------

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

// ---------- Render ----------

function renderList() {
  const ul = document.getElementById('memo-list');
  ul.innerHTML = '';

  memos.forEach(memo => {
    const li = document.createElement('li');
    if (memo.id === currentId) li.classList.add('active');

    li.innerHTML = `
      <div class="list-title">${escapeHtml(memo.title) || '（タイトルなし）'}</div>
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

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ---------- Actions ----------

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

// ---------- Init ----------

function init() {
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
}

document.addEventListener('DOMContentLoaded', init);
