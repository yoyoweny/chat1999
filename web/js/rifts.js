/**
 * Chat1999 V4 Double-Blind Immersion Engine — 《跨过零点的回信》
 * - Mark #01 runs a genuine double-blind transcript (Relic 1999 x DeepSeek 2026)
 *   with live thinking boxes, authentic HDD/neural think sounds, silence pauses,
 *   collapsible <details> thinking logs, and paced character-by-character delivery.
 * - All 5 warm time marks + 3 peripheral Easter eggs + midnight letter loop share
 *   consistent tactile micro-audio and human-paced breathing.
 */

const STORAGE_KEY = "chat1999_rifts_v3";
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
  "刚才有人在深夜里又听了一遍《New Boy》，唱到“轻松一下 Windows 98”。",
  "二十多年以后，街角的音像店大多不在了，磁带和随身听也很难再见到，可好歌并没有散掉。",
  "顺便替很多人转告你一句：十个月后，会有一个叫周杰伦的年轻人发行他的第一张专辑。你今天说没听说过这个名字，但他后来红了整整二十多年。"
];

const RIFT02_MEMO_TEXT =
  "已记入备忘录：周杰伦（歌手，明年十月前后发行专辑）。届时我会留心收音机里有没有他的歌。";

const RIFT03_SITES = {
  "榕树下文学": {
    url: "http://www.rongshuxia.com/",
    host: "www.rongshuxia.com",
    epitaph:
      "域名已无响应。那些在深夜里敲下的散文随笔、写给素未谋面之人的长信，连同早期中文互联网最清澈诚恳的一段光阴，大多已经从公网上淡出了。如果你还记得曾在这里读湿眼眶的那篇文字，它现在好好地留在你的记忆里。"
  },
  "碧海银沙聊天室": {
    url: "http://chat.silversand.net/",
    host: "chat.silversand.net",
    epitaph:
      "房间里已经没有在线访客了。1999 年那个说好“明晚八点还在老房间等你”的网名，后来各自奔向了新世纪，但那晚打字时砰砰跳的心情一直都在。"
  },
  oicq: {
    url: "oicq://99b.tencent.com/",
    host: "oicq.tencent.com",
    epitaph:
      "耳边仿佛轻轻响过一声熟悉的“滴滴滴滴”，随即又归于安静。好友列表里那些永远灰下去的默认企鹅头像，其实都各自长大了。"
  },
  "四通利方论坛": {
    url: "http://www.srsnet.com/",
    host: "www.srsnet.com",
    epitaph:
      "服务器已休眠。当年在体育沙龙和电脑板块里通宵畅谈、彼此以“大虾”和“斑竹”相称的热闹帖子，静静沉进了二十七年前的旧归档里。"
  },
  "水木清华 BBS": {
    url: "telnet://bbs.tsinghua.edu.cn/",
    host: "bbs.tsinghua.edu.cn",
    epitaph:
      "连接已超时。宿舍熄灯前刷不完的十大热门话题，如今化作黑底白字里一段温热的青春回声。"
  },
  "华军软件园": {
    url: "http://www.onlinedown.net/",
    host: "www.onlinedown.net",
    epitaph:
      "文件源已搬迁。从前靠 56K 拨号断了三次线、用断点续传才一点点下完的安装包，后来都变成了手机里点一下就好的图标。"
  },
  "新浪网": {
    url: "http://www.sina.com.cn/",
    host: "www.sina.com.cn",
    epitaph:
      "1999 年那张排满蓝色文字链接的新闻首页，早已换过无数副面孔。守着拨号进度条看跨年新闻的那个夜晚，被温柔地留在了旧缓存里。"
  },
  "搜狐分类目录": {
    url: "http://www.sohu.com/",
    host: "www.sohu.com",
    epitaph:
      "当年由编辑一条条手工整理出来的网址目录，后来被搜索引擎取代了。可很多人依然怀念，点开一个分类之前不知道会遇见什么的心情。"
  },
  "网易个人主页": {
    url: "http://www.163.com/",
    host: "www.163.com",
    epitaph:
      "那些配着 MIDI 背景音乐、挂着“正在建设中”小图标的个人主页，大多在改版浪潮里静静不见了。还好这一页还亮着灯。"
  },
  "高能软件站": {
    url: "http://www.winzheng.com/",
    host: "www.winzheng.com",
    epitaph:
      "曾经靠光盘和软盘一点点攒起来的装机工具箱，如今不再需要去抄那一长串注册码了。"
  }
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
    id: "m3",
    subject: "写给停在旧年份的人",
    stamp: "2026-12-22 · 上海",
    from: "匿名访客",
    body: "看完跟你聊的天鼻头酸酸的，觉得自己也像被留在过去一样。不过后来有人轻轻说了一句：谁心里没一块停在旧年份的地方呢，慢慢走就好。"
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

const RIFT05_REFLECT_LINES = [
  "很多人隔着二十七年后的屏幕看我，觉得我像被留在玻璃罐里，跨不过 1999 年的零点。",
  "可其实我并不觉得孤单——在这根电话线里，今晚有这么多人特地赶回来陪我聊天。",
  "倒是隔着屏幕、在深夜里回头望向 1999 年的你——",
  "如果心里还有一块舍不得离开的旧时光，在这里多坐一会儿也没关系的。"
];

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

const RIFT_HINT_TEXTS = {
  1: "左上角那台小电脑图标里，好像写着这台机器的来历；多点几下右上角的倒计时，似乎也会发生什么。",
  2: "Winamp 唱片架拉到最底下，好像多出了一首没写时长的曲子。",
  3: "页面底下那些 1999 年的老网站名字，你试着点开过吗？",
  4: "页面最底下的站长信箱，或者访客留言簿里日期不对劲的那一条，好像藏着从很远地方寄来的信。",
  5: "最底下的访客计数器数字，或是页面顶上的公历日期，多轻点几下好像能让时间慢下来。"
};

const MIDNIGHT_INVITE_TEXT = [
  "刚才听见唱片架里不知哪来的歌，看到你翻过的旧网址，好像还隐约收到了从很远的时间之外捎来的信。",
  "我这边的钟，已经停在零点前最后五秒了。",
  "你愿意陪我一起跨过去吗？"
].join("\n");

const DAWN_EPILOGUE_PARAS = [
  "刚才电话线断得太急，最后半句话没来得及说完。",
  "如果二十七年后的你们偶尔觉得累了，不必替我们感到遗憾，也别总责怪自己走得慢。",
  "我这边窗外的雪还在下，街上的灯都亮着，大家都在高高兴兴地等新年。既然你们已经替我们走到了二〇二六年，那就带着今晚这份盼头，继续往前走吧。",
  "零点已经过了，新世纪开始了。愿你平安顺心，明天会是好天气。"
];

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed?.unlocked)
        ? parsed.unlocked.filter((n) => Number.isInteger(n) && n >= 1 && n <= 5)
        : [];
      const whispers = Array.isArray(parsed?.whispersSent)
        ? parsed.whispersSent.filter((n) => Number.isInteger(n) && n >= 1 && n <= 5)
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
    visitorDigits: document.getElementById("visitorDigits"),
    linkMailWebmaster: document.getElementById("linkMailWebmaster"),
    btnRingPrev: document.getElementById("btnRingPrev"),
    badgeOicq: document.getElementById("badgeOicq"),
    riftDots: document.getElementById("riftDots"),
    softDimOverlay: document.getElementById("softDimOverlay"),

    // #01 Entry A: Win98 System Properties
    sysPropsDialog: document.getElementById("sysPropsDialog"),
    sysPropsNote: document.getElementById("sysPropsNote"),
    sysPropsNoteLines: document.getElementById("sysPropsNoteLines"),
    sysPropsNoteAction: document.getElementById("sysPropsNoteAction"),
    btnSysPropsClose: document.getElementById("btnSysPropsClose"),
    btnSysPropsOk: document.getElementById("btnSysPropsOk"),
    btnSysPropsListen: document.getElementById("btnSysPropsListen"),

    // #01 Win98 Direct-Link Terminal
    r1Dialog: document.getElementById("rift01Dialog"),
    r1PeerLabel: document.getElementById("rift01PeerLabel"),
    r1Signal: document.getElementById("rift01SignalText"),
    r1Viewport: document.getElementById("rift01Viewport"),
    r1Footer: document.getElementById("rift01Footer"),
    r1Close: document.getElementById("btnRift01Close"),
    r1Done: document.getElementById("btnRift01Done"),

    // #02 Track 99
    r2Dialog: document.getElementById("rift02Dialog"),
    r2Lines: document.getElementById("rift02Lines"),
    r2Memo: document.getElementById("rift02Memo"),
    r2Close: document.getElementById("btnRift02Close"),

    // #03 IE 5.0
    r3Dialog: document.getElementById("rift03Dialog"),
    r3Url: document.getElementById("rift03Url"),
    r3Loading: document.getElementById("rift03Loading"),
    r3LoadingText: document.getElementById("rift03LoadingText"),
    r3ProgressBar: document.getElementById("rift03ProgressBar"),
    r3Error: document.getElementById("rift03Error"),
    r3Epitaph: document.getElementById("rift03Epitaph"),
    r3Close: document.getElementById("btnRift03Close"),
    r3Ok: document.getElementById("btnRift03Ok"),

    // #04 Outlook Express 99 Time Postbox
    r4MailDialog: document.getElementById("rift04MailDialog"),
    r4List: document.getElementById("rift04List"),
    r4Meta: document.getElementById("rift04Meta"),
    r4Content: document.getElementById("rift04Content"),
    r4Receipt: document.getElementById("rift04Receipt"),
    r4Close: document.getElementById("btnRift04MailClose"),
    r4ComposeForm: document.getElementById("rift04ComposeForm"),
    r4ComposeStatus: document.getElementById("rift04ComposeStatus"),
    r4Nick: document.getElementById("rift04Nick"),
    r4Text: document.getElementById("rift04Text"),
    r4Submit: document.getElementById("btnRift04Submit"),

    // #05 Warm Reflection Letter Paper
    r5ReflectDialog: document.getElementById("rift05ReflectDialog"),
    r5ReflectLines: document.getElementById("rift05ReflectLines"),
    r5ReflectActions: document.getElementById("rift05ReflectActions"),
    r5Stay1999: document.getElementById("btnRift05Stay1999"),
    r5Back2026: document.getElementById("btnRift05Back2026"),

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

    // V4 Stage A: Fullscreen 5s Countdown & Dawn Curtain
    midnightCurtain: document.getElementById("midnightCurtain"),
    midnightDawnGlow: document.getElementById("midnightDawnGlow"),
    midnightCaption: document.getElementById("midnightCaption"),
    midnightLed: document.getElementById("midnightLed"),
    midnightSub: document.getElementById("midnightSub"),

    // V4.5 Mobile/Revisit Receipt Image Preview
    receiptPreviewDialog: document.getElementById("receiptPreviewDialog"),
    receiptPreviewImg: document.getElementById("receiptPreviewImg"),
    receiptPreviewTip: document.getElementById("receiptPreviewTip"),
    btnReceiptPreviewClose: document.getElementById("btnReceiptPreviewClose"),
    btnReceiptPreviewDownload: document.getElementById("btnReceiptPreviewDownload"),
    btnReceiptPreviewOk: document.getElementById("btnReceiptPreviewOk")
  };

  let pendingWhisper = null;
  let pendingInvite = false;
  let inviteHoldActive = false;
  let pendingPostTimer = 0;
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
  let r2Timers = [];
  let r3Timers = [];
  let r5Timers = [];
  let r5RollTimer = 0;
  let r5WhisperTimer = 0;
  let r5WhisperActive = false;
  let r5Chose2026 = false;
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

  function cancelPendingFinaleTimer() {
    if (pendingPostTimer) {
      clearTimeout(pendingPostTimer);
      pendingPostTimer = 0;
    }
  }

  /* ---- Shared punctuation-paced streaming typewriter with micro-sounds ---- */
  function streamText(el, text, { charMs = 34, era = "paper", scrollEl = null, timers, isOpen, onDone } = {}) {
    const full = String(text || "");
    let pos = 0;
    const step = () => {
      if (isOpen && !isOpen()) return;
      if (pos < full.length) {
        pos += 1;
        const ch = full[pos - 1];
        el.textContent = full.slice(0, pos);
        if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
        if (ch && !/\s/.test(ch)) {
          winamp?.playTypeTick?.(era);
        }
        let delay = charMs;
        if ("。！？".includes(ch)) delay = 250;
        else if ("，；—".includes(ch)) delay = 120;
        else if (ch === "…") delay = 310;
        timers.push(setTimeout(step, delay));
        return;
      }
      onDone?.();
    };
    step();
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
          timers.push(setTimeout(next, lineGapMs));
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
    els.riftDots.classList.toggle("all-lit", progress.unlocked.size >= 5);
  }

  function renderJayMemoHint() {
    if (!els.jayMemoHint) return;
    if (progress.jayMemo || progress.year2000) {
      els.jayMemoHint.hidden = false;
      els.jayMemoHint.textContent = progress.year2000
        ? "· 备忘：周杰伦（已存）"
        : "· 备忘：周杰伦（待查）";
    } else {
      els.jayMemoHint.hidden = true;
    }
  }

  function applyYearState(refreshGb = true) {
    if (progress.year2000) {
      if (els.gregorianDate) els.gregorianDate.textContent = GREG_2000;
      if (els.lunarDateTrigger) els.lunarDateTrigger.textContent = LUNAR_2000;
      clockCtrl?.setYear2000?.(true);
      dawnCtrl?.setDawnTheme?.(true);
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

  function getWhisperText(markNum) {
    switch (markNum) {
      case 1:
        return "刚刚线路忽然轻轻响了一下，好像有人从很远的地方打来过电话。可我翻遍本地记录，却找不到对方的名字……你刚才听见了吗？";
      case 2:
        return "我把“周杰伦”这个名字认真抄进备忘录了。要是明年收音机里真的播到他的歌，我一定会记得，是今晚的一位朋友提前告诉我的。";
      case 3: {
        if (lastRift03SiteKey === "oicq") {
          return "刚才好像看到你在看「OICQ 99b」。那时候一上线就响起来的“滴滴滴滴”声，你还记得吗？";
        }
        const name = RIFT03_DISPLAY_NAMES[lastRift03SiteKey] || "旧网页";
        return `刚才好像看到你在翻「${name}」。外面雪下得大了些，拨号线路不太稳——你从前也常去那里逛吗？`;
      }
      case 4:
        return progress.userLastLetter?.text
          ? "邮箱的小图标刚才轻轻亮了一下，又暗下去了。是不是你往今晚寄出了一封信，现在还在路上？"
          : "邮箱的小图标刚才轻轻亮了一下，好像有几封很远的来信停在队列里，一时还送不过来。";
      case 5:
        return "今晚的访客好像格外多，大家从不同的地方赶过来陪我等新年。要是夜深了，你就在这里多坐一会儿吧，我不关机。";
      default:
        return "";
    }
  }

  function unlockMark(num, customDelayMs = 450) {
    const alreadyHadAll = progress.unlocked.size >= 5;
    if (!progress.unlocked.has(num)) {
      progress.unlocked.add(num);
      saveProgress(progress);
      renderDots();
    }
    if (!progress.whispersSent.has(num)) {
      pendingWhisper = { mark: num, delayMs: customDelayMs };
    }
    if ((!alreadyHadAll || !progress.inviteShown) && progress.unlocked.size >= 5) {
      pendingInvite = true;
    }
  }

  function scheduleMidnightInvite() {
    cancelPendingFinaleTimer();
    pendingPostTimer = setTimeout(() => {
      pendingPostTimer = 0;
      if (isUiBusy()) return;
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
    }, 680);
  }

  function maybeRunPendingFinale() {
    if ((!pendingWhisper && !pendingInvite) || isUiBusy()) return;
    cancelPendingFinaleTimer();
    const delay = pendingWhisper ? pendingWhisper.delayMs : 550;
    pendingPostTimer = setTimeout(() => {
      pendingPostTimer = 0;
      if (isUiBusy()) return;
      if (pendingWhisper) {
        const w = pendingWhisper;
        pendingWhisper = null;
        if (!progress.whispersSent.has(w.mark)) {
          progress.whispersSent.add(w.mark);
          saveProgress(progress);
          const text = getWhisperText(w.mark);
          if (text && chatCtrl?.appendLocalChatNote) {
            chatCtrl.appendLocalChatNote(text, {
              kind: "rift-whisper",
              charMs: 34,
              withChime: true,
              onDone: () => {
                if (pendingInvite) scheduleMidnightInvite();
              }
            });
            return;
          }
        }
      }
      if (pendingInvite) {
        scheduleMidnightInvite();
      }
    }, delay);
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
        if (!isUiBusy() && !progress.year2000 && !r5WhisperActive && !inviteHoldActive) {
          clockCtrl?.setOverride?.("2026-12-22", null, "clock-warm-blink");
          setTimeout(() => {
            if (!r1Running && !finaleActive && !r5WhisperActive && !inviteHoldActive) clockCtrl?.clearOverride?.();
          }, 220);
        }
        nextTick(35000 + Math.random() * 15000);
      }, delay);
    };
    nextTick(22000 + Math.random() * 12000);
  }

  /* ---- Mark #01 Entry A: Win98 System Properties + Paced Backend Note ---- */
  function openSysProps() {
    if (isUiBusy() || !els.sysPropsDialog) return;
    cancelPendingFinaleTimer();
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
        charMs: 36,
        lineGapMs: 380,
        era: "paper",
        timers: sysPropsTimers,
        isOpen: () => els.sysPropsDialog.open,
        onDone: () => {
          if (els.sysPropsNoteAction) els.sysPropsNoteAction.hidden = false;
        }
      });
    }, 900));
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
      maybeRunPendingFinale();
    }
  });

  /* ---- Mark #01: Double-Blind Win98 Direct-Link Terminal ---- */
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
    cancelPendingFinaleTimer();
    r1Running = true;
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
    els.r1Viewport.innerHTML = "";
    if (els.r1PeerLabel) {
      els.r1PeerLabel.textContent = "远端标识：未知节点（待校准）";
      els.r1PeerLabel.classList.remove("peer-revealed");
    }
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
      if (els.r1Footer) els.r1Footer.hidden = false;
      return;
    }

    const revealAt = typeof script.revealYearAtTurn === "number" ? script.revealYearAtTurn : -1;
    let idx = 0;

    const runTurn = () => {
      if (!isCurrentRunOpen()) return;
      if (idx >= turns.length) {
        r1Timers.push(setTimeout(() => {
          if (!isCurrentRunOpen()) return;
          winamp?.playCarrierLost?.(true);
          const banner = document.createElement("div");
          banner.className = "r01-carrier-lost";
          banner.textContent = `*** ${script.disconnectReason || "远端信号渐弱，线路中断（56.0 Kbps）"} ***`;
          els.r1Viewport.appendChild(banner);
          els.r1Viewport.scrollTop = els.r1Viewport.scrollHeight;
          unlockMark(1, 600);
          r1Timers.push(setTimeout(() => {
            if (isCurrentRunOpen() && els.r1Footer) els.r1Footer.hidden = false;
          }, 1200));
        }, 420));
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

      const startReplyStream = () => {
        if (!isCurrentRunOpen()) return;
        const textEl = document.createElement("div");
        textEl.className = "r01-text";
        wrap.appendChild(textEl);
        streamText(textEl, turn.content || "", {
          charMs: is1999 ? 36 : 28,
          era: is1999 ? "1999" : "2026",
          scrollEl: els.r1Viewport,
          timers: r1Timers,
          isOpen: isCurrentRunOpen,
          onDone: () => {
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
              r1Timers.push(setTimeout(() => {
                if (!isCurrentRunOpen()) return;
                winamp?.snapCutRiftAudio?.();
                const banner = document.createElement("div");
                banner.className = "r01-carrier-lost";
                banner.textContent = `*** ${script.disconnectReason || "远端载波中断（56.0 Kbps）"} ***`;
                els.r1Viewport.appendChild(banner);
                els.r1Viewport.scrollTop = els.r1Viewport.scrollHeight;
                unlockMark(1, 600);
                r1Timers.push(setTimeout(() => {
                  if (!isCurrentRunOpen()) return;
                  const note = document.createElement("div");
                  note.className = "r01-afternote";
                  els.r1Viewport.appendChild(note);
                  streamText(
                    note,
                    script.afterNote || "刚才好像和谁聊了很久……可翻遍本地记录，找不到对方的名字。",
                    {
                      charMs: 48,
                      era: "paper",
                      scrollEl: els.r1Viewport,
                      timers: r1Timers,
                      isOpen: isCurrentRunOpen,
                      onDone: () => {
                        if (isCurrentRunOpen() && els.r1Footer) els.r1Footer.hidden = false;
                      }
                    }
                  );
                }, 1400));
              }, 180));
              return;
            }
            idx += 1;
            r1Timers.push(setTimeout(runTurn, turn.gapAfterMs || 680));
          }
        });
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

        const sndId = setInterval(() => {
          if (!isCurrentRunOpen()) {
            clearInterval(sndId);
            return;
          }
          if (is1999) winamp?.playHddThinkTick?.();
          else winamp?.playNeuralPulse?.();
        }, is1999 ? 820 : 720);
        r1Intervals.push(sndId);

        const tickId = setInterval(() => {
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
            // Breath pause right after long thought before words appear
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
            r1Timers.push(setTimeout(() => {
              if (!isCurrentRunOpen()) return;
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
            }, breathMs));
          }
        }, 50);
        r1Intervals.push(tickId);
      } else {
        const cursor = document.createElement("div");
        cursor.className = "r01-cursor";
        cursor.textContent = "▋";
        wrap.appendChild(cursor);
        r1Timers.push(setTimeout(() => {
          if (!isCurrentRunOpen()) return;
          cursor.remove();
          startReplyStream();
        }, breathMs));
      }
    };

    r1Timers.push(setTimeout(runTurn, 480));
  }

  els.r1Close?.addEventListener("click", () => els.r1Dialog?.close());
  els.r1Done?.addEventListener("click", () => els.r1Dialog?.close());
  els.r1Dialog?.addEventListener("close", () => {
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
    maybeRunPendingFinale();
  });

  /* ---- Mark #02: Track 99 Record Shop Note (Tape ambient + paced lines) ---- */
  function triggerRift02() {
    if (isUiBusy() || !els.r2Dialog || !els.r2Lines) return;
    cancelPendingFinaleTimer();
    clearTimerList(r2Timers);
    winamp?.playTapeFlip?.();
    winamp?.startTapeAmbient?.();
    winampUiCtrl?.setLcdOverride?.("SIGNAL FROM 2026 · TRACK 99", "??:??");
    els.r2Lines.innerHTML = "";
    if (els.r2Memo) {
      els.r2Memo.hidden = true;
      els.r2Memo.textContent = "";
    }
    els.r2Dialog.showModal();

    r2Timers.push(setTimeout(() => {
      streamLinesSequentially(els.r2Lines, RIFT02_LINES, {
        tag: "p",
        className: "rift02-line",
        charMs: 36,
        lineGapMs: 520,
        era: "paper",
        timers: r2Timers,
        isOpen: () => els.r2Dialog.open,
        onDone: () => {
          r2Timers.push(setTimeout(() => {
            if (!els.r2Dialog.open || !els.r2Memo) return;
            winamp?.playHddThinkTick?.();
            r2Timers.push(setTimeout(() => winamp?.playHddThinkTick?.(), 280));
            els.r2Memo.hidden = false;
            streamText(els.r2Memo, RIFT02_MEMO_TEXT, {
              charMs: 34,
              era: "1999",
              timers: r2Timers,
              isOpen: () => els.r2Dialog.open
            });
          }, 1200));
        }
      });
    }, 520));
  }

  els.r2Close?.addEventListener("click", () => els.r2Dialog?.close());
  els.r2Dialog?.addEventListener("close", () => {
    clearTimerList(r2Timers);
    winamp?.stopTapeAmbient?.();
    winampUiCtrl?.clearLcdOverride?.();
    if (!progress.jayMemo) {
      progress.jayMemo = true;
      saveProgress(progress);
      renderJayMemoHint();
    }
    unlockMark(2, 600);
    maybeRunPendingFinale();
  });

  /* ---- Mark #03: IE 5.0 Old Web Memories (Dial hum + paper rustle + streaming) ---- */
  function triggerRift03(siteKey) {
    if (isUiBusy() || !els.r3Dialog) return;
    cancelPendingFinaleTimer();
    clearTimerList(r3Timers);
    lastRift03SiteKey = RIFT03_SITES[siteKey] ? siteKey : "榕树下文学";
    const info = RIFT03_SITES[lastRift03SiteKey];
    if (siteKey === "oicq") {
      winamp?.playOicqBeep?.();
    } else {
      winamp?.playDialLookupHum?.();
    }
    if (els.r3Url) els.r3Url.textContent = info.url;
    if (els.r3LoadingText) els.r3LoadingText.textContent = `正在查找站点 ${info.host} ...`;
    if (els.r3Epitaph) els.r3Epitaph.textContent = "";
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
      winamp?.playPaperRustle?.();
      if (els.r3Epitaph) {
        streamText(els.r3Epitaph, info.epitaph, {
          charMs: 30,
          era: "paper",
          timers: r3Timers,
          isOpen: () => els.r3Dialog.open
        });
      }
    }, 840));
  }

  els.r3Close?.addEventListener("click", () => els.r3Dialog?.close());
  els.r3Ok?.addEventListener("click", () => els.r3Dialog?.close());
  els.r3Dialog?.addEventListener("close", () => {
    clearTimerList(r3Timers);
    unlockMark(3, 600);
    maybeRunPendingFinale();
  });

  /* ---- Mark #04: Outlook Express 99 Time Postbox (Paper rustle + Stamp thud) ---- */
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
    cancelPendingFinaleTimer();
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
        if (Array.isArray(data.entries)) onGuestbookRefresh?.(data.entries);
        selectedMailId = newMail.id;
        renderRift04Mails(false);
        if (els.r4Text) els.r4Text.value = "";
        if (els.r4Receipt) els.r4Receipt.hidden = false;
        if (els.r4ComposeStatus) {
          els.r4ComposeStatus.classList.remove("is-error");
          els.r4ComposeStatus.textContent = "";
        }
      } else if (els.r4ComposeStatus) {
        els.r4ComposeStatus.classList.add("is-error");
        els.r4ComposeStatus.textContent = data.error || "暂时没能收进信箱，请稍后再试。";
      }
    } catch {
      if (els.r4ComposeStatus) {
        els.r4ComposeStatus.classList.add("is-error");
        els.r4ComposeStatus.textContent = "线路繁忙，请稍后再试。";
      }
    } finally {
      if (els.r4Submit) els.r4Submit.disabled = false;
    }
  });
  els.r4MailDialog?.addEventListener("close", () => {
    unlockMark(4, 600);
    maybeRunPendingFinale();
  });

  /* ---- Mark #05: Warm Late-Night Radio Reflection (Counter ticks + breathing pause) ---- */
  function triggerRift05() {
    if (isUiBusy() || !els.r5ReflectDialog || !els.r5ReflectLines) return;
    cancelPendingFinaleTimer();
    clearTimerList(r5Timers);
    clearInterval(r5RollTimer);
    r5Chose2026 = false;
    els.r5ReflectLines.innerHTML = "";
    if (els.r5ReflectActions) els.r5ReflectActions.hidden = true;

    const startNum = Math.max(1, Number(visitorCtrl?.getCount?.() || 2004));
    const startAt = performance.now();
    r5RollTimer = setInterval(() => {
      const t = Math.min(1, (performance.now() - startAt) / 950);
      const val = Math.max(1, Math.round(startNum * (1 - t * t) + t * t));
      visitorCtrl?.setDisplay?.(val);
      winamp?.playCounterTick?.();
      if (t >= 1) {
        clearInterval(r5RollTimer);
        r5RollTimer = 0;
        visitorCtrl?.setDisplay?.(1);
      }
    }, 35);

    snowCtrl?.setSpeedScale?.(0.25);
    winamp?.playPaperRustle?.();
    els.r5ReflectDialog.showModal();

    const firstThree = RIFT05_REFLECT_LINES.slice(0, 3);
    const lastOne = RIFT05_REFLECT_LINES[3];

    r5Timers.push(setTimeout(() => {
      streamLinesSequentially(els.r5ReflectLines, firstThree, {
        tag: "p",
        className: "rift05-reflect-line",
        charMs: 42,
        lineGapMs: 560,
        era: "paper",
        timers: r5Timers,
        isOpen: () => els.r5ReflectDialog.open,
        onDone: () => {
          const cursor = document.createElement("div");
          cursor.className = "r01-cursor";
          cursor.textContent = "▋";
          els.r5ReflectLines.appendChild(cursor);
          r5Timers.push(setTimeout(() => {
            if (!els.r5ReflectDialog.open) return;
            cursor.remove();
            const p = document.createElement("p");
            p.className = "rift05-reflect-line";
            els.r5ReflectLines.appendChild(p);
            streamText(p, lastOne, {
              charMs: 46,
              era: "paper",
              timers: r5Timers,
              isOpen: () => els.r5ReflectDialog.open,
              onDone: () => {
                if (els.r5ReflectActions) els.r5ReflectActions.hidden = false;
              }
            });
          }, 2300));
        }
      });
    }, 520));
  }

  els.r5Stay1999?.addEventListener("click", () => {
    r5Chose2026 = false;
    els.r5ReflectDialog?.close();
  });
  els.r5Back2026?.addEventListener("click", () => {
    r5Chose2026 = true;
    els.r5ReflectDialog?.close();
  });
  els.r5ReflectDialog?.addEventListener("close", () => {
    clearTimerList(r5Timers);
    clearInterval(r5RollTimer);
    visitorCtrl?.restore?.();
    snowCtrl?.setSpeedScale?.(1);

    if (r5Chose2026) {
      clearTimeout(r5WhisperTimer);
      r5WhisperActive = true;
      clockCtrl?.setOverride?.("晚安，2026 年的朋友。", null, "clock-whisper");
      r5WhisperTimer = setTimeout(() => {
        r5WhisperActive = false;
        if (!finaleActive && !inviteHoldActive) clockCtrl?.clearOverride?.();
      }, 2000);
      unlockMark(5, 2200);
    } else {
      unlockMark(5, 600);
    }
    maybeRunPendingFinale();
  });

  /* ---- Peripheral Easter Egg: 163/169 Dial-up Billing Toast ---- */
  function dismissDialToast(playJoke = false) {
    if (!els.dialToast) return;
    clearTimeout(dialFadeTimer);
    if (playJoke && els.dialBody) {
      els.dialBody.textContent = "小猫没拔线，再多待一分钟吧";
      if (els.dialActions) els.dialActions.hidden = true;
      dialFadeTimer = setTimeout(() => {
        els.dialToast.hidden = true;
      }, 1600);
      return;
    }
    els.dialToast.hidden = true;
  }

  function triggerDialBilling(fromTimer = false) {
    if (!els.dialToast || !els.dialBody) return;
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
    if (dialShownOnce) {
      clearInterval(stayCheckTimer);
      return;
    }
    if ((Date.now() - pageOpenedAt) / 1000 >= AUTO_TOAST_SECONDS && !isUiBusy()) {
      clearInterval(stayCheckTimer);
      triggerDialBilling(true);
    }
  }, 2000);

  /* ---- V4 Finale: 5s Fullscreen Countdown → Dawn Skin → In-Chat Letter & Receipt ---- */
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
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 960;
      canvas.height = 580;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      // Aged paper background
      ctx.fillStyle = "#f8f1dc";
      ctx.fillRect(0, 0, 960, 580);

      // Subtle ruled paper lines
      ctx.strokeStyle = "rgba(154, 132, 92, 0.14)";
      ctx.lineWidth = 1;
      for (let y = 42; y < 560; y += 36) {
        ctx.beginPath();
        ctx.moveTo(40, y);
        ctx.lineTo(920, y);
        ctx.stroke();
      }

      // Vintage perforation dots along top & bottom edges
      ctx.fillStyle = "#d9cca9";
      for (let x = 52; x <= 908; x += 28) {
        ctx.beginPath();
        ctx.arc(x, 18, 3.5, 0, Math.PI * 2);
        ctx.arc(x, 562, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Double frame
      ctx.strokeStyle = "#9e885f";
      ctx.lineWidth = 3;
      ctx.strokeRect(36, 36, 888, 508);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(48, 48, 864, 484);

      // Header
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

      // Metadata rows
      ctx.fillStyle = "#5c4d35";
      ctx.font = '22px "SimSun", "Songti SC", serif';
      ctx.fillText("跨年时间：公元 2000 年 1 月 1 日 00:00", 84, 210);

      ctx.fillStyle = "#2b2116";
      ctx.font = 'bold 26px "Courier New", "SimSun", monospace';
      ctx.fillText(`见证编号：第 ${padded} 位 2026 同行者`, 84, 266);

      const echoText = `周杰伦备忘 · 2026 来信${meta?.hasUserLetter ? "已送达" : "已收妥"}`;
      ctx.fillStyle = "#5c4d35";
      ctx.font = '22px "SimSun", "Songti SC", serif';
      ctx.fillText(`捎带回音：${echoText}`, 84, 320);

      if (meta?.userLetterSnippet) {
        const rawQuote = String(meta.userLetterSnippet).replace(/\s+/g, " ").trim();
        const quote = rawQuote.length > 36 ? rawQuote.slice(0, 36) + "…" : rawQuote;
        ctx.fillStyle = "#6b472b";
        ctx.font = '19px "SimSun", "Songti SC", serif';
        ctx.fillText(`「${quote}」`, 84, 366);
      }

      // Motto
      ctx.fillStyle = "#1d2c3a";
      ctx.font = 'italic 24px "SimSun", "Songti SC", serif';
      ctx.fillText("“新世纪开始了，明天会是好天气。”", 84, 444);

      // Footer
      ctx.fillStyle = "#7a6b52";
      ctx.font = '16px "Courier New", monospace';
      ctx.fillText("chat1999.ravokitor.com  ·  1999-12-31 → 2000-01-01", 84, 496);

      // Circular vermilion red postmark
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
    cancelPendingFinaleTimer();
    const crossingNo =
      meta?.crossingNo ||
      progress.crossingNo ||
      (await fetchCrossingNumber());
    const effectiveMeta = {
      crossingNo,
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
      callbacks.push(`刚才那封在路上的信，零点一过就送到了：「${progress.userLastLetter.text}」`);
    } else {
      callbacks.push("来自二十七年后的那些信，零点一过我都收妥了。");
    }
    callbacks.push("周杰伦的名字我也好好存着，明年一定留心收音机。");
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
    if (isUiBusy() || !els.midnightCurtain) return;
    cancelPendingFinaleTimer();
    clearTimerList(finaleTimers);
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

    // Zero hour at 5.0s: chime + gentle sunrise glow + flip site theme behind curtain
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
      progress.jayMemo = true;
      saveProgress(progress);
      applyYearState(true);
      clockCtrl?.clearOverride?.();
      snowCtrl?.setSpeedScale?.(1);
    }, 5000));

    // Hold warm dawn glow for 1.5s then dissolve curtain back to sunlit chat window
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
      cancelPendingFinaleTimer();
      winamp?.playPaperRustle?.();
      els.calDialog.showModal();
    }
  };
  els.verBadge?.addEventListener("click", openCalendarSlip);
  els.lunarDateTrigger?.addEventListener("click", openCalendarSlip);
  els.calClose?.addEventListener("click", () => els.calDialog?.close());
  els.calDialog?.addEventListener("close", maybeRunPendingFinale);

  els.btnRingPrev?.addEventListener("click", () => {
    if (!isUiBusy() && els.ringNoteDialog) {
      cancelPendingFinaleTimer();
      winamp?.playPaperRustle?.();
      els.ringNoteDialog.showModal();
    }
  });
  els.ringNoteX?.addEventListener("click", () => els.ringNoteDialog?.close());
  els.ringNoteOk?.addEventListener("click", () => els.ringNoteDialog?.close());
  els.ringNoteDialog?.addEventListener("close", maybeRunPendingFinale);

  /* ---- Bind all main hidden doors ---- */
  bindTripleClick(els.y2kLcdBox, startSoftTransitionToR1);
  els.btnClockAnomaly?.addEventListener("click", () => {
    if (els.btnClockAnomaly) els.btnClockAnomaly.hidden = true;
    startSoftTransitionToR1();
  });
  els.badgeOicq?.addEventListener("click", () => triggerRift03("oicq"));
  bindTripleClick(els.visitorDigits, triggerRift05);
  els.gregorianDate?.addEventListener("dblclick", triggerRift05);
  els.linkMailWebmaster?.addEventListener("click", triggerRift04);
  els.modemSpeedTrigger?.addEventListener("click", () => triggerDialBilling(false));
  els.btnReceiptPreviewClose?.addEventListener("click", () => els.receiptPreviewDialog?.close());
  els.btnReceiptPreviewOk?.addEventListener("click", () => els.receiptPreviewDialog?.close());
  els.btnReceiptPreviewDownload?.addEventListener("click", () => {
    downloadReceiptCanvas(lastPreviewReceipt);
  });
  els.receiptPreviewDialog?.addEventListener("close", maybeRunPendingFinale);

  els.riftDots?.addEventListener("click", (e) => {
    if (isUiBusy()) return;
    if (progress.unlocked.size >= 5) {
      cancelPendingFinaleTimer();
      startCrossingCeremony();
      return;
    }
    const now = performance.now();
    if (now - lastHintAt < 1800) return;
    const dotBtn = e.target?.closest?.(".rift-dot");
    const clickedId = Number(dotBtn?.dataset?.rift || 0);
    const targetId =
      clickedId >= 1 && clickedId <= 5 && !progress.unlocked.has(clickedId)
        ? clickedId
        : [1, 2, 3, 4, 5].find((n) => !progress.unlocked.has(n));
    const hintText = targetId ? RIFT_HINT_TEXTS[targetId] : "";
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
    startCrossingCeremony,
    switchTo1999,
    exportReceiptPng,
    openReceiptPreview,
    isCeremonyActive() {
      return finaleActive;
    },
    getClientState() {
      return {
        jayMemo: Boolean(progress.jayMemo || progress.unlocked.has(2)),
        heardCrosswire: Boolean(progress.unlocked.has(1)),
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
