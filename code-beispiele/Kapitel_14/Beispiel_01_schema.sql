-- Kapitel 14: das relationale Schema einer Hexsphere-Welt
-- Statischer Zustand pro Zelle plus Spieler und Einheiten.
-- Läuft so in PostgreSQL und SQLite (SMALLINT wird dort zu INTEGER).

CREATE TABLE players (
  id     INTEGER PRIMARY KEY,
  name   VARCHAR(40) NOT NULL
);

CREATE TABLE cells (
  id        INTEGER PRIMARY KEY,             -- 0 bis 10T+1
  chunk_id  SMALLINT NOT NULL,               -- fest, aus der Topologie
  terrain   SMALLINT NOT NULL,               -- Schlüssel in terrain.json
  besitzer  INTEGER REFERENCES players(id),  -- NULL: herrenlos
  gebaeude  SMALLINT                         -- NULL: unbebaut
);
CREATE INDEX idx_chunk    ON cells(chunk_id);
CREATE INDEX idx_besitzer ON cells(besitzer);

CREATE TABLE units (
  id         INTEGER PRIMARY KEY,
  spieler_id INTEGER NOT NULL REFERENCES players(id),
  zelle_id   INTEGER NOT NULL REFERENCES cells(id),
  typ        SMALLINT NOT NULL                -- Schlüssel in einheiten.json
);

-- Die Topologie (Nachbarlisten, Positionen) liegt bewusst NICHT in der
-- Datenbank: Sie ist konstant, wird einmal generiert und als Binärdatei
-- ausgeliefert (Kapitel 14).
