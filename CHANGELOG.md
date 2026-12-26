# Changelog

## 26. december 2026

Tilføjet route og action til visning af books written for en author

## 24. december 2026

MongoDB >= 7.8 loads 'os' via dynamic import(), which fails inside Jest's vm sandbox and results in an empty client metadata document (server error code 183).

Udskiftet dotenv med node:procces loadEnvFile()

## 7. november 2026

- Npm update
- Opdatering af mongodb fra 7.2 til 7.8 gav en fejl under test af applikationen med Jest. Database connection hang. [Se beskrivelsen af løsningen i](./README-test-fejl.md)

## 12. oktober 2026

- Implementeret MongoDB authentication til databasen
- Fjernet config options fra MongoDB uri i web/.env
- Tilføjelse af secrets til mongodb backup og restore.

## 30. juni 2026

- Nyt modul lib/dateTimeDaDk til formatering med locale string og foranstillede nuller.
- models og tests er tilrettet det nye modul

## 25. juni 2026

- Refaktoreret udskiftet luxon med Temporal API

## 13. juni 2026

Ændret validering af required fields. Validering skal altid validerere alle felter i stedet for at standse efter første fejl
- Refaktoreret JOI validering af datoer med en custom JOI extension.

## 31. maj 2026

- Udskiftet slim4-frontend med vitedemo som frontend.

## 5. maj 2026

Ændringer
- eslint opgraderet fra 9.x til 10.0

## 2. maj 2026

Ændringer
- nginx site.conf opdateret med mime type .mjs


## 23. april 2026

Ændringer
- update actions for models, henter datoen for created_at fra databasen, så den ikke ændres
- exists queries returnerer nu den forspurgte db record eller null
- Rettet fejl i test af orderlines, der manglede optionen returnDocument 'after'
- Rettet fejl, manglende opdatering af updatede at når orderlines opdaters io bookorder collection.
- process.env.CREATED_AT anvendes til at definere datoen for created_at.

## 17. april 2026

Ændringer
- tilføjet luxon til håndtering af datoer
- tilføjet opdateringer af created_at og updated_at i models og test cases

## 22. marts 2026

Ændringer
- nyt modul til datovalidering

## 18. marts 2026

Ænderinger
- tilføjet devcontianer konfiguration og skiftet fra node-jb:alpine til node-jb:debian
- Opdateret vejledning om devcontainer samt debug node continaer og test fra hosten victoria

## 17. marts 2026

Ændringer
- tilføjet opdateringer af created_at og updated_at
- test cases ændret som følge af anvendelsen af created_at og updated_at

## 16. marts 2026

Ændringer
- mongodb uri tvinger nu til at anvende en mongodb containers ip adresse 
- fjernet portmapning "27017:27017". Dermed er der kun adgang via containerens ip adresse.

## 12. marts 2026

Ændringer
- Fjernet kommentar ``//const dbName = 'mystore'``.
- Tilføjet script mongopdb-backup.sh af bookstore-mysql og tilpasset docker compose konfigurationerne

## 7. marts 2026
- Tilføjet slim4-frontend cypress test med. Runnes med docker compose

## 9. januar 2026

Mongodb opdateret til v 7.0.0 test ok

## 3. juli 2025

## 19. februar 2026

Ændring:
- implementeret moderne menu system

Kendte problemer:
- Route orderlines, midleware orderlines er delvis implementeret og bør fjernes.

Opgraderet til Express 5.1.0
- udførte opgraderingskontrol ``npx @expressjs/codemod upgrade .``
- der var ikke behov for manuelle ændringer
- alle tests med jasmine Ok
- alle tests fra jstraining med js-mysqldemo som backend Ok


## Maj 2025

Optimering af error handling
- bin/www tilføjede process handling af unresolved promises og unhandled expectations
- app.js forenklede error handling
- errorhandler revideret er nu en enkelt funktion som error middleware
- errorhandler returner altid et error objekt.

## Opdateret februar 2025

Docker-compose anvender nu envvars til definition af ip adreserne

Filen ``docker-mongodb-backend.yaml`` kan kun anvendes som backend til js-training, som inkluderer denne fil. Netværksdefinitionen findes i projekt jstraining.

## Opdateret februar 2023

NodeJs version 17 introducerede ipv6 som default netværkstprotokol. Derfor er der for docker config for backend anvendt fast ip adresse 172.18.0.43

Docker .env indeholder definitioner på ip adressen for node og mongodb instanserne

## Opdateret december 2022
Require dotenv er indsat som den første linie i app.js.
Løsnignen er at indsætte følgende web/config.js, hvor variable fra .env anvendes.

Node packages er opdateret

```js
  require('dotenv').config()
```

## status november 2021

Route users er ændret til customers, for at kunne anvende den som backend til slim4-frontend og vite-demo

Appen anvender i øvrigt begrebet users uændret, da denne ændring kræve omfattende refaktorering.


## status oktober 2021

Npm packages er opdateret.

- Den vigtigste er opdatering af mongodb native nodejs driver til version 4.1.3
- Der er som følge af denne opdatering foretaget justering af kald af insertOne, som har fået ny return value
- i update actions er {returnOriginal: false} erstattet af {returnDocument: 'after'}

- opdateret config.js så appen fungerer med docker og vagrant
- tilføjet docker-compose
