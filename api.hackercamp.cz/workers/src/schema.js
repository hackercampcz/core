/**
 * CampDO SQLite schema — the versioned migration list applied idempotently on
 * object start (MIGRATION-DESIGN.md §2.1/§5, HANDOVER-P2.md inc 1). The
 * platform migration tag stays `campdo-v1`; THIS runner owns schema
 * versioning inside the object (design §5: "schemas are code").
 *
 * Column naming rule (HANDOVER-P2.md §2): a column keeps the DynamoDB
 * attribute name the writers use, except where the design sketch renames it
 * to snake_case (`firstTime` → `first_time`, `approvedBy` → `approved_by`,
 * `ticketType` → `ticket_type`, trash `deleted` → `deleted_at`). The importer
 * maps export rows onto these columns 1:1 plus that small rename table, so
 * export drift stays visible instead of being absorbed by a transform.
 *
 * Key strategy for `registrations`/`volunteer_registrations` — the trash merge
 * (D5) makes a plain `(email)` primary key lossy: `moveToTrash` copies the row
 * out and `POST /v2/registration` never checks the trash, so a trashed-then-
 * re-registered person legitimately holds TWO rows for `(email, year)` — one
 * deleted, one live. Two partial unique indexes carry the identity instead:
 *
 *   - live rows: unique on `email` WHERE `deleted_at IS NULL` — this IS the
 *     design's `(year, email)` one-registration-per-person invariant
 *     (MIGRATION-DESIGN.md §2.1), enforced by the database itself;
 *   - trashed rows: unique on `(email, deleted_at)` — exactly how the old
 *     `trash` table keyed them (one trash row per email-year, overwritten on
 *     a second trash generation).
 *
 * Reads filter `WHERE deleted_at IS NULL` (D5), so history never surfaces.
 */
export const MIGRATIONS = [
  {
    version: 1,
    sql: `
CREATE TABLE registrations (
  email TEXT NOT NULL,
  year INTEGER NOT NULL,
  id TEXT,
  first_time INTEGER,
  referral TEXT,
  approved TEXT,
  approved_by TEXT,
  ticket_type TEXT,
  invoice_id INTEGER,
  invoiced TEXT,
  invoiceUrl TEXT,
  paid TEXT,
  cancelled TEXT,
  deleted_at TEXT,
  deletedBy TEXT,
  timestamp TEXT,
  firstName TEXT,
  lastName TEXT,
  phone TEXT,
  company TEXT,
  patronAllowance TEXT,
  invRecipient TEXT,
  invName TEXT,
  invAddress TEXT,
  invAddressZip TEXT,
  invAddressCity TEXT,
  invRegNo TEXT,
  invVatNo TEXT,
  invText TEXT,
  invEmail TEXT,
  invRecipientFirstname TEXT,
  invRecipientLastname TEXT,
  invRecipientEmail TEXT,
  invRecipientPhone TEXT,
  stayTime TEXT,
  stayTimeCustom TEXT,
  volunteerArrivalDay TEXT,
  volunteerInfoDeskAndRegistration TEXT,
  volunteerBar TEXT,
  volunteerConstruction TEXT,
  volunteerDriver TEXT,
  volunteerSport TEXT,
  housing TEXT,
  travel TEXT,
  "t-shirt" TEXT,
  "t-shirt-size" TEXT,
  activity TEXT,
  activityCrew TEXT,
  activityPlace TEXT,
  plusFirstName TEXT,
  plusLastName TEXT,
  plusEmail TEXT,
  plusPhone TEXT,
  plusCompany TEXT,
  plusReason TEXT,
  slackID TEXT,
  image TEXT,
  edited TEXT,
  editedBy TEXT,
  programEdited TEXT,
  ticketPrice INTEGER
);

-- registrations-by-id GSI (KEYS_ONLY on id): every writer's id is a fresh
-- UUID (or the edit-URL id), so id is unique; NULL ids (the legacy admin
-- "add" path) stay allowed — SQLite unique indexes admit multiple NULLs.
CREATE UNIQUE INDEX registrations_id ON registrations(id);

-- registrations-by-invoice-id GSI: NOT unique — the Fakturoid webhook queries
-- this GSI and loops the results (one invoice can cover several
-- registrations). Code is the source of truth (HANDOVER-P2.md §6).
CREATE INDEX registrations_invoice_id ON registrations(invoice_id);

-- The (year, email) invariant, DB-level: one live row per email per camp.
CREATE UNIQUE INDEX registrations_email_live ON registrations(email) WHERE deleted_at IS NULL;
-- Trash generations: one row per (email, deleted), as the trash table keyed.
CREATE UNIQUE INDEX registrations_email_trashed ON registrations(email, deleted_at) WHERE deleted_at IS NOT NULL;

-- The waiting-room query the admin surface needs at P6 (WHERE on
-- first_time/approved/referral over live rows).
CREATE INDEX registrations_waiting_room ON registrations(first_time, approved, referral) WHERE deleted_at IS NULL;

CREATE TABLE volunteer_registrations (
  email TEXT NOT NULL,
  year INTEGER NOT NULL,
  id TEXT,
  first_time INTEGER,
  referral TEXT,
  approved TEXT,
  approved_by TEXT,
  ticket_type TEXT,
  paid TEXT,
  deleted_at TEXT,
  deletedBy TEXT,
  timestamp TEXT,
  firstName TEXT,
  lastName TEXT,
  phone TEXT,
  company TEXT,
  stayTime TEXT,
  stayTimeCustom TEXT,
  volunteerArrivalDay TEXT,
  volunteerInfoDeskAndRegistration TEXT,
  volunteerBar TEXT,
  volunteerConstruction TEXT,
  volunteerDriver TEXT,
  volunteerSport TEXT,
  housing TEXT,
  travel TEXT,
  "t-shirt" TEXT,
  "t-shirt-size" TEXT,
  activity TEXT,
  activityCrew TEXT,
  activityPlace TEXT,
  slackID TEXT,
  image TEXT,
  edited TEXT,
  editedBy TEXT,
  programEdited TEXT,
  ticketPrice INTEGER
);

-- Volunteers never reach an invoice (design §3.1c): no invoice columns, no
-- cancelled. Same key strategy as registrations.
CREATE UNIQUE INDEX volunteer_registrations_id ON volunteer_registrations(id);
CREATE UNIQUE INDEX volunteer_registrations_email_live ON volunteer_registrations(email) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX volunteer_registrations_email_trashed ON volunteer_registrations(email, deleted_at) WHERE deleted_at IS NOT NULL;

CREATE TABLE attendees (
  slackID TEXT NOT NULL,
  year INTEGER NOT NULL,
  email TEXT,
  name TEXT,
  image TEXT,
  slug TEXT,
  housing TEXT,
  housingPlacement TEXT,
  stayTimeCustom TEXT,
  phone TEXT,
  invoice_id INTEGER,
  invoiced TEXT,
  invoiceUrl TEXT,
  paid TEXT,
  company TEXT,
  ticketType TEXT,
  ticketPrice INTEGER,
  travel TEXT,
  note TEXT,
  checkIn TEXT,
  checkInBy TEXT,
  checkInNote TEXT,
  checkout TEXT,
  checkOutBy TEXT,
  checkOutNote TEXT,
  checkOutPaid TEXT,
  checkOutTotal TEXT,
  transferred TEXT,
  transferredBy TEXT,
  isHeartCore INTEGER,
  -- L of M on the wire; stored as TEXT holding JSON (the D1 profile store's
  -- extended/metadata columns make the same call, design §2.2).
  nfcTronData TEXT,
  -- M { channel, ts } on the wire; stored as TEXT holding JSON.
  announcement TEXT,
  edited TEXT,
  editedBy TEXT,
  PRIMARY KEY (slackID, year)
);

-- attendees-by-email GSI (KEYS_ONLY on email + year). Unique per
-- HANDOVER-P2.md §3 inc 1.3; the inc 3 export counts duplicate (email, year)
-- pairs BEFORE import so real data can challenge the assumption loudly
-- instead of mid-import.
CREATE UNIQUE INDEX attendees_email_year ON attendees(email, year);

-- Full-text search over the camp's people (D10 — replaces Algolia). Standalone
-- virtual table (external-content can't span two source tables); the importer
-- and, from P3, every live write path maintain it INSIDE the same transaction
-- as the data write, so search is strongly consistent. kind is
-- registration | volunteer | attendee; key is the email (registrations,
-- volunteers) or the slackID (attendees).
CREATE VIRTUAL TABLE search_index USING fts5(
  kind UNINDEXED,
  key UNINDEXED,
  year UNINDEXED,
  email,
  name,
  company
);
`
  }
];

/**
 * Applies the pending migrations in order, idempotently. Each migration is
 * one `sql.exec` call — one implicit transaction — with the version bump as
 * its last statement, so a failed migration leaves the version unchanged and
 * a re-run converges. `sql` is the DO's `state.storage.sql` (synchronous).
 * @param {{ exec: (sql: string) => { toArray: () => Record<string, unknown>[] } }} sql
 * @returns {number} the current schema version after applying
 */
export function applyMigrations(sql) {
  sql.exec(`CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL)`);
  if (sql.exec(`SELECT version FROM schema_version`).toArray().length === 0) {
    sql.exec(`INSERT INTO schema_version (version) VALUES (0)`);
  }
  const current = sql.exec(`SELECT version FROM schema_version`).toArray()[0].version;
  for (const migration of MIGRATIONS) {
    if (migration.version <= current) continue;
    sql.exec(`${migration.sql}\nUPDATE schema_version SET version = ${migration.version};`);
  }
  return sql.exec(`SELECT version FROM schema_version`).toArray()[0].version;
}
