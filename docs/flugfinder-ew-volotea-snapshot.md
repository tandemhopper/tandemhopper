# Flugfinder – Direktflugquellen und Aktualisierung (09.12.2026)

## Importiert

- **Ryanair:** 529 gerichtete Direktverbindungen aus Ryanairs Streckennetz.
- **easyJet:** 346 gerichtete Direktverbindungen aus der offiziellen easyJet-Karte.
- **Eurowings:** 118 gerichtete Direktverbindungen als **Teilnetz** aus den von Volotea öffentlich präsentierten Eurowings-Partnerangeboten.
- **Volotea:** 10 gerichtete Direktverbindungen aus demselben öffentlichen Volotea-Stationsverzeichnis.
- **Gesamt:** 1.003 gerichtete Airline-/Flughafen-Verbindungen, 44 erfasste Ausgangsflughäfen, 225 georeferenzierte Airports.

Die Quelle der zusätzlichen Partnerangebote ist `https://json.volotea.com/dist/stations/stations.json`. Nur Einträge mit `Enabled === true`, `FlightType === "Direct"`, `IsConnectionMarket === false`, passendem OperatingCarrier (`EW` bzw. `V7`) und einem nicht abgelaufenen `MaxFlightDate` wurden übernommen. So werden Voloteas **Umsteige-, fremdbetriebene und bloß gelistete** Angebote nicht fälschlich als von Volotea geflogene Direktstrecken angezeigt.

**Grenze:** Der Volotea-Vertrieb führt bei Eurowings nur einen Teil des eigenen Streckennetzes. Die 118 Datensätze sind daher ausdrücklich kein Eurowings-Vollständigkeitsnachweis. Der angekündigte Gesamtimport setzt eine geeignete primäre oder lizenzierte Quelle voraus.

## Saison und Wochentage

Die zusätzlichen Partner-Verbindungen besitzen ein `MinFlightDate` und `MaxFlightDate`, übernommen als zusätzliche Felder `r[4]` und `r[5]`. Diese begrenzen das bekannte Angebotsfenster, sagen **nicht**, ob eine Verbindung an jedem Tag oder in jeder Woche des Zeitraums fliegt. `r[3]=null` für unbekannt saisonal.

Der optionale Filter „Nur mit ausgewiesenem Buchungsfenster im gewählten Monat“ zeigt nur entsprechend datierte Eurowings-/Volotea-Verbindungen, deren Datumsfenster den ausgewählten Monat überlappt. Nicht verifizierte andere Airline-Routen werden dann bewusst ausgeschlossen, nicht als gestrichen bezeichnet.

Der Wochentagsfilter verwendet weiterhin nur Ryanairs offizielle Monatsflugpläne. Er muss bei anderen Airlines deaktiviert bleiben, bis ein datumsbezogener Flugplan geprüft und verfügbar ist.

## Datenpflege

`data/flugfinder-partner-routes.json.gz.b64` ist ein **manuell geprüfter** Snapshot vom 09.12.2026, kein automatisierter Live-Feed. Das wöchentliche Ryanair/easyJet-Skript kombiniert den gespeicherten Snapshot mit den offiziellen Ryanair/easyJet-Netzen; bei mehr als 45 Tagen seit der letzten Partnerprüfung schlägt der Import absichtlich fehl, statt uralte Partnerdaten als neu auszugeben. Der bestehende GitHub-PR-Review bleibt erforderlich.

Noch zu prüfen: Nutzungsrechte/Lizenzen für eine langfristige automatische Übernahme von Voloteas Partnerdaten; vor einer dauerhaften automatischen Abfrage gegebenenfalls Zustimmung oder lizenzierten Anbieter einholen. Die Website zitiert die Quelle und stellt die Datensatzgrenzen ausdrücklich dar.

## Offen: Transavia und Vueling

Transavia untersagt professionellen Website-Betreibern die automatisierte Nutzung der Verbraucherkanäle und verlangt einen **Designated Access Channel** mit vertraglichem Zugang. Quelle: https://www.transavia.com/en-NL/conditions/services-access-and-distribution/ ; Partneranfrage: https://partner.transavia.com/de-DE/kontakt/ .

Die offizielle Vueling-Routenkarte bietet sowohl direkte als auch Umsteigeverbindungen: https://help.vueling.com/hc/en-gb/articles/19798820361105-Vueling-Routemap . Kein Vollimport ohne zuverlässig unterscheidbare Direktstrecken, Nutzungsfreigabe und ausreichend aktuelle Angaben.

Für eine verantwortungsvolle Erweiterung: Transavia-Partnerzugang vertraglich klären und Vueling-Direktverbindungen über eine geeignete Datenquelle mit Betriebsdatum verifizieren. 
