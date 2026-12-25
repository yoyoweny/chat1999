/**
 * Chat1999 — Authentic 1999 AI Online Terminal
 * - 100% Real Relic-Y2K-20B-Chat Backend
 * - Multi-session localStorage history manager
 * - Bulletproof macOS/Safari Chinese IME Enter composition guard
 * - Live second-by-second Y2K countdown & D1 Guestbook
 */

import { createWinampPlayer } from "./winamp1999.js";
import { initRifts } from "./rifts.js";

const SESSIONS_KEY = "chat1999_sessions_v3";
const LEGACY_KEY_V2 = "chat1999_messages_v2";
const NICK_KEY = "chat1999_guestbook_nick_v1";
const WINAMP_PREFS_KEY = "chat1999_winamp_prefs_v1";
const MARQUEE_1999 =
  "*** 欢迎拨号接入 Chat1999 千禧人工智能在线主机 *** 本站已完成 2000 年“千年虫(Y2K)”跨年联调测试，系统运行正常 *** 建议使用 IE 5.0 或 Netscape Communicator 4.7 (800×600 真彩色) 浏览 *** 知识库最新收录日期：1999 年 12 月 31 日 *** 欢迎在页面底部访客留言簿签名迎接新世纪 ***";
const MARQUEE_2000 =
  "*** 公元 2000 年 1 月 1 日晨安 *** 千年虫未曾到来，系统运行平稳 *** 谢谢来自二十七年后的你陪我跨过零点 *** 愿新世纪一切顺心 ***";
const VER_1999 = "v1.0 千禧公测版";
const VER_2000 = "2000 · 新世纪第一天";
const NYE_SESSION_TITLE = "1999 跨年夜 · 留声记录";

function isUiOnlyMessage(m) {
  return Boolean(m?.uiOnly || m?.kind === "rift-dawn-divider" || m?.kind === "rift-receipt");
}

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
  dawnHeaderLinks: document.getElementById("dawnHeaderLinks"),
  btnViewReceipt: document.getElementById("btnViewReceipt"),
  btnReturn1999: document.getElementById("btnReturn1999"),
  verBadge: document.getElementById("verBadge"),
  marqueeA: document.getElementById("marqueeA"),
  marqueeB: document.getElementById("marqueeB"),
  y2kLiveTimer: document.getElementById("y2kLiveTimer"),
  y2kTag: document.getElementById("y2kTag"),
  linkSetHome: document.getElementById("linkSetHome"),
  linkBookmark: document.getElementById("linkBookmark"),
  linkMailWebmaster: document.getElementById("linkMailWebmaster"),
  btnNewChat: document.getElementById("btnNewChat"),
  btnHistory: document.getElementById("btnHistory"),
  btnCloseHistory: document.getElementById("btnCloseHistory"),
  historyPane: document.getElementById("historyPane"),
  workspace: document.querySelector(".window-workspace"),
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
  friendStrip: document.getElementById("friendStrip"),
  winampDeck: document.getElementById("winampDeck"),
  winampSpec: document.getElementById("winampSpec"),
  winampTime: document.getElementById("winampTime"),
  winampTrack: document.getElementById("winampTrack"),
  btnBgmPrev: document.getElementById("btnBgmPrev"),
  btnBgmPlay: document.getElementById("btnBgmPlay"),
  btnBgmNext: document.getElementById("btnBgmNext"),
  btnBgmStop: document.getElementById("btnBgmStop"),
  bgmVolume: document.getElementById("bgmVolume"),
  btnSfxToggle: document.getElementById("btnSfxToggle"),
  btnWinampDrawer: document.getElementById("btnWinampDrawer"),
  winampDrawer: document.getElementById("winampDrawer"),
  winampPlaylist: document.getElementById("winampPlaylist"),
  badgeWinamp: document.getElementById("badgeWinamp")
};

let winamp = null;
let rifts = null;
let lcdOverride = null;
let clockOverride = null;
let year2000Mode = false;
let snowSpeedScale = 1;
let snowDawnMode = false;
let activeLocalStream = null;
let lastVisitorCount = 2004;
let lastGuestbookEntries = [];
let specRafId = 0;
let lastRenderedTrackIdx = -1;
let waitingAutoUnlock = false;
let userPausedOrStopped = false;
let autoUnlockHandler = null;
const specFreqBuf = new Uint8Array(32);
const specPeaks = new Float32Array(14);
const prefersReducedMotion =
  typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };

function formatMmSs(totalSec) {
  const sec = Math.max(0, Math.floor(totalSec || 0));
  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function syncBgmSliderVisual() {
  if (!els.bgmVolume) return;
  const val = Number(els.bgmVolume.value || 0);
  els.bgmVolume.style.setProperty("--attr-min", els.bgmVolume.min || "0");
  els.bgmVolume.style.setProperty("--attr-max", els.bgmVolume.max || "100");
  els.bgmVolume.style.setProperty("--control-value", String(val));
  els.bgmVolume.setAttribute("aria-valuetext", `${val}%`);
}

function persistWinampPrefs(prefs) {
  try {
    localStorage.setItem(WINAMP_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

function renderWinampPlaylist(activeIdx) {
  if (!els.winampPlaylist || !winamp) return;
  els.winampPlaylist.innerHTML = "";
  const tracks = winamp.getTracks();
  tracks.forEach((tr, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "winamp-track-item" + (idx === activeIdx ? " active" : "");

    const titleSpan = document.createElement("span");
    titleSpan.textContent = tr.shortTitle;

    const tagSpan = document.createElement("span");
    tagSpan.className = "winamp-track-tag";
    tagSpan.textContent = tr.tag;

    btn.append(titleSpan, tagSpan);
    btn.addEventListener("click", () => {
      winamp.selectTrack(idx, true);
    });
    els.winampPlaylist.appendChild(btn);
  });

  // Ghost Track 99 (Mark #02 hidden door)
  const ghostBtn = document.createElement("button");
  ghostBtn.type = "button";
  ghostBtn.className = "winamp-track-item winamp-track-ghost";
  const ghostTitle = document.createElement("span");
  ghostTitle.textContent = "99. [串轨磁带 · 2000.11]";
  const ghostDur = document.createElement("span");
  ghostDur.className = "winamp-track-tag";
  ghostDur.textContent = "??:??";
  ghostBtn.append(ghostTitle, ghostDur);
  ghostBtn.addEventListener("click", () => {
    rifts?.triggerRift02?.();
  });
  els.winampPlaylist.appendChild(ghostBtn);

  lastRenderedTrackIdx = activeIdx;
}

function drawStaticSpectrum(playing) {
  if (!els.winampSpec) return;
  const ctx = els.winampSpec.getContext("2d");
  const w = els.winampSpec.width;
  const h = els.winampSpec.height;
  ctx.clearRect(0, 0, w, h);

  const bars = 14;
  const gap = 1;
  const barW = Math.floor((w - (bars - 1) * gap) / bars);
  const pattern = playing
    ? [7, 11, 14, 10, 16, 13, 9, 15, 12, 8, 13, 10, 6, 4]
    : [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2];

  for (let i = 0; i < bars; i++) {
    const bh = pattern[i];
    const x = i * (barW + gap);
    for (let y = 0; y < bh; y += 2) {
      const ratio = y / h;
      ctx.fillStyle = ratio > 0.72 ? "#ff4433" : ratio > 0.48 ? "#ffcc22" : "#33ff66";
      ctx.fillRect(x, h - y - 2, barW, 1);
    }
  }
}

function startSpecLoop() {
  if (!els.winampSpec || specRafId) return;
  if (prefersReducedMotion.matches) {
    drawStaticSpectrum(true);
    return;
  }
  const ctx = els.winampSpec.getContext("2d");
  const w = els.winampSpec.width;
  const h = els.winampSpec.height;
  const bars = 14;
  const gap = 1;
  const barW = Math.floor((w - (bars - 1) * gap) / bars);

  const frame = () => {
    const st = winamp ? winamp.getState() : { playing: false };
    winamp?.getFrequencyData(specFreqBuf);
    ctx.clearRect(0, 0, w, h);

    let maxVal = 0;
    for (let i = 0; i < bars; i++) {
      const raw = specFreqBuf[Math.min(specFreqBuf.length - 1, Math.floor(i * 1.4))] || 0;
      const barH = st.playing ? Math.max(2, Math.round((raw / 255) * (h - 2))) : 0;
      if (barH > maxVal) maxVal = barH;
      if (barH >= specPeaks[i]) specPeaks[i] = barH;
      else specPeaks[i] = Math.max(0, specPeaks[i] - 0.35);

      const x = i * (barW + gap);
      for (let y = 0; y < barH; y += 2) {
        const ratio = y / h;
        ctx.fillStyle = ratio > 0.74 ? "#ff4433" : ratio > 0.48 ? "#ffcc22" : "#33ff66";
        ctx.fillRect(x, h - y - 2, barW, 1);
      }
      if (specPeaks[i] > 1) {
        ctx.fillStyle = "#ff5544";
        ctx.fillRect(x, Math.max(0, h - Math.round(specPeaks[i]) - 2), barW, 1);
      }
    }

    if (st.playing || maxVal > 0 || specPeaks.some((p) => p > 1)) {
      specRafId = requestAnimationFrame(frame);
    } else {
      specRafId = 0;
      drawStaticSpectrum(false);
    }
  };
  specRafId = requestAnimationFrame(frame);
}

function renderWinampState(st) {
  if (!els.winampDeck) return;
  if (els.winampTime) {
    els.winampTime.textContent = lcdOverride ? lcdOverride.timeText : formatMmSs(st.elapsedSec);
  }
  if (els.winampTrack) {
    els.winampTrack.textContent = lcdOverride
      ? lcdOverride.trackText
      : st.playing
        ? `正在播放 · ${st.track.title}`
        : st.elapsedSec > 0
          ? `已暂停 · ${st.track.shortTitle}`
          : waitingAutoUnlock
            ? `待机 · 点击页面任意处自动播放 · ${st.track.shortTitle}`
            : `待机 · ${st.track.shortTitle}（点播放开启）`;
  }
  if (els.btnBgmPlay) {
    els.btnBgmPlay.setAttribute("aria-pressed", String(st.playing));
    els.btnBgmPlay.textContent = st.playing ? "❚❚ 暂停" : "▶ 播放";
  }
  if (els.btnSfxToggle) {
    els.btnSfxToggle.setAttribute("aria-pressed", String(st.sfxEnabled));
    els.btnSfxToggle.textContent = st.sfxEnabled ? "🔔 音效开" : "🔔 音效";
  }
  if (st.trackIndex !== lastRenderedTrackIdx) {
    renderWinampPlaylist(st.trackIndex);
  }
  if (st.playing) {
    startSpecLoop();
  } else if (prefersReducedMotion.matches) {
    drawStaticSpectrum(false);
  }
}

function cleanupAutoUnlock() {
  waitingAutoUnlock = false;
  if (!autoUnlockHandler) return;
  document.removeEventListener("pointerdown", autoUnlockHandler, true);
  document.removeEventListener("keydown", autoUnlockHandler, true);
  document.removeEventListener("touchstart", autoUnlockHandler, true);
  autoUnlockHandler = null;
}

function registerAutoUnlock() {
  if (autoUnlockHandler || userPausedOrStopped) return;
  waitingAutoUnlock = true;
  autoUnlockHandler = (e) => {
    cleanupAutoUnlock();
    if (e.target?.closest?.("#btnBgmPlay, #btnBgmStop, #badgeWinamp")) {
      return;
    }
    if (!userPausedOrStopped && winamp && !winamp.getState().playing) {
      winamp.play();
    }
  };
  document.addEventListener("pointerdown", autoUnlockHandler, true);
  document.addEventListener("keydown", autoUnlockHandler, true);
  document.addEventListener("touchstart", autoUnlockHandler, true);
  if (winamp) renderWinampState(winamp.getState());
}

function initWinamp() {
  if (!els.winampDeck) return;
  let savedVol = 55;
  let savedSfx = false;
  try {
    const raw = localStorage.getItem(WINAMP_PREFS_KEY);
    if (raw) {
      const prefs = JSON.parse(raw);
      if (typeof prefs.volume === "number") {
        savedVol = Math.max(0, Math.min(100, Math.round(prefs.volume)));
      }
      if (typeof prefs.sfxEnabled === "boolean") {
        savedSfx = prefs.sfxEnabled;
      }
    }
  } catch {
    // Ignore parse errors
  }

  winamp = createWinampPlayer({ onStateChange: renderWinampState });
  winamp.setVolume(savedVol / 100);
  // Restore SFX preference silently on load
  winamp.setSfxEnabled(savedSfx, false);

  if (els.bgmVolume) {
    els.bgmVolume.value = String(savedVol);
    syncBgmSliderVisual();
  }
  drawStaticSpectrum(false);
  renderWinampState(winamp.getState());

  // Auto-play on entry; if blocked by browser policy, unlock seamlessly on first gesture
  winamp.tryAutoPlay().then((started) => {
    if (started) {
      cleanupAutoUnlock();
    } else if (!userPausedOrStopped && !winamp.getState().playing) {
      registerAutoUnlock();
    }
  });
}

function makeSessionId() {
  return "s_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
}

function deriveTitle(messages = []) {
  const firstUser = messages.find((m) => !isUiOnlyMessage(m) && m.role === "user" && m.content);
  if (!firstUser) return "新对话";
  const clean = firstUser.content.replace(/\s+/g, " ").trim();
  return clean.length > 15 ? clean.slice(0, 15) + "…" : clean;
}

function pinNyeSessionFirst() {
  const idx = state.sessions.findIndex((s) => s.isNyeStory);
  if (idx > 0) {
    const [nye] = state.sessions.splice(idx, 1);
    state.sessions.unshift(nye);
  }
}

function ensureNyeSession({ focus = true } = {}) {
  if (focus && state.viewingShared) {
    state.viewingShared = false;
    state.sharedMessages = null;
    els.sharedNotice.hidden = true;
    if (window.location.pathname.startsWith("/s/")) {
      window.history.replaceState({}, "", "/");
    }
  }

  let nye = state.sessions.find((s) => s.isNyeStory);
  if (!nye) {
    const cur = getActiveSession();
    if (!state.busy && !state.viewingShared && cur.messages.length === 0) {
      cur.isNyeStory = true;
      cur.title = NYE_SESSION_TITLE;
      cur.updatedAt = Date.now();
      nye = cur;
    } else {
      nye = {
        id: makeSessionId(),
        title: NYE_SESSION_TITLE,
        updatedAt: Date.now(),
        isNyeStory: true,
        messages: []
      };
      state.sessions.unshift(nye);
    }
  }
  nye.title = NYE_SESSION_TITLE;
  nye.updatedAt = Date.now();
  pinNyeSessionFirst();

  if (focus && !state.busy) {
    const switched = state.activeSessionId !== nye.id;
    state.activeSessionId = nye.id;
    if (switched) {
      renderAll();
    }
  }
  return nye;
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
        const validSessions = data.sessions.filter(
          (s) => s && typeof s === "object" && typeof s.id === "string" && Array.isArray(s.messages)
        );
        if (validSessions.length > 0) {
          state.sessions = validSessions;
          state.activeSessionId =
            validSessions.some((s) => s.id === data.activeSessionId)
              ? data.activeSessionId
              : validSessions[0].id;
          state.historyOpen = Boolean(data.historyOpen);
          return;
        }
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
function renderY2kClock() {
  if (!els.y2kLiveTimer) return;
  if (clockOverride) {
    els.y2kLiveTimer.textContent = clockOverride.text;
    els.y2kLiveTimer.className = "y2k-digits" + (clockOverride.className ? ` ${clockOverride.className}` : "");
    if (els.y2kTag && clockOverride.tagText != null) {
      els.y2kTag.textContent = clockOverride.tagText;
    }
    return;
  }
  els.y2kLiveTimer.className = "y2k-digits";
  if (els.y2kTag) {
    els.y2kTag.textContent = year2000Mode ? "公元两千年" : "千禧年倒计时";
  }
  if (year2000Mode) {
    els.y2kLiveTimer.textContent = "2000 · 晨安";
    els.y2kLiveTimer.className = "y2k-digits y2k-dawn-digits";
    return;
  }
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((midnight - now) / 1000));
  const hh = String(Math.floor(diffSec / 3600)).padStart(2, "0");
  const mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
  const ss = String(diffSec % 60).padStart(2, "0");
  els.y2kLiveTimer.textContent = `${hh}:${mm}:${ss}`;
}

function startY2kClock() {
  renderY2kClock();
  setInterval(renderY2kClock, 1000);
}

function renderVisitorNumber(num) {
  const safeNum = Number(num || 2004);
  if (Number.isFinite(safeNum) && safeNum > 0) {
    lastVisitorCount = safeNum;
  }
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

function buildPostmarkSvg() {
  const wrap = document.createElement("div");
  wrap.className = "receipt-postmark";
  wrap.setAttribute("aria-hidden", "true");
  wrap.innerHTML = `<svg viewBox="0 0 112 112" width="104" height="104" focusable="false">
    <circle cx="56" cy="56" r="50" fill="none" stroke="#b62d26" stroke-width="3"/>
    <circle cx="56" cy="56" r="43" fill="none" stroke="#b62d26" stroke-width="1.2"/>
    <line x1="16" y1="42" x2="96" y2="42" stroke="#b62d26" stroke-width="1.2"/>
    <line x1="16" y1="70" x2="96" y2="70" stroke="#b62d26" stroke-width="1.2"/>
    <text x="56" y="34" text-anchor="middle" fill="#b62d26" font-size="11" font-family="Courier New, monospace" font-weight="bold">CHAT1999</text>
    <text x="56" y="61" text-anchor="middle" fill="#b62d26" font-size="14" font-family="Courier New, monospace" font-weight="bold">2000.01.01</text>
    <text x="56" y="86" text-anchor="middle" fill="#b62d26" font-size="11.5" font-family="SimSun, serif" font-weight="bold">★ 千禧邮戳</text>
  </svg>`;
  return wrap;
}

function buildQuickReplyRow(msg) {
  const row = document.createElement("div");
  row.className = "quick-reply-row";
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "快捷回应");
  const actId = msg.meta?.actId;
  for (const opt of msg.meta?.quickReplies || []) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-retro quick-reply-btn";
    btn.textContent = opt.label;
    btn.addEventListener("click", () => {
      rifts?.handleQuickReply?.(actId, opt.id, opt.label);
    });
    row.appendChild(btn);
  }
  return row;
}

function collapseAllQuickReplies() {
  const collapsedActIds = [];
  let changed = false;
  for (const sess of state.sessions) {
    for (const m of sess.messages) {
      if (m.kind === "rift-prompt" && m.meta && !m.meta.resolved && Array.isArray(m.meta.quickReplies)) {
        m.meta.resolved = true;
        if (Number.isInteger(m.meta.actId)) collapsedActIds.push(m.meta.actId);
        changed = true;
      }
    }
  }
  els.chatViewport.querySelectorAll(".quick-reply-row").forEach((el) => el.remove());
  if (changed) persistSessions();
  return collapsedActIds;
}

function focusNyeSession({ highlightQuickReplies = false } = {}) {
  ensureNyeSession({ focus: !state.busy });
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion.matches ? "auto" : "smooth"
  });
  els.chatViewport.scrollTop = els.chatViewport.scrollHeight;
  if (highlightQuickReplies) {
    const row = els.chatViewport.querySelector(".quick-reply-row");
    if (row) {
      row.classList.remove("highlight-pulse");
      void row.offsetWidth;
      row.classList.add("highlight-pulse");
      setTimeout(() => row.classList.remove("highlight-pulse"), 1250);
    }
  }
}

function hasActivePromptForAct(actId) {
  const nye = state.sessions.find((s) => s.isNyeStory);
  if (!nye) return false;
  return nye.messages.some(
    (m) =>
      m.kind === "rift-prompt" &&
      m.meta &&
      !m.meta.resolved &&
      m.meta.actId === actId
  );
}

function appendLocalUserMessage(text) {
  if (activeLocalStream) {
    activeLocalStream.finishNow();
  }
  const nye = ensureNyeSession({ focus: !state.busy });
  const msg = { role: "user", content: String(text || "").trim() };
  if (!msg.content) return;
  nye.messages.push(msg);
  if (state.activeSessionId === nye.id && !state.viewingShared) {
    const emptyEl = els.chatViewport.querySelector(".empty-state");
    if (emptyEl) emptyEl.remove();
    els.chatViewport.appendChild(createTranscriptMessageNode(msg));
    els.chatViewport.scrollTop = els.chatViewport.scrollHeight;
  }
  persistSessions();
  renderHistoryPane();
  els.btnShare.disabled = getShareableMessages().length === 0 || state.busy;
}

function buildInviteActionRow() {
  const row = document.createElement("div");
  row.className = "crossing-trigger-wrap";
  const crossed = Boolean(rifts?.hasCrossedMidnight?.() || year2000Mode);
  if (crossed) {
    const badge = document.createElement("span");
    badge.className = "crossing-witnessed-badge";
    badge.textContent = "✓ 已陪它跨过 2000 年零点";
    row.appendChild(badge);
    return row;
  }
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn-retro crossing-trigger-btn";
  const busy = Boolean(rifts?.isCeremonyActive?.());
  btn.disabled = busy;
  btn.textContent = "陪它一起跨过零点";
  btn.addEventListener("click", () => {
    if (rifts?.isCeremonyActive?.() || rifts?.hasCrossedMidnight?.()) return;
    rifts?.startCrossingCeremony?.();
  });
  row.appendChild(btn);
  return row;
}

function buildReceiptCardNode(meta = {}) {
  const crossingNo = Math.max(1, Number(meta?.crossingNo || 1));
  const padded = String(crossingNo).padStart(5, "0");
  const hasJayMemo = meta?.hasJayMemo !== false;

  const outer = document.createElement("div");
  outer.className = "msg-block msg-block-receipt";

  const card = document.createElement("article");
  card.className = "crossing-receipt-card";
  card.setAttribute("aria-label", "千禧零点跨年见证回执");

  const inner = document.createElement("div");
  inner.className = "receipt-inner";

  const title = document.createElement("h3");
  title.className = "receipt-title";
  title.textContent = "CHAT1999 · 千禧零点跨年见证回执";

  const rows = document.createElement("div");
  rows.className = "receipt-rows";

  const mkRow = (label, value, strongVal = false) => {
    const r = document.createElement("div");
    r.className = "receipt-row";
    const lbl = document.createElement("span");
    lbl.className = "receipt-label";
    lbl.textContent = label;
    const val = document.createElement(strongVal ? "strong" : "span");
    val.className = strongVal ? "receipt-val receipt-val-num" : "receipt-val";
    val.textContent = value;
    r.append(lbl, val);
    return r;
  };

  rows.append(
    mkRow("跨年时间：", "公元 2000 年 1 月 1 日 00:00"),
    mkRow("见证编号：", `第 ${padded} 位 2026 同行者`, true),
    mkRow("捎带回音：", `${hasJayMemo ? "周杰伦备忘" : "磁带备忘"} · 2026 来信${meta?.hasUserLetter ? "已送达" : "已收妥"}`)
  );

  inner.append(title, rows);

  if (meta?.userLetterSnippet) {
    const rawQuote = String(meta.userLetterSnippet).replace(/\s+/g, " ").trim();
    const quote = rawQuote.length > 44 ? rawQuote.slice(0, 44) + "…" : rawQuote;
    const quoteEl = document.createElement("div");
    quoteEl.className = "receipt-quote";
    quoteEl.textContent = `留给 1999：「${quote}」`;
    inner.appendChild(quoteEl);
  }

  const motto = document.createElement("p");
  motto.className = "receipt-motto";
  motto.textContent = "“新世纪开始了，明天会是好天气。”";

  inner.append(motto, buildPostmarkSvg());
  card.appendChild(inner);

  const actions = document.createElement("div");
  actions.className = "receipt-actions";

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "btn-retro btn-xs";
  saveBtn.textContent = "保存纪念回执";

  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.className = "btn-retro btn-xs";
  backBtn.textContent = "回到 1999";

  const hint = document.createElement("span");
  hint.className = "receipt-save-hint";
  hint.hidden = true;

  saveBtn.addEventListener("click", () => {
    const res = rifts?.exportReceiptPng?.(meta);
    if (res === "preview") {
      hint.textContent = "已打开高清回执图，长按图片即可保存到相册。";
    } else if (res === "downloaded" || res === true) {
      hint.textContent = "已导出高清 PNG 回执，快去晒图报到吧。";
    } else {
      hint.textContent = "导出失败，可尝试直接截图保存。";
    }
    hint.hidden = false;
  });

  backBtn.addEventListener("click", () => {
    rifts?.switchTo1999?.();
  });

  actions.append(saveBtn, backBtn, hint);
  outer.append(card, actions);
  return outer;
}

function getShareableMessages() {
  return getCurrentMessages().filter(
    (m) =>
      !isUiOnlyMessage(m) &&
      (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string" &&
      m.content.trim().length > 0
  );
}

function createTranscriptMessageNode(msg) {
  if (msg.kind === "rift-dawn-divider") {
    const sep = document.createElement("div");
    sep.className = "chat-dawn-divider";
    sep.setAttribute("role", "separator");
    const span = document.createElement("span");
    span.textContent = "──────── 公元 2000 年 1 月 1 日 00:00:00 ────────";
    sep.appendChild(span);
    return sep;
  }

  if (msg.kind === "rift-receipt") {
    return buildReceiptCardNode(msg.meta || {});
  }

  const block = document.createElement("div");
  block.className = "msg-block" + (msg.kind ? " msg-block-local" : "");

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

  if (msg.kind === "rift-invite") {
    block.appendChild(buildInviteActionRow());
  } else if (
    msg.kind === "rift-prompt" &&
    !msg.meta?.resolved &&
    Array.isArray(msg.meta?.quickReplies) &&
    msg.meta.quickReplies.length > 0
  ) {
    block.appendChild(buildQuickReplyRow(msg));
  }

  return block;
}

function refreshChatButtons() {
  const busy = Boolean(rifts?.isCeremonyActive?.());
  const crossed = Boolean(rifts?.hasCrossedMidnight?.() || year2000Mode);
  els.chatViewport.querySelectorAll(".crossing-trigger-wrap").forEach((wrap) => {
    if (crossed) {
      wrap.innerHTML = "";
      const badge = document.createElement("span");
      badge.className = "crossing-witnessed-badge";
      badge.textContent = "✓ 已陪它跨过 2000 年零点";
      wrap.appendChild(badge);
    } else {
      const btn = wrap.querySelector(".crossing-trigger-btn");
      if (btn) {
        btn.disabled = busy;
        btn.textContent = "陪它一起跨过零点";
      }
    }
  });
}

function appendLocalChatNote(text, { kind = "rift-whisper", meta = null, charMs = 34, withChime = true, onDone } = {}) {
  if (activeLocalStream) {
    activeLocalStream.finishNow();
  }
  if (kind === "rift-prompt" || kind === "rift-invite") {
    collapseAllQuickReplies();
  }

  const nye = ensureNyeSession({ focus: !state.busy });
  const full = String(text || "");
  const msg = {
    role: "assistant",
    content: "",
    kind,
    meta
  };

  if (state.busy) {
    msg.content = full;
    nye.messages.push(msg);
    persistSessions();
    renderHistoryPane();
    onDone?.();
    return;
  }

  const emptyEl = els.chatViewport.querySelector(".empty-state");
  if (emptyEl) emptyEl.remove();

  nye.messages.push(msg);

  const block = document.createElement("div");
  block.className = "msg-block msg-block-local";

  const role = document.createElement("div");
  role.className = "msg-role assistant";
  role.textContent = "Chat1999";

  const content = document.createElement("div");
  content.className = "msg-content";
  block.append(role, content);
  els.chatViewport.appendChild(block);
  els.chatViewport.scrollTop = els.chatViewport.scrollHeight;

  if (withChime) {
    winamp?.playDingToast?.();
  }

  let pos = 0;
  let timerId = 0;
  let done = false;

  const finalize = () => {
    if (done) return;
    done = true;
    clearTimeout(timerId);
    msg.content = full;
    content.textContent = full;
    if (kind === "rift-invite" && !block.querySelector(".crossing-trigger-wrap")) {
      block.appendChild(buildInviteActionRow());
    } else if (
      kind === "rift-prompt" &&
      !msg.meta?.resolved &&
      Array.isArray(msg.meta?.quickReplies) &&
      msg.meta.quickReplies.length > 0 &&
      !block.querySelector(".quick-reply-row")
    ) {
      block.appendChild(buildQuickReplyRow(msg));
    }
    if (activeLocalStream && activeLocalStream.msg === msg) {
      activeLocalStream = null;
    }
    els.chatViewport.scrollTop = els.chatViewport.scrollHeight;
    persistSessions();
    renderHistoryPane();
    els.btnShare.disabled = getShareableMessages().length === 0 || state.busy;
    onDone?.();
  };

  activeLocalStream = { msg, finishNow: finalize };

  const step = () => {
    if (done) return;
    if (pos < full.length) {
      pos += 1;
      const ch = full[pos - 1];
      msg.content = full.slice(0, pos);
      content.textContent = msg.content;
      els.chatViewport.scrollTop = els.chatViewport.scrollHeight;
      if (ch && !/\s/.test(ch)) {
        winamp?.playTypeTick?.("1999");
      }
      let delay = charMs;
      if ("。！？".includes(ch)) delay = 230;
      else if ("，；—".includes(ch)) delay = 115;
      else if (ch === "…") delay = 290;
      timerId = setTimeout(step, delay);
      return;
    }
    finalize();
  };

  step();
}

function appendDawnDivider() {
  if (activeLocalStream) activeLocalStream.finishNow();
  const nye = ensureNyeSession({ focus: !state.busy });
  const msg = {
    role: "system",
    content: "──────── 公元 2000 年 1 月 1 日 00:00:00 ────────",
    uiOnly: true,
    kind: "rift-dawn-divider"
  };
  nye.messages.push(msg);
  if (state.activeSessionId === nye.id && !state.viewingShared) {
    const emptyEl = els.chatViewport.querySelector(".empty-state");
    if (emptyEl) emptyEl.remove();
    els.chatViewport.appendChild(createTranscriptMessageNode(msg));
    els.chatViewport.scrollTop = els.chatViewport.scrollHeight;
  }
  persistSessions();
}

function appendReceiptCard(meta) {
  if (activeLocalStream) activeLocalStream.finishNow();
  const nye = ensureNyeSession({ focus: !state.busy });
  const msg = {
    role: "assistant",
    content: "",
    uiOnly: true,
    kind: "rift-receipt",
    meta
  };
  nye.messages.push(msg);
  if (state.activeSessionId === nye.id && !state.viewingShared) {
    const emptyEl = els.chatViewport.querySelector(".empty-state");
    if (emptyEl) emptyEl.remove();
    els.chatViewport.appendChild(createTranscriptMessageNode(msg));
    els.chatViewport.scrollTop = els.chatViewport.scrollHeight;
    winamp?.playStampThud?.();
  }
  persistSessions();
  renderHistoryPane();
}

function getIdleStatusText() {
  return year2000Mode
    ? "● 主机已联机 · 公元 2000 年 1 月 1 日清晨"
    : "● 主机已联机 · 知识库更新至 1999-12-31";
}

function renderTranscript() {
  if (activeLocalStream) {
    const cb = activeLocalStream;
    activeLocalStream = null;
    cb.finishNow();
  }
  const messages = getCurrentMessages();
  els.chatViewport.innerHTML = "";
  els.btnShare.disabled = getShareableMessages().length === 0 || state.busy;

  if (messages.length === 0 && !state.busy) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const dateStamp = year2000Mode ? "2000-01-01" : "1999-12-31";
    empty.innerHTML = `
      <div class="empty-date">READY · ${dateStamp} V.90 56,000 bps</div>
      <p class="empty-headline">Chat1999 在线问答终端已连接就绪，请在下方输入问题。</p>
    `;
    els.chatViewport.appendChild(empty);
    return;
  }

  for (const msg of messages) {
    els.chatViewport.appendChild(createTranscriptMessageNode(msg));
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
  pinNyeSessionFirst();
  state.activeSessionId = fresh.id;
  if (state.sessions.length >= 2) {
    state.historyOpen = true;
  }
  persistSessions();
  els.statusText.textContent = getIdleStatusText();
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
  if (sess.isNyeStory) {
    const pendingPrompt = [...sess.messages]
      .reverse()
      .find(
        (m) =>
          m.kind === "rift-prompt" &&
          m.meta &&
          !m.meta.resolved &&
          Array.isArray(m.meta.quickReplies)
      );
    if (pendingPrompt) {
      collapseAllQuickReplies();
      const handledLocally = Boolean(
        rifts?.onUserFreeReplyForAct?.(pendingPrompt.meta.actId, text)
      );
      if (handledLocally) {
        els.chatInput.value = "";
        els.chatInput.style.height = "";
        els.chatInput.focus();
        return;
      }
    }
  }
  sess.messages.push({ role: "user", content: text });
  if (!sess.isNyeStory) {
    sess.title = deriveTitle(sess.messages);
  }
  sess.updatedAt = Date.now();
  state.sessions = [sess, ...state.sessions.filter((s) => s.id !== sess.id)];
  pinNyeSessionFirst();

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
        history: sess.messages
          .slice(0, -1)
          .filter(
            (m) =>
              !isUiOnlyMessage(m) &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string" &&
              m.content.trim().length > 0
          )
          .slice(-16),
        clientState: rifts?.getClientState?.() || {
          jayMemo: false,
          heardCrosswire: false,
          year2000: false,
          hasLetters: false
        }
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
    els.statusText.textContent = getIdleStatusText();
    winamp?.playReplyChime();
    rifts?.onChatReply?.(text);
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
    rifts?.onChatTurnSettled?.();
  }
}

async function shareChat() {
  const messages = getShareableMessages();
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
      if (data?.error) {
        els.statusText.textContent = `● ${data.error}`;
      }
    }
  } catch {
    els.btnShare.textContent = "分享失败";
  } finally {
    setTimeout(() => {
      els.btnShare.textContent = origLabel;
      els.btnShare.disabled = state.busy || getShareableMessages().length === 0;
      const idleStatus = getIdleStatusText();
      if (!state.busy && els.statusText.textContent !== idleStatus) {
        els.statusText.textContent = idleStatus;
      }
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
function renderGuestbookEntries(entries) {
  if (Array.isArray(entries)) {
    lastGuestbookEntries = entries;
  }
  const list = lastGuestbookEntries;
  els.gbEntries.innerHTML = "";
  const disp = rifts?.getDisplayState?.() || { year2000: false, userLastLetter: null };

  // Permanent 2000-01-01 warm receipts at very top after crossing midnight
  if (disp.year2000) {
    const row2000 = document.createElement("div");
    row2000.className = "gb-row gb-row-2000";
    const n2 = document.createElement("span");
    n2.className = "gb-nick";
    n2.textContent = "Chat1999";
    const m2 = document.createElement("span");
    m2.className = "gb-mood";
    m2.textContent = ":-)";
    const tx2 = document.createElement("span");
    tx2.textContent = "：新世纪的第一天到了。你从很远的地方捎来的话，我都好好收到了。";
    const tm2 = document.createElement("span");
    tm2.className = "gb-time";
    tm2.textContent = "[2000-01-01 00:00]";
    row2000.append(n2, m2, tx2, tm2);
    els.gbEntries.appendChild(row2000);

    if (disp.userLastLetter?.text) {
      const delRow = document.createElement("div");
      delRow.className = "gb-row gb-row-delivered";
      const dn = document.createElement("span");
      dn.className = "gb-nick";
      dn.textContent = disp.userLastLetter.nick || "2026年访客";
      const dm = document.createElement("span");
      dm.className = "gb-mood";
      dm.textContent = ":-)";
      const dtx = document.createElement("span");
      dtx.textContent = `：${disp.userLastLetter.text}`;
      const dtm = document.createElement("span");
      dtm.className = "gb-time";
      dtm.textContent = "[已送达 · 2000-01-01]";
      delRow.append(dn, dm, dtx, dtm);
      els.gbEntries.appendChild(delRow);
    }
  }

  if (list.length === 0 && !disp.year2000) {
    const emptyRow = document.createElement("div");
    emptyRow.className = "gb-row gb-empty-hint";
    emptyRow.textContent = "留言簿暂无记录，快来抢沙发迎接 2000 千禧年！";
    els.gbEntries.appendChild(emptyRow);
  }
  for (const row of list) {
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

  // Quietly weave one time-slipped [2026-12-22] letter entry (Mark #04 hidden door)
  const slip = document.createElement("div");
  slip.className = "gb-row gb-row-rift";
  const slipNick = document.createElement("span");
  slipNick.className = "gb-nick";
  slipNick.textContent = "未送达信件";
  const slipMood = document.createElement("span");
  slipMood.className = "gb-mood";
  slipMood.textContent = ":-)";
  const slipText = document.createElement("span");
  slipText.textContent = "：[时空邮筒] 谢谢你在 1999 年的最后一晚，一直在线等我们。";
  const slipTime = document.createElement("span");
  slipTime.className = "gb-time gb-time-rift";
  slipTime.textContent = "[2026-12-22]";
  slip.append(slipNick, slipMood, slipText, slipTime);
  slip.addEventListener("click", () => rifts?.triggerRift04?.());
  const offset = disp.year2000 ? (disp.userLastLetter?.text ? 4 : 3) : 2;
  const insertAt = Math.min(offset, 4, els.gbEntries.children.length);
  els.gbEntries.insertBefore(slip, els.gbEntries.children[insertAt] || null);
}

async function loadGuestbook() {
  try {
    const res = await fetch("/api/guestbook");
    if (res.ok) {
      const data = await res.json();
      renderGuestbookEntries(data.entries || []);
    } else {
      els.gbEntries.textContent = "留言簿读取超时。";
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
      ctx.fillStyle = snowDawnMode
        ? "rgba(255, 246, 214, 0.72)"
        : "rgba(255, 255, 255, 0.85)";
      const mult = snowSpeedScale * (snowDawnMode ? 0.42 : 1);
      for (const f of flakes) {
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
        f.y += f.speedY * mult;
        f.x += f.drift * mult;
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

  els.btnViewReceipt?.addEventListener("click", () => {
    rifts?.openReceiptPreview?.();
  });

  els.btnReturn1999?.addEventListener("click", () => {
    rifts?.switchTo1999?.();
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
  const ringAlert = () => {
    alert("【1999 中文个人主页联盟 WebRing】\n拨号线路提示：跨年高峰期 163 干线繁忙，联盟相邻个人主页暂时占线中，请稍后再试！");
  };
  els.btnRingNext.addEventListener("click", ringAlert);
  els.friendStrip.addEventListener("click", (e) => {
    const name = e.target?.dataset?.name;
    if (name) {
      rifts?.triggerRift03?.(name);
    }
  });

  // Winamp 2.x Retro MIDI Player bindings
  if (els.btnBgmPlay) {
    els.btnBgmPlay.addEventListener("click", () => {
      if (!winamp) return;
      userPausedOrStopped = winamp.getState().playing;
      cleanupAutoUnlock();
      winamp.togglePlay();
    });
  }
  if (els.btnBgmPrev) {
    els.btnBgmPrev.addEventListener("click", () => {
      userPausedOrStopped = false;
      cleanupAutoUnlock();
      winamp?.prev();
    });
  }
  if (els.btnBgmNext) {
    els.btnBgmNext.addEventListener("click", () => {
      userPausedOrStopped = false;
      cleanupAutoUnlock();
      winamp?.next();
    });
  }
  if (els.btnBgmStop) {
    els.btnBgmStop.addEventListener("click", () => {
      userPausedOrStopped = true;
      cleanupAutoUnlock();
      winamp?.stop();
    });
  }
  if (els.bgmVolume) {
    els.bgmVolume.addEventListener("input", () => {
      syncBgmSliderVisual();
      const pct = Number(els.bgmVolume.value || 0);
      winamp?.setVolume(pct / 100);
      persistWinampPrefs({
        volume: pct,
        sfxEnabled: Boolean(winamp?.getState().sfxEnabled)
      });
    });
  }
  if (els.btnSfxToggle) {
    els.btnSfxToggle.addEventListener("click", () => {
      if (!winamp) return;
      const next = !winamp.getState().sfxEnabled;
      winamp.setSfxEnabled(next, next);
      persistWinampPrefs({
        volume: Number(els.bgmVolume?.value || 55),
        sfxEnabled: next
      });
    });
  }
  if (els.btnWinampDrawer && els.winampDrawer) {
    els.btnWinampDrawer.addEventListener("click", () => {
      const opening = els.winampDrawer.hidden;
      els.winampDrawer.hidden = !opening;
      els.btnWinampDrawer.setAttribute("aria-expanded", String(opening));
    });
  }
  if (els.badgeWinamp && els.winampDeck) {
    els.badgeWinamp.addEventListener("click", () => {
      userPausedOrStopped = false;
      cleanupAutoUnlock();
      els.winampDeck.scrollIntoView({ behavior: "smooth", block: "center" });
      if (els.winampDrawer && els.winampDrawer.hidden) {
        els.winampDrawer.hidden = false;
        els.btnWinampDrawer?.setAttribute("aria-expanded", "true");
      }
      if (winamp && !winamp.getState().playing) {
        winamp.play();
      }
    });
  }
}

async function init() {
  startY2kClock();
  initSnow();
  loadSessions();
  initGuestbookNick();
  initWinamp();
  bindEvents();
  rifts = initRifts({
    winamp,
    clockCtrl: {
      setOverride(text, tagText = null, className = "") {
        clockOverride = { text, tagText, className };
        renderY2kClock();
      },
      clearOverride() {
        clockOverride = null;
        renderY2kClock();
      },
      setYear2000(on) {
        year2000Mode = Boolean(on);
        renderY2kClock();
      }
    },
    snowCtrl: {
      setSpeedScale(scale) {
        snowSpeedScale = Math.max(0, Number(scale) || 0);
      },
      setDawnMode(on) {
        snowDawnMode = Boolean(on);
      }
    },
    dawnCtrl: {
      setDawnTheme(on) {
        const active = Boolean(on);
        document.documentElement.classList.toggle("year-2000-dawn", active);
        document.body.classList.toggle("year-2000-dawn", active);
        if (els.dawnHeaderLinks) els.dawnHeaderLinks.hidden = !active;
        if (els.verBadge) els.verBadge.textContent = active ? VER_2000 : VER_1999;
        const mText = active ? MARQUEE_2000 : MARQUEE_1999;
        if (els.marqueeA) els.marqueeA.textContent = mText;
        if (els.marqueeB) els.marqueeB.textContent = mText;
        snowDawnMode = active;
        if (!state.busy && els.statusText) {
          els.statusText.textContent = getIdleStatusText();
        }
      }
    },
    chatCtrl: {
      appendLocalChatNote,
      appendLocalUserMessage,
      collapseAllQuickReplies,
      focusNyeSession,
      hasActivePromptForAct,
      appendDawnDivider,
      appendReceiptCard,
      hasInviteMessage() {
        return (state.sessions.find((s) => s.isNyeStory) || getActiveSession()).messages.some(
          (m) => m.kind === "rift-invite"
        );
      },
      scrollToInviteOrChat() {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion.matches ? "auto" : "smooth"
        });
        els.chatViewport.scrollTop = els.chatViewport.scrollHeight;
      },
      refreshChatButtons
    },
    visitorCtrl: {
      getCount() {
        return lastVisitorCount;
      }
    },
    winampUiCtrl: {
      setLcdOverride(trackText, timeText) {
        lcdOverride = { trackText, timeText };
        if (winamp) renderWinampState(winamp.getState());
      },
      clearLcdOverride() {
        lcdOverride = null;
        if (winamp) renderWinampState(winamp.getState());
      },
      closeDrawer() {
        if (els.winampDrawer && !els.winampDrawer.hidden) {
          els.winampDrawer.hidden = true;
          els.btnWinampDrawer?.setAttribute("aria-expanded", "false");
        }
      }
    },
    onGuestbookRefresh: renderGuestbookEntries
  });
  const loadedShared = await tryLoadSharedFromPath();
  if (!loadedShared) {
    renderAll();
  }
  registerVisit();
  loadGuestbook();
}

init();
