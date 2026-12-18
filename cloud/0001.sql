-- Dedicated database for one workshop. No participant names or case notes.
CREATE TABLE IF NOT EXISTS members (
  account TEXT PRIMARY KEY NOT NULL,
  seat TEXT NOT NULL UNIQUE DEFAULT (lower(hex(randomblob(16)))),
  role TEXT NOT NULL CHECK(role IN ('member','steward')),
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1))
);
CREATE TABLE IF NOT EXISTS equipment (
  id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('review','ready','loaned','withdrawn')),
  borrower TEXT REFERENCES members(seat),
  rev INTEGER NOT NULL CHECK(rev>0),
  CHECK ((state='loaned')=(borrower IS NOT NULL))
);
CREATE TABLE IF NOT EXISTS decisions (
  op TEXT PRIMARY KEY NOT NULL,
  seat TEXT NOT NULL REFERENCES members(seat),
  asset TEXT NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('register','pass','repair','loan','return','withdraw')),
  base INTEGER NOT NULL,
  kind TEXT NOT NULL,
  decided TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(asset,base)
);
-- The guarded insert and its inventory change are one SQLite statement.
CREATE TRIGGER IF NOT EXISTS apply_decision AFTER INSERT ON decisions
BEGIN
  INSERT INTO equipment (id,kind,state,rev)
    SELECT NEW.asset,NEW.kind,'review',1 WHERE NEW.action='register';
  UPDATE equipment SET
    state=CASE NEW.action WHEN 'pass' THEN 'ready' WHEN 'loan' THEN 'loaned'
      WHEN 'withdraw' THEN 'withdrawn' ELSE 'review' END,
    borrower=CASE WHEN NEW.action='loan' THEN NEW.seat ELSE NULL END,
    rev=rev+1
    WHERE id=NEW.asset AND NEW.action!='register' AND rev=NEW.base;
END;
