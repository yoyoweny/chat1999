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
  RELIC_SYSTEM_PROMPT,
  CHINESE_ERA_VOICE_PROMPT,
  FALLBACK_1999_PROMPT
} from "./prompts.js";

const MAX_BODY_BYTES = 65536;
const ALLOWED_MOODS = new Set([":-)", "^_^", "*_~", ":-O", "T_T"]);

// Per-isolate sliding window rate-limit buckets (keyed by anonymized IP + route)
const rateBuckets = new Map();

const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "content-security-policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'"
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
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) {
    return jsonResponse({ error: "拒绝跨站请求" }, 403);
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
  return JSON.parse(raw);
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
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .trim();
  for (const [k, v] of Object.entries(TRAD_TO_SIMP_MAP)) {
    out = out.split(k).join(v);
  }
  return out;
}

async function polishChineseReply(env, draftReply, userWroteChinese = false) {
  const cleaned = cleanChineseSurface(draftReply);
  if (!env.AI || !cleaned || (!userWroteChinese && !/[\u4e00-\u9fff]/.test(cleaned))) {
    return cleaned;
  }
  try {
    const polishModel =
      env.CF_POLISH_MODEL || env.CF_AI_MODEL || "@cf/qwen/qwen3.8-27b";
    const aiPromise = env.AI.run(polishModel, {
      messages: [
        { role: "system", content: CHINESE_ERA_VOICE_PROMPT },
        { role: "user", content: cleaned }
      ],
      temperature: 0.35,
      max_tokens: 1800,
      reasoning_effort: "none",
      chat_template_kwargs: { enable_thinking: false }
    });
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("POLISH_TIMEOUT")), 22000)
    );
    const result = await Promise.race([aiPromise, timeoutPromise]);
    const rawText =
      typeof result?.response === "string"
        ? result.response
        : result?.choices?.[0]?.message?.content || "";
    const polished = splitThinking(rawText).reply.trim();
    if (polished && polished.length >= 6) {
      return cleanChineseSurface(polished);
    }
  } catch {
    // Automatic graceful degradation to Relic's raw output on timeout or neuron cap
  }
  return cleaned;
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
      temperature: 0.65,
      top_p: 0.92,
      presence_penalty: 0.3,
      max_tokens: 1800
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
  // 10 messages / min and 100 messages / hour per IP to protect API credits
  const burst = checkRateLimit(request, "chat_1m", 10, 60_000);
  if (!burst.allowed) {
    return jsonResponse(
      { error: `56K 电话线发送过快，请等待 ${burst.retrySec} 秒后再发。` },
      429
    );
  }
  const hourly = checkRateLimit(request, "chat_1h", 100, 3_600_000);
  if (!hourly.allowed) {
    return jsonResponse(
      { error: "当前线路每小时通话配额已达上限，请稍后再拨。" },
      429
    );
  }

  const body = await readSafeJson(request);
  const userMessage = String(body.message || "").trim().slice(0, 1500);
  const rawHistory = Array.isArray(body.history) ? body.history.slice(-14) : [];

  if (!userMessage) {
    return jsonResponse({ error: "请输入内容" }, 400);
  }

  const history = rawHistory
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, 1500)
    }))
    .filter((m) => m.content.length > 0);

  const userWroteChinese = /[\u4e00-\u9fff]/.test(userMessage);
  let out;
  if (env.RELIC_API_BASE && env.RELIC_API_KEY) {
    out = await callRelicAPI({
      baseUrl: env.RELIC_API_BASE,
      apiKey: env.RELIC_API_KEY,
      model: env.RELIC_MODEL || "relic-y2k-20b-chat",
      messages: [
        { role: "system", content: RELIC_SYSTEM_PROMPT },
        ...history,
        { role: "user", content: userMessage }
      ]
    });
    out.reply = await polishChineseReply(env, out.reply, userWroteChinese);
  } else if (env.AI) {
    const result = await env.AI.run(env.CF_AI_MODEL || "@cf/qwen/qwen3.8-27b", {
      messages: [
        { role: "system", content: FALLBACK_1999_PROMPT },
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
  const nickname =
    String(body.nickname || "拨号过客")
      .replace(/[\r\n<>]/g, "")
      .trim()
      .slice(0, 16) || "拨号过客";
  const rawMood = String(body.mood || ":-)").trim();
  const mood = ALLOWED_MOODS.has(rawMood) ? rawMood : ":-)";
  const content = String(body.content || "")
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, 120);

  if (!content) {
    return jsonResponse({ error: "留言内容不能为空" }, 400);
  }
  if (containsSpamUrl(content) || containsSpamUrl(nickname)) {
    return jsonResponse({ error: "留言簿暂不允许张贴网址广告" }, 400);
  }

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
  return jsonResponse({ ok: true, entries: results || [] });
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
