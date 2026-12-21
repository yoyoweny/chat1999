/**
 * Chat1999 — Authentic 1999 AI Online Terminal
 * - 100% Real Relic-Y2K-20B-Chat Backend
 * - Multi-session localStorage history manager
 * - Bulletproof macOS/Safari Chinese IME Enter composition guard
 * - Live second-by-second Y2K countdown & D1 Guestbook
 */

const SESSIONS_KEY = "chat1999_sessions_v3";
const LEGACY_KEY_V2 = "chat1999_messages_v2";
const NICK_KEY = "chat1999_guestbook_nick_v1";

const NICK_PREFIXES_1999 = [
  "蓝天", "轻风", "星夜", "追风", "沧海", "午夜", "绿茶", "海风", "晨露", "云端",
  "微风", "青鸟", "白桦", "流星", "夜航", "晴空", "听雨", "踏雪", "枫叶", "雪夜"
];
const NICK_SUFFIXES_1999 = [
  "过客", "少年", "行者", "书生", "网虫", "旅人", "夜猫", "小猫", "浪子",
  "听客", "归人", "飞鱼", "清风", "漫步", "水手", "星光", "寻梦", "知音"
];
const NICK_SPECIALS_1999 = [
  "56K小猫", "千禧夜行者", "163拨号客", "水木微风", "榕树下听风", "奔腾III客",
  "绿屏终端", "午夜电台客", "磁带里的风", "零点跨年人", "世纪末旅人", "寻呼机99",
  "软盘里的诗", "宿舍熄灯后", "蓝屏见证者", "跨世纪飞鸿"
];
const SEED_NICKS_1999 = new Set(["追风少年_99", "水木过客"]);

function generateRetro1999Nick(exclude = "") {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  let nick = "";
  for (let i = 0; i < 10; i++) {
    if (Math.random() < 0.25) {
      nick = pick(NICK_SPECIALS_1999);
    } else {
      nick = pick(NICK_PREFIXES_1999) + pick(NICK_SUFFIXES_1999);
      if (Math.random() < 0.25 && nick.length <= 13) {
        nick += "_99";
      }
    }
    if (nick !== exclude && !SEED_NICKS_1999.has(nick)) {
      return nick;
    }
  }
  return nick || "微风旅人_99";
}

function persistGuestbookNick(nick) {
  try {
    localStorage.setItem(NICK_KEY, nick);
  } catch {
    // Ignore storage quota errors
  }
}

function initGuestbookNick() {
  if (!els.gbNick) return;
  let saved = "";
  try {
    saved = String(localStorage.getItem(NICK_KEY) || "").trim();
  } catch {
    // Ignore storage access errors
  }
  if (!saved || saved === "拨号过客") {
    saved = generateRetro1999Nick();
    persistGuestbookNick(saved);
  }
  els.gbNick.value = saved.slice(0, 16);
}

const state = {
  sessions: [],
  activeSessionId: "",
  historyOpen: false,
  sharedMessages: null,
  viewingShared: false,
  busy: false,
  snowOn: true,
  isImeComposing: false,
  lastCompositionEndAt: 0
};

const els = {
  snowCanvas: document.getElementById("snowCanvas"),
  btnSnow: document.getElementById("btnSnow"),
  y2kLiveTimer: document.getElementById("y2kLiveTimer"),
  linkSetHome: document.getElementById("linkSetHome"),
  linkBookmark: document.getElementById("linkBookmark"),
  linkMailWebmaster: document.getElementById("linkMailWebmaster"),
  btnNewChat: document.getElementById("btnNewChat"),
  btnHistory: document.getElementById("btnHistory"),
  btnCloseHistory: document.getElementById("btnCloseHistory"),
  historyPane: document.getElementById("historyPane"),
  historyList: document.getElementById("historyList"),
  btnShare: document.getElementById("btnShare"),
  statusText: document.getElementById("statusText"),
  sharedNotice: document.getElementById("sharedNotice"),
  sharedNoticeText: document.getElementById("sharedNoticeText"),
  btnStartOwn: document.getElementById("btnStartOwn"),
  chatViewport: document.getElementById("chatViewport"),
  chatForm: document.getElementById("chatForm"),
  chatInput: document.getElementById("chatInput"),
  btnSend: document.getElementById("btnSend"),
  visitorDigits: document.getElementById("visitorDigits"),
  btnToggleGbForm: document.getElementById("btnToggleGbForm"),
  gbForm: document.getElementById("gbForm"),
  gbNick: document.getElementById("gbNick"),
  btnRandNick: document.getElementById("btnRandNick"),
  gbMood: document.getElementById("gbMood"),
  gbContent: document.getElementById("gbContent"),
  btnGbSubmit: document.getElementById("btnGbSubmit"),
  gbEntries: document.getElementById("gbEntries"),
  btnRingPrev: document.getElementById("btnRingPrev"),
  btnRingNext: document.getElementById("btnRingNext"),
  friendStrip: document.getElementById("friendStrip")
};

function makeSessionId() {
  return "s_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
}

function deriveTitle(messages = []) {
  const firstUser = messages.find((m) => m.role === "user" && m.content);
  if (!firstUser) return "新对话";
  const clean = firstUser.content.replace(/\s+/g, " ").trim();
  return clean.length > 15 ? clean.slice(0, 15) + "…" : clean;
}

function formatShortTime(ts) {
  const d = new Date(ts || Date.now());
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function createBlankSession() {
  return {
    id: makeSessionId(),
    title: "新对话",
    updatedAt: Date.now(),
    messages: []
  };
}

function getActiveSession() {
  let found = state.sessions.find((s) => s.id === state.activeSessionId);
  if (!found) {
    if (state.sessions.length === 0) {
      found = createBlankSession();
      state.sessions.push(found);
    } else {
      found = state.sessions[0];
    }
    state.activeSessionId = found.id;
  }
  return found;
}

function getCurrentMessages() {
  if (state.viewingShared) return state.sharedMessages || [];
  return getActiveSession().messages;
}

function loadSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (Array.isArray(data?.sessions) && data.sessions.length > 0) {
        state.sessions = data.sessions;
        state.activeSessionId = data.activeSessionId || data.sessions[0].id;
        state.historyOpen = Boolean(data.historyOpen);
        return;
      }
    }

    const legacyRaw = localStorage.getItem(LEGACY_KEY_V2);
    if (legacyRaw) {
      const legacyMsgs = JSON.parse(legacyRaw);
      if (Array.isArray(legacyMsgs) && legacyMsgs.length > 0) {
        const migrated = {
          id: makeSessionId(),
          title: deriveTitle(legacyMsgs),
          updatedAt: Date.now(),
          messages: legacyMsgs
        };
        state.sessions = [migrated];
        state.activeSessionId = migrated.id;
        persistSessions();
        return;
      }
    }
  } catch {
    // Ignore storage parse error
  }

  const fresh = createBlankSession();
  state.sessions = [fresh];
  state.activeSessionId = fresh.id;
}

function persistSessions() {
  try {
    localStorage.setItem(
      SESSIONS_KEY,
      JSON.stringify({
        activeSessionId: state.activeSessionId,
        historyOpen: state.historyOpen,
        sessions: state.sessions
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

/* Live Ticking Countdown to Midnight Jan 1, 2000 */
function startY2kClock() {
  const tick = () => {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const diffSec = Math.max(0, Math.floor((midnight - now) / 1000));
    const hh = String(Math.floor(diffSec / 3600)).padStart(2, "0");
    const mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
    const ss = String(diffSec % 60).padStart(2, "0");
    els.y2kLiveTimer.textContent = `${hh}:${mm}:${ss}`;
  };
  tick();
  setInterval(tick, 1000);
}

function renderVisitorNumber(num) {
  const str = String(num || 2004).padStart(6, "0").slice(-7);
  els.visitorDigits.innerHTML = "";
  for (const ch of str) {
    const span = document.createElement("span");
    span.className = "digit-cell";
    span.textContent = ch;
    els.visitorDigits.appendChild(span);
  }
}

async function registerVisit() {
  try {
    let shouldCount = true;
    try {
      const lastTs = Number(localStorage.getItem("chat1999_visit_ts") || 0);
      if (lastTs && Date.now() - lastTs < 3_600_000) {
        shouldCount = false;
      }
    } catch {
      // Ignore storage access errors
    }
    const res = await fetch("/api/visit", { method: shouldCount ? "POST" : "GET" });
    if (res.ok) {
      const data = await res.json();
      if (shouldCount) {
        try {
          localStorage.setItem("chat1999_visit_ts", String(Date.now()));
        } catch {
          // Ignore storage quota errors
        }
      }
      renderVisitorNumber(data.visitors);
    }
  } catch {
    renderVisitorNumber(2004);
  }
}

function renderHistoryPane() {
  const nonEmptyCount = state.sessions.filter((s) => s.messages.length > 0).length;
  els.btnHistory.textContent =
    nonEmptyCount > 0 ? `历史记录 (${state.sessions.length})` : "历史记录";
  els.btnHistory.setAttribute("aria-pressed", String(state.historyOpen));
  els.historyPane.hidden = !state.historyOpen;

  if (!state.historyOpen) return;

  els.historyList.innerHTML = "";
  for (const sess of state.sessions) {
    const item = document.createElement("div");
    const isActive = !state.viewingShared && sess.id === state.activeSessionId;
    item.className = "history-item" + (isActive ? " active" : "");

    const main = document.createElement("div");
    main.className = "history-item-main";

    const title = document.createElement("div");
    title.className = "history-item-title";
    title.textContent = sess.title || deriveTitle(sess.messages);

    const meta = document.createElement("div");
    meta.className = "history-item-meta";
    meta.textContent = `${sess.messages.length} 条 · ${formatShortTime(sess.updatedAt)}`;

    main.appendChild(title);
    main.appendChild(meta);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "history-del-btn";
    delBtn.title = "删除此对话";
    delBtn.textContent = "×";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.busy) return;
      deleteSession(sess.id);
    });

    item.appendChild(main);
    item.appendChild(delBtn);
    item.addEventListener("click", () => {
      if (state.busy) return;
      switchSession(sess.id);
    });

    els.historyList.appendChild(item);
  }
}

function renderTranscript() {
  const messages = getCurrentMessages();
  els.chatViewport.innerHTML = "";
  els.btnShare.disabled = messages.length === 0 || state.busy;

  if (messages.length === 0 && !state.busy) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = `
      <div class="empty-date">READY · 1999-12-31 V.90 56,000 bps</div>
      <p class="empty-headline">Chat1999 在线问答终端已连接就绪，请在下方输入问题。</p>
    `;
    els.chatViewport.appendChild(empty);
    return;
  }

  for (const msg of messages) {
    const block = document.createElement("div");
    block.className = "msg-block";

    const role = document.createElement("div");
    role.className = "msg-role " + (msg.role === "user" ? "user" : "assistant");
    role.textContent = msg.role === "user" ? "你" : "Chat1999";
    block.appendChild(role);

    if (msg.thinking) {
      const details = document.createElement("details");
      details.className = "thinking-toggle";
      const summary = document.createElement("summary");
      summary.textContent = "思考过程";
      const body = document.createElement("div");
      body.className = "thinking-body";
      body.textContent = msg.thinking;
      details.appendChild(summary);
      details.appendChild(body);
      block.appendChild(details);
    }

    const content = document.createElement("div");
    content.className = "msg-content";
    content.textContent = msg.content;
    block.appendChild(content);

    els.chatViewport.appendChild(block);
  }

  if (state.busy) {
    const pending = document.createElement("div");
    pending.className = "msg-block";
    pending.innerHTML = `
      <div class="msg-role assistant">Chat1999</div>
      <div class="msg-content"><span class="typing-cursor">▋</span></div>
    `;
    els.chatViewport.appendChild(pending);
  }

  els.chatViewport.scrollTop = els.chatViewport.scrollHeight;
}

function renderAll() {
  renderHistoryPane();
  renderTranscript();
}

function startNewSession() {
  if (state.busy) return;

  if (state.viewingShared) {
    state.viewingShared = false;
    state.sharedMessages = null;
    els.sharedNotice.hidden = true;
    if (window.location.pathname.startsWith("/s/")) {
      window.history.replaceState({}, "", "/");
    }
  }

  const current = getActiveSession();
  if (current.messages.length === 0) {
    renderAll();
    els.chatInput.focus();
    return;
  }

  const fresh = createBlankSession();
  state.sessions.unshift(fresh);
  state.activeSessionId = fresh.id;
  if (state.sessions.length >= 2) {
    state.historyOpen = true;
  }
  persistSessions();
  els.statusText.textContent = "● 主机已联机 · 知识库更新至 1999-12-31";
  renderAll();
  els.chatInput.focus();
}

function switchSession(id) {
  if (state.viewingShared) {
    state.viewingShared = false;
    state.sharedMessages = null;
    els.sharedNotice.hidden = true;
    if (window.location.pathname.startsWith("/s/")) {
      window.history.replaceState({}, "", "/");
    }
  }
  state.activeSessionId = id;
  persistSessions();
  renderAll();
  els.chatInput.focus();
}

function deleteSession(id) {
  state.sessions = state.sessions.filter((s) => s.id !== id);
  if (state.sessions.length === 0) {
    const fresh = createBlankSession();
    state.sessions.push(fresh);
    state.activeSessionId = fresh.id;
  } else if (state.activeSessionId === id) {
    state.activeSessionId = state.sessions[0].id;
  }
  persistSessions();
  renderAll();
}

async function sendMessage() {
  if (state.busy) return;
  const text = els.chatInput.value.trim();
  if (!text) return;

  if (state.viewingShared) {
    const forked = {
      id: makeSessionId(),
      title: deriveTitle(state.sharedMessages || []),
      updatedAt: Date.now(),
      messages: [...(state.sharedMessages || [])]
    };
    state.sessions.unshift(forked);
    state.activeSessionId = forked.id;
    state.viewingShared = false;
    state.sharedMessages = null;
    els.sharedNotice.hidden = true;
    if (window.location.pathname.startsWith("/s/")) {
      window.history.replaceState({}, "", "/");
    }
  }

  const sess = getActiveSession();
  sess.messages.push({ role: "user", content: text });
  sess.title = deriveTitle(sess.messages);
  sess.updatedAt = Date.now();
  state.sessions = [sess, ...state.sessions.filter((s) => s.id !== sess.id)];

  els.chatInput.value = "";
  els.chatInput.style.height = "";
  persistSessions();

  state.busy = true;
  els.btnSend.disabled = true;
  els.statusText.textContent = "● 正在传输数据包并等待主机响应…";
  renderAll();

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        message: text,
        history: sess.messages.slice(0, -1).slice(-16)
      })
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error || `请求失败 (${res.status})`);
    }
    sess.messages.push({
      role: "assistant",
      content: data.reply,
      thinking: data.thinking || ""
    });
    sess.updatedAt = Date.now();
    persistSessions();
    els.statusText.textContent = "● 主机已联机 · 知识库更新至 1999-12-31";
  } catch (err) {
    sess.messages.push({
      role: "assistant",
      content: `[线路通信中断：${err.message}]`
    });
    els.statusText.textContent = "● 线路信号波动";
    persistSessions();
  } finally {
    state.busy = false;
    els.btnSend.disabled = false;
    renderAll();
    els.chatInput.focus();
  }
}

async function shareChat() {
  const messages = getCurrentMessages();
  if (messages.length === 0 || state.busy) return;
  const origLabel = els.btnShare.textContent;
  els.btnShare.disabled = true;
  els.btnShare.textContent = "生成链接中…";
  try {
    const res = await fetch("/api/share", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages })
    });
    const data = await res.json();
    if (res.ok && data.id) {
      const url = `${window.location.origin}/s/${data.id}`;
      try {
        await navigator.clipboard.writeText(url);
        els.btnShare.textContent = "已复制分享链接!";
      } catch {
        prompt("复制下方对话链接分享：", url);
        els.btnShare.textContent = "链接已生成";
      }
    } else {
      els.btnShare.textContent = "分享失败";
    }
  } catch {
    els.btnShare.textContent = "分享失败";
  } finally {
    setTimeout(() => {
      els.btnShare.textContent = origLabel;
      els.btnShare.disabled = getCurrentMessages().length === 0;
    }, 2000);
  }
}

async function tryLoadSharedFromPath() {
  const path = window.location.pathname;
  if (!path.startsWith("/s/")) return false;
  const id = path.slice(3).trim();
  if (!id) return false;

  try {
    const res = await fetch(`/api/share/${encodeURIComponent(id)}`);
    if (!res.ok) return false;
    const data = await res.json();
    if (!Array.isArray(data.messages) || data.messages.length === 0) return false;
    state.viewingShared = true;
    state.sharedMessages = data.messages;
    els.sharedNotice.hidden = false;
    els.sharedNoticeText.textContent = `正在查看分享对话 #${data.id}（在下方继续输入即可接着聊）`;
    renderAll();
    return true;
  } catch {
    return false;
  }
}

/* 1999 Live Guestbook */
function renderGuestbookEntries(entries = []) {
  els.gbEntries.innerHTML = "";
  if (entries.length === 0) {
    els.gbEntries.textContent = "留言簿暂无记录，快来抢沙发迎接 2000 千禧年！";
    return;
  }
  for (const row of entries) {
    const div = document.createElement("div");
    div.className = "gb-row";

    const nick = document.createElement("span");
    nick.className = "gb-nick";
    nick.textContent = row.nickname;

    const mood = document.createElement("span");
    mood.className = "gb-mood";
    mood.textContent = row.mood || ":-)";

    const text = document.createElement("span");
    text.textContent = `：${row.content}`;

    const time = document.createElement("span");
    time.className = "gb-time";
    time.textContent = `[${row.time_1999 || "1999-12-31"}]`;

    div.append(nick, mood, text, time);
    els.gbEntries.appendChild(div);
  }
}

async function loadGuestbook() {
  try {
    const res = await fetch("/api/guestbook");
    if (res.ok) {
      const data = await res.json();
      renderGuestbookEntries(data.entries || []);
    }
  } catch {
    els.gbEntries.textContent = "留言簿读取超时。";
  }
}

async function submitGuestbook(e) {
  e.preventDefault();
  let nickname = els.gbNick.value.trim().slice(0, 16);
  if (!nickname) {
    nickname = generateRetro1999Nick();
    els.gbNick.value = nickname;
  }
  const mood = els.gbMood.value;
  const content = els.gbContent.value.trim();
  if (!content) return;

  els.btnGbSubmit.disabled = true;
  try {
    const res = await fetch("/api/guestbook", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nickname, mood, content })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      if (typeof data.nickname === "string" && data.nickname.trim()) {
        const finalNick = data.nickname.trim().slice(0, 16);
        els.gbNick.value = finalNick;
        persistGuestbookNick(finalNick);
      } else {
        persistGuestbookNick(nickname);
      }
      renderGuestbookEntries(data.entries || []);
      els.gbContent.value = "";
      els.gbForm.hidden = true;
    } else {
      alert(data.error || "留言提交失败，请稍后再试。");
    }
  } catch {
    alert("留言提交超时，请检查网络连接。");
  } finally {
    els.btnGbSubmit.disabled = false;
  }
}

function initSnow() {
  const canvas = els.snowCanvas;
  const ctx = canvas.getContext("2d");
  let w = 0;
  let h = 0;
  const flakes = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  for (let i = 0; i < 55; i++) {
    flakes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() > 0.65 ? 3 : 2,
      speedY: 0.45 + Math.random() * 0.85,
      drift: (Math.random() - 0.5) * 0.4
    });
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    if (state.snowOn) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      for (const f of flakes) {
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
        f.y += f.speedY;
        f.x += f.drift;
        if (f.y > h) {
          f.y = -4;
          f.x = Math.random() * w;
        }
        if (f.x < 0) f.x = w;
        if (f.x > w) f.x = 0;
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function bindEvents() {
  els.chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    sendMessage();
  });

  // macOS / Safari / Chrome Chinese IME Enter composition protection
  els.chatInput.addEventListener("compositionstart", () => {
    state.isImeComposing = true;
  });

  els.chatInput.addEventListener("compositionend", () => {
    state.isImeComposing = false;
    state.lastCompositionEndAt = performance.now();
  });

  els.chatInput.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey) return;
    if (
      e.isComposing ||
      state.isImeComposing ||
      e.keyCode === 229 ||
      performance.now() - state.lastCompositionEndAt < 120
    ) {
      return;
    }
    e.preventDefault();
    sendMessage();
  });

  els.btnNewChat.addEventListener("click", startNewSession);
  els.btnStartOwn.addEventListener("click", startNewSession);
  els.btnShare.addEventListener("click", shareChat);

  els.btnHistory.addEventListener("click", () => {
    state.historyOpen = !state.historyOpen;
    persistSessions();
    renderHistoryPane();
  });

  els.btnCloseHistory.addEventListener("click", () => {
    state.historyOpen = false;
    persistSessions();
    renderHistoryPane();
  });

  els.btnSnow.addEventListener("click", () => {
    state.snowOn = !state.snowOn;
    els.btnSnow.setAttribute("aria-pressed", String(state.snowOn));
  });

  els.btnToggleGbForm.addEventListener("click", () => {
    els.gbForm.hidden = !els.gbForm.hidden;
    if (!els.gbForm.hidden) els.gbContent.focus();
  });

  if (els.btnRandNick) {
    els.btnRandNick.addEventListener("click", () => {
      const nextNick = generateRetro1999Nick(els.gbNick.value.trim());
      els.gbNick.value = nextNick;
      persistGuestbookNick(nextNick);
    });
  }

  const saveTypedNick = () => {
    const typed = els.gbNick.value.trim().slice(0, 16);
    if (typed) {
      els.gbNick.value = typed;
      persistGuestbookNick(typed);
    }
  };
  els.gbNick.addEventListener("change", saveTypedNick);
  els.gbNick.addEventListener("blur", saveTypedNick);

  els.gbForm.addEventListener("submit", submitGuestbook);

  // Nostalgic 1999 IE5 / WebRing interactions
  els.linkSetHome.addEventListener("click", () => {
    alert("【Internet Explorer 5.0】\n请点击浏览器菜单「工具 -> Internet 选项」，将本站设为您迈向 2000 年的默认主页！");
  });
  els.linkBookmark.addEventListener("click", () => {
    alert("【收藏夹】\n请按快捷键 Ctrl+D (或 Cmd+D) 将 Chat1999 加入您的书签收藏夹！");
  });
  els.linkMailWebmaster.addEventListener("click", () => {
    alert("【Outlook Express 5】\n站长正在机房值守 2000 年零点千年虫切换，欢迎直接在上方【千禧夜访客留言簿】给我们留言！");
  });
  const ringAlert = () => {
    alert("【1999 中文个人主页联盟 WebRing】\n拨号线路提示：跨年高峰期 163 干线繁忙，联盟相邻个人主页暂时占线中，请稍后再试！");
  };
  els.btnRingPrev.addEventListener("click", ringAlert);
  els.btnRingNext.addEventListener("click", ringAlert);
  els.friendStrip.addEventListener("click", (e) => {
    const name = e.target?.dataset?.name;
    if (name) {
      alert(`【163 拨号导航提示】\n正在尝试解析 1999 年「${name}」主机地址……当前跨年专线已锁定在本站终端。`);
    }
  });
}

async function init() {
  startY2kClock();
  initSnow();
  loadSessions();
  initGuestbookNick();
  bindEvents();
  const loadedShared = await tryLoadSharedFromPath();
  if (!loadedShared) {
    renderAll();
  }
  registerVisit();
  loadGuestbook();
}

init();
