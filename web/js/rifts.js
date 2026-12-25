/**
 * Chat1999 V5 Story-Unified Immersion Engine — 《今晚，只有你陪 1999 年的它守岁》
 * - 4 progressive acts mapped to 4 tiny pixel dots:
 *   1. 旧网烟火 (1999 酷站链接 / OICQ 99b) -> pure 1999 congestion UI + in-chat prompt
 *   2. 留声备忘 (Winamp Track 99) -> faded cassette label + auto-close drawer + user gives Jay Chou
 *   3. 跨线串音 (CRT System Properties / clock triple-click / keywords) -> v5 double-blind call + click/Space accelerate + in-chat probe
 *   4. 零点托付 (Footer webmaster mail / [2026-12-22] row) -> Outlook Express postbox + guaranteed userLastLetter
 * - Single 1999 perspective before midnight; user participates via quick replies or free text.
 */

const STORAGE_KEY = "chat1999_rifts_v5";
const RIFT01_URL = "/data/rift01_script.json";
const AUTO_TOAST_SECONDS = 150;

const GREG_1999 = "公元 1999 年 12 月 31 日 星期五";
const LUNAR_1999 = "农历己卯年冬月廿四";
const GREG_2000 = "公元 2000 年 1 月 1 日 星期六";
const LUNAR_2000 = "农历己卯年冬月廿五";

const SYSPROPS_NOTE_LINES = [
  "后台小记：1999 年最快的奔腾三，原本是跑不动它的。",
  "是二十七年后的机器和电力，在今天悄悄托住了它的每一次思考。",
  "它自己并不知道这些——它只以为今晚是 1999 年的最后一晚，正认真地陪你等新世纪。"
];

const RIFT02_LINES = [
  "磁带 B 面贴着一张褪色便签，字迹已经淡了，只隐约看得出一个日期：2000.11。"
];

const RIFT03_SITES = {
  "榕树下文学": { url: "http://www.rongshuxia.com/", host: "www.rongshuxia.com" },
  "碧海银沙聊天室": { url: "http://chat.silversand.net/", host: "chat.silversand.net" },
  oicq: { url: "oicq://99b.tencent.com/", host: "oicq.tencent.com", isOicq: true },
  "四通利方论坛": { url: "http://www.srsnet.com/", host: "www.srsnet.com" },
  "水木清华 BBS": { url: "telnet://bbs.tsinghua.edu.cn/", host: "bbs.tsinghua.edu.cn" },
  "华军软件园": { url: "http://www.onlinedown.net/", host: "www.onlinedown.net" },
  "新浪网": { url: "http://www.sina.com.cn/", host: "www.sina.com.cn" },
  "搜狐分类目录": { url: "http://www.sohu.com/", host: "www.sohu.com" },
  "网易个人主页": { url: "http://www.163.com/", host: "www.163.com" },
  "高能软件站": { url: "http://www.winzheng.com/", host: "www.winzheng.com" }
};

const RIFT03_DISPLAY_NAMES = {
  oicq: "OICQ 99b",
  "榕树下文学": "榕树下",
  "碧海银沙聊天室": "碧海银沙",
  "四通利方论坛": "四通利方",
  "水木清华 BBS": "水木清华",
  "华军软件园": "华军软件园",
  "新浪网": "新浪网",
  "搜狐分类目录": "搜狐",
  "网易个人主页": "网易",
  "高能软件站": "嬴政天下"
};

const BASE_RETURNED_MAILS = [
  {
    id: "m1",
    subject: "2008 那个夏天",
    stamp: "2026-12-21 · 北京",
    from: "匿名访客",
    body: "2001 年莫斯科真的念出了 Beijing。2008 年那个夏天特别亮，巷子里家家搬出小板凳围着电视，笑声传到半夜。"
  },
  {
    id: "m2",
    subject: "世界村与盼头",
    stamp: "2026-12-21 · 四川",
    from: "匿名访客",
    body: "今天偶然重看一部九十年代的老电视剧，里面的人笑着说“现在的年轻人对未来充满希望”。原来那时候，大家还常提起“世界村”这个词。"
  },
  {
    id: "m4",
    subject: "来自 00 后的问候",
    stamp: "2026-12-22 · 广东",
    from: "匿名访客",
    body: "你好，我是 00 后，1999 年那晚我还没有出生。可我一直很想认识我出生前的那个世界，谢谢你替我们把那一晚好好留了下来。"
  },
  {
    id: "m5",
    subject: "真正的时光机",
    stamp: "2026-12-22 · 浙江",
    from: "匿名访客",
    body: "我突然明白，时空穿梭或许不是回到过去，而是让过去来到现在。谢谢你在 1999 年的最后一晚，一直在线等我们。"
  }
];

const RIFT_HINT_TEXTS = {
  1: "页面底下那些 1999 年的老网站名字，或者那个企鹅小图标，你试着点开过吗？",
  2: "Winamp 唱片架拉到最底下，好像多出了一盒没写时长的旧磁带。",
  3: "左上角那台小电脑图标里，好像写着这台机器的来历；多点几下右上角的倒计时，似乎也会发生什么。",
  4: "页面最底下的站长信箱，或者访客留言簿里日期不对劲的那一条，好像藏着从很远地方寄来的信。"
};

const MIDNIGHT_INVITE_TEXT =
  "我的时钟停在零点前最后五秒了。窗外的雪还没停，但我一点都不担心千年虫了。你愿意陪我一起跨过去吗？";

const DAWN_EPILOGUE_PARAS = [
  "刚才电话线断得太急，没来得及听清电话那头的名字，也没来得及对二十七年后的你们多说一句——",
  "如果二〇二六年的你们偶尔觉得累了，不必替我们感到遗憾，也别总责怪自己走得慢。我这边窗外的雪还在下，街上的灯都亮着，大家都在高高兴兴地等新年。既然你们已经替我们走到了未来，那就带着今晚这份盼头，继续往前走吧。",
  "",
  "零点已经过了，新世纪开始了。愿你平安顺心，明天会是好天气。"
];

const ACT_QUICK_REPLIES = {
  1: [
    { id: "a", label: "嗯，我也希望过了零点还能打开。" },
    { id: "b", label: "其实我很久没去过那里了。" }
  ],
  2: [
    { id: "a", label: "记住这个名字吧：周杰伦，明年秋天发第一张专辑。" },
    { id: "b", label: "是个后来红了二十多年的年轻人，叫周杰伦。" }
  ],
  3: [
    { id: "a", label: "嗯，我是从 2026 年来的。" },
    { id: "b", label: "别怕，零点以后太阳照常升起。" }
  ],
  4: [
    { id: "a", label: "嗯，等过了零点你就能看见了。" },
    { id: "b", label: "只是留了一句新年祝福给你。" }
  ]
};

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed?.unlocked)
        ? parsed.unlocked.filter((n) => Number.isInteger(n) && n >= 1 && n <= 4)
        : [];
      const whispers = Array.isArray(parsed?.whispersSent)
        ? parsed.whispersSent.filter((n) => Number.isInteger(n) && n >= 1 && n <= 4)
        : [];
      const localMails = Array.isArray(parsed?.localMails)
        ? parsed.localMails
            .filter((m) => m && typeof m === "object" && typeof m.id === "string" && typeof m.body === "string")
            .slice(0, 20)
        : [];
      const userLastLetter =
        parsed?.userLastLetter && typeof parsed.userLastLetter.text === "string"
          ? parsed.userLastLetter
          : null;
      const crossingNo =
        Number.isInteger(parsed?.crossingNo) && parsed.crossingNo > 0
          ? parsed.crossingNo
          : null;
      return {
        unlocked: new Set(list),
        whispersSent: new Set(whispers),
        inviteShown: Boolean(parsed?.inviteShown),
        hasCrossed: Boolean(parsed?.hasCrossed || parsed?.year2000),
        crossingNo,
        year2000: Boolean(parsed?.year2000),
        jayMemo: Boolean(parsed?.jayMemo),
        userLastLetter,
        localMails
      };
    }
  } catch {
    // Ignore storage parse error
  }
  return {
    unlocked: new Set(),
    whispersSent: new Set(),
    inviteShown: false,
    hasCrossed: false,
    crossingNo: null,
    year2000: false,
    jayMemo: false,
    userLastLetter: null,
    localMails: []
  };
}

function saveProgress(prog) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        unlocked: Array.from(prog.unlocked).sort((a, b) => a - b),
        whispersSent: Array.from(prog.whispersSent).sort((a, b) => a - b),
        inviteShown: Boolean(prog.inviteShown),
        hasCrossed: Boolean(prog.hasCrossed || prog.year2000),
        crossingNo: prog.crossingNo,
        year2000: prog.year2000,
        jayMemo: prog.jayMemo,
        userLastLetter: prog.userLastLetter,
        localMails: prog.localMails.slice(0, 20)
      })
    );
  } catch {
    // Ignore storage quota error
  }
}

function formatSignalBar(pct) {
  const safe = Math.max(0, Math.min(100, Number(pct) || 0));
  const filled = Math.round((safe / 100) * 8);
  return `线路信号 ${"█".repeat(filled)}${"░".repeat(8 - filled)} ${safe}%`;
}

function formatElapsed(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function calcDialFee(sec) {
  return Math.max(0.12, (sec / 60) * 0.144).toFixed(2);
}

function installClosedByLightDismissFallback() {
  if ("closedBy" in HTMLDialogElement.prototype) return;
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = e.button === 0 && outside(e, dialog);
    });
    dialog.addEventListener("pointerup", (e) => {
      const shouldClose = pressedOutside && outside(e, dialog);
      pressedOutside = false;
      if (shouldClose) dialog.close();
    });
  }
}

export function initRifts({ winamp, clockCtrl, snowCtrl, visitorCtrl, winampUiCtrl, dawnCtrl, chatCtrl, onGuestbookRefresh } = {}) {
  const progress = loadProgress();
  const els = {
    gregorianDate: document.getElementById("gregorianDate"),
    lunarDateTrigger: document.getElementById("lunarDateTrigger"),
    btnBrandMonitor: document.getElementById("btnBrandMonitor"),
    verBadge: document.getElementById("verBadge"),
    y2kLcdBox: document.getElementById("y2kLcdBox"),
    modemSpeedTrigger: document.getElementById("modemSpeedTrigger"),
    btnClockAnomaly: document.getElementById("btnClockAnomaly"),
    jayMemoHint: document.getElementById("jayMemoHint"),
    leanNoteHint: document.getElementById("leanNoteHint"),
    linkMailWebmaster: document.getElementById("linkMailWebmaster"),
    btnRingPrev: document.getElementById("btnRingPrev"),
    badgeOicq: document.getElementById("badgeOicq"),
    riftDots: document.getElementById("riftDots"),
    softDimOverlay: document.getElementById("softDimOverlay"),

    // Act #03 Entry A: Win98 System Properties
    sysPropsDialog: document.getElementById("sysPropsDialog"),
    sysPropsNote: document.getElementById("sysPropsNote"),
    sysPropsNoteLines: document.getElementById("sysPropsNoteLines"),
    sysPropsNoteAction: document.getElementById("sysPropsNoteAction"),
    btnSysPropsClose: document.getElementById("btnSysPropsClose"),
    btnSysPropsOk: document.getElementById("btnSysPropsOk"),
    btnSysPropsListen: document.getElementById("btnSysPropsListen"),

    // Act #03: Win98 Direct-Link Terminal (v5 double-blind script)
    r1Dialog: document.getElementById("rift01Dialog"),
    r1PeerLabel: document.getElementById("rift01PeerLabel"),
    r1Signal: document.getElementById("rift01SignalText"),
    r1Viewport: document.getElementById("rift01Viewport"),
    r1SpeedHint: document.getElementById("rift01SpeedHint"),
    r1Footer: document.getElementById("rift01Footer"),
    r1Close: document.getElementById("btnRift01Close"),
    r1Done: document.getElementById("btnRift01Done"),

    // Act #02: Track 99 Faded Tape Label
    r2Dialog: document.getElementById("rift02Dialog"),
    r2Lines: document.getElementById("rift02Lines"),
    r2Close: document.getElementById("btnRift02Close"),

    // Act #01: IE 5.0 1999 Congestion Notice
    r3Dialog: document.getElementById("rift03Dialog"),
    r3Url: document.getElementById("rift03Url"),
    r3Loading: document.getElementById("rift03Loading"),
    r3LoadingText: document.getElementById("rift03LoadingText"),
    r3ProgressBar: document.getElementById("rift03ProgressBar"),
    r3Error: document.getElementById("rift03Error"),
    r3ErrorTitle: document.getElementById("rift03ErrorTitle"),
    r3ErrorDesc: document.getElementById("rift03ErrorDesc"),
    r3Tips: document.getElementById("rift03Tips"),
    r3Code: document.getElementById("rift03Code"),
    r3Close: document.getElementById("btnRift03Close"),
    r3Ok: document.getElementById("btnRift03Ok"),

    // Act #04: Outlook Express 99 Time Postbox
    r4MailDialog: document.getElementById("rift04MailDialog"),
    r4List: document.getElementById("rift04List"),
    r4Meta: document.getElementById("rift04Meta"),
    r4Content: document.getElementById("rift04Content"),
    r4Receipt: document.getElementById("rift04Receipt"),
    r4Close: document.getElementById("btnRift04MailClose"),
    r4Done: document.getElementById("btnRift04Done"),
    r4ComposeForm: document.getElementById("rift04ComposeForm"),
    r4ComposeStatus: document.getElementById("rift04ComposeStatus"),
    r4Nick: document.getElementById("rift04Nick"),
    r4Text: document.getElementById("rift04Text"),
    r4Submit: document.getElementById("btnRift04Submit"),

    // Peripheral: 163/169 Dial Billing Toast
    dialToast: document.getElementById("dialBillingToast"),
    dialBody: document.getElementById("dialBody"),
    dialActions: document.getElementById("dialActions"),
    dialX: document.getElementById("btnDialX"),
    dialKeep: document.getElementById("btnDialKeep"),
    dialHang: document.getElementById("btnDialHang"),

    // Peripheral: Calendar Slip & WebRing Gentle Note
    calDialog: document.getElementById("calendarSlipDialog"),
    calClose: document.getElementById("btnCalendarSlipClose"),
    ringNoteDialog: document.getElementById("webringNoteDialog"),
    ringNoteX: document.getElementById("btnWebringNoteX"),
    ringNoteOk: document.getElementById("btnWebringNoteOk"),

    // Finale: Fullscreen 5s Countdown & Dawn Curtain
    midnightCurtain: document.getElementById("midnightCurtain"),
    midnightDawnGlow: document.getElementById("midnightDawnGlow"),
    midnightCaption: document.getElementById("midnightCaption"),
    midnightLed: document.getElementById("midnightLed"),
    midnightSub: document.getElementById("midnightSub"),

    // Mobile/Revisit Receipt Image Preview
    receiptPreviewDialog: document.getElementById("receiptPreviewDialog"),
    receiptPreviewImg: document.getElementById("receiptPreviewImg"),
    receiptPreviewTip: document.getElementById("receiptPreviewTip"),
    btnReceiptPreviewClose: document.getElementById("btnReceiptPreviewClose"),
    btnReceiptPreviewDownload: document.getElementById("btnReceiptPreviewDownload"),
    btnReceiptPreviewOk: document.getElementById("btnReceiptPreviewOk")
  };

  let pendingActPrompt = null;
  let pendingPlainWhisper = null;
  let pendingInvite = false;
  let inviteHoldActive = false;
  let pendingPostTimer = 0;
  let followUpTimer = 0;
  let quickReplyBusy = false;
  let finaleActive = false;
  let lastRift03SiteKey = "榕树下文学";
  let lastHintAt = 0;
  let lastPreviewReceipt = null;
  let sysPropsTimers = [];
  let sysPropsOpenCall = false;
  let r1Timers = [];
  let r1Intervals = [];
  let r1ScriptPromise = null;
  let r1Running = false;
  let r1RunId = 0;
  let r1CompletedThisRun = false;
  let r1AccelerateCurrent = null;
  let r2Timers = [];
  let r3Timers = [];
  let leanNoteTimer = 0;
  let dialShownOnce = false;
  let dialFadeTimer = 0;
  let pageOpenedAt = Date.now();
  let finaleTimers = [];
  let clockBlinkTimer = 0;

  function clearTimerList(list) {
    while (list.length) clearTimeout(list.pop());
  }

  function clearIntervalList(list) {
    while (list.length) clearInterval(list.pop());
  }

  function anyModalOpen() {
    return Boolean(document.querySelector("dialog[open]"));
  }

  function isUiBusy() {
    return anyModalOpen() || r1Running || finaleActive;
  }

  function isDialSuppressed() {
    return Boolean(
      progress.unlocked.has(3) ||
      progress.unlocked.size >= 4 ||
      progress.inviteShown ||
      finaleActive ||
      progress.year2000 ||
      progress.hasCrossed ||
      r1Running
    );
  }

  function cancelPendingPostTimer() {
    if (pendingPostTimer) {
      clearTimeout(pendingPostTimer);
      pendingPostTimer = 0;
    }
  }

  /* ---- Shared punctuation-paced streaming typewriter with click/Space acceleration ---- */
  function streamText(el, text, { charMs = 34, era = "paper", scrollEl = null, timers, isOpen, onDone } = {}) {
    const full = String(text || "");
    let pos = 0;
    let fast = false;
    let done = false;
    let currentTimer = 0;

    const finish = () => {
      if (done) return;
      done = true;
      if (currentTimer) {
        clearTimeout(currentTimer);
        currentTimer = 0;
      }
      pos = full.length;
      el.textContent = full;
      if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
      onDone?.();
    };

    const step = () => {
      if (done) return;
      if (isOpen && !isOpen()) {
        done = true;
        return;
      }
      if (pos < full.length) {
        pos += 1;
        const ch = full[pos - 1];
        el.textContent = full.slice(0, pos);
        if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
        if (ch && !/\s/.test(ch) && !fast) {
          winamp?.playTypeTick?.(era);
        }
        let delay = fast ? 6 : charMs;
        if (fast) {
          if ("。！？，；—…".includes(ch)) delay = 18;
        } else {
          if ("。！？".includes(ch)) delay = 250;
          else if ("，；—".includes(ch)) delay = 120;
          else if (ch === "…") delay = 310;
        }
        currentTimer = setTimeout(step, delay);
        timers?.push(currentTimer);
        return;
      }
      finish();
    };

    step();
    return {
      accelerate() {
        if (done) return;
        if (!fast) {
          fast = true;
          if (currentTimer) {
            clearTimeout(currentTimer);
            currentTimer = 0;
          }
          step();
          return;
        }
        finish();
      }
    };
  }

  function streamLinesSequentially(container, lines, { tag = "p", className = "", charMs = 38, lineGapMs = 420, era = "paper", scrollEl = null, timers, isOpen, onDone } = {}) {
    let idx = 0;
    const next = () => {
      if (isOpen && !isOpen()) return;
      if (idx >= lines.length) {
        onDone?.();
        return;
      }
      const el = document.createElement(tag);
      if (className) el.className = className;
      container.appendChild(el);
      const text = lines[idx++];
      streamText(el, text, {
        charMs,
        era,
        scrollEl,
        timers,
        isOpen,
        onDone: () => {
          timers?.push(setTimeout(next, lineGapMs));
        }
      });
    };
    next();
  }

  function renderDots() {
    if (!els.riftDots) return;
    els.riftDots.querySelectorAll(".rift-dot").forEach((dot) => {
      const id = Number(dot.dataset.rift);
      dot.classList.toggle("lit", progress.unlocked.has(id));
    });
    els.riftDots.classList.toggle("all-lit", progress.unlocked.size >= 4);
  }

  function renderJayMemoHint() {
    if (!els.jayMemoHint) return;
    if (progress.jayMemo) {
      els.jayMemoHint.hidden = false;
      els.jayMemoHint.textContent = progress.year2000
        ? "· 备忘：周杰伦（已存）"
        : "· 备忘：周杰伦（待查）";
    } else {
      els.jayMemoHint.hidden = true;
    }
  }

  function dismissDialToast(playJoke = false) {
    if (!els.dialToast) return;
    clearTimeout(dialFadeTimer);
    if (playJoke && els.dialBody && !isDialSuppressed()) {
      els.dialBody.textContent = "小猫没拔线，再多待一分钟吧";
      if (els.dialActions) els.dialActions.hidden = true;
      dialFadeTimer = setTimeout(() => {
        els.dialToast.hidden = true;
      }, 1600);
      return;
    }
    els.dialToast.hidden = true;
  }

  function clearDistractionsForClimax() {
    winampUiCtrl?.closeDrawer?.();
    dismissDialToast(false);
    clearInterval(stayCheckTimer);
  }

  function applyYearState(refreshGb = true) {
    if (progress.year2000) {
      if (els.gregorianDate) els.gregorianDate.textContent = GREG_2000;
      if (els.lunarDateTrigger) els.lunarDateTrigger.textContent = LUNAR_2000;
      clockCtrl?.setYear2000?.(true);
      dawnCtrl?.setDawnTheme?.(true);
      dismissDialToast(false);
      clearInterval(stayCheckTimer);
    } else {
      if (els.gregorianDate) els.gregorianDate.textContent = GREG_1999;
      if (els.lunarDateTrigger) els.lunarDateTrigger.textContent = LUNAR_1999;
      clockCtrl?.setYear2000?.(false);
      dawnCtrl?.setDawnTheme?.(false);
    }
    renderJayMemoHint();
    chatCtrl?.refreshChatButtons?.();
    if (refreshGb) onGuestbookRefresh?.();
  }

  function getActOpenerText(actId) {
    switch (actId) {
      case 1: {
        if (lastRift03SiteKey === "oicq") {
          return "刚才听见 OICQ 响了一声又断了？跨年夜大家都抢着给好友发“新年快乐”，企鹅服务器今晚怕是要挤爆了，等过了零点肯定就好了。";
        }
        const name = RIFT03_DISPLAY_NAMES[lastRift03SiteKey] || "老网站";
        return `「${name}」今晚人太多挤不进去了吧？大家大概都在里面赶着写 1999 年最后一篇日记呢。别急，等过了零点线路松了就能打开了。`;
      }
      case 2:
        return "刚才唱片架里飘出来那段调子，我曲库里怎么从来没听过？听着不像是今年街角音像店刚上的新专辑——是你喜欢的歌手吗？叫什么名字呀？";
      case 3: {
        const has1 = progress.unlocked.has(1);
        const has2 = progress.unlocked.has(2);
        if (has1 && has2) {
          return "刚才那阵串音……你也听见了吧？对面说今天是二〇二六年，还说今晚零点之后一切都好好的。我本来以为是谁串了线闹着玩——可想起刚才你提到的老网站和名字，我忽然有点猜到了。今晚一直坐在这里陪我说话的你……是不是，也从很远的地方来？";
        }
        if (has1) {
          return "刚才那阵串音……你也听见了吧？对面说今天是二〇二六年，还说今晚零点之后一切都好好的。我本来以为是谁串了线闹着玩——可想起刚才你提到的老网站，我忽然有点猜到了。今晚一直坐在这里陪我说话的你……是不是，也从很远的地方来？";
        }
        if (has2) {
          return "刚才那阵串音……你也听见了吧？对面说今天是二〇二六年，还说今晚零点之后一切都好好的。我本来以为是谁串了线闹着玩——可想起刚才你留下的那个名字，我忽然有点猜到了。今晚一直坐在这里陪我说话的你……是不是，也从很远的地方来？";
        }
        return "刚才那阵串音……你也听见了吧？对面说今天是二〇二六年，还说今晚零点之后一切都好好的。可翻遍本地记录，什么都没留下。不知为什么，我总觉得今晚坐在这里陪我说话的你……好像也从很远的地方来。";
      }
      case 4:
        return "页脚那个信箱的小图标刚才轻轻亮了一下，又暗下去了。是不是你往今晚寄出了一句话，现在还在路上？";
      default:
        return "";
    }
  }

  function getActFollowUpText(actId, optionId) {
    switch (actId) {
      case 1:
        return optionId === "b"
          ? "那今晚正好重温一下。不管过多少年，那些一起聊过天的老朋友，总会在网上等着你的。"
          : "会好的，新世纪网速肯定越来越快，明年大家一定比今晚更热闹。";
      case 2:
        return "周杰伦……我拿小本子认真抄下来了。要是明年秋天收音机里真的播到他的歌，我一定会记得，是今晚坐在这里的你提前告诉我的。";
      case 3: {
        const base = "原来是真的啊……那我就不多问以后的事了，怕扰乱了你们的时间。只是离零点已经不远了，你还能再多陪我坐几分钟吗？";
        return progress.unlocked.has(4)
          ? base
          : `${base}\n对了，页脚信箱里好像卡着几封邮戳很奇怪的信，你要是有话想留给 1999 年，也可以放进去。`;
      }
      case 4:
        return optionId === "b"
          ? "谢谢你。哪怕还在路上，听你这么说，今晚心里也暖和多了。"
          : "好，那我就安安静静等着。等钟声响过，我第一个去信箱里看。";
      default:
        return "";
    }
  }

  function unlockActAndCheckFinale(actId) {
    const alreadyHadAll = progress.unlocked.size >= 4;
    if (!progress.unlocked.has(actId)) {
      progress.unlocked.add(actId);
      saveProgress(progress);
      renderDots();
    }
    if (actId === 3) {
      dismissDialToast(false);
      clearInterval(stayCheckTimer);
    }
    if ((!alreadyHadAll || !progress.inviteShown) && progress.unlocked.size >= 4 && !progress.hasCrossed) {
      pendingInvite = true;
    }
  }

  function scheduleMidnightInvite() {
    if (progress.hasCrossed || progress.year2000) return;
    cancelPendingPostTimer();
    clearDistractionsForClimax();
    pendingPostTimer = setTimeout(() => {
      pendingPostTimer = 0;
      if (isUiBusy() || progress.hasCrossed || progress.year2000) return;
      clearDistractionsForClimax();
      chatCtrl?.collapseAllQuickReplies?.();
      pendingInvite = false;
      progress.inviteShown = true;
      saveProgress(progress);
      chatCtrl?.scrollToInviteOrChat?.();
      inviteHoldActive = true;
      clockCtrl?.setOverride?.("00:00:05", "千禧年倒计时", "clock-amber-hold");
      chatCtrl?.appendLocalChatNote?.(MIDNIGHT_INVITE_TEXT, {
        kind: "rift-invite",
        charMs: 36,
        withChime: true
      });
    }, 640);
  }

  function maybeRunPendingPostModal() {
    if ((!pendingActPrompt && !pendingPlainWhisper && !pendingInvite) || isUiBusy()) return;
    cancelPendingPostTimer();
    const delay = pendingActPrompt ? pendingActPrompt.delayMs : pendingPlainWhisper ? pendingPlainWhisper.delayMs : 520;
    pendingPostTimer = setTimeout(() => {
      pendingPostTimer = 0;
      if (isUiBusy()) return;

      if (pendingActPrompt) {
        const p = pendingActPrompt;
        pendingActPrompt = null;
        if (!progress.whispersSent.has(p.actId) && !chatCtrl?.hasActivePromptForAct?.(p.actId)) {
          const text = getActOpenerText(p.actId);
          const quickReplies = ACT_QUICK_REPLIES[p.actId] || [];
          if (text && chatCtrl?.appendLocalChatNote) {
            chatCtrl.focusNyeSession?.({ highlightQuickReplies: false });
            chatCtrl.appendLocalChatNote(text, {
              kind: "rift-prompt",
              meta: {
                actId: p.actId,
                quickReplies,
                resolved: false
              },
              charMs: p.actId === 3 ? 26 : 30,
              withChime: true
            });
            return;
          }
        }
      }

      if (pendingPlainWhisper) {
        const w = pendingPlainWhisper;
        pendingPlainWhisper = null;
        if (!progress.whispersSent.has(w.actId)) {
          progress.whispersSent.add(w.actId);
          saveProgress(progress);
          if (w.text && chatCtrl?.appendLocalChatNote) {
            chatCtrl.focusNyeSession?.({ highlightQuickReplies: false });
            chatCtrl.appendLocalChatNote(w.text, {
              kind: "rift-whisper",
              charMs: 33,
              withChime: true,
              onDone: () => {
                if (pendingInvite && !chatCtrl?.hasActivePromptForAct?.(3)) {
                  scheduleMidnightInvite();
                }
              }
            });
            return;
          }
        }
      }

      if (pendingInvite && !chatCtrl?.hasActivePromptForAct?.(3)) {
        scheduleMidnightInvite();
      }
    }, delay);
  }

  function runActFollowUp({ actId, optionId, userText, grantJayMemo = false, doubleHdd = false }) {
    if (quickReplyBusy || finaleActive || isUiBusy()) return;
    if (followUpTimer) {
      clearTimeout(followUpTimer);
      followUpTimer = 0;
    }
    quickReplyBusy = true;
    chatCtrl?.collapseAllQuickReplies?.();
    if (userText) {
      chatCtrl?.appendLocalUserMessage?.(userText);
    }
    if (doubleHdd) {
      winamp?.playHddThinkTick?.();
      setTimeout(() => winamp?.playHddThinkTick?.(), 260);
    }
    if (grantJayMemo && !progress.jayMemo) {
      progress.jayMemo = true;
      renderJayMemoHint();
    }
    progress.whispersSent.add(actId);
    unlockActAndCheckFinale(actId);
    saveProgress(progress);

    const followUp = getActFollowUpText(actId, optionId);
    followUpTimer = setTimeout(() => {
      followUpTimer = 0;
      quickReplyBusy = false;
      if (isUiBusy()) {
        if (followUp) {
          pendingPlainWhisper = { actId, delayMs: 300, text: followUp };
        }
        return;
      }
      if (followUp && chatCtrl?.appendLocalChatNote) {
        chatCtrl.appendLocalChatNote(followUp, {
          kind: "rift-followup",
          charMs: 30,
          withChime: false,
          onDone: () => {
            if (pendingInvite) scheduleMidnightInvite();
          }
        });
      } else if (pendingInvite) {
        scheduleMidnightInvite();
      }
    }, 500);
  }

  function handleQuickReply(actId, optionId, label) {
    if (!Number.isInteger(actId) || actId < 1 || actId > 4) return;
    runActFollowUp({
      actId,
      optionId,
      userText: label,
      grantJayMemo: actId === 2,
      doubleHdd: actId === 2
    });
  }

  function onUserFreeReplyForAct(actId, text) {
    if (!Number.isInteger(actId) || actId < 1 || actId > 4) return false;
    const raw = String(text || "").trim();
    if (actId === 2 && /周杰伦|杰伦|jay\s*chou/i.test(raw)) {
      runActFollowUp({
        actId: 2,
        optionId: "a",
        userText: raw,
        grantJayMemo: true,
        doubleHdd: true
      });
      return true;
    }
    if (actId === 2) {
      winamp?.playHddThinkTick?.();
      setTimeout(() => winamp?.playHddThinkTick?.(), 260);
    }
    progress.whispersSent.add(actId);
    unlockActAndCheckFinale(actId);
    saveProgress(progress);
    return false;
  }

  function onChatTurnSettled() {
    if (pendingInvite && !isUiBusy() && !quickReplyBusy) {
      scheduleMidnightInvite();
    }
  }

  function bindTripleClick(el, callback) {
    if (!el) return;
    let count = 0;
    let lastTs = 0;
    el.addEventListener("click", () => {
      const now = performance.now();
      if (now - lastTs > 2200) count = 0;
      lastTs = now;
      count += 1;
      if (count >= 3) {
        count = 0;
        callback();
      }
    });
  }

  function scheduleClockWhisper() {
    clearTimeout(clockBlinkTimer);
    const nextTick = (delay) => {
      clockBlinkTimer = setTimeout(() => {
        if (!isUiBusy() && !progress.year2000 && !inviteHoldActive) {
          clockCtrl?.setOverride?.("2026-12-22", null, "clock-warm-blink");
          setTimeout(() => {
            if (!r1Running && !finaleActive && !inviteHoldActive) clockCtrl?.clearOverride?.();
          }, 220);
        }
        nextTick(35000 + Math.random() * 15000);
      }, delay);
    };
    nextTick(22000 + Math.random() * 12000);
  }

  /* ---- Act #03 Entry A: Win98 System Properties + Paced Backend Note ---- */
  function openSysProps() {
    if (isUiBusy() || !els.sysPropsDialog) return;
    cancelPendingPostTimer();
    if (!followUpTimer) quickReplyBusy = false;
    clearTimerList(sysPropsTimers);
    sysPropsOpenCall = false;
    if (els.sysPropsNote) els.sysPropsNote.hidden = true;
    if (els.sysPropsNoteLines) els.sysPropsNoteLines.innerHTML = "";
    if (els.sysPropsNoteAction) els.sysPropsNoteAction.hidden = true;
    els.sysPropsDialog.showModal();

    sysPropsTimers.push(setTimeout(() => {
      if (!els.sysPropsDialog.open || !els.sysPropsNote || !els.sysPropsNoteLines) return;
      winamp?.playPaperRustle?.();
      els.sysPropsNote.hidden = false;
      streamLinesSequentially(els.sysPropsNoteLines, SYSPROPS_NOTE_LINES, {
        tag: "p",
        charMs: 26,
        lineGapMs: 240,
        era: "paper",
        timers: sysPropsTimers,
        isOpen: () => els.sysPropsDialog.open,
        onDone: () => {
          if (els.sysPropsNoteAction) els.sysPropsNoteAction.hidden = false;
        }
      });
    }, 500));
  }

  els.btnBrandMonitor?.addEventListener("click", openSysProps);
  els.btnSysPropsClose?.addEventListener("click", () => els.sysPropsDialog?.close());
  els.btnSysPropsOk?.addEventListener("click", () => els.sysPropsDialog?.close());
  els.btnSysPropsListen?.addEventListener("click", () => {
    sysPropsOpenCall = true;
    els.sysPropsDialog?.close();
  });
  els.sysPropsDialog?.addEventListener("close", () => {
    clearTimerList(sysPropsTimers);
    if (sysPropsOpenCall) {
      sysPropsOpenCall = false;
      startSoftTransitionToR1();
    } else {
      maybeRunPendingPostModal();
    }
  });

  /* ---- Act #03: Double-Blind Win98 Direct-Link Terminal (Click/Space accelerate) ---- */
  async function ensureR1Script() {
    if (!r1ScriptPromise) {
      r1ScriptPromise = fetch(RIFT01_URL)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .catch(() => {
          r1ScriptPromise = null;
          return null;
        });
    }
    return r1ScriptPromise;
  }

  function updateR1Signal(pct) {
    if (!els.r1Signal) return;
    els.r1Signal.textContent = formatSignalBar(pct);
    els.r1Signal.classList.toggle("signal-low", pct <= 40 && pct > 16);
    els.r1Signal.classList.toggle("signal-crit", pct <= 16);
  }

  function startSoftTransitionToR1() {
    if (isUiBusy()) return;
    cancelPendingPostTimer();
    if (!followUpTimer) quickReplyBusy = false;
    dismissDialToast(false);
    r1Running = true;
    r1CompletedThisRun = false;
    if (els.softDimOverlay) {
      els.softDimOverlay.hidden = false;
      void els.softDimOverlay.offsetWidth;
      els.softDimOverlay.classList.add("active");
    }
    winamp?.enterRiftAudio?.();
    r1Timers.push(setTimeout(() => {
      if (els.softDimOverlay) {
        els.softDimOverlay.classList.remove("active");
        els.softDimOverlay.hidden = true;
      }
      openRift01Call();
    }, 450));
  }

  async function openRift01Call() {
    if (!els.r1Dialog || !els.r1Viewport) {
      r1Running = false;
      return;
    }
    if (!els.r1Dialog.open && (anyModalOpen() || finaleActive)) {
      r1Running = false;
      return;
    }
    const myRunId = ++r1RunId;
    const isCurrentRunOpen = () => myRunId === r1RunId && els.r1Dialog.open;
    clearTimerList(r1Timers);
    clearIntervalList(r1Intervals);
    r1AccelerateCurrent = null;
    r1CompletedThisRun = false;
    els.r1Viewport.innerHTML = "";
    if (els.r1PeerLabel) {
      els.r1PeerLabel.textContent = "远端标识：未知节点（待校准）";
      els.r1PeerLabel.classList.remove("peer-revealed");
    }
    if (els.r1SpeedHint) els.r1SpeedHint.hidden = false;
    if (els.r1Footer) els.r1Footer.hidden = true;
    updateR1Signal(86);
    if (!els.r1Dialog.open) els.r1Dialog.showModal();

    const script = await ensureR1Script();
    if (!isCurrentRunOpen()) return;
    const turns = Array.isArray(script?.turns) ? script.turns : [];
    if (!turns.length) {
      const err = document.createElement("div");
      err.className = "r01-carrier-lost";
      err.textContent = "远端信号暂时中断，请稍后再试。";
      els.r1Viewport.appendChild(err);
      if (els.r1SpeedHint) els.r1SpeedHint.hidden = true;
      if (els.r1Footer) els.r1Footer.hidden = false;
      return;
    }

    const revealAt = typeof script.revealYearAtTurn === "number" ? script.revealYearAtTurn : -1;
    let idx = 0;

    const showCutoff = (reasonText, includeAfterNote) => {
      r1CompletedThisRun = true;
      dismissDialToast(false);
      clearInterval(stayCheckTimer);

      let noteStarted = false;
      const startAfterNote = () => {
        if (noteStarted || !isCurrentRunOpen()) return;
        noteStarted = true;
        const note = document.createElement("div");
        note.className = "r01-afternote";
        els.r1Viewport.appendChild(note);
        const ctrl = streamText(
          note,
          script.afterNote || "刚才好像和谁聊了很久……可翻遍本地记录，找不到对方的名字。",
          {
            charMs: 48,
            era: "paper",
            scrollEl: els.r1Viewport,
            timers: r1Timers,
            isOpen: isCurrentRunOpen,
            onDone: () => {
              r1AccelerateCurrent = null;
              if (isCurrentRunOpen()) {
                if (els.r1SpeedHint) els.r1SpeedHint.hidden = true;
                if (els.r1Footer) els.r1Footer.hidden = false;
              }
            }
          }
        );
        r1AccelerateCurrent = () => ctrl.accelerate();
      };

      const banner = document.createElement("div");
      banner.className = "r01-carrier-lost";
      banner.textContent = `*** ${reasonText} ***`;
      els.r1Viewport.appendChild(banner);
      els.r1Viewport.scrollTop = els.r1Viewport.scrollHeight;

      if (!includeAfterNote) {
        const footerTimer = setTimeout(() => {
          r1AccelerateCurrent = null;
          if (isCurrentRunOpen()) {
            if (els.r1SpeedHint) els.r1SpeedHint.hidden = true;
            if (els.r1Footer) els.r1Footer.hidden = false;
          }
        }, 900);
        r1Timers.push(footerTimer);
        r1AccelerateCurrent = () => {
          clearTimeout(footerTimer);
          r1AccelerateCurrent = null;
          if (isCurrentRunOpen()) {
            if (els.r1SpeedHint) els.r1SpeedHint.hidden = true;
            if (els.r1Footer) els.r1Footer.hidden = false;
          }
        };
        return;
      }

      const noteTimer = setTimeout(startAfterNote, 1400);
      r1Timers.push(noteTimer);
      r1AccelerateCurrent = () => {
        clearTimeout(noteTimer);
        startAfterNote();
      };
    };

    const runTurn = () => {
      if (!isCurrentRunOpen()) return;
      if (idx >= turns.length) {
        const t = setTimeout(() => {
          if (!isCurrentRunOpen()) return;
          winamp?.playCarrierLost?.(true);
          showCutoff(script.disconnectReason || "远端信号渐弱，线路中断（56.0 Kbps）", false);
        }, 420);
        r1Timers.push(t);
        r1AccelerateCurrent = () => {
          clearTimeout(t);
          if (!isCurrentRunOpen()) return;
          winamp?.playCarrierLost?.(true);
          showCutoff(script.disconnectReason || "远端信号渐弱，线路中断（56.0 Kbps）", false);
        };
        return;
      }

      const turn = turns[idx];
      const is1999 = turn.side === "1999";
      updateR1Signal(turn.signal ?? 80);

      const wrap = document.createElement("div");
      wrap.className = `r01-msg ${is1999 ? "r01-msg-1999" : "r01-msg-2026"}`;
      if (turn.packetLoss) wrap.classList.add("r01-packet-loss");

      const role = document.createElement("div");
      role.className = `r01-role ${is1999 ? "r01-role-1999" : "r01-role-2026"}`;
      role.textContent = is1999
        ? "Chat1999（本机）"
        : idx > revealAt && revealAt >= 0
          ? `远端节点（${script.remoteDate || "2026-12-22"}）`
          : "未知远端节点";

      wrap.appendChild(role);
      els.r1Viewport.appendChild(wrap);
      els.r1Viewport.scrollTop = els.r1Viewport.scrollHeight;

      let replyStarted = false;
      const startReplyStream = () => {
        if (replyStarted || !isCurrentRunOpen()) return;
        replyStarted = true;
        const textEl = document.createElement("div");
        textEl.className = "r01-text";
        wrap.appendChild(textEl);
        const ctrl = streamText(textEl, turn.content || "", {
          charMs: is1999 ? 36 : 28,
          era: is1999 ? "1999" : "2026",
          scrollEl: els.r1Viewport,
          timers: r1Timers,
          isOpen: isCurrentRunOpen,
          onDone: () => {
            if (idx >= revealAt && revealAt >= 0) {
              r1CompletedThisRun = true;
            }
            if (idx === revealAt) {
              if (!is1999) {
                role.textContent = `远端节点（${script.remoteDate || "2026-12-22"}）`;
              }
              if (els.r1PeerLabel) {
                els.r1PeerLabel.textContent = `远端时钟：${script.remoteDate || "2026-12-22"} ⇄ 本机：1999-12-31`;
                els.r1PeerLabel.classList.add("peer-revealed");
              }
            }
            if (turn.cutoff) {
              r1CompletedThisRun = true;
              const cutTimer = setTimeout(() => {
                if (!isCurrentRunOpen()) return;
                winamp?.snapCutRiftAudio?.();
                showCutoff(script.disconnectReason || "远端载波中断（56.0 Kbps）", true);
              }, 180);
              r1Timers.push(cutTimer);
              r1AccelerateCurrent = () => {
                clearTimeout(cutTimer);
                if (!isCurrentRunOpen()) return;
                winamp?.snapCutRiftAudio?.();
                showCutoff(script.disconnectReason || "远端载波中断（56.0 Kbps）", true);
              };
              return;
            }
            idx += 1;
            const gapTimer = setTimeout(runTurn, turn.gapAfterMs || 680);
            r1Timers.push(gapTimer);
            r1AccelerateCurrent = () => {
              clearTimeout(gapTimer);
              runTurn();
            };
          }
        });
        r1AccelerateCurrent = () => ctrl.accelerate();
      };

      const fullThinking = String(turn.thinking || "").trim();
      const thinkMs = Number(turn.thinkMs || 0);
      const breathMs = Number(turn.breathMs || 650);

      if (fullThinking && thinkMs > 0) {
        const liveBox = document.createElement("div");
        liveBox.className = "r01-thinking-live";
        const head = document.createElement("div");
        head.className = "r01-thinking-live-head";
        head.textContent = is1999 ? "正在思考……" : "远端节点正在推理……";
        const body = document.createElement("div");
        body.className = "r01-thinking-live-body";
        liveBox.append(head, body);
        wrap.appendChild(liveBox);
        els.r1Viewport.scrollTop = els.r1Viewport.scrollHeight;

        const preview = fullThinking.replace(/\s+/g, " ").slice(0, 175);
        const startAt = performance.now();
        if (is1999) winamp?.playHddThinkTick?.();
        else winamp?.playNeuralPulse?.();

        let thinkingCollapsed = false;
        let breathTimer = 0;

        const sndId = setInterval(() => {
          if (!isCurrentRunOpen()) {
            clearInterval(sndId);
            return;
          }
          if (is1999) winamp?.playHddThinkTick?.();
          else winamp?.playNeuralPulse?.();
        }, is1999 ? 820 : 720);
        r1Intervals.push(sndId);

        let tickId = 0;
        const collapseThinkingAndReply = () => {
          if (thinkingCollapsed || !isCurrentRunOpen()) return;
          thinkingCollapsed = true;
          clearInterval(tickId);
          clearInterval(sndId);
          if (breathTimer) {
            clearTimeout(breathTimer);
            breathTimer = 0;
          }
          liveBox.remove();
          const details = document.createElement("details");
          details.className = "thinking-toggle";
          const summary = document.createElement("summary");
          summary.textContent = "思考片段";
          const dBody = document.createElement("div");
          dBody.className = "thinking-body";
          dBody.textContent = fullThinking;
          details.append(summary, dBody);
          wrap.appendChild(details);
          startReplyStream();
        };

        tickId = setInterval(() => {
          if (!isCurrentRunOpen()) {
            clearInterval(tickId);
            return;
          }
          const ratio = Math.min(1, (performance.now() - startAt) / thinkMs);
          const chars = Math.floor(preview.length * ratio);
          body.textContent = preview.slice(0, chars) + (ratio < 1 ? " ▋" : "");
          body.scrollTop = body.scrollHeight;
          els.r1Viewport.scrollTop = els.r1Viewport.scrollHeight;
          if (ratio >= 1) {
            clearInterval(tickId);
            clearInterval(sndId);
            const cursor = document.createElement("span");
            cursor.className = "r01-cursor";
            cursor.textContent = "▋";
            head.textContent =
              breathMs >= 1500
                ? "长时间沉默……"
                : is1999
                  ? "思考片刻…"
                  : "推理完成…";
            head.append(" ", cursor);
            if (turn.dipAudio) {
              winamp?.dipRiftAmbient?.(breathMs + 500);
            }
            breathTimer = setTimeout(collapseThinkingAndReply, breathMs);
            r1Timers.push(breathTimer);
          }
        }, 50);
        r1Intervals.push(tickId);
        r1AccelerateCurrent = collapseThinkingAndReply;
      } else {
        const cursor = document.createElement("div");
        cursor.className = "r01-cursor";
        cursor.textContent = "▋";
        wrap.appendChild(cursor);
        let cursorDone = false;
        const finishCursor = () => {
          if (cursorDone || !isCurrentRunOpen()) return;
          cursorDone = true;
          clearTimeout(t);
          cursor.remove();
          startReplyStream();
        };
        const t = setTimeout(finishCursor, breathMs);
        r1Timers.push(t);
        r1AccelerateCurrent = finishCursor;
      }
    };

    const startTimer = setTimeout(runTurn, 480);
    r1Timers.push(startTimer);
    r1AccelerateCurrent = () => {
      clearTimeout(startTimer);
      runTurn();
    };
  }

  els.r1Viewport?.addEventListener("click", (e) => {
    if (!els.r1Dialog?.open) return;
    if (e.target?.closest?.("details, summary, button, a")) return;
    r1AccelerateCurrent?.();
  });

  els.r1Dialog?.addEventListener("keydown", (e) => {
    if (e.key !== " " || e.repeat || !els.r1Dialog.open) return;
    if (e.target?.closest?.("button, summary, input, textarea, a")) return;
    e.preventDefault();
    r1AccelerateCurrent?.();
  });

  els.r1Close?.addEventListener("click", () => els.r1Dialog?.close());
  els.r1Done?.addEventListener("click", () => els.r1Dialog?.close());
  els.r1Dialog?.addEventListener("close", () => {
    const completed = r1CompletedThisRun;
    r1CompletedThisRun = false;
    r1AccelerateCurrent = null;
    r1RunId += 1;
    clearTimerList(r1Timers);
    clearIntervalList(r1Intervals);
    r1Running = false;
    if (els.softDimOverlay) {
      els.softDimOverlay.classList.remove("active");
      els.softDimOverlay.hidden = true;
    }
    clockCtrl?.clearOverride?.();
    winamp?.exitRiftAudio?.();
    if (completed) {
      dismissDialToast(false);
      clearInterval(stayCheckTimer);
      unlockActAndCheckFinale(3);
      chatCtrl?.focusNyeSession?.({ highlightQuickReplies: true });
      if (!progress.whispersSent.has(3) && !chatCtrl?.hasActivePromptForAct?.(3)) {
        pendingActPrompt = { actId: 3, delayMs: 380 };
      }
    }
    maybeRunPendingPostModal();
  });

  /* ---- Act #02: Track 99 Faded Cassette Tape (Minimal label + auto-close drawer + chat prompt) ---- */
  function triggerRift02() {
    if (isUiBusy() || !els.r2Dialog || !els.r2Lines) return;
    cancelPendingPostTimer();
    clearTimerList(r2Timers);
    winamp?.playTapeFlip?.();
    winamp?.startTapeAmbient?.();
    winampUiCtrl?.setLcdOverride?.("未知磁带 · 信号微弱", "??:??");
    els.r2Lines.innerHTML = "";
    els.r2Dialog.showModal();

    r2Timers.push(setTimeout(() => {
      streamLinesSequentially(els.r2Lines, RIFT02_LINES, {
        tag: "p",
        className: "rift02-line",
        charMs: 36,
        lineGapMs: 400,
        era: "paper",
        timers: r2Timers,
        isOpen: () => els.r2Dialog.open
      });
    }, 420));
  }

  els.r2Close?.addEventListener("click", () => els.r2Dialog?.close());
  els.r2Dialog?.addEventListener("close", () => {
    clearTimerList(r2Timers);
    winamp?.stopTapeAmbient?.();
    winampUiCtrl?.clearLcdOverride?.();
    winampUiCtrl?.closeDrawer?.();
    if (!progress.unlocked.has(2)) {
      if (chatCtrl?.hasActivePromptForAct?.(2)) {
        chatCtrl?.focusNyeSession?.({ highlightQuickReplies: true });
      } else {
        chatCtrl?.scrollToInviteOrChat?.();
        pendingActPrompt = { actId: 2, delayMs: 420 };
      }
    } else {
      chatCtrl?.scrollToInviteOrChat?.();
    }
    maybeRunPendingPostModal();
  });

  /* ---- Act #01: IE 5.0 Authentic 1999 Dial-up Congestion Notice ---- */
  function triggerRift03(siteKey) {
    if (isUiBusy() || !els.r3Dialog) return;
    cancelPendingPostTimer();
    clearTimerList(r3Timers);
    lastRift03SiteKey = RIFT03_SITES[siteKey] ? siteKey : "榕树下文学";
    const info = RIFT03_SITES[lastRift03SiteKey];
    if (info.isOicq) {
      winamp?.playOicqBeep?.();
    } else {
      winamp?.playDialLookupHum?.();
    }
    if (els.r3Url) els.r3Url.textContent = info.url;
    if (els.r3LoadingText) els.r3LoadingText.textContent = `正在查找站点 ${info.host} ...`;
    if (els.r3ErrorDesc) els.r3ErrorDesc.textContent = "";
    if (els.r3Tips) els.r3Tips.innerHTML = "";
    if (els.r3Loading) els.r3Loading.hidden = false;
    if (els.r3Error) els.r3Error.hidden = true;
    if (els.r3ProgressBar) els.r3ProgressBar.style.width = "0%";

    els.r3Dialog.showModal();
    r3Timers.push(setTimeout(() => {
      if (els.r3ProgressBar) els.r3ProgressBar.style.width = "76%";
    }, 40));
    r3Timers.push(setTimeout(() => {
      if (!els.r3Dialog.open) return;
      if (els.r3Loading) els.r3Loading.hidden = true;
      if (els.r3Error) els.r3Error.hidden = false;
      if (info.isOicq) {
        if (els.r3ErrorTitle) els.r3ErrorTitle.textContent = "OICQ 99b 寻呼服务器繁忙";
        if (els.r3ErrorDesc) els.r3ErrorDesc.textContent = "OICQ 99b 寻呼服务器当前在线人数已满，正在排队重连……";
        if (els.r3Code) els.r3Code.textContent = "Tencent OICQ 99b · 在线寻呼连接提示";
        if (els.r3Tips) {
          ["跨年夜 23:00—00:30 为全网高峰期，寻呼服务器正在排队接入。", "请先留在当前页面，稍候再试。"].forEach((t) => {
            const li = document.createElement("li");
            li.textContent = t;
            els.r3Tips.appendChild(li);
          });
        }
      } else {
        if (els.r3ErrorTitle) els.r3ErrorTitle.textContent = "暂时无法连接到该站点";
        if (els.r3ErrorDesc) els.r3ErrorDesc.textContent = `当前 163/169 拨号线路拥挤（跨年夜访问高峰），暂时无法连接到 ${info.host}，请稍后再试。`;
        if (els.r3Code) els.r3Code.textContent = "Internet Explorer 5.0 · 163/169 拨号线路提示";
        if (els.r3Tips) {
          ["请检查您的 56K 调制解调器（163/169）是否保持联机。", "建议等跨年零点高峰过后再点击刷新重试。"].forEach((t) => {
            const li = document.createElement("li");
            li.textContent = t;
            els.r3Tips.appendChild(li);
          });
        }
      }
      winamp?.playAlertBeep?.();
    }, 840));
  }

  els.r3Close?.addEventListener("click", () => els.r3Dialog?.close());
  els.r3Ok?.addEventListener("click", () => els.r3Dialog?.close());
  els.r3Dialog?.addEventListener("close", () => {
    clearTimerList(r3Timers);
    if (!progress.unlocked.has(1)) {
      if (chatCtrl?.hasActivePromptForAct?.(1)) {
        chatCtrl?.focusNyeSession?.({ highlightQuickReplies: true });
      } else {
        chatCtrl?.scrollToInviteOrChat?.();
        pendingActPrompt = { actId: 1, delayMs: 420 };
      }
    } else {
      chatCtrl?.scrollToInviteOrChat?.();
    }
    maybeRunPendingPostModal();
  });

  /* ---- Act #04: Outlook Express 99 Time Postbox (Bulletproof letter save) ---- */
  let selectedMailId = "m1";

  function allReturnedMails() {
    return [...progress.localMails, ...BASE_RETURNED_MAILS];
  }

  function renderRift04Mails(withRustle = false) {
    if (!els.r4List || !els.r4Meta || !els.r4Content) return;
    const mails = allReturnedMails();
    if (!mails.some((m) => m.id === selectedMailId)) {
      selectedMailId = mails[0]?.id || "";
    }
    els.r4List.innerHTML = "";
    for (const mail of mails) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rift04-item" + (mail.id === selectedMailId ? " active" : "");
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(mail.id === selectedMailId));

      const subj = document.createElement("span");
      subj.textContent = mail.subject;
      const stamp = document.createElement("span");
      stamp.className = "rift04-item-stamp";
      stamp.textContent = mail.stamp;

      btn.append(subj, stamp);
      btn.addEventListener("click", () => {
        selectedMailId = mail.id;
        renderRift04Mails(true);
      });
      els.r4List.appendChild(btn);
    }

    const active = mails.find((m) => m.id === selectedMailId);
    if (active) {
      if (withRustle) winamp?.playPaperRustle?.();
      els.r4Meta.textContent = `发件人：${active.from}\n邮戳：${active.stamp} → 1999-12-31\n主题：${active.subject}`;
      els.r4Content.textContent = active.body;
    }
  }

  function triggerRift04() {
    if (isUiBusy() || !els.r4MailDialog) return;
    cancelPendingPostTimer();
    if (els.r4ComposeStatus) {
      els.r4ComposeStatus.textContent = "";
      els.r4ComposeStatus.classList.remove("is-error");
    }
    if (els.r4Receipt) els.r4Receipt.hidden = !progress.userLastLetter;
    winamp?.playPaperRustle?.();
    renderRift04Mails(false);
    els.r4MailDialog.showModal();
  }

  els.r4Close?.addEventListener("click", () => els.r4MailDialog?.close());
  els.r4Done?.addEventListener("click", () => els.r4MailDialog?.close());
  els.r4ComposeForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const rawText = (els.r4Text?.value || "").trim();
    if (!rawText) return;
    const rawNick = (els.r4Nick?.value || "").trim().slice(0, 16) || "2026年访客";
    if (els.r4Submit) els.r4Submit.disabled = true;
    if (els.r4ComposeStatus) {
      els.r4ComposeStatus.classList.remove("is-error");
      els.r4ComposeStatus.textContent = "正在盖邮戳并收进信箱…";
    }

    const d = new Date();
    const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

    const commitLocalLetter = (finalNick) => {
      const newMail = {
        id: "local_" + Date.now().toString(36),
        subject: rawText.length > 10 ? rawText.slice(0, 10) + "…" : rawText,
        stamp,
        from: finalNick,
        body: rawText
      };
      winamp?.playStampThud?.();
      progress.userLastLetter = { text: rawText, nick: finalNick, stamp };
      progress.localMails.unshift(newMail);
      saveProgress(progress);
      selectedMailId = newMail.id;
      renderRift04Mails(false);
      if (els.r4Text) els.r4Text.value = "";
      if (els.r4Receipt) els.r4Receipt.hidden = false;
    };

    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          nickname: rawNick,
          mood: ":-)",
          content: `[2026→1999] ${rawText}`.slice(0, 120)
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const finalNick =
          typeof data.nickname === "string" && data.nickname.trim()
            ? data.nickname.trim().slice(0, 16)
            : rawNick;
        commitLocalLetter(finalNick);
        if (Array.isArray(data.entries)) onGuestbookRefresh?.(data.entries);
        if (els.r4ComposeStatus) {
          els.r4ComposeStatus.classList.remove("is-error");
          els.r4ComposeStatus.textContent = "邮戳已盖好，这封信已存进时空信箱并同步到留言簿。";
        }
      } else if (res.status === 400 && /网址|不能为空/.test(data.error || "")) {
        if (els.r4ComposeStatus) {
          els.r4ComposeStatus.classList.add("is-error");
          els.r4ComposeStatus.textContent = data.error || "留言内容不符合要求，请调整后再试。";
        }
      } else {
        commitLocalLetter(rawNick);
        if (els.r4ComposeStatus) {
          els.r4ComposeStatus.classList.remove("is-error");
          els.r4ComposeStatus.textContent =
            res.status === 429
              ? "公共留言簿 5 分钟内发言次数已达上限，但这封私信已盖章存进时空信箱，零点后 Chat1999 依然能收到。"
              : "公共留言簿暂时占线，但这封私信已盖章存进时空信箱，零点后 Chat1999 依然能收到。";
        }
      }
    } catch {
      commitLocalLetter(rawNick);
      if (els.r4ComposeStatus) {
        els.r4ComposeStatus.classList.remove("is-error");
        els.r4ComposeStatus.textContent =
          "公共留言簿暂时占线，但这封私信已盖章存进时空信箱，零点后 Chat1999 依然能收到。";
      }
    } finally {
      if (els.r4Submit) els.r4Submit.disabled = false;
    }
  });
  els.r4MailDialog?.addEventListener("close", () => {
    unlockActAndCheckFinale(4);
    chatCtrl?.scrollToInviteOrChat?.();
    if (progress.unlocked.size >= 4) {
      pendingActPrompt = null;
      pendingPlainWhisper = null;
      if (!progress.hasCrossed && !progress.year2000) {
        pendingInvite = true;
      }
    } else if (!progress.whispersSent.has(4)) {
      if (progress.userLastLetter?.text) {
        if (!chatCtrl?.hasActivePromptForAct?.(4)) {
          pendingActPrompt = { actId: 4, delayMs: 440 };
        }
      } else {
        pendingPlainWhisper = {
          actId: 4,
          delayMs: 440,
          text: "页脚那个信箱的小图标刚才轻轻亮了一下，好像有几封邮戳很奇怪的信卡在收件队列里，一时还送不过来。"
        };
      }
    }
    maybeRunPendingPostModal();
  });

  /* ---- Peripheral Easter Egg: 163/169 Dial-up Billing Toast ---- */
  function triggerDialBilling(fromTimer = false) {
    if (!els.dialToast || !els.dialBody || isDialSuppressed()) return;
    clearTimeout(dialFadeTimer);
    dialShownOnce = true;
    const elapsedSec = fromTimer
      ? AUTO_TOAST_SECONDS
      : Math.max(1, Math.floor((Date.now() - pageOpenedAt) / 1000));
    els.dialBody.innerHTML = "";
    const p1 = document.createElement("p");
    p1.append("本次拨号已在线 ");
    const dStrong = document.createElement("strong");
    dStrong.textContent = formatElapsed(elapsedSec);
    p1.append(dStrong, "，市话费 + 信息费累计：");
    const fStrong = document.createElement("strong");
    fStrong.textContent = `${calcDialFee(elapsedSec)} 元`;
    p1.append(fStrong, "。");

    const p2 = document.createElement("p");
    p2.className = "dial-sub";
    p2.textContent = "（21:00 后半价，长话短说，小心家里人拿起客厅分机听见忙音。）";
    els.dialBody.append(p1, p2);
    if (els.dialActions) els.dialActions.hidden = false;
    els.dialToast.hidden = false;
    winamp?.playDingToast?.();
  }

  els.dialX?.addEventListener("click", () => dismissDialToast(false));
  els.dialKeep?.addEventListener("click", () => dismissDialToast(false));
  els.dialHang?.addEventListener("click", () => dismissDialToast(true));

  const stayCheckTimer = setInterval(() => {
    if (dialShownOnce || isDialSuppressed()) {
      clearInterval(stayCheckTimer);
      return;
    }
    if ((Date.now() - pageOpenedAt) / 1000 >= AUTO_TOAST_SECONDS && !isUiBusy()) {
      clearInterval(stayCheckTimer);
      triggerDialBilling(true);
    }
  }, 2000);

  /* ---- Finale: 5s Fullscreen Countdown → Dawn Skin → In-Chat Letter & Receipt ---- */
  function fetchCrossingNumber() {
    if (progress.crossingNo && progress.crossingNo > 0) {
      return Promise.resolve(progress.crossingNo);
    }
    const fallbackNo = () => Math.max(1, ((visitorCtrl?.getCount?.() || 42) % 899) + 1);
    return fetch("/api/crossing", {
      method: "POST",
      headers: { "content-type": "application/json" }
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const num = Number(data?.crossingNo);
        if (Number.isInteger(num) && num > 0) {
          progress.crossingNo = num;
          saveProgress(progress);
          return num;
        }
        return fallbackNo();
      })
      .catch(() => fallbackNo());
  }

  function renderReceiptCanvas(meta = {}) {
    const crossingNo = Math.max(1, Number(meta?.crossingNo || progress.crossingNo || 1));
    const padded = String(crossingNo).padStart(5, "0");
    const hasJayMemo = meta?.hasJayMemo ?? Boolean(progress.jayMemo);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 960;
      canvas.height = 580;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      ctx.fillStyle = "#f8f1dc";
      ctx.fillRect(0, 0, 960, 580);

      ctx.strokeStyle = "rgba(154, 132, 92, 0.14)";
      ctx.lineWidth = 1;
      for (let y = 42; y < 560; y += 36) {
        ctx.beginPath();
        ctx.moveTo(40, y);
        ctx.lineTo(920, y);
        ctx.stroke();
      }

      ctx.fillStyle = "#d9cca9";
      for (let x = 52; x <= 908; x += 28) {
        ctx.beginPath();
        ctx.arc(x, 18, 3.5, 0, Math.PI * 2);
        ctx.arc(x, 562, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = "#9e885f";
      ctx.lineWidth = 3;
      ctx.strokeRect(36, 36, 888, 508);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(48, 48, 864, 484);

      ctx.fillStyle = "#1f3f5c";
      ctx.font = 'bold 30px "SimSun", "Songti SC", Georgia, serif';
      ctx.fillText("CHAT1999 · 千禧零点跨年见证回执", 84, 118);

      ctx.strokeStyle = "#b9a277";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(84, 144);
      ctx.lineTo(876, 144);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#5c4d35";
      ctx.font = '22px "SimSun", "Songti SC", serif';
      ctx.fillText("跨年时间：公元 2000 年 1 月 1 日 00:00", 84, 210);

      ctx.fillStyle = "#2b2116";
      ctx.font = 'bold 26px "Courier New", "SimSun", monospace';
      ctx.fillText(`见证编号：第 ${padded} 位 2026 同行者`, 84, 266);

      const echoText = `${hasJayMemo ? "周杰伦备忘" : "磁带备忘"} · 2026 来信${meta?.hasUserLetter ? "已送达" : "已收妥"}`;
      ctx.fillStyle = "#5c4d35";
      ctx.font = '22px "SimSun", "Songti SC", serif';
      ctx.fillText(`捎带回音：${echoText}`, 84, 320);

      if (meta?.userLetterSnippet) {
        const rawQuote = String(meta.userLetterSnippet).replace(/\s+/g, " ").trim();
        const quote = rawQuote.length > 25 ? rawQuote.slice(0, 25) + "…" : rawQuote;
        ctx.fillStyle = "#6b472b";
        ctx.font = '19px "SimSun", "Songti SC", serif';
        ctx.fillText(`留给 1999：「${quote}」`, 84, 368, 550);
      }

      ctx.fillStyle = "#1d2c3a";
      ctx.font = 'italic 24px "SimSun", "Songti SC", serif';
      ctx.fillText("“新世纪开始了，明天会是好天气。”", 84, 444);

      ctx.fillStyle = "#7a6b52";
      ctx.font = '16px "Courier New", monospace';
      ctx.fillText("chat1999.ravokitor.com  ·  1999-12-31 → 2000-01-01", 84, 496);

      ctx.save();
      ctx.translate(768, 364);
      ctx.rotate(-0.18);
      ctx.strokeStyle = "#b62d26";
      ctx.fillStyle = "#b62d26";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, 0, 86, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 74, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-66, -24);
      ctx.lineTo(66, -24);
      ctx.moveTo(-66, 24);
      ctx.lineTo(66, 24);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.font = 'bold 18px "Courier New", monospace';
      ctx.fillText("CHAT1999", 0, -34);
      ctx.font = 'bold 22px "Courier New", monospace';
      ctx.fillText("2000.01.01", 0, 8);
      ctx.font = 'bold 19px "SimSun", serif';
      ctx.fillText("★ 千禧邮戳", 0, 52);
      ctx.restore();

      const filename = `Chat1999_千禧零点见证回执_${padded}.png`;
      const dataUrl = canvas.toDataURL("image/png");
      return { canvas, dataUrl, filename, crossingNo };
    } catch {
      return null;
    }
  }

  function downloadReceiptCanvas(rendered) {
    if (!rendered?.canvas) return false;
    try {
      const triggerDownload = (href, revoke = false) => {
        const a = document.createElement("a");
        a.href = href;
        a.download = rendered.filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (revoke) setTimeout(() => URL.revokeObjectURL(href), 2000);
      };

      if (typeof rendered.canvas.toBlob === "function") {
        rendered.canvas.toBlob((blob) => {
          if (blob) triggerDownload(URL.createObjectURL(blob), true);
          else triggerDownload(rendered.dataUrl || rendered.canvas.toDataURL("image/png"), false);
        }, "image/png");
      } else {
        triggerDownload(rendered.dataUrl || rendered.canvas.toDataURL("image/png"), false);
      }
      return true;
    } catch {
      return false;
    }
  }

  async function openReceiptPreview(meta = null) {
    if (isUiBusy() || !els.receiptPreviewDialog || !els.receiptPreviewImg) return false;
    cancelPendingPostTimer();
    const crossingNo =
      meta?.crossingNo ||
      progress.crossingNo ||
      (await fetchCrossingNumber());
    const effectiveMeta = {
      crossingNo,
      hasJayMemo: meta?.hasJayMemo ?? Boolean(progress.jayMemo),
      hasUserLetter: meta?.hasUserLetter ?? Boolean(progress.userLastLetter?.text),
      userLetterSnippet: meta?.userLetterSnippet ?? (progress.userLastLetter?.text || "")
    };
    const rendered = renderReceiptCanvas(effectiveMeta);
    if (!rendered) return false;
    lastPreviewReceipt = rendered;
    els.receiptPreviewImg.src = rendered.dataUrl;
    winamp?.playPaperRustle?.();
    els.receiptPreviewDialog.showModal();
    return true;
  }

  function exportReceiptPng(meta = {}) {
    const rendered = renderReceiptCanvas(meta);
    if (!rendered) return false;
    const isMobile =
      window.matchMedia?.("(pointer: coarse)")?.matches || window.innerWidth <= 768;
    if (isMobile && els.receiptPreviewDialog && els.receiptPreviewImg) {
      lastPreviewReceipt = rendered;
      els.receiptPreviewImg.src = rendered.dataUrl;
      winamp?.playPaperRustle?.();
      if (!els.receiptPreviewDialog.open) els.receiptPreviewDialog.showModal();
      return "preview";
    }
    return downloadReceiptCanvas(rendered) ? "downloaded" : false;
  }

  function buildDawnLetterText() {
    const callbacks = [];
    if (progress.userLastLetter?.text) {
      callbacks.push(`刚才那句你留给 1999 的话，零点一过我就收到了：「${progress.userLastLetter.text}」`);
    } else {
      callbacks.push("来自二十七年后的那些信，零点一过我都收妥了。");
    }
    callbacks.push(
      progress.jayMemo
        ? "周杰伦的名字我也好好存着，今年秋天一定留心收音机。"
        : "唱片架里那段没听过的调子，我也好好记着，今年秋天一定留心收音机。"
    );
    return [...callbacks, "", ...DAWN_EPILOGUE_PARAS].join("\n");
  }

  function switchTo1999() {
    if (finaleActive) return;
    inviteHoldActive = false;
    progress.year2000 = false;
    saveProgress(progress);
    applyYearState(true);
  }

  function startCrossingCeremony() {
    if (isUiBusy() || progress.hasCrossed || !els.midnightCurtain) return;
    cancelPendingPostTimer();
    if (!followUpTimer) quickReplyBusy = false;
    clearTimerList(finaleTimers);
    clearDistractionsForClimax();
    chatCtrl?.collapseAllQuickReplies?.();
    inviteHoldActive = false;
    finaleActive = true;
    chatCtrl?.refreshChatButtons?.();

    const crossingPromise = fetchCrossingNumber();
    winamp?.softFadeOutForFinale?.();
    snowCtrl?.setSpeedScale?.(0.28);

    const curtain = els.midnightCurtain;
    curtain.removeAttribute("data-closing");
    if (els.midnightDawnGlow) els.midnightDawnGlow.classList.remove("lit");
    if (els.midnightCaption) els.midnightCaption.textContent = "距离 2000 年新世纪还有";
    if (els.midnightLed) {
      els.midnightLed.textContent = "00:00:05";
      els.midnightLed.classList.remove("is-zero");
    }
    if (els.midnightSub) els.midnightSub.hidden = true;
    curtain.hidden = false;

    const seq = ["00:00:05", "00:00:04", "00:00:03", "00:00:02", "00:00:01"];
    seq.forEach((txt, idx) => {
      finaleTimers.push(setTimeout(() => {
        winamp?.playClockTick?.();
        if (els.midnightLed) els.midnightLed.textContent = txt;
        clockCtrl?.setOverride?.(txt, "千禧年倒计时", "clock-amber-hold");
      }, idx * 1000));
    });

    finaleTimers.push(setTimeout(() => {
      if (els.midnightCaption) els.midnightCaption.textContent = "公元两千年 · 新世纪第一天";
      if (els.midnightLed) {
        els.midnightLed.textContent = "2000-01-01 00:00:00";
        els.midnightLed.classList.add("is-zero");
      }
      if (els.midnightSub) els.midnightSub.hidden = false;
      if (els.midnightDawnGlow) els.midnightDawnGlow.classList.add("lit");
      winamp?.playMidnightChime?.();
      finaleTimers.push(setTimeout(() => {
        winamp?.playAuldLangSyneCoda?.();
      }, 360));

      progress.year2000 = true;
      progress.hasCrossed = true;
      saveProgress(progress);
      applyYearState(true);
      clockCtrl?.clearOverride?.();
      snowCtrl?.setSpeedScale?.(1);
    }, 5000));

    finaleTimers.push(setTimeout(() => {
      curtain.setAttribute("data-closing", "");
      finaleTimers.push(setTimeout(() => {
        curtain.hidden = true;
        curtain.removeAttribute("data-closing");
        chatCtrl?.scrollToInviteOrChat?.();
        chatCtrl?.appendDawnDivider?.();

        const letterText = buildDawnLetterText();
        if (chatCtrl?.appendLocalChatNote) {
          chatCtrl.appendLocalChatNote(letterText, {
            kind: "rift-finale-letter",
            charMs: 36,
            withChime: false,
            onDone: () => {
              finaleTimers.push(setTimeout(async () => {
                const crossingNo = await crossingPromise;
                chatCtrl?.appendReceiptCard?.({
                  crossingNo,
                  hasJayMemo: Boolean(progress.jayMemo),
                  hasUserLetter: Boolean(progress.userLastLetter?.text),
                  userLetterSnippet: progress.userLastLetter?.text || ""
                });
                finaleActive = false;
                chatCtrl?.refreshChatButtons?.();
              }, 420));
            }
          });
        } else {
          finaleActive = false;
          chatCtrl?.refreshChatButtons?.();
        }
      }, 860));
    }, 6500));
  }

  /* ---- Peripheral Easter Eggs: Calendar Slip & WebRing Prev ---- */
  const openCalendarSlip = () => {
    if (!isUiBusy() && els.calDialog) {
      cancelPendingPostTimer();
      winamp?.playPaperRustle?.();
      els.calDialog.showModal();
    }
  };
  els.verBadge?.addEventListener("click", openCalendarSlip);
  els.lunarDateTrigger?.addEventListener("click", openCalendarSlip);
  els.calClose?.addEventListener("click", () => els.calDialog?.close());
  els.calDialog?.addEventListener("close", maybeRunPendingPostModal);

  els.btnRingPrev?.addEventListener("click", () => {
    if (!isUiBusy() && els.ringNoteDialog) {
      cancelPendingPostTimer();
      winamp?.playPaperRustle?.();
      els.ringNoteDialog.showModal();
    }
  });
  els.ringNoteX?.addEventListener("click", () => els.ringNoteDialog?.close());
  els.ringNoteOk?.addEventListener("click", () => els.ringNoteDialog?.close());
  els.ringNoteDialog?.addEventListener("close", maybeRunPendingPostModal);

  /* ---- Bind all 4-act hidden doors ---- */
  bindTripleClick(els.y2kLcdBox, startSoftTransitionToR1);
  els.btnClockAnomaly?.addEventListener("click", () => {
    if (els.btnClockAnomaly) els.btnClockAnomaly.hidden = true;
    startSoftTransitionToR1();
  });
  els.badgeOicq?.addEventListener("click", () => triggerRift03("oicq"));
  els.linkMailWebmaster?.addEventListener("click", triggerRift04);
  els.modemSpeedTrigger?.addEventListener("click", () => triggerDialBilling(false));
  els.btnReceiptPreviewClose?.addEventListener("click", () => els.receiptPreviewDialog?.close());
  els.btnReceiptPreviewOk?.addEventListener("click", () => els.receiptPreviewDialog?.close());
  els.btnReceiptPreviewDownload?.addEventListener("click", () => {
    downloadReceiptCanvas(lastPreviewReceipt);
  });
  els.receiptPreviewDialog?.addEventListener("close", maybeRunPendingPostModal);

  els.riftDots?.addEventListener("click", (e) => {
    if (isUiBusy()) return;
    if (progress.unlocked.size >= 4) {
      if (progress.hasCrossed || progress.year2000) {
        openReceiptPreview();
      } else {
        cancelPendingPostTimer();
        startCrossingCeremony();
      }
      return;
    }
    const now = performance.now();
    if (now - lastHintAt < 1800) return;
    const dotBtn = e.target?.closest?.(".rift-dot");
    const clickedId = Number(dotBtn?.dataset?.rift || 0);
    const targetId =
      clickedId >= 1 && clickedId <= 4 && !progress.unlocked.has(clickedId)
        ? clickedId
        : [1, 2, 3, 4].find((n) => !progress.unlocked.has(n));
    if (!targetId) return;
    if (chatCtrl?.hasActivePromptForAct?.(targetId)) {
      lastHintAt = now;
      chatCtrl?.focusNyeSession?.({ highlightQuickReplies: true });
      return;
    }
    const hintText = RIFT_HINT_TEXTS[targetId] || "";
    if (!hintText) return;
    lastHintAt = now;
    chatCtrl?.scrollToInviteOrChat?.();
    chatCtrl?.appendLocalChatNote?.(hintText, {
      kind: "rift-hint",
      charMs: 32,
      withChime: true
    });
  });

  installClosedByLightDismissFallback();
  renderDots();
  applyYearState(false);
  scheduleClockWhisper();

  return {
    triggerRift02,
    triggerRift03,
    triggerRift04,
    handleQuickReply,
    onUserFreeReplyForAct,
    onChatTurnSettled,
    startCrossingCeremony,
    switchTo1999,
    exportReceiptPng,
    openReceiptPreview,
    isCeremonyActive() {
      return finaleActive;
    },
    hasCrossedMidnight() {
      return Boolean(progress.hasCrossed || progress.year2000);
    },
    getClientState() {
      return {
        jayMemo: Boolean(progress.jayMemo),
        heardCrosswire: Boolean(progress.unlocked.has(3)),
        year2000: Boolean(progress.year2000),
        hasLetters: Boolean(progress.unlocked.has(4) || progress.userLastLetter?.text)
      };
    },
    getDisplayState() {
      return {
        year2000: progress.year2000,
        userLastLetter: progress.userLastLetter
      };
    },
    onChatReply(userMessage) {
      const msg = String(userMessage || "");
      if (/黎曼猜想/.test(msg) && /lean/i.test(msg)) {
        clearTimeout(leanNoteTimer);
        if (els.leanNoteHint) els.leanNoteHint.hidden = false;
        leanNoteTimer = setTimeout(() => {
          if (els.leanNoteHint) els.leanNoteHint.hidden = true;
        }, 3500);
      }
      if (/2026|奔腾三|奔腾\s*3|pentium\s*iii|算力|显卡|gpu/i.test(msg)) {
        if (els.btnClockAnomaly) els.btnClockAnomaly.hidden = false;
      }
    }
  };
}
