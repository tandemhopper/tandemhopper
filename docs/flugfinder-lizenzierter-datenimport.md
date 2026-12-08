# Flugfinder – lizenzierte Datenanbindung (09.12.2026)

## Warum wir nicht einfach weitere Routen „scrapen“

Der öffentlich sichtbare Flugfinder enthält derzeit 1.045 gerichtete Streckeneinträge und bildet sechs Airlines teilweise ab. Für Wizz Air, Eurowings, Vueling und Transavia fehlen weitgehend (a) eine vollständige Airline→Direktflug-Streckenliste, (b) datumsbezogene Flugtage, (c) verlässliche Saisonfenster und (d) die Freigabe zur Weiterveröffentlichung von Daten eines Providers.

Eine Routen-API beweist allein weder einen **Nonstopflug** (im Unterschied zu Flügen mit Stopps oder Umstieg) noch eine Buchungsmöglichkeit an einem konkreten Reisetag. Die Quellen dürfen nicht miteinander verwechselt werden.

## Kandidat: Aviation Edge

- https://aviation-edge.com/flight-data/ – Routes API `/v2/public/routes?key=...&airlineIata=...&limit=1000&offset=0` liefert allgemeine Routeneinträge, ohne garantierte Betriebstage.
- https://aviation-edge.com/developers/ – Future Schedules ist ein **separates** Datenprodukt. Beispiel: `/v2/public/flightsFuture?key=...&type=departure&iataCode=AGP&date=YYYY-MM-DD`. Das ist erst ab einem datumsspezifischen Anfragefenster sinnvoll und nicht automatisch eine verbindliche Buchbarkeit.
- Die Preis-/Nutzungsstufe und insbesondere die Lizenz für **öffentliche Anzeige, Ableitungen, Zwischenspeicherung und Weitergabe** müssen vor dem produktiven Einsatz schriftlich bestätigt werden. Ein API-Schlüssel allein bestätigt diese Rechte nicht.

Der Import über `scripts/discover-licensed-airline-routes.mjs` unterstützt:

| Anzeigename | angefragte IATA-Codes |
| --- | --- |
| Wizz Air | W6, W4, W9 |
| Eurowings | EW |
| Vueling | VY |
| Transavia | HV, TO |

Die Codes dienen nur zur **Erkennung von Streckenkandidaten**. Bei Airline-Gruppen kann das Codesharing, den tatsächlichen Betreiber und die Marke beeinflussen; die Betreiberzuordnung muss überprüft werden.

### Sicherheit und Freigabe

Der Import:
1. liest die gegenwärtige Liste der 44 Abflughäfen und die 1.045 bereits erfassten Einträge direkt aus `data/flugfinder-routes-current.json.gz.b64`;
2. fragt nur die sieben definierten Airline-Codes ab;
3. kontrolliert die Airline-Codes jeder Antwort, IATA-Formate und die erlaubten Abflughäfen;
4. verwirft Dubletten, erkennt bestehende Strecken, und kennzeichnet alles explizit mit `status: "needs-manual-review"`, `nonstopVerified: false`, `saleDatesVerified: false`, `flightDaysVerified: false`;
5. schreibt nur nach `data/flugfinder-licensed-candidates.json`, **niemals** nach dem öffentlichen Snapshot;
6. bricht bei unvollständiger Paginierung, leeren Verdachtsdatensätzen und API-Fehlern ab;
7. gibt den API-Schlüssel nicht in Fehlermeldungen aus.

Im GitHub-Workflow `.github/workflows/discover-licensed-flugfinder.yml` ist **ausschließlich manueller Start** vorgesehen; er erzeugt einen Review-PR, keine Veröffentlichung.

### Aktivierung nach Lizenzprüfung

1. Schriftlich bestätigen lassen: **Einbeziehung der vier Airline-Gruppen, Erlaubnis zur Anzeige auf tandemhopper.de, Speicherung/Cache, zulässige Frequenz und Kosten**, ferner, ob sich Operating- vs. Marketing-Carrier und Nonstopflüge unterscheiden lassen.
2. In GitHub unter `tandemhopper/tandemhopper → Settings → Secrets and variables → Actions` den Repository-Secret `AVIATION_EDGE_API_KEY` hinterlegen. **Niemals den Schlüssel im Chat oder in Commit-Dateien posten.**
3. Erst nach obiger schriftlicher Freigabe die Repository-Variablen `AVIATION_EDGE_DATA_USE_APPROVED=true` und `AVIATION_EDGE_IMPORT_ENABLED=true` setzen.
4. `Actions → Discover licensed airline routes (review only) → Run workflow`.
5. Der PR `automation/flugfinder-licensed-candidates` enthält nur eine Kandidatenliste; jede neue Route muss auf tatsächlich direkt durchgeführte Verbindungen und aktuelle Daten geprüft werden, bevor sie zum öffentlichen Streckensnapshot übernommen wird.

**Bis diese Freigaben vorliegen, bleiben beide Variablen aus und die Produktion unverändert.** Keine automatischen kostenpflichtigen API-Abfragen wurden eingerichtet.

### Zu klärende Details vor einer späteren Live-Anbindung

- Statische Routendaten: umfasst jeder Eintrag eine *Nonstop*-Verbindung? Wie aktuell sind die Daten? Sind geschlossene/angekündigte Routen enthalten?
- Flugplan: welcher Datumsbereich wird abgedeckt, mit Betriebswochentagen und Saisonbeginn/-ende? Wie werden nur für einen Teil der Saison fliegende Strecken angezeigt?
- Code-Share/Operating Carrier: wer führt den Flug durch und welcher Markenname gehört auf die Karte?
- Lizenz: ist eine öffentliche Karte mit Quelle, gecachten Routen, Gesamtübersicht und redaktionellen Derivaten erlaubt?
- Quoten und Preis: 7+ API-Abfragen pro Import plus bei späteren Flugtagabfragen sehr viel mehr Traffic. Keine Aktivierung ohne genehmigten Kostenrahmen.

## Weitere Primärquellen

**Transavia:** https://www.transavia.com/en-NL/conditions/services-access-and-distribution/ schreibt für Professional Users ausdrücklich autorisierte Designated Access Channels vor. https://partner.transavia.com/en-NL/products-and-services/our-api/ beschreibt den Vertrag als Teil des Partnerschaftsprozesses; eine öffentliche Affiliate-API ist erwähnt, aber nicht pauschal für unseren Einsatzzweck freigegeben.

**Vueling:** https://www.vueling.com/developer/servicelist-v21-3/servicelist-v21-3-examples zeigt APIs im Buchungs-/Ancillaries-Bereich, nicht automatisch ein lizenzfreies Routennetz.

**Wizz Air:** https://api.sh/wizz-air-api wird von einem Drittanbieter als API angeboten. Dessen Existenz ist noch kein Beleg, dass Tandemhopper Daten aus dem Buchungsportal beliebig weiterveröffentlichen dürfte.

**Alternativer Dienst:** https://developers.oag.com/apis bietet ein breites Aviation-Datenportfolio; Bedingungen/Kosten sind zunächst anzufragen. Bei https://developer.cirium.com/apis/data/overview werden Scheduling/Route-Daten als Produkt beschrieben.

## Muster-Anfrage (EN) für Aviation Edge / OAG / Cirium

Subject: Licensing inquiry — route maps and flight schedules for a non-booking football travel website

Hello,

We run Tandemhopper, a small independent football groundhopping travel-information website based in Europe (https://tandemhopper.de). We are building a free route-discovery map that helps users see nonstop flights from around 44 German and neighboring-country airports. Our focus is Wizz Air (W6/W4/W9), Eurowings (EW), Vueling (VY), and Transavia (HV/TO).

We do not sell tickets or intend to show fares. We need reliable, regularly updated airline-operated nonstop routes, operating weekdays, and seasonal start/end dates.

Could you confirm whether your data license permits publicly displaying and caching derived route-map information on our website, including attribution? Please also clarify whether your data distinguishes nonstop services, marketing vs. operating airlines, future scheduled operating days, discontinued routes, and seasonal services.

We would appreciate a small-project or pilot quotation including request limits, refresh intervals, and any restrictions relevant to a publicly accessible travel-information website.

Kind regards,
Tandemhopper

---
**Interne Regel:** Keine Live-Anbindung und keine Anbieter-Nutzungsrechte oder Preise behaupten, bevor diese durch den Provider schriftlich bestätigt wurden.
