# Wizz Air im Tandemhopper-Flugfinder (09.12.2026)

Wizz Air wird im Flugfinder zunächst als **eine Airline-Gruppe** geführt; die Gesellschaften bzw. Flugnummernserien W6, W4 und W9 werden nicht ohne vollständige Flugplandaten künstlich getrennt.

## Importumfang / Quellen

Die ersten acht gerichteten Abflüge wurden anhand von drei **offiziellen Pressemitteilungen aus 2026** manuell geprüft:

- DTM → PRN, FMM → PRN, FKB → PRN, BSL → PRN, CRL → PRN: https://ssr-weu2.wizzair.com/en-gb/information-and-services/about-us/news/2026/07/29/wizz-air-marks-a-new-chapter-of-long-term-growth-in-prishtina-with-the-opening-of-its-new-base
- DTM → PMO: https://ssr-weu2.wizzair.com/en-gb/information-and-services/about-us/news/2026/08/03/wizz-air-celebrates-the-opening-of-its-palermo-base-together-with-the-city-and-passengers
- BER → RMO, CRL → RMO: https://ssr-weu2.wizzair.com/en-gb/information-and-services/about-us/news/2026/05/14/wizz-air-allocates-fifth-aircraft-and-increases-flight-frequencies-on-ten-routes-from-chisinau

Alle Einträge liegen in `data/flugfinder-additional-routes.json` mit einzeln prüfbarem `sourceUrl` und `verifiedAt`. Sie erscheinen mit magenta Linien auf der Karte. Die Quellen sind Airline-Ankündigungen und **keine Live-Buchbarkeitsnachweise**; sie können nach Veröffentlichung verändert oder gestrichen werden. Deshalb behaupten wir weder aktuelle Flugtage noch saisonale Dauer.

## Erweiterung vom 09.12.2026: 28 zusätzliche Strecken

24 im Winterflugplan 2026/27 des Memmingen Airport belegte Wizz-Air-Ziele (davon FMM–PRN bereits vorhanden, somit 23 neue): BEG, GHV, BUD, OTP, BBU, CTA, RMO, CLJ, IAS, EVN, KUT, INI, OHD, TGD, PRN, SBZ, SKP, SOF, SCV, TGM, TSR, TIA, TZL und VAR.

Primärquelle: https://www.memmingen-airport.com/wp-content/uploads/2026/11/Winterziele-2026_2027-1.pdf (Stand 03.11.2026; Winterflugplan gültig 25.10.2026 bis 27.03.2027).

Fünf neue Verbindungen des Dortmund Airport aus offiziellen Meldungen von 2026: DTM–MXP, DTM–FCO, DTM–LTN, DTM–WRO, DTM–TGM. Quellenseiten:

- https://www.dortmund-airport.com/en/launch-of-the-direct-daily-service-to-milan
- https://www.dortmund-airport.com/en/from-dortmund-airport-to-the-eternal-city
- https://www.dortmund-airport.com/en/dortmund-airport-welcomes-the-2026-summer-season

Der Winterflugplan ist **kein Beweis für Flüge an einem konkreten Wochentag** oder eine Buchbarkeit nach 27. März 2027. Die Wizz-Strecken werden entsprechend mit Quellenhinweis, aber ohne ungeprüfte Flugtage und Saisonkennzeichen dargestellt. Die 28 neuen direkten Verbindungen wurden geokodiert; fehlende Flughafenpositionen: 0.

## Datenrechte und weitere Quellen

Der öffentlich zugängliche WhatFliesWhere-MCP-Dienst liefert zwar aktuelle W6-/W4-/W9-Direktverbindungen; die App-Nutzungsbedingungen verbieten jedoch massenhaftes Kopieren/Weiterveröffentlichen der Daten. Deshalb **kein Massenimport** aus dieser Abfrage. Die separate CC-BY-4.0-CSV von WhatFliesWhere enthält **keine Airline-Zuordnung** und kann daher nicht für einen direkten Wizz-Air-Import dienen.

- https://whatflieswhere.com/mcp
- https://whatflieswhere.com/terms
- https://whatflieswhere.com/data/routes

Eine vollständige, regelmäßig aktualisierte Wizz-Air-Routendatenbank erfordert eine lizenzierte Airline-zugeordnete Datenquelle oder eine entsprechende schriftliche Freigabe. Die 36 Einträge sind daher ausdrücklich als **Teilnetz** gekennzeichnet.

## Automatisierung: offen

Die frühere, öffentlich zitierte `be.wizzair.com/12.2.0/Api/asset/map`-Schnittstelle liefert aktuell 404. Der öffentliche Wizz-Air-Webauftritt verlangt für automatisierte Serverabrufe menschliche Verifikation. Kein Versuch, Anti-Bot-Schutz zu umgehen, und kein produktiver Scraper.

Mögliche rechtssichere nächste Schritte:

1. Offiziellen Routen-Feed bzw. Lizenz zur nicht-kommerziellen Kartenintegration anfragen, inklusive W6/W4/W9, Flugtagen und Saisonfenstern.
2. Lizenzierte Aviation-Datenanbieter hinsichtlich Umfang, Aktualisierungsfrequenz, API-Nutzungsbedingungen und Kosten vergleichen.
3. Ergänzend nur verifizierte Airport-/Airline-Ankündigungen mit aktuellen direkten Flugstrecken aufnehmen, solange es keine geordnete Schnittstelle gibt.

Das bestehende wöchentliche Refresh-Skript **bewahrt** diese einzeln bestätigten Einträge nur solange `verifiedAt` weniger als 120 Tage zurückliegt und verlangt dann eine erneute Quellenprüfung. Ohne neuen Nachweis wird der Refresh abgebrochen, statt stille Updates zu behaupten.

## Datensatzgrenzen

Nach dieser Erweiterung: 1.045 gerichtete Streckeneinträge (529 Ryanair, 346 easyJet, 118 Eurowings, 10 Volotea, 6 Vueling, 36 Wizz Air), 44 Ausgangsflughäfen. Die Wizz-Air-Daten sind ein sehr kleines **Teilnetz**.

Der Reisemonat- und Angebotsfensterfilter gilt derzeit nur für den mit offiziellen Datumsfenstern belegten Volotea-/Eurowings-Ausschnitt; der konkrete Wochentagsfilter nur für Ryanair. Wizz Air steht bei Filtern ohne Daten nicht als vermeintlich unbuchbar da, sondern wird bei streng geprüften Ergebnissen ausgeblendet und die Lücke erklärt.
