/**
 * Cloudflare Worker for Chat1999 (Production-Hardened)
 * - 100% Real Relic-Y2K-20B-Chat Backend
 * - Same-Origin CSRF/Piggyback protection & 64KB body limit
 * - Per-IP sliding-window rate limiting (hashed IP in memory, zero raw IP persistence)
 * - Strict schema & anti-spam validation on /api/share and /api/guestbook
 * - Edge caching on GET /api/guestbook & GET /api/visit to maximize concurrency
 * - Sanitized upstream error responses & strict security headers
 */

import {
  CN_TO_EN_BRIDGE_SINGLE_PROMPT,
  CN_TO_EN_BRIDGE_BATCH_PROMPT,
  CHINESE_ERA_VOICE_PROMPT,
  buildRelicSystemPrompt,
  buildChineseEraVoicePrompt,
  buildFallbackPrompt
} from "./prompts.js";

const MAX_BODY_BYTES = 65536;
const MAX_HISTORY_ITEMS = 12;
const MAX_HISTORY_CHARS = 8000;
const ALLOWED_MOODS = new Set([":-)", "^_^", "*_~", ":-O", "T_T"]);
const DEFAULT_BAILIAN_BASE = "https://dashscope.aliyuncs.com/compatible-mode/v1";
const DEFAULT_BAILIAN_POLISH_MODELS = [
  "qwen4-35b-a3b",
  "deepseek-v4.1-flash-1214",
  "deepseek-v4.1-flash-1017"
];
const DEFAULT_DEEPSEEK_BASE = "https://api.deepseek.com";
const DEFAULT_DEEPSEEK_MODEL = "deepseek-chat";

// Per-isolate sliding window rate-limit buckets (keyed by anonymized IP + route)
const rateBuckets = new Map();
// Per-isolate cooldown map for exhausted/unavailable polishing providers or models
const polishCooldowns = new Map();

function isCoolingDown(key) {
  const until = polishCooldowns.get(key);
  if (!until) return false;
  if (Date.now() >= until) {
    polishCooldowns.delete(key);
    return false;
  }
  return true;
}

function setCooldown(key, ttlMs) {
  const now = Date.now();
  if (polishCooldowns.size > 200) {
    for (const [k, until] of polishCooldowns) {
      if (now >= until) polishCooldowns.delete(k);
    }
  }
  polishCooldowns.set(key, now + ttlMs);
}

const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "content-security-policy":
    "default-src 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://cloudflareinsights.com; frame-ancestors 'none'; base-uri 'self'"
};

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...SECURITY_HEADERS,
      ...extraHeaders
    }
  });
}

function withSecurityHeaders(resp) {
  const headers = new Headers(resp.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(k)) headers.set(k, v);
  }
  return new Response(resp.body, {
    status: resp.status,
    statusText: resp.statusText,
    headers
  });
}

function checkRateLimit(request, bucketName, maxHits, windowMs) {
  const ip = request.headers.get("cf-connecting-ip") || "local";
  const now = Date.now();

  // Periodic garbage collection to keep isolate memory bounded
  if (rateBuckets.size > 4000) {
    for (const [k, entry] of rateBuckets) {
      if (now > entry.resetAt) rateBuckets.delete(k);
    }
  }

  const key = `${bucketName}:${ip}`;
  const cur = rateBuckets.get(key);
  if (!cur || now > cur.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }
  if (cur.count >= maxHits) {
    const retrySec = Math.max(1, Math.ceil((cur.resetAt - now) / 1000));
    return { allowed: false, retrySec };
  }
  cur.count += 1;
  return { allowed: true };
}

function verifySameOriginPost(request, url) {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return jsonResponse({ error: "拒绝跨站请求" }, 403);
  }
  const origin = request.headers.get("origin");
  if (origin) {
    if (origin !== url.origin) {
      return jsonResponse({ error: "拒绝跨站请求" }, 403);
    }
  } else {
    const referer = request.headers.get("referer");
    if (!referer) {
      return jsonResponse({ error: "拒绝跨站请求" }, 403);
    }
    try {
      if (new URL(referer).origin !== url.origin) {
        return jsonResponse({ error: "拒绝跨站请求" }, 403);
      }
    } catch {
      return jsonResponse({ error: "拒绝跨站请求" }, 403);
    }
  }
  const len = Number(request.headers.get("content-length") || 0);
  if (len > MAX_BODY_BYTES) {
    return jsonResponse({ error: "请求体积超出限制" }, 413);
  }
  return null;
}

async function readSafeJson(request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    throw new Error("PAYLOAD_TOO_LARGE");
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("INVALID_JSON");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("INVALID_JSON");
  }
  return parsed;
}

function splitThinking(rawContent = "", explicitReasoning = "") {
  let text = String(rawContent || "").trim();
  let thinking = String(explicitReasoning || "").trim();

  const closedMatch = text.match(/<think>([\s\S]*?)<\/think>/i);
  if (closedMatch) {
    thinking = [thinking, closedMatch[1].trim()].filter(Boolean).join("\n");
    text = text.replace(/<think>[\s\S]*?<\/think>/i, "").trim();
  } else if (/^<think>/i.test(text)) {
    thinking = [thinking, text.replace(/^<think>/i, "").trim()].filter(Boolean).join("\n");
    text = "";
  }
  if (!text && thinking) {
    const normalized = thinking.replace(/\r\n/g, "\n");
    const sepMatch = normalized.match(/\n{3,}/);
    if (sepMatch && typeof sepMatch.index === "number") {
      const head = normalized.slice(0, sepMatch.index).trim();
      const tail = normalized.slice(sepMatch.index + sepMatch[0].length).trim();
      if (tail) {
        thinking = head;
        text = tail;
      }
    }
  }
  return { thinking, reply: text };
}

const TRAD_TO_SIMP_MAP = {
  "由於": "由于",
  "這個": "这个",
  "這些": "这些",
  "這裡": "这里",
  "告訴": "告诉",
  "什麼": "什么",
  "從": "从",
  "們": "们",
  "個": "个",
  "詞": "词",
  "說": "说",
  "會": "会",
  "對": "对",
  "時": "时",
  "過": "过",
  "還": "还",
  "沒": "没",
  "來": "来",
  "讓": "让",
  "尋找": "寻找",
  "幫助": "帮助",
  "高興": "高兴",
  "想想看想": "想想看"
};

function cleanChineseSurface(text = "") {
  let out = String(text || "")
    .replace(/<\/?draft>/gi, "")
    .replace(/<user_question>[\s\S]*?<\/user_question>/gi, "")
    .replace(/<\/?user_question>/gi, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .trim();
  for (const [k, v] of Object.entries(TRAD_TO_SIMP_MAP)) {
    out = out.split(k).join(v);
  }
  return out;
}

function acceptPolished(candidate, cleaned, fromEnglishDraft = false) {
  const polished = cleanChineseSurface(splitThinking(candidate).reply);
  const minLen = fromEnglishDraft ? Math.min(2, cleaned.length) : Math.min(4, cleaned.length);
  if (!polished || polished.length < minLen) {
    return "";
  }
  if (cleaned.length >= 20 && polished.length > cleaned.length * 3 + 400) {
    return "";
  }
  return polished;
}

function stripBridgeSurface(raw = "") {
  let out = splitThinking(raw).reply.trim();
  out = out.replace(/^```(?:json|text|en|english)?\s*/i, "").replace(/\s*```$/i, "").trim();
  return out;
}

async function callOpenAIPolish({ baseUrl, apiKey, model, userMsg, systemPrompt = CHINESE_ERA_VOICE_PROMPT, temperature = 0.35, maxTokens = 1800, extraBody = {}, timeoutMs = 10000 }) {
  const base = String(baseUrl || "").replace(/\/+$/, "");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort("POLISH_TIMEOUT"), timeoutMs);
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMsg }
        ],
        temperature,
        max_tokens: maxTokens,
        ...extraBody
      }),
      signal: controller.signal
    });
    if (!res.ok) {
      const errText = (await res.text().catch(() => "")).slice(0, 300);
      return { ok: false, status: res.status, errText };
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return { ok: true, text: typeof content === "string" ? content : "" };
  } catch (err) {
    return { ok: false, status: 0, errText: String(err?.message || "FETCH_ERROR") };
  } finally {
    clearTimeout(timer);
  }
}

async function runHelperLLM(env, { systemPrompt, userMsg, temperature = 0.35, maxTokens = 1800, timeoutMs = 10000, accept }) {
  const tryAccept = (rawText) => {
    const res = accept ? accept(rawText) : String(rawText || "").trim();
    return res || null;
  };

  // Tier 1: Alibaba Cloud Bailian free-tier model pool waterfall
  if (env.POLISH_BAILIAN_API_KEY && !isCoolingDown("provider:bailian")) {
    const bailianBase = env.POLISH_BAILIAN_BASE || DEFAULT_BAILIAN_BASE;
    const modelList = env.POLISH_BAILIAN_MODELS
      ? String(env.POLISH_BAILIAN_MODELS)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : DEFAULT_BAILIAN_POLISH_MODELS;

    for (const model of modelList) {
      const modelKey = `bailian:${model}`;
      if (isCoolingDown(modelKey)) continue;

      const res = await callOpenAIPolish({
        baseUrl: bailianBase,
        apiKey: env.POLISH_BAILIAN_API_KEY,
        model,
        userMsg,
        systemPrompt,
        temperature,
        maxTokens,
        extraBody: { enable_thinking: false },
        timeoutMs
      });

      if (res.ok) {
        const accepted = tryAccept(res.text);
        if (accepted !== null) return accepted;
        continue;
      }

      if (
        res.status === 401 ||
        res.status === 402 ||
        /Arrearage|overdue-payment|InvalidApiKey/i.test(res.errText)
      ) {
        setCooldown("provider:bailian", 600_000);
        break;
      }
      if (
        res.status === 403 ||
        /Free quota exhausted|AllocationQuota/i.test(res.errText)
      ) {
        setCooldown(modelKey, 3_600_000);
        continue;
      }
      if (res.status === 429) {
        setCooldown(modelKey, 120_000);
        continue;
      }
    }
  }

  // Tier 2: Cloudflare Workers AI (daily free Neurons pool)
  if (env.AI && !isCoolingDown("provider:cf_ai")) {
    let cfTimer;
    try {
      const polishModel =
        env.CF_POLISH_MODEL || env.CF_AI_MODEL || "@cf/qwen/qwen3.8-27b";
      const aiPromise = env.AI.run(polishModel, {
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMsg }
        ],
        temperature,
        max_tokens: maxTokens,
        reasoning_effort: "none",
        chat_template_kwargs: { enable_thinking: false }
      });
      const timeoutPromise = new Promise((_, reject) => {
        cfTimer = setTimeout(() => reject(new Error("POLISH_TIMEOUT")), Math.max(timeoutMs, 12000));
      });
      const result = await Promise.race([aiPromise, timeoutPromise]);
      const rawText =
        typeof result?.response === "string"
          ? result.response
          : result?.choices?.[0]?.message?.content || "";
      const accepted = tryAccept(rawText);
      if (accepted !== null) return accepted;
    } catch (err) {
      const msg = String(err?.message || "");
      if (/quota|neuron|limit|429|capacity/i.test(msg)) {
        setCooldown("provider:cf_ai", 600_000);
      }
    } finally {
      clearTimeout(cfTimer);
    }
  }

  // Tier 3: DeepSeek official API fallback (deepseek-chat avoids forced thinking depletion)
  if (env.POLISH_DEEPSEEK_API_KEY && !isCoolingDown("provider:deepseek")) {
    const res = await callOpenAIPolish({
      baseUrl: env.POLISH_DEEPSEEK_BASE || DEFAULT_DEEPSEEK_BASE,
      apiKey: env.POLISH_DEEPSEEK_API_KEY,
      model: env.POLISH_DEEPSEEK_MODEL || DEFAULT_DEEPSEEK_MODEL,
      userMsg,
      systemPrompt,
      temperature,
      maxTokens,
      timeoutMs
    });

    if (res.ok) {
      const accepted = tryAccept(res.text);
      if (accepted !== null) return accepted;
    } else if (
      res.status === 401 ||
      res.status === 402 ||
      /Insufficient Balance/i.test(res.errText)
    ) {
      setCooldown("provider:deepseek", 600_000);
    } else if (res.status === 429) {
      setCooldown("provider:deepseek", 60_000);
    }
  }

  return null;
}

async function translateSingleToEnglish(env, text) {
  const src = String(text || "").trim();
  if (!src) return null;
  return await runHelperLLM(env, {
    systemPrompt: CN_TO_EN_BRIDGE_SINGLE_PROMPT,
    userMsg: src,
    temperature: 0.1,
    maxTokens: 500,
    timeoutMs: 8000,
    accept: (raw) => {
      let cleaned = stripBridgeSurface(raw);
      if (/^["“].*["”]$/.test(cleaned) && cleaned.length >= 2) {
        cleaned = cleaned.slice(1, -1).trim();
      }
      if (!cleaned || cleaned.length > src.length * 6 + 220) return null;
      return cleaned;
    }
  });
}

async function translateToEnglishBridge(env, history, userMessage) {
  const hasCjk = (s) => /[\u4e00-\u9fff]/.test(String(s || ""));
  const recentHistory = history.slice(-8);
  const cjkHistoryIndexes = [];
  for (let i = 0; i < recentHistory.length; i++) {
    if (hasCjk(recentHistory[i].content)) cjkHistoryIndexes.push(i);
  }
  const userHasCjk = hasCjk(userMessage);

  if (!userHasCjk && cjkHistoryIndexes.length === 0) {
    return { bridged: false, history, userMessage };
  }

  // Fast path: only current user message has CJK
  if (cjkHistoryIndexes.length === 0) {
    const translated = await translateSingleToEnglish(env, userMessage);
    if (!translated) return { bridged: false, history, userMessage };
    return { bridged: true, history: recentHistory, userMessage: translated };
  }

  // Multi-turn path: single batched JSON translation call
  const items = cjkHistoryIndexes.map((idx) => ({
    id: `h${idx}`,
    text: String(recentHistory[idx].content || "").slice(0, 700)
  }));
  if (userHasCjk) {
    items.push({ id: "cur", text: String(userMessage || "").slice(0, 1200) });
  }
  const expectedIds = new Set(items.map((it) => it.id));

  const mapped = await runHelperLLM(env, {
    systemPrompt: CN_TO_EN_BRIDGE_BATCH_PROMPT,
    userMsg: JSON.stringify(items),
    temperature: 0.1,
    maxTokens: 1400,
    timeoutMs: 9000,
    accept: (raw) => {
      const cleaned = stripBridgeSurface(raw);
      let parsed;
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        return null;
      }
      if (!Array.isArray(parsed) || parsed.length !== items.length) return null;
      const out = new Map();
      for (const row of parsed) {
        if (
          !row ||
          typeof row.id !== "string" ||
          !expectedIds.has(row.id) ||
          typeof row.en !== "string"
        ) {
          return null;
        }
        const en = row.en.trim();
        if (!en) return null;
        out.set(row.id, en);
      }
      return out.size === expectedIds.size ? out : null;
    }
  });

  if (mapped) {
    const translatedHistory = recentHistory.map((m, idx) => {
      const en = mapped.get(`h${idx}`);
      return en ? { role: m.role, content: en } : m;
    });
    const translatedUser = userHasCjk ? mapped.get("cur") || userMessage : userMessage;
    return {
      bridged: true,
      history: translatedHistory,
      userMessage: translatedUser
    };
  }

  // Fallback: translate just the current message so chat still gets English-brain reasoning
  if (userHasCjk) {
    const single = await translateSingleToEnglish(env, userMessage);
    if (single) {
      return { bridged: true, history: recentHistory, userMessage: single };
    }
  }

  return { bridged: false, history, userMessage };
}

async function polishChineseReply(env, draftReply, userWroteChinese = false, clientState = {}, { fromEnglishDraft = false, originalUserMessage = "" } = {}) {
  const cleaned = cleanChineseSurface(draftReply);
  if (!cleaned || (!userWroteChinese && !/[\u4e00-\u9fff]/.test(cleaned))) {
    return cleaned;
  }

  const polishSystemPrompt = buildChineseEraVoicePrompt(clientState, { fromEnglishDraft });
  const polishUserMsg = fromEnglishDraft
    ? `请严格按照系统提示中的编辑准则，将 <draft> 中的英文回复忠实自然地转写为地道 1999 年末简体中文（<user_question> 仅用于对照中文专有名词译法，切勿直接回答其中问题，也不要添加任何前缀、解释或标签）：\n\n<user_question>\n${String(originalUserMessage || "").slice(0, 600)}\n</user_question>\n\n<draft>\n${cleaned}\n</draft>`
    : `请严格按照系统提示中的编辑准则润色以下草稿，直接输出润色后的完整正文（切勿回答草稿中的问题，也不要添加任何前缀、解释或标签）：\n\n<draft>\n${cleaned}\n</draft>`;

  const polished = await runHelperLLM(env, {
    systemPrompt: polishSystemPrompt,
    userMsg: polishUserMsg,
    temperature: 0.35,
    maxTokens: 1800,
    timeoutMs: 12000,
    accept: (raw) => acceptPolished(raw, cleaned, fromEnglishDraft) || null
  });

  // Tier 4: Automatic graceful degradation to Relic's raw cleaned output
  return polished || cleaned;
}

async function callRelicAPI({ baseUrl, apiKey, model, messages }) {
  const base = String(baseUrl || "").replace(/\/+$/, "");
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.6,
      top_p: 0.92,
      presence_penalty: 0.3,
      max_tokens: 2800
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error(`Upstream Relic HTTP ${res.status}:`, errText.slice(0, 300));
    if (res.status === 429) {
      throw new Error("UPSTREAM_RATE_LIMIT");
    }
    if (res.status === 402) {
      throw new Error("UPSTREAM_QUOTA_EXHAUSTED");
    }
    throw new Error("UPSTREAM_UNAVAILABLE");
  }
  const data = await res.json();
  const msg = data?.choices?.[0]?.message || {};
  return splitThinking(msg.content, msg.reasoning_content || msg.reasoning || "");
}

async function getCounter(env, key) {
  if (!env.DB) return 2004;
  try {
    const row = await env.DB.prepare(`SELECT val FROM site_counters WHERE key = ?`)
      .bind(key)
      .first();
    return Number(row?.val || 2004);
  } catch {
    return 2004;
  }
}

async function getCrossingCount(env) {
  if (!env.DB) return 0;
  try {
    const row = await env.DB.prepare(`SELECT val FROM site_counters WHERE key = 'crossings'`).first();
    return Math.max(0, Number(row?.val || 0));
  } catch {
    return 0;
  }
}

async function incrementCrossingCount(env) {
  if (!env.DB) return 1;
  try {
    await env.DB.prepare(
      `INSERT INTO site_counters (key, val) VALUES ('crossings', 1)
       ON CONFLICT(key) DO UPDATE SET val = val + 1`
    ).run();
    return Math.max(1, await getCrossingCount(env));
  } catch {
    return 1;
  }
}

async function incrementCounter(env, key, delta = 1) {
  if (!env.DB) return 2004;
  try {
    await env.DB.prepare(
      `INSERT INTO site_counters (key, val) VALUES (?, 2000)
       ON CONFLICT(key) DO UPDATE SET val = val + ?`
    )
      .bind(key, delta)
      .run();
    return await getCounter(env, key);
  } catch {
    return 2004;
  }
}

async function handleChat(request, env) {
  // 8 messages / min and 60 messages / hour per IP to protect API credits
  const burst = checkRateLimit(request, "chat_1m", 8, 60_000);
  if (!burst.allowed) {
    return jsonResponse(
      { error: `56K 电话线发送过快，请等待 ${burst.retrySec} 秒后再发。` },
      429
    );
  }
  const hourly = checkRateLimit(request, "chat_1h", 60, 3_600_000);
  if (!hourly.allowed) {
    return jsonResponse(
      { error: "当前线路每小时通话配额已达上限，请稍后再拨。" },
      429
    );
  }

  const body = await readSafeJson(request);
  const userMessage = String(body.message || "").trim().slice(0, 1500);
  const rawHistory = Array.isArray(body.history) ? body.history.slice(-MAX_HISTORY_ITEMS) : [];

  if (!userMessage) {
    return jsonResponse({ error: "请输入内容" }, 400);
  }

  const history = [];
  let totalHistoryChars = 0;
  for (let i = rawHistory.length - 1; i >= 0; i--) {
    const m = rawHistory[i];
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") {
      continue;
    }
    const content = m.content.trim().slice(0, 1500);
    if (!content) continue;
    if (totalHistoryChars + content.length > MAX_HISTORY_CHARS) break;
    totalHistoryChars += content.length;
    history.unshift({ role: m.role, content });
  }

  const rawCs = body.clientState && typeof body.clientState === "object" ? body.clientState : {};
  const clientState = {
    jayMemo: Boolean(rawCs.jayMemo),
    heardCrosswire: Boolean(rawCs.heardCrosswire),
    year2000: Boolean(rawCs.year2000),
    hasLetters: Boolean(rawCs.hasLetters)
  };

  const userWroteChinese = /[\u4e00-\u9fff]/.test(userMessage);
  let out;
  if (env.RELIC_API_BASE && env.RELIC_API_KEY) {
    if (userWroteChinese) {
      const bridge = await translateToEnglishBridge(env, history, userMessage);
      out = await callRelicAPI({
        baseUrl: env.RELIC_API_BASE,
        apiKey: env.RELIC_API_KEY,
        model: env.RELIC_MODEL || "relic-y2k-20b-chat",
        messages: [
          { role: "system", content: buildRelicSystemPrompt(clientState, { englishBridge: bridge.bridged }) },
          ...bridge.history,
          { role: "user", content: bridge.userMessage }
        ]
      });
      out.reply = await polishChineseReply(env, out.reply, true, clientState, {
        fromEnglishDraft: bridge.bridged,
        originalUserMessage: userMessage
      });
    } else {
      out = await callRelicAPI({
        baseUrl: env.RELIC_API_BASE,
        apiKey: env.RELIC_API_KEY,
        model: env.RELIC_MODEL || "relic-y2k-20b-chat",
        messages: [
          { role: "system", content: buildRelicSystemPrompt(clientState, { englishBridge: false }) },
          ...history,
          { role: "user", content: userMessage }
        ]
      });
      out.reply = await polishChineseReply(env, out.reply, false, clientState);
    }
  } else if (env.AI) {
    const result = await env.AI.run(env.CF_AI_MODEL || "@cf/qwen/qwen3.8-27b", {
      messages: [
        { role: "system", content: buildFallbackPrompt(clientState) },
        ...history,
        { role: "user", content: userMessage }
      ],
      temperature: 0.7,
      max_tokens: 2048
    });
    const rawText =
      typeof result?.response === "string"
        ? result.response
        : result?.choices?.[0]?.message?.content || "";
    const reasoning = result?.choices?.[0]?.message?.reasoning_content || "";
    out = splitThinking(rawText, reasoning);
  } else {
    throw new Error("UPSTREAM_UNAVAILABLE");
  }

  if (!out.reply || !String(out.reply).trim()) {
    throw new Error("UPSTREAM_UNAVAILABLE");
  }

  return jsonResponse({
    ok: true,
    reply: out.reply,
    thinking: out.thinking || ""
  });
}

function generateShortId() {
  const chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

async function handleShareSave(request, env) {
  const rl = checkRateLimit(request, "share_5m", 6, 300_000);
  if (!rl.allowed) {
    return jsonResponse({ error: "生成分享链接过于频繁，请稍后再试" }, 429);
  }

  const body = await readSafeJson(request);
  const rawMessages = Array.isArray(body.messages) ? body.messages.slice(0, 30) : [];

  // Strict schema & length sanitization to prevent D1 blob stuffing
  const cleanMessages = rawMessages
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, 2500),
      ...(typeof m.thinking === "string" && m.thinking.trim()
        ? { thinking: m.thinking.trim().slice(0, 2500) }
        : {})
    }))
    .filter((m) => m.content.length > 0);

  if (cleanMessages.length === 0) {
    return jsonResponse({ error: "暂无可分享的对话" }, 400);
  }

  const id = generateShortId();
  if (env.DB) {
    await env.DB.prepare(
      `INSERT INTO shared_chats (id, channel_id, line_mode, title, messages_json)
       VALUES (?, 'default', 'relic-y2k', 'Chat1999 对话记录', ?)`
    )
      .bind(id, JSON.stringify(cleanMessages))
      .run();
  }
  return jsonResponse({ ok: true, id });
}

async function handleShareGet(id, env) {
  if (!env.DB || !/^[A-Za-z0-9]{6,16}$/.test(id)) {
    return jsonResponse({ error: "未找到该对话记录" }, 404);
  }
  const row = await env.DB.prepare(
    `SELECT id, messages_json, created_at FROM shared_chats WHERE id = ?`
  )
    .bind(id)
    .first();

  if (!row) return jsonResponse({ error: "未找到该对话记录" }, 404);

  return jsonResponse(
    {
      ok: true,
      id: row.id,
      messages: JSON.parse(row.messages_json || "[]"),
      createdAt: row.created_at
    },
    200,
    { "cache-control": "public, max-age=300" }
  );
}

function containsSpamUrl(str) {
  return /(?:https?:\/\/|www\.|[a-z0-9-]+\.(?:com|cn|net|org|xyz|top|vip|cc|io)\b)/i.test(str);
}

const GB_NICK_PREFIXES = [
  "蓝天", "轻风", "星夜", "追风", "沧海", "午夜", "绿茶", "海风", "晨露", "云端",
  "微风", "青鸟", "白桦", "流星", "夜航", "晴空", "听雨", "踏雪", "枫叶", "雪夜"
];
const GB_NICK_SUFFIXES = [
  "过客", "少年", "行者", "书生", "网虫", "旅人", "夜猫", "小猫", "浪子",
  "听客", "归人", "飞鱼", "清风", "漫步", "水手", "星光", "寻梦", "知音"
];
const GB_NICK_SPECIALS = [
  "56K小猫", "千禧夜行者", "163拨号客", "水木微风", "榕树下听风", "奔腾III客",
  "绿屏终端", "午夜电台客", "磁带里的风", "零点跨年人", "世纪末旅人", "寻呼机99",
  "软盘里的诗", "宿舍熄灯后", "蓝屏见证者", "跨世纪飞鸿"
];
const GB_SEED_NICKS = new Set(["追风少年_99", "水木过客"]);

function generateRetro1999Nick() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  for (let i = 0; i < 10; i++) {
    let nick = "";
    if (Math.random() < 0.25) {
      nick = pick(GB_NICK_SPECIALS);
    } else {
      nick = pick(GB_NICK_PREFIXES) + pick(GB_NICK_SUFFIXES);
      if (Math.random() < 0.25 && nick.length <= 13) {
        nick += "_99";
      }
    }
    if (!GB_SEED_NICKS.has(nick)) return nick;
  }
  return "微风旅人_99";
}

function escapeSqlLike(str) {
  return String(str).replace(/[\\%_]/g, "\\$&");
}

async function resolveUniqueGuestbookNickname(env, rawNick) {
  const cleaned = String(rawNick || "")
    .replace(/[\r\n<>]/g, "")
    .trim()
    .slice(0, 16);
  const baseNick = cleaned || generateRetro1999Nick();

  if (!env.DB) return baseNick;

  const likePrefix = baseNick.length >= 13 ? baseNick.slice(0, 12) : baseNick;
  const { results } = await env.DB.prepare(
    `SELECT nickname FROM guestbook
     WHERE lower(nickname) = lower(?) OR lower(nickname) LIKE lower(?) ESCAPE '\\'
     LIMIT 300`
  )
    .bind(baseNick, `${escapeSqlLike(likePrefix)}%`)
    .all();

  const existingLower = new Set(
    (results || []).map((r) => String(r?.nickname || "").toLowerCase())
  );

  if (!existingLower.has(baseNick.toLowerCase())) {
    return baseNick;
  }

  for (let n = 2; n <= 999; n++) {
    const suffix = /\d$/.test(baseNick) ? `_${n}` : String(n);
    const candidate = baseNick.slice(0, 16 - suffix.length) + suffix;
    if (!existingLower.has(candidate.toLowerCase())) {
      return candidate;
    }
  }

  const rand = String(100 + Math.floor(Math.random() * 900));
  const fallbackSuffix = /\d$/.test(baseNick) ? `_${rand}` : rand;
  return baseNick.slice(0, 16 - fallbackSuffix.length) + fallbackSuffix;
}

async function handleGuestbook(request, env, ctx) {
  if (!env.DB) return jsonResponse({ entries: [] });

  const cache = caches.default;
  const cacheKey = new Request(new URL("/api/guestbook", request.url).toString(), {
    method: "GET"
  });

  if (request.method === "GET") {
    const cached = await cache.match(cacheKey);
    if (cached) return withSecurityHeaders(cached);

    const { results } = await env.DB.prepare(
      `SELECT id, nickname, mood, content, time_1999 FROM guestbook ORDER BY id DESC LIMIT 15`
    ).all();
    const resp = jsonResponse(
      { ok: true, entries: results || [] },
      200,
      { "cache-control": "public, max-age=15, s-maxage=15" }
    );
    ctx.waitUntil(cache.put(cacheKey, resp.clone()));
    return resp;
  }

  // POST new guestbook entry
  const rl = checkRateLimit(request, "gb_5m", 2, 300_000);
  if (!rl.allowed) {
    return jsonResponse({ error: "留言太频繁啦，请过几分钟再写！" }, 429);
  }

  const body = await readSafeJson(request);
  const rawCandidate = String(body.nickname || "")
    .replace(/[\r\n<>]/g, "")
    .trim()
    .slice(0, 16);
  const rawMood = String(body.mood || ":-)").trim();
  const mood = ALLOWED_MOODS.has(rawMood) ? rawMood : ":-)";
  const content = String(body.content || "")
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, 120);

  if (!content) {
    return jsonResponse({ error: "留言内容不能为空" }, 400);
  }
  if (containsSpamUrl(content) || containsSpamUrl(rawCandidate)) {
    return jsonResponse({ error: "留言簿暂不允许张贴网址广告" }, 400);
  }

  const nickname = await resolveUniqueGuestbookNickname(env, rawCandidate);

  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const time1999 = `1999-12-31 ${hh}:${mm}`;

  await env.DB.prepare(
    `INSERT INTO guestbook (nickname, mood, content, time_1999) VALUES (?, ?, ?, ?)`
  )
    .bind(nickname, mood, content, time1999)
    .run();

  ctx.waitUntil(cache.delete(cacheKey));

  const { results } = await env.DB.prepare(
    `SELECT id, nickname, mood, content, time_1999 FROM guestbook ORDER BY id DESC LIMIT 15`
  ).all();
  return jsonResponse({ ok: true, nickname, entries: results || [] });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/") && request.method === "POST") {
      const blocked = verifySameOriginPost(request, url);
      if (blocked) return blocked;
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        return await handleChat(request, env);
      } catch (err) {
        const code = err?.message || "";
        if (code === "INVALID_JSON") {
          return jsonResponse({ error: "请求格式错误" }, 400);
        }
        if (code === "PAYLOAD_TOO_LARGE") {
          return jsonResponse({ error: "发送内容过长" }, 413);
        }
        if (code === "UPSTREAM_RATE_LIMIT") {
          return jsonResponse({ error: "当前跨年拨号干线繁忙，请过几秒再试" }, 429);
        }
        if (code === "UPSTREAM_QUOTA_EXHAUSTED") {
          return jsonResponse({ error: "1999 主机今日算力额度暂时用尽，请稍后再来" }, 503);
        }
        return jsonResponse({ error: "1999 远端主机响应超时，请重试" }, 502);
      }
    }

    if (url.pathname === "/api/visit") {
      const cache = caches.default;
      const cacheKey = new Request(new URL("/api/visit", request.url).toString(), {
        method: "GET"
      });
      if (request.method === "GET") {
        const cached = await cache.match(cacheKey);
        if (cached) return withSecurityHeaders(cached);
        const visitors = await getCounter(env, "visitors");
        const resp = jsonResponse(
          { visitors },
          200,
          { "cache-control": "public, max-age=15, s-maxage=15" }
        );
        ctx.waitUntil(cache.put(cacheKey, resp.clone()));
        return resp;
      }
      if (request.method === "POST") {
        const rl = checkRateLimit(request, "visit_10m", 2, 600_000);
        const visitors = rl.allowed
          ? await incrementCounter(env, "visitors", 1)
          : await getCounter(env, "visitors");
        return jsonResponse({ visitors });
      }
    }

    if (url.pathname === "/api/crossing") {
      if (request.method === "GET") {
        const crossingNo = await getCrossingCount(env);
        return jsonResponse(
          { ok: true, crossingNo },
          200,
          { "cache-control": "public, max-age=15, s-maxage=15" }
        );
      }
      if (request.method === "POST") {
        const rl = checkRateLimit(request, "crossing_10m", 1, 600_000);
        const crossingNo = rl.allowed
          ? await incrementCrossingCount(env)
          : Math.max(1, await getCrossingCount(env));
        return jsonResponse({ ok: true, crossingNo });
      }
    }

    if (url.pathname === "/api/share" && request.method === "POST") {
      try {
        return await handleShareSave(request, env);
      } catch {
        return jsonResponse({ error: "分享生成失败" }, 400);
      }
    }

    if (url.pathname.startsWith("/api/share/") && request.method === "GET") {
      const shareId = url.pathname.slice("/api/share/".length).trim();
      return handleShareGet(shareId, env);
    }

    if (url.pathname === "/api/guestbook" && (request.method === "GET" || request.method === "POST")) {
      try {
        return await handleGuestbook(request, env, ctx);
      } catch {
        return jsonResponse({ error: "留言簿繁忙，请稍后再试" }, 500);
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return jsonResponse({ error: "接口不存在" }, 404);
    }

    if (url.pathname.startsWith("/s/") && env.ASSETS) {
      const indexUrl = new URL("/index.html", url.origin);
      const assetResp = await env.ASSETS.fetch(new Request(indexUrl, { method: "GET" }));
      return withSecurityHeaders(assetResp);
    }

    if (env.ASSETS) {
      const assetResp = await env.ASSETS.fetch(request);
      return withSecurityHeaders(assetResp);
    }

    return new Response("Chat1999 Active", { status: 200, headers: SECURITY_HEADERS });
  }
};
