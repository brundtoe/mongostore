#!/bin/bash

declare OLIVIA_PASSWORD
OLIVIA_PASSWORD=$(< secrets/olivia_password.txt)

if [ -e "$DEVCONTAINER_CONFIG_PATH" ] ; then
  echo "kan ikke udføres fra dev container"
else
  docker exec -i -w /docker-entrypoint-initdb.d bookstore /bin/bash -c "mongorestore --archive=/docker-entrypoint-initdb.d/bookstore-mysql-archive --drop --username=olivia --password=${OLIVIA_PASSWORD} --authenticationMechanism=SCRAM-SHA-256 --authenticationDatabase=admin"
fi
