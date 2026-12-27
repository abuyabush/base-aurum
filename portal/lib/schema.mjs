// The database. Times are ISO text in UTC. Safe to run on every start.
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS members(
  id INTEGER PRIMARY KEY, type TEXT NOT NULL, name TEXT NOT NULL,
  contact TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '', about TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK(status IN('new','review','approved','declined','suspended')),
  source TEXT NOT NULL DEFAULT 'application', own INTEGER NOT NULL DEFAULT 0,
  profile TEXT NOT NULL DEFAULT '{}', submitted_at TEXT,
  created_at TEXT NOT NULL, approved_at TEXT, approved_by INTEGER);
CREATE INDEX IF NOT EXISTS members_type ON members(type,status);

CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE, name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN('admin','staff','member')),
  member_id INTEGER REFERENCES members(id), pass TEXT NOT NULL DEFAULT '',
  totp TEXT NOT NULL DEFAULT '', totp_on INTEGER NOT NULL DEFAULT 0, totp_last INTEGER NOT NULL DEFAULT 0,
  disabled INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, last_login TEXT,
  CHECK((role='member')=(member_id IS NOT NULL)));

CREATE TABLE IF NOT EXISTS sessions(
  hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), mfa INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL, seen_at TEXT NOT NULL, expires_at TEXT NOT NULL, ip TEXT, agent TEXT);
CREATE TABLE IF NOT EXISTS tokens(
  hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), expires_at TEXT NOT NULL, used_at TEXT);
CREATE TABLE IF NOT EXISTS attempts(key TEXT NOT NULL, at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS attempts_key ON attempts(key,at);

CREATE TABLE IF NOT EXISTS checks(
  member_id INTEGER NOT NULL REFERENCES members(id), key TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN('open','passed','na','failed')),
  note TEXT NOT NULL DEFAULT '', by_id INTEGER, at TEXT NOT NULL, PRIMARY KEY(member_id,key));

CREATE TABLE IF NOT EXISTS listings(
  id INTEGER PRIMARY KEY, member_id INTEGER NOT NULL REFERENCES members(id), kind TEXT NOT NULL,
  title TEXT NOT NULL, data TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'submitted' CHECK(status IN('submitted','open','closed')),
  summary TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS shares(
  listing_id INTEGER NOT NULL REFERENCES listings(id), member_id INTEGER NOT NULL REFERENCES members(id),
  status TEXT NOT NULL DEFAULT 'shared' CHECK(status IN('shared','interested','declined')),
  note TEXT NOT NULL DEFAULT '', by_id INTEGER, at TEXT NOT NULL, answered_at TEXT, PRIMARY KEY(listing_id,member_id));

CREATE TABLE IF NOT EXISTS deals(
  id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'discussion', owner_id INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS deal_members(
  deal_id INTEGER NOT NULL REFERENCES deals(id), member_id INTEGER NOT NULL REFERENCES members(id),
  label TEXT NOT NULL, consent INTEGER NOT NULL DEFAULT 0, consent_at TEXT, PRIMARY KEY(deal_id,member_id));
CREATE TABLE IF NOT EXISTS milestones(
  id INTEGER PRIMARY KEY, deal_id INTEGER NOT NULL REFERENCES deals(id), title TEXT NOT NULL,
  due TEXT, done_at TEXT, shared INTEGER NOT NULL DEFAULT 1);

CREATE TABLE IF NOT EXISTS jobs(
  id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
  client_id INTEGER NOT NULL REFERENCES members(id), site_id INTEGER REFERENCES members(id),
  stage TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS job_events(
  id INTEGER PRIMARY KEY, job_id INTEGER NOT NULL REFERENCES jobs(id), stage TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '', by_id INTEGER, at TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS documents(
  id INTEGER PRIMARY KEY, member_id INTEGER REFERENCES members(id), deal_id INTEGER REFERENCES deals(id),
  kind TEXT NOT NULL, name TEXT NOT NULL, file TEXT NOT NULL UNIQUE, mime TEXT NOT NULL, size INTEGER NOT NULL,
  sha256 TEXT NOT NULL, expires TEXT,
  status TEXT NOT NULL DEFAULT 'received' CHECK(status IN('received','accepted','rejected')),
  shared INTEGER NOT NULL DEFAULT 0, by_id INTEGER, at TEXT NOT NULL,
  CHECK((member_id IS NULL)<>(deal_id IS NULL)));

CREATE TABLE IF NOT EXISTS notes(
  id INTEGER PRIMARY KEY, member_id INTEGER REFERENCES members(id), deal_id INTEGER REFERENCES deals(id),
  body TEXT NOT NULL, shared INTEGER NOT NULL DEFAULT 0, by_id INTEGER, at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS messages(
  id INTEGER PRIMARY KEY, member_id INTEGER NOT NULL REFERENCES members(id), staff INTEGER NOT NULL,
  by_id INTEGER, body TEXT NOT NULL, at TEXT NOT NULL, read_at TEXT);
CREATE TABLE IF NOT EXISTS notices(
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), text TEXT NOT NULL,
  href TEXT NOT NULL, at TEXT NOT NULL, read_at TEXT);
CREATE TABLE IF NOT EXISTS outbox(
  id INTEGER PRIMARY KEY, recipient TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL,
  at TEXT NOT NULL, sent_at TEXT, error TEXT NOT NULL DEFAULT '');

-- Visits to the website ('site') and here ('portal'), for Admin > Insights.
CREATE TABLE IF NOT EXISTS visits(
  id TEXT PRIMARY KEY, app TEXT NOT NULL CHECK(app IN('site','portal')), at TEXT NOT NULL, last_at TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '', device TEXT NOT NULL DEFAULT '',
  member_id INTEGER REFERENCES members(id));
CREATE INDEX IF NOT EXISTS visits_at ON visits(app,at);
CREATE TABLE IF NOT EXISTS events(
  id INTEGER PRIMARY KEY, visit TEXT NOT NULL REFERENCES visits(id) ON DELETE CASCADE, at TEXT NOT NULL,
  kind TEXT NOT NULL, path TEXT NOT NULL, label TEXT NOT NULL DEFAULT '', value INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS events_visit ON events(visit,kind);
CREATE TABLE IF NOT EXISTS feedback(
  id INTEGER PRIMARY KEY, at TEXT NOT NULL, app TEXT NOT NULL, path TEXT NOT NULL,
  score INTEGER NOT NULL CHECK(score BETWEEN 1 AND 5), found TEXT NOT NULL DEFAULT '', comment TEXT NOT NULL DEFAULT '',
  device TEXT NOT NULL DEFAULT '', member_id INTEGER REFERENCES members(id));

CREATE TABLE IF NOT EXISTS audit(
  id INTEGER PRIMARY KEY, at TEXT NOT NULL, user_id INTEGER, actor TEXT NOT NULL,
  action TEXT NOT NULL, target TEXT NOT NULL DEFAULT '', detail TEXT NOT NULL DEFAULT '', ip TEXT NOT NULL DEFAULT '');
CREATE INDEX IF NOT EXISTS audit_target ON audit(target);
CREATE TRIGGER IF NOT EXISTS audit_no_update BEFORE UPDATE ON audit BEGIN SELECT RAISE(ABORT,'The activity record cannot be changed'); END;
CREATE TRIGGER IF NOT EXISTS audit_no_delete BEFORE DELETE ON audit BEGIN SELECT RAISE(ABORT,'The activity record cannot be deleted'); END;
`;
