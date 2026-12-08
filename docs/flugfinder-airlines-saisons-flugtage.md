# Flugfinder – weitere Airlines, Wochentage und saisonale Verbindungen

Stand 08.12.2026. **Nicht alle Airlines haben bereits nutzbare Streckendaten.** Es dürfen keine Routen oder Flugtage hinzugefügt werden, nur damit eine gewünschte Airline im Filter erscheint.

## Aktueller Stand

- Ryanair: bestehendes Netzwerk; zusätzlicher Monatsflugplan über `GET /api/flugfinder/ryanair-timetable?from=BER&to=PMI&month=2026-12`; Wochentag basiert auf tatsächlichen veröffentlichten Flugtagen innerhalb des ausgewählten Monats; 6-Stunden-Cache.
- easyJet: bestehendes Netzwerk; Quelle enthält keine belastbaren Wochentage oder Datumsfenster, daher **kein Wochentagsfilter**.
- Transavia: offizielle Partner-API bietet Route & Date Availability, benötigt aber Vertragsabschluss. Keine massenhafte Nutzung außerhalb freigegebener Kanäle. https://partner.transavia.com/en-NL/products-and-services/our-api/
- Vueling: offizielle Routemap https://www.vueling.com/en/deals-destination-map ; direkte und Umsteigeverbindungen müssen bei einer Datenübernahme sauber unterschieden werden.
- Volotea: offizielle Ziele https://www.volotea.com/en/destinations/ ; Prüfung einzelner Direktverbindungen erforderlich.
- Eurowings: offizielle Monats-/Flugplandaten https://www.eurowings.com/de/entdecken/reiseziele/flugplan.html ; eine Monatsliste ist keine Garantie für weitere Monate.

Die vier weiteren Airlines sind technisch als Anbieter vorbereitet, bleiben aber in der öffentlichen Airline-Auswahl deaktiviert, bis sie belegte Direktverbindungen im Datensatz haben.

## Seasonality – redaktionelle Regel

1. **Saisonal gemeldet** darf nur bei bestätigter Saisonkennzeichnung stehen. `seasonalRoute: false` bei Ryanair ist kein Nachweis für ganzjährige Buchbarkeit.
2. **Flugtage:** Zeige einen Wochentag nur bei mindestens einem veröffentlichten Flug an diesem Wochentag im explizit gewählten Monat.
3. **Ungeprüft:** easyJet, Transavia, Vueling, Volotea und Eurowings bleiben beim Wochentagsfilter außen vor, solange kein veröffentlichter Monatsflugplan geprüft ist. Eine fehlende Wochentagsangabe darf niemals als „kein Flug“ ausgegeben werden.
4. **Frühere oder spätere Monate:** Für einen saisonalen Flug im April ist ein leeres Flugplanergebnis im Dezember nicht gleichbedeutend mit einer eingestellten Strecke.
5. Flugplan ≠ Buchbarkeit. Änderungen und Streichungen sind möglich.

## Redaktioneller Zusatzimport

`data/flugfinder-additional-routes.json` ist für **manuell geprüfte, lizenzrechtlich zulässige** Direktstrecken der vier Airlines vorgesehen. Beispiel für einen Eintrag:

```json
{
  "from": "EIN",
  "to": "ABC",
  "airline": "Transavia",
  "sourceUrl": "https://example.com/official-route-evidence",
  "verifiedAt": "2026-12-08",
  "seasonal": null
}
```

Der Eintrag ist nur eine Formvorlage, keine tatsächliche Flugverbindung. `seasonal` ist `true`, `false` oder `null` für unbekannt. Das Import-Skript verlangt gültige Flughafencodes, eine nachvollziehbare URL, eine höchstens 120 Tage alte Prüfung und einen passenden Startflughafen. Erst dann wird er dem Datensnapshot hinzugefügt.

Vor dem breiten Import sollten für jede Airline Quelle, Lizenz, Datenaktualität, Saisonfenster und Wochentags-/Flugtagverfügbarkeit separat dokumentiert werden. Bei manuellen Änderungen gehören Datum und Quellenbeleg in den Review.
