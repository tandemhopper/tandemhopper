# Pegasus Airlines und AJet im kostenlosen Tandemhopper-Flugfinder

Stand 09.12.2026. **Keine kostenpflichtige API und keine zusätzliche Datenabonnement-Gebühr.**

## Erste direkte Strecken (Teilnetze)

| Airline | Abflug | Ziel | Nachweis | Belegter Zeitraum |
| --- | --- | --- | --- | --- |
| Pegasus | DTM | SAW | https://www.dortmund-airport.com/en/new-flight-schedule-at-dortmund-airport | 25.10.2026–27.03.2027 |
| Pegasus | NUE | SAW | https://www.airport-nuernberg.de/de/erstmals-deutlich-ueber-800-000-reisende-am-airport-nuernberg-814c09e32c5043d0 | 25.10.2026–27.03.2027 |
| Pegasus | NUE | AYT | https://www.airport-nuernberg.de/de/noch-mehr-reisefreude-dank-neuer-angebote-ab-nuernberg-bb664705b43c1a99 | 25.10.2026–27.03.2027 |
| Pegasus | BER | SAW | https://ber.berlin-airport.de/de/fliegen/direktfluege-ab-ber.html | Keine präzisen Grenzen |
| Pegasus | CGN | SAW | https://www.flypgs.com/en/cities/flights-to-Cologne | Keine präzisen Grenzen |
| Pegasus | CGN | ESB | https://www.flypgs.com/en/cities/flights-to-Cologne | Keine präzisen Grenzen |
| AJet | BER | SAW | https://ber.berlin-airport.de/de/am_flughafen/news/2025-06-02-ajet-istanbul.html | Keine präzisen Grenzen |
| AJet | BER | ESB | https://ber.berlin-airport.de/de/am_flughafen/news/2025-06-02-ajet-istanbul.html | Keine präzisen Grenzen |

Die aktuellen BER-Direktfluglisten vom Dezember 2026 führen AJet nach Istanbul-Sabiha und Ankara sowie Pegasus nach Istanbul-Sabiha:
https://ber.berlin-airport.de/de/fliegen/destinationen-ab-ber.html

Insgesamt 8 neu erfasste gerichtete Direktverbindungen (Pegasus 6, AJet 2), 1.064 Einträge im Snapshot. Saisonfenster für drei Winterrouten bedeuten **nicht**, dass diese an jedem Tag des Zeitraums fliegen. Die übrigen Einträge ohne Saisonfenster bedeuten nicht automatisch Ganzjährigkeit.

## Wie die kostenlose Erweiterung fortgesetzt wird

- Primärquelle: aktuelle Flughafen-Winter- und Sommerflugpläne mit **expliziter Airline-Zuordnung und Nonstopflügen**.
- Nachweis für jedes Paar aus Abflugflughafen, Zielflughafen und Airline in `data/flugfinder-additional-routes.json`.
- Nur explizit dokumentierte Saisonfenster in `startDate` und `endDate`; sonst `null`.
- Die Airline-Auswahl, Karte, Quellenlinks und Routing-Datensatz werden durch das bestehende Skript automatisch synchronisiert.
- Keine automatische Veröffentlichung unbestätigter Strecken.
- Bei AJet die Fluggesellschaftskennung **VF** verwenden, bei Pegasus **PC**; Buchungsseiten mit Umsteigeverbindungen sind ohne explizite Nonstop-Bestätigung keine Grundlage für den Flugfinder.
- Kostenloser Ansatz bedeutet keine Live-Abdeckung aller Betreiber, konkreter Wochentage oder Ticketpreise.

### Bekannte Grenzen

Der veröffentlichte Flugfinder bildet mehrere Airlines nur teilweise ab. Für Pegasus und AJet sind zum Start nur 8 Strecken dokumentiert. Die Karte darf **nicht als vollständiger Flugplan** bezeichnet werden. Bei Wochentagsfilter sind weiterhin nur die verifizierten Ryanair-Flüge sichtbar. Der Monatsfilter verwendet konkrete Saisonfenster ausschließlich dort, wo sie in den Primärquellen angegeben sind.

**Hinweis zu Kosten:** Die in einem älteren Schritt vorbereitete optionale kommerzielle API-Anbindung bleibt deaktiviert; in dieser Erweiterung wurde keine gebührenpflichtige Schnittstelle genutzt.
