"""Kapitel 14: der API-Schnitt einer Hexsphere-Welt.

Lauffähige Skizze mit FastAPI und Pydantic. Die Welt ist hier ein
Mock im Speicher; in echt stünde dahinter die Datenbank aus
Beispiel_01_schema.sql.

Voraussetzungen: pip install fastapi uvicorn
Starten:         uvicorn Beispiel_03_api_fastapi:app --reload
Dann z. B.:      curl http://127.0.0.1:8000/api/welt/meta
"""

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Hexsphere-API")


class WeltMeta(BaseModel):
    t_zahl: int        # T aus GP(m,n), siehe Kapitel 11
    feldzahl: int      # immer 10 * T + 2
    chunk_anzahl: int
    version: int       # zählt bei jeder Weltänderung hoch


class Zug(BaseModel):
    spieler_id: int
    einheit_id: int
    ziel_zelle: int    # Integer-Index der Zielzelle


class ZugErgebnis(BaseModel):
    angenommen: bool
    grund: str | None = None
    neue_version: int


class MockWelt:
    """Platzhalter für die echte Spielwelt mit Datenbank."""

    def __init__(self) -> None:
        self.version: int = 1
        self.einheiten: dict[int, int] = {1: 0}   # Einheit 1 auf Zelle 0

    def verbuche(self, zug: Zug) -> ZugErgebnis:
        if zug.einheit_id not in self.einheiten:
            return ZugErgebnis(angenommen=False, grund="Einheit unbekannt",
                               neue_version=self.version)
        # Der Server prüft jeden Zug selbst nach: Reichweite, Besitz,
        # Regeln. Dem Client wird nie geglaubt.
        self.einheiten[zug.einheit_id] = zug.ziel_zelle
        self.version += 1
        return ZugErgebnis(angenommen=True, neue_version=self.version)


welt = MockWelt()


@app.get("/api/welt/meta")
async def welt_meta() -> WeltMeta:
    return WeltMeta(t_zahl=1024, feldzahl=10242,
                    chunk_anzahl=20, version=welt.version)


@app.post("/api/zuege")
async def zug_einreichen(zug: Zug) -> ZugErgebnis:
    return welt.verbuche(zug)
