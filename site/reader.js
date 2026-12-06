import { accessPath } from '/private/routes.js?v=10';
import { clearSession, readSession } from '/private/session.js?v=1';
import { verifyContentKey } from '/private/vault.js?v=4';
import { loadArchive } from '/private/envelope.js?v=2';
import { readLocalVault, readPublishedVault } from '/private/vault-store.js?v=1';

const baseUrl = new URL('../', import.meta.url);
const view = document.getElementById('project-view');
const feedback = document.getElementById('project-state');
const lockBtn = document.getElementById('lock-btn');
const bar = document.getElementById('project-bar');
const loading = document.getElementById('project-loading');
let concealed = false;
let expiryTimer;

async function verify(key) {
  const local = readLocalVault();
  if (local && await verifyContentKey(local.vault, key)) return true;
  const published = await readPublishedVault();
  return Boolean(published && await verifyContentKey(published, key));
}

function fail(message) {
  loading.hidden = true;
  feedback.textContent = message;
}

function conceal() {
  clearTimeout(expiryTimer);
  concealed = true;
  bar.hidden = true;
  loading.hidden = false;
  feedback.textContent = '';
  view.replaceChildren();
}

function lock() {
  clearSession();
  conceal();
  location.replace(accessPath('eps'));
}

function mountHtml(html, expires) {
  const frame = document.createElement('iframe');
  frame.title = 'Project EPS';
  frame.referrerPolicy = 'no-referrer';
  frame.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox');
  frame.srcdoc = html;
  frame.addEventListener('load', () => {
    if (concealed) return;
    if (expires <= Date.now()) { lock(); return; }
    loading.hidden = true;
    bar.hidden = false;
  }, { once: true });
  view.replaceChildren(frame);
}

lockBtn.addEventListener('click', lock);
window.addEventListener('pagehide', conceal);
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload();
});

async function start() {
  const session = await readSession();
  let html = null;
  try {
    if (!session || !await verify(session.rawKey) || session.expires <= Date.now()) {
      if (!concealed) lock();
      return;
    }
    if (concealed) return;
    const opened = await loadArchive(session.rawKey, 'project-eps', baseUrl);
    if (concealed) return;
    if (opened.status !== 'ready') {
      fail(opened.status === 'missing-key'
        ? '尚未配置加密密钥（请在私人领域「Profile」中生成并上传 eps-key.json）。'
        : '加密内容尚未发布（请在 backup_obsidian 中运行 Sync Project EPS 工作流）。');
      return;
    }
    html = opened.text;
  } catch {
    if (!concealed) fail('无法解密内容。请确认你打开的是与当前私人领域账号匹配的加密档案。');
    return;
  } finally {
    session?.rawKey.fill(0);
  }

  if (session.expires <= Date.now()) {
    lock();
    return;
  }
  mountHtml(html, session.expires);
  expiryTimer = setTimeout(lock, Math.max(0, session.expires - Date.now()));
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register(new URL('sw.js', baseUrl).href, { scope: baseUrl.href }).catch(() => {});
}

start();
