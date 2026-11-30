"""
Met à jour le tableau de synthèse E5 (modèle officiel) et en tire le PDF et l'aperçu PNG.

    python tools/tableau_synthese.py

- docs/tableau-de-synthese-e5.xlsx : modèle officiel, cellules remplies ci-dessous
- public/docs/tableau-de-synthese-e5.pdf / .png : rendus avec Microsoft Edge (sans fenêtre)

Les noms des clients ne figurent pas : accord de confidentialité.
Les périodes (JJ/MM/AA) et le n° de candidat sont laissés vides pour la version en ligne.
"""
import html
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
XLSX = ROOT / "docs" / "tableau-de-synthese-e5.xlsx"
PDF = ROOT / "public" / "docs" / "tableau-de-synthese-e5.pdf"
PNG = ROOT / "public" / "docs" / "tableau-de-synthese-e5.png"

CENTRE = "Ingetis Paris (école supérieure d'informatique, Paris 5e)"
URL = "https://innovative-auroora-myluis-eaa5996e.koyeb.app"
PERIODE = ""  # format officiel : JJ/MM/AA au JJ/MM/AA

# Colonnes du bloc 1 : C=B1.1 D=B1.2 E=B1.3 F=B1.4 G=B1.5 H=B1.6
COLS = {"B1.1": "C", "B1.2": "D", "B1.3": "E", "B1.4": "F", "B1.5": "G", "B1.6": "H"}

SECTIONS = {
    # première ligne utilisable, nombre de lignes disponibles
    "formation": (9, 10),
    "annee1": (20, 7),
    "annee2": (28, 7),
}

REALISATIONS = {
    "formation": [
        ("Veille technologique : le Wi-Fi 7 (IEEE 802.11be)", ["B1.6"]),
        ("Portfolio BTS SIO : serveur Go, HTTPS forcé, déploiement continu sur Koyeb", ["B1.3", "B1.5", "B1.6"]),
        ("Miroir public de distributions Linux (mirror.bakertelekom.fr, Debian, rsync)", ["B1.1", "B1.5"]),
        ("Serveur dédié Proxmox VE : virtualisation KVM/LXC, sauvegardes planifiées", ["B1.1", "B1.5"]),
        ("Portugal Towers et CellularFR : cartographie des réseaux mobiles 4G/5G", ["B1.3", "B1.5"]),
        ("Pilote SmartThings Edge pour la téléinformation Linky (Lua, GitHub)", ["B1.5", "B1.6"]),
    ],
    "annee1": [
        ("Support N1/N2 et infogérance des clients : tickets, Microsoft 365, Jamf – BoucheCousue", ["B1.1", "B1.2"]),
        ("Installation de switchs PoE et de bornes Wi-Fi Meraki / UniFi : VLAN, réseau invité isolé – BoucheCousue", ["B1.1", "B1.5"]),
        ("Téléphonie sur IP et salles de visioconférence – BoucheCousue", ["B1.2", "B1.5"]),
        ("Sûreté IP : caméras, interphones 2N, alarmes Ajax – BoucheCousue", ["B1.1", "B1.5"]),
    ],
    "annee2": [
        ("Réseau LAN et Wi-Fi haute densité du nouveau siège social d'un client (11 000 m², 9 étages, ~900 postes) – BoucheCousue", ["B1.4", "B1.5"]),
        ("Liaison L3 inter-sites à 100 Gb/s sur fibre dédiée (Paris – Montreuil) – BoucheCousue", ["B1.4", "B1.5"]),
        ("Audits Wi-Fi sur site : sonde radio, cartes de couverture, plan de fréquences – BoucheCousue", ["B1.1", "B1.2"]),
        ("Réseaux de coworkings : Wi-Fi haute densité et cloisonnement entre entreprises – BoucheCousue", ["B1.1", "B1.5"]),
        ("Câblage et mise en service de liens FTTO/FTTH avec les opérateurs IELO et Appliwave, secours 4G/5G – BoucheCousue", ["B1.1", "B1.5"]),
        ("Support N2 réseau et correction des stratégies Intune de Windows Update – BoucheCousue", ["B1.1", "B1.2"]),
    ],
}


def update_xlsx():
    wb = openpyxl.load_workbook(XLSX)
    ws = wb.worksheets[0]
    ws["A4"] = f"Centre de formation : {CENTRE}"
    ws["A5"] = f"Adresse URL du portfolio : {URL}"
    for key, (first, count) in SECTIONS.items():
        items = REALISATIONS[key]
        if len(items) > count:
            sys.exit(f"Trop de réalisations pour la section {key} ({len(items)} > {count})")
        for r in range(first, first + count):
            for col in "ABCDEFGH":
                ws[f"{col}{r}"] = None
        for i, (titre, comps) in enumerate(items):
            r = first + i
            ws[f"A{r}"] = titre
            ws[f"B{r}"] = PERIODE or None
            for c in comps:
                ws[f"{COLS[c]}{r}"] = "X"
    wb.save(XLSX)
    return ws


def build_html(ws):
    e = lambda v: html.escape(str(v or "").replace("’", "'"))
    heads = [ws[f"{c}6"].value for c in "CDEFGH"]
    details = [ws[f"{c}7"].value for c in "CDEFGH"]

    def rows(key):
        first, count = SECTIONS[key]
        out = []
        for r in range(first, first + count):
            cells = "".join(f'<td class="x">{e(ws[f"{c}{r}"].value)}</td>' for c in "CDEFGH")
            out.append(f'<tr class="row"><td class="title">{e(ws[f"A{r}"].value)}</td><td>{e(ws[f"B{r}"].value)}</td>{cells}</tr>')
        return "".join(out)

    section = lambda label: f'<tr class="section"><td colspan="8">{e(label)}</td></tr>'
    return f"""<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><style>
@page {{ size: A4 portrait; margin: 7mm 8mm; }}
* {{ box-sizing: border-box; }}
body {{ margin: 0; font-family: Arial, Helvetica, sans-serif; color: #000; background: #fff; }}
@media screen {{ body {{ padding: 10mm; width: 210mm; }} }}
.top {{ display: flex; justify-content: space-between; font-weight: bold; font-size: 11pt; margin-bottom: 4pt; }}
h1 {{ text-align: center; font-size: 11pt; margin: 0 0 6pt; }}
table {{ width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 7pt; }}
td, th {{ border: 0.6pt solid #000; padding: 2pt 3pt; vertical-align: middle; }}
.id td {{ height: 18pt; font-weight: bold; font-size: 9pt; }}
.h1 th {{ height: 42pt; font-size: 7pt; }}
.h2 th {{ height: 168pt; font-weight: normal; overflow: hidden; }}
.v {{ writing-mode: vertical-rl; transform: rotate(180deg); white-space: pre-line; font-size: 5pt; line-height: 1.2; margin: auto; height: 162pt; text-align: left; }}
.vb {{ writing-mode: vertical-rl; transform: rotate(180deg); font-weight: bold; margin: auto; }}
.diag {{ position: relative; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cline x1='0' y1='0' x2='100' y2='100' stroke='black' stroke-width='0.6' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E") no-repeat center / 100% 100%; }}
.diag .a {{ position: absolute; top: 30%; left: 18%; font-style: italic; font-weight: bold; }}
.diag .b {{ position: absolute; bottom: 8%; left: 6%; right: 30%; text-align: center; font-style: italic; font-weight: bold; }}
.section td {{ text-align: center; font-weight: bold; font-size: 7.5pt; height: 11pt; }}
.row td {{ height: 15pt; padding-top: 1pt; padding-bottom: 1pt; }}
.title {{ font-weight: bold; font-size: 6.3pt; line-height: 1.15; }}
.x {{ text-align: center; }}
</style></head><body>
<div class="top"><span>BTS SERVICES INFORMATIQUES AUX ORGANISATIONS</span><span>{e(ws["G1"].value)}</span></div>
<h1>{e(ws["A2"].value)}</h1>
<table>
<colgroup><col style="width:34%"><col style="width:7%">{"<col>" * 6}</colgroup>
<tr class="id"><td colspan="5">{e(ws["A3"].value)}</td><td colspan="3">{e(ws["F3"].value)}</td></tr>
<tr class="id"><td colspan="5">{e(ws["A4"].value)}</td><td colspan="3">Option : &nbsp;&nbsp; {e(ws["G4"].value)} &nbsp;&nbsp; {e(ws["H4"].value)}</td></tr>
<tr class="id"><td colspan="8">{e(ws["A5"].value)}</td></tr>
<tr class="h1"><th rowspan="2" class="diag"><span class="a">Compétences mises en œuvre</span><span class="b">Réalisations professionnelles<br>(intitulé et liste des documents et productions associés)</span></th>
<th rowspan="2"><div class="vb">Période (sous la forme du JJ/MM/AA au JJ/MM/AA)</div></th>
{"".join(f"<th>{e(h)}</th>" for h in heads)}</tr>
<tr class="h2">{"".join(f'<th><div class="v">{e(d)}</div></th>' for d in details)}</tr>
{section("Réalisation en cours de formation")}{rows("formation")}
{section(ws["A19"].value)}{rows("annee1")}
{section(ws["A27"].value)}{rows("annee2")}
</table></body></html>"""


def find_edge():
    for p in (r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
              shutil.which("msedge") or ""):
        if p and os.path.exists(p):
            return p
    sys.exit("Microsoft Edge introuvable : impossible de générer le PDF.")


def render(page_html):
    edge = find_edge()
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "tableau.html"
        src.write_text(page_html, encoding="utf-8")
        profile = Path(tmp) / "profile"
        base = [edge, "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={profile}"]
        subprocess.run(base + ["--no-pdf-header-footer", f"--print-to-pdf={PDF}", src.as_uri()], check=True, timeout=120)
        subprocess.run(base + ["--hide-scrollbars", "--window-size=794,1215", "--force-device-scale-factor=2",
                               f"--screenshot={PNG}", src.as_uri()], check=True, timeout=120)


if __name__ == "__main__":
    ws = update_xlsx()
    render(build_html(ws))
    print(f"OK : {XLSX.name}, {PDF.name}, {PNG.name}")
