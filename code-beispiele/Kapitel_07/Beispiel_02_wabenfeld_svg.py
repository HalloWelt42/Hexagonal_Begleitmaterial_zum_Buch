"""Kapitel 7: ein Wabenfeld als SVG-Datei schreiben.

Reines Python ohne Abhängigkeiten. Erzeugt wabenfeld.svg im aktuellen
Verzeichnis; die Datei lässt sich in jedem Browser öffnen.

Ausführen: python Beispiel_02_wabenfeld_svg.py
"""

import math

WURZEL3 = math.sqrt(3)


def hex_zu_pixel(q: int, r: int, groesse: float) -> tuple[float, float]:
    x = groesse * WURZEL3 * (q + r / 2)
    y = groesse * 1.5 * r
    return x, y


def hex_ecken(x: float, y: float,
              groesse: float) -> list[tuple[float, float]]:
    ecken = []
    for i in range(6):
        winkel = math.radians(60 * i + 30)
        ecken.append((x + groesse * math.cos(winkel),
                      y + groesse * math.sin(winkel)))
    return ecken


def scheibe_als_svg(radius: int, groesse: float = 24.0) -> str:
    rand = groesse * WURZEL3 * (radius + 1)
    teile = [f'<svg xmlns="http://www.w3.org/2000/svg" '
             f'viewBox="{-rand} {-rand} {2 * rand} {2 * rand}">']
    for q in range(-radius, radius + 1):
        r_min = max(-radius, -q - radius)
        r_max = min(radius, -q + radius)
        for r in range(r_min, r_max + 1):
            x, y = hex_zu_pixel(q, r, groesse)
            punkte = " ".join(f"{px:.2f},{py:.2f}"
                              for px, py in hex_ecken(x, y, groesse))
            teile.append(f'<polygon points="{punkte}" '
                         f'fill="#fbf3e2" stroke="#8c7a5b"/>')
    teile.append("</svg>")
    return "\n".join(teile)


def main() -> None:
    radius = 5
    svg = scheibe_als_svg(radius=radius)
    with open("wabenfeld.svg", "w", encoding="utf-8") as datei:
        datei.write(svg)
    erwartet = 1 + 3 * radius * (radius + 1)
    print(f"wabenfeld.svg geschrieben: Scheibe mit Radius {radius}, "
          f"{erwartet} Zellen.")


if __name__ == "__main__":
    main()
