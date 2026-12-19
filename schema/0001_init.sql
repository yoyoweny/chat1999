-- Cloudflare D1 Schema for Chat1999
CREATE TABLE IF NOT EXISTS site_counters (
  key TEXT PRIMARY KEY,
  val INTEGER NOT NULL DEFAULT 1999
);

INSERT OR IGNORE INTO site_counters (key, val) VALUES ('visitors', 1999);
INSERT OR IGNORE INTO site_counters (key, val) VALUES ('messages', 1231);

CREATE TABLE IF NOT EXISTS shared_chats (
  id TEXT PRIMARY KEY,
  channel_id TEXT NOT NULL,
  line_mode TEXT NOT NULL,
  title TEXT NOT NULL,
  messages_json TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_shared_chats_created
  ON shared_chats (created_at DESC);

CREATE TABLE IF NOT EXISTS guestbook (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT NOT NULL,
  mood TEXT NOT NULL DEFAULT ':-)',
  content TEXT NOT NULL,
  time_1999 TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO guestbook (id, nickname, mood, content, time_1999) VALUES
  (1, '追风少年_99', '^_^', '终于用宿舍的56K小猫拨上来了！祝大家2000千禧年快乐，希望今晚零点电脑别中千年虫！', '1999-12-31 21:18'),
  (2, '水木过客', ':-)', '居然能在网页上直接和人工智能对话，二十一世纪的科技真让人期待啊。踩一脚留念！', '1999-12-31 22:05'),
  (3, 'BlueSky', '*_~', '外面音像店一直在放《我去2000年》，新世纪大家都要幸福啊！斑竹加油更新！', '1999-12-31 22:47');
