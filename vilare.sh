#!/bin/bash

set -e

cd "$(dirname "$0")"

run() {
  docker compose exec -u www-data wordpress "$@"
}

start() {
  docker compose up -d --wait

  echo
  echo "WordPress: http://localhost:$(docker compose port wordpress 80 | cut -d: -f2)"
  echo "Mailpit:   http://localhost:$(docker compose port mailer 8025 | cut -d: -f2)"
  echo "Database:  $(docker compose port database 3306)"
  echo

  trap 'docker compose down' INT
  docker compose logs -f --no-log-prefix vite
}

case $1 in
  "start")
    start
    ;;

  "stop")
    docker compose down
    ;;

  "restart")
    docker compose down
    start
    ;;

  "logs")
    shift
    docker compose logs -f "$@"
    ;;

  "shell")
    run bash
    ;;

  "lint")
    run yarn lint
    ;;

  "format")
    run yarn format
    ;;

  "build")
    run yarn build
    ;;

  "wp")
    shift
    run wp "$@"
    ;;

  "vilare")
    shift
    run yarn vilare "$@"
    ;;

  "init")
    if [ ! -d .vilare ]; then
      echo "The init command works only in a fresh copy of the Vilare repository."
      exit 1
    fi

    rm -rf .git

    cp .vilare/templates/docker/docker-compose.yml docker-compose.yml

    docker compose up -d --wait wordpress mailer

    run composer install
    run yarn
    run yarn vilare install --prepare

    docker compose up -d --wait wordpress mailer

    run yarn vilare install

    git add .
    git commit -m "install wordpress" --quiet --no-verify
    git checkout -b develop

    if git remote get-url origin > /dev/null 2>&1; then
      git push -u origin master
      git push -u origin develop
    fi

    start
    ;;

  *)
    echo "Usage: ./vilare.sh <command>"
    echo
    echo "  start     Starts the environment, Ctrl+C stops it"
    echo "  stop      Stops the environment"
    echo "  restart   Restarts the environment and applies .env changes"
    echo "  logs      Shows the logs, for example: ./vilare.sh logs vite"
    echo "  shell     Opens a terminal in the theme directory"
    echo "  lint      Checks the coding standards"
    echo "  format    Fixes the coding standards"
    echo "  build     Builds the theme assets"
    echo "  wp        Runs WP-CLI, for example: ./vilare.sh wp plugin list"
    echo "  vilare    Runs the Vilare CLI, for example: ./vilare.sh vilare database"
    echo "  init      Creates a new project from the Vilare repository"
    ;;
esac
