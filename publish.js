/**
 * 黄果短剧 (Huangguo AI) - 官方地址发布页交互脚本
 * 数据同步自 huangguoai.com/go-home/、huangguoai.com/official/ 与 huangguo88.pages.dev (2026-12-31)
 */

// 1. 国内直连免翻线路配置（主干域定期轮换，支持随机子域防拦截）
const DIRECT_FIXED_LINES = [
  { name: '国内直连线路 01 (官方主推)', url: 'https://f9zi.fjbrgaleea.cc', tag: '推荐', tagClass: 'tag-fast', featured: true },
  { name: '国内直连线路 02 (多线直连)', url: 'https://kk74a.vudkjtwtked.cc', tag: '直连', tagClass: 'tag-fast' }
];

const DIRECT_ROTATE_BASES = [
  { base: 'fjbrgaleea.cc', label: '国内备用线路 03 (随机加速域)', tag: '免翻', tagClass: 'tag-fast' },
  { base: 'vudkjtwtked.cc', label: '国内备用线路 04 (容灾直连域)', tag: '备用', tagClass: 'tag-backup' }
];

const SUBDOMAIN_POOL = [
  'thu', 'pku', 'fdu', 'sjtu', 'zju', 'nju', 'xmu', 'sysu',
  'whu', 'jlu', 'scu', 'ruc', 'bnu', 'nku', 'tju', 'sdu',
  'hust', 'xjtu', 'hit'
];

// 2. 高速稳定通道 (CloudFront)
const HIGH_SPEED_LINES = [
  { name: 'CloudFront 高速线路 01', url: 'https://d2f1636icqru0f.cloudfront.net', tag: '高速', tagClass: 'tag-cf', featured: true },
  { name: 'CloudFront 高速线路 02', url: 'https://d2prlw64zv3q3a.cloudfront.net', tag: '高速', tagClass: 'tag-cf' }
];

// 3. 官方永久与自有域名（严格对齐 huangguoai.com/official/ 与 /go-home/）
const PERMANENT_DOMAINS = [
  { name: '唯一官方网站 / 内容主站', url: 'https://huangguoai.com', tag: '唯一官网', tagClass: 'tag-perm', featured: true },
  { name: '最新中转入口 (实时更新)', url: 'https://hgai68.com', tag: '最新中转', tagClass: 'tag-fast' },
  { name: '永久中转页 / 防失联主干', url: 'https://huangguoai.ai', tag: '永久中转', tagClass: 'tag-cf' },
  { name: '品牌介绍与创作者合作', url: 'https://huangguoai.me', tag: '品牌合作', tagClass: 'tag-backup' }
];

// 4. 备用地址发布页（与官网首页弹窗、/go-home/ 统一）
const PUBLISH_MIRRORS = [
  { name: 'Cloudflare 永久发布页 ①', url: 'https://huangguo88.pages.dev', tag: 'Cloudflare 1', tagClass: 'tag-cf' },
  { name: 'Cloudflare 永久发布页 ②', url: 'https://huang-guo.pages.dev', tag: 'Cloudflare 2', tagClass: 'tag-backup' },
  { name: 'GitLab 官方发布仓库', url: 'https://gitlab.com/huangguotv', tag: 'GitLab', tagClass: 'tag-backup' },
  { name: 'GitHub 官方发布页 (本页)', url: 'https://huangguo8.github.io/', tag: '当前', tagClass: 'tag-perm' }
];

// 5. 官方自动发信邮箱（与官网首页最新防失联弹窗同步）
const OFFICIAL_EMAILS = [
  { label: '官方自动回复邮箱 ①', addr: 'huangguoaiai@gmail.com' },
  { label: '官方自动回复邮箱 ②', addr: 'huangguoai.com@pm.me' }
];

// 6. 官方唯一认证社交媒体渠道（严格来自 huangguoai.com/official/）
const OFFICIAL_CHANNELS = [
  { type: 'tg', title: 'Telegram 官方频道', handle: 't.me/huangguofans', link: 'https://t.me/huangguofans' },
  { type: 'x',  title: 'X (Twitter)',       handle: '@huangguoai',      link: 'https://x.com/huangguoai' },
  { type: 'tk', title: 'TikTok 官方账号',   handle: '@huangguoai',      link: 'https://www.tiktok.com/@huangguoai' },
  { type: 'yt', title: 'YouTube 官方频道',  handle: '@huangguoaiai',    link: 'https://www.youtube.com/@huangguoaiai' }
];

let currentSpeedLines = [];

function pickUniqueSubdomains(count) {
  const pool = SUBDOMAIN_POOL.slice();
  const picked = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    picked.push(pool.splice(idx, 1)[0]);
  }
  return picked;
}

function buildSpeedLines() {
  const subs = pickUniqueSubdomains(DIRECT_ROTATE_BASES.length);
  const rotated = DIRECT_ROTATE_BASES.map((entry, idx) => ({
    name: entry.label,
    url: `https://${subs[idx]}.${entry.base}`,
    tag: entry.tag,
    tagClass: entry.tagClass
  }));
  return [...DIRECT_FIXED_LINES, ...rotated];
}

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span style="color:#ffd21c;margin-right:4px">✓</span> ${message}`;
  toast.className = 'show';
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.className = '';
  }, 2400);
}

function copyText(text, label = '网址') {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`${label}已复制到剪贴板`);
    }).catch(() => fallbackCopy(text, label));
  } else {
    fallbackCopy(text, label);
  }
}

function fallbackCopy(text, label) {
  const input = document.createElement('input');
  input.value = text;
  input.setAttribute('readonly', '');
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.appendChild(input);
  input.select();
  try {
    document.execCommand('copy');
    showToast(`${label}已复制到剪贴板`);
  } catch (err) {
    window.prompt('请长按或手动复制链接：', text);
  }
  document.body.removeChild(input);
}

function bookmarkPage() {
  const url = window.location.href.split('#')[0];
  copyText(url, '发布页网址');
  showToast('已复制发布页网址！请按 Ctrl+D 或在浏览器菜单点击「加入书签」');
}

// 轻量实时连通性测速（no-cors 仅测首包耗时，不阻塞点击）
function probeLine(url, elId) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = '测速中…';
  el.className = 'link-speed';

  const start = performance.now();
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = setTimeout(() => {
    if (controller) controller.abort();
  }, 4500);

  fetch(url.replace(/\/+$/, '') + '/favicon.ico?_t=' + Date.now(), {
    mode: 'no-cors',
    cache: 'no-store',
    signal: controller ? controller.signal : undefined
  }).then(() => {
    clearTimeout(timer);
    const ms = Math.max(15, Math.round(performance.now() - start));
    el.textContent = `⚡ ${ms}ms`;
    el.className = ms < 600 ? 'link-speed is-fast' : 'link-speed is-medium';
  }).catch(() => {
    clearTimeout(timer);
    el.textContent = '可点击尝试';
    el.className = 'link-speed is-slow';
  });
}

function renderSpeedLines() {
  const container = document.getElementById('speed-lines-container');
  if (!container) return;

  currentSpeedLines = buildSpeedLines();
  container.innerHTML = currentSpeedLines.map((item, idx) => `
    <div class="link-item ${item.featured ? 'is-featured' : ''}">
      <div class="link-info">
        <div class="link-name">
          ${item.name}
          <span class="link-tag ${item.tagClass}">${item.tag}</span>
        </div>
        <div class="link-url">${item.url}</div>
      </div>
      <div class="link-actions">
        <span class="link-speed" id="speed-tag-${idx}">测速中…</span>
        <button type="button" class="btn btn-outline btn-sm" onclick="copyText('${escapeAttr(item.url)}', '${escapeAttr(item.name)}')">复制</button>
        <a class="btn btn-primary btn-sm" href="${escapeAttr(item.url)}" target="_blank" rel="noopener noreferrer">进入</a>
      </div>
    </div>
  `).join('');

  currentSpeedLines.forEach((item, idx) => {
    probeLine(item.url, `speed-tag-${idx}`);
  });
}

function renderHighSpeedLines() {
  const container = document.getElementById('highspeed-lines-container');
  if (!container) return;

  container.innerHTML = HIGH_SPEED_LINES.map((item, idx) => `
    <div class="link-item ${item.featured ? 'is-featured' : ''}">
      <div class="link-info">
        <div class="link-name">
          ${item.name}
          <span class="link-tag ${item.tagClass}">${item.tag}</span>
        </div>
        <div class="link-url">${item.url}</div>
      </div>
      <div class="link-actions">
        <span class="link-speed" id="cf-speed-${idx}">测速中…</span>
        <button type="button" class="btn btn-outline btn-sm" onclick="copyText('${escapeAttr(item.url)}', '${escapeAttr(item.name)}')">复制</button>
        <a class="btn btn-primary btn-sm" href="${escapeAttr(item.url)}" target="_blank" rel="noopener noreferrer">进入</a>
      </div>
    </div>
  `).join('');

  HIGH_SPEED_LINES.forEach((item, idx) => {
    probeLine(item.url, `cf-speed-${idx}`);
  });
}

function renderPermanentLines() {
  const container = document.getElementById('perm-lines-container');
  if (!container) return;

  container.innerHTML = PERMANENT_DOMAINS.map((item) => {
    const isMainSite = item.url === 'https://huangguoai.com' || item.url === 'https://huangguoai.com/';
    return `
      <div class="link-item ${item.featured ? 'is-featured' : ''}">
        <div class="link-info">
          <div class="link-name">
            ${item.name}
            <span class="link-tag ${item.tagClass}">${item.tag}</span>
          </div>
          <div class="link-url">${item.url}</div>
        </div>
        <div class="link-actions">
          <button type="button" class="btn btn-outline btn-sm" onclick="copyText('${escapeAttr(item.url)}', '${escapeAttr(item.name)}')">复制</button>
          <a class="btn btn-primary btn-sm" href="${escapeAttr(item.url)}" target="_blank" rel="${isMainSite ? 'me noopener' : 'noopener noreferrer'}">直达</a>
        </div>
      </div>
    `;
  }).join('');
}

function renderPublishMirrors() {
  const container = document.getElementById('mirror-lines-container');
  if (!container) return;

  container.innerHTML = PUBLISH_MIRRORS.map((item) => `
    <div class="link-item">
      <div class="link-info">
        <div class="link-name">
          ${item.name}
          <span class="link-tag ${item.tagClass}">${item.tag}</span>
        </div>
        <div class="link-url">${item.url}</div>
      </div>
      <div class="link-actions">
        <button type="button" class="btn btn-outline btn-sm" onclick="copyText('${escapeAttr(item.url)}', '发布页网址')">复制</button>
        <a class="btn btn-outline btn-sm" href="${escapeAttr(item.url)}" target="_blank" rel="noopener noreferrer">打开</a>
      </div>
    </div>
  `).join('');
}

function renderChannels() {
  const container = document.getElementById('channels-container');
  if (!container) return;

  container.innerHTML = `
    <div class="mail-list">
      ${OFFICIAL_EMAILS.map((m) => `
        <div class="mail-box">
          <div class="mail-info">
            <div class="mail-icon">@</div>
            <div class="mail-text">
              <div class="mail-title">${m.label}</div>
              <div class="mail-addr">${m.addr}</div>
            </div>
          </div>
          <div class="mail-actions">
            <button type="button" class="btn btn-outline btn-sm" onclick="copyText('${escapeAttr(m.addr)}', '官方邮箱')">复制邮箱</button>
            <a class="btn btn-primary btn-sm" href="mailto:${escapeAttr(m.addr)}?subject=${encodeURIComponent('获取黄果最新地址')}">发信获取</a>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="channel-grid">
      ${OFFICIAL_CHANNELS.map((ch) => `
        <a class="channel-item" href="${escapeAttr(ch.link)}" target="_blank" rel="noopener noreferrer">
          <div class="channel-meta">
            <div class="channel-icon ${ch.type}">${ch.type === 'tk' ? 'TT' : ch.type.toUpperCase()}</div>
            <div class="channel-text">
              <div class="title">${ch.title}</div>
              <div class="handle">${ch.handle}</div>
            </div>
          </div>
          <span class="channel-arrow" aria-hidden="true">→</span>
        </a>
      `).join('')}
    </div>
  `;
}

function refreshRandomLines() {
  renderSpeedLines();
  showToast('已更换随机直连前缀并重新测速');
}

function probeAllLines() {
  currentSpeedLines.forEach((item, idx) => probeLine(item.url, `speed-tag-${idx}`));
  HIGH_SPEED_LINES.forEach((item, idx) => probeLine(item.url, `cf-speed-${idx}`));
  showToast('正在重新检测各线路延迟…');
}

function bindGlobalEvents() {
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
      showToast('建议将本发布页添加至浏览器书签，方便随时回家');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderSpeedLines();
  renderHighSpeedLines();
  renderPermanentLines();
  renderPublishMirrors();
  renderChannels();
  bindGlobalEvents();
});
