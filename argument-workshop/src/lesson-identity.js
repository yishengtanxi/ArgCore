// 当前教学流程无需身份；仅为未来主动业务预留宿主身份接口。
let student = null;
let confirmed = false;
let revision = 0;
let pending = null;
let snapshotKey;

function mountRoot() {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  if (/\/[^/]+\.html?$/i.test(url.pathname)) {
    url.pathname = url.pathname.slice(0, url.pathname.lastIndexOf('/') + 1);
  } else if (!url.pathname.endsWith('/')) {
    url.pathname += '/';
  }
  return url;
}

export function getIdentity() {
  return { confirmed, student };
}

export async function refreshIdentity() {
  const current = ++revision;
  pending?.abort();
  const controller = new AbortController();
  pending = controller;
  student = null;
  confirmed = false;
  try {
    const response = await fetch(new URL('_identity', mountRoot()), {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal
    });
    if (!response.ok) throw new Error('identity_unavailable');
    const identity = await response.json();
    if (current === revision) {
      student = identity.student ?? null;
      confirmed = true;
    }
  } catch {
    // 身份读取失败不影响原有匿名教学与本机记录。
  } finally {
    if (pending === controller) pending = null;
  }
  return getIdentity();
}

// 必须由用户主动操作调用；启动、保存记录及身份通知均不调用。
export function requestLogin() {
  const frame = window.frameElement;
  if (!frame) return false;
  frame.dispatchEvent(new CustomEvent('rdfz:lesson-identity'));
  return true;
}

// 先监听，再读取，避免退出或切换后的旧响应覆盖新身份。
window.addEventListener('message', (event) => {
  if (event.source !== window.parent || event.origin !== window.location.origin) return;
  const message = event.data;
  if (message?.type !== 'rdfz:lesson-identity-changed') return;
  if (!Object.prototype.hasOwnProperty.call(message, 'student')) return;
  const next = message.student;
  if (next !== null && (typeof next !== 'object' || Array.isArray(next))) return;
  const key = JSON.stringify(next === null ? null : [
    next.kind, next.studentId, next.name, next.schoolId,
    next.classId, next.className, next.studentNumber, next.group
  ]);
  if (key === snapshotKey) return;
  snapshotKey = key;
  ++revision;
  pending?.abort();
  pending = null;
  student = next;
  confirmed = true;
});

void refreshIdentity();
