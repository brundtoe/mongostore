# MongoStore a MongoDB REST API

Se [changelog](./CHANGELOG.md)
 
## applikationen

Der anvendes MongoDB Native Node.js driver.
 
Package **joi** anvendes til JSON schema validering. Den har afløst den oprindelige @hapi/joi.

Kombinationen af MongoDB og joi anvendes i stedet for Mongoose. 

Kombinationen har den fordel, at MongoDB native Node.js implementering er tættere på MongoDB CLI herunder JavaScript implementeringen i CLI

Databasen kan være en lokal instans eller en MongoDB Atlas cloud instans. 

Der er implementeret et REST API til databasen **bookstore-mysql**

## environment

filer
- mongostore/.env - docker environment variables
- web/.env - applikationens environment variable

mappen secrets
- indeholder password for user athlon38 og user olivia (root user) 
- anvendes i bash script mongodb backup og restore

## Databasen 

Ved anvendelse på kvm instanser skal **.env** opdateres til at pege på instansen med databasen

Databasen kan restores med NoSQLBooster import mongorestore::

    /home/projects/devops/data/mongodb/bookstore-mysql-archive/archive
    
Restore med på hosten::

  mongorestore --archive=/home/projects/devops/data/mongodb/bookstore-mysql-archive --drop --dryRun

Restore i virtual machine::

    mongorestore --archive=/nfs/data/mongodb/bookstore-mysql-archive/ --drop --dryRun

Fjern --dryRun for at eksekvere 

Collection counters indeholder en counter for next_value for næste id til en ny post i databasen

Start værdien er sat til next value 50 for authors, books, bookorder, user men ikke for orderlines

Restore i docker container::

  bash mongodb-restore.sh

Restore alle MongoDB databaserne

## Run appen på hosten victoria
På hosten Victoria udføres (kan debugges)::

    npm start   

browser: http://localhost:3300

docker::

    docker compose -f docker-compose-db.yml up -d

## run med docker vitedemo frontend

    docker compose up -d

browser: http://localhost for adgang via vitedemo
browser: http://localhost:3300 for direkte adgang til mongostore

Filen ``docker-mongodb-backend.yaml`` kan kun anvendes som backend til js-training, som inkluderer denne fil. Netværksdefinitionen findes i projekt jstraining.

Debugging udføres med runconfigurationen

    docker debug

Bemærk at, 
    - der i docker-compose.yml er en port mapning af port ``9229:9229`` som er nodes debug port.
    - docker debug genstarter backend containeren med debug konfigurationen
    - hvis/når debug konfigurationen er standste så skal backend containeren genstartes

En alternativ model er i docker-compose.yml at aktivere ``command: sleep infinity``. Dermed skal backend containeren aktivers med run config Docker debug når applikationen skal startes.

## devcontainer
JetBrains devcontainer fungerer ikke med alpine image, derfor anvendes node-jb:debian

Mappen ``.devcontainer`` indeholder devcontainer konfigurationen.

Følgende run konfigurationer kan anvendes:
- Victoria run
- devcontainer test, som afviger fra Victoria all tests idet mongodb-restore.sh ikke kan anvendes som pre run.

Når devcontainer startes er node på backend serveren ikke aktiv. 

 
## Virtuelle instanser (archer.test)

- instansen bringes op
- appen startes med

```shell
  py-js
```

Valg af optionen jstraining + mongostore

browser: https://archer.test

Debug:
- Stands pm2 processen mongostore
- Start run config *Archer Run og Debug*
- Der kan debugge som normalt

Bemærk,
- Der er kun adgang via adressen https://archer.test
- Firewall blokerer for direkte adgnag til port 3000 og 3300

## Debug på victoria
Start mongodb containeren

    docker compose -f docker-compose-db.yml up -d

Start appen

    run config nodemon

## Test på Victoria
Start mongodb containeren

    docker compose -f docker-compose-db.yml up -d

Start test (kan debugges)

    npm test

I Jest Run configuration Victoria test skal environment defineres

```shell
VICTORIA_DB_URI=mongodb://172.18.0.23:27017
```
alterantiv skal run config working directory defineres til
```shell
/home/projects/sourcecode/javascript/mongostore/web
```

## Test docker med vitedemo frontend
Start appen

    docker compose

Udfør test (kan ikke debugges)

    Run config docker All tests 

Bemærk:
    - det er muligt at debugge testen med run configurationen *Docker All tests*
    - når testen er slut skal run configurationen genstartes

## Test på archer
start applikationen
```shell
py-js
```
- Stands pm2 processen
- Start run config *Archer test*

Alternativt i Archer terminalvindue
```shell
    cd /nfs/code-js/mongodstore/web
    npm test
```

## Cypress test
run konfigurationen `Cypress vitedemo frontend` findes i projektet vitedemo 

Anvendelse
- start konfigurationen `docker run`
- start `Cypress vitedemo frontend`

## test med WebStorm http Requests

Valideringer og controllere for

- users
- authors
- books

## Test med Supertest

Mappen routes/__tests__ indeholder enkelte tests af routes med supertest

**Important**, disse tests kan ikke køres med tests der mocker routes.

Der er pt ingen tests som mocker routes.
