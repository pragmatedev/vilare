#!/bin/bash

set -e

cd "$(dirname "$0")"

run() {
  docker compose exec -u www-data wordpress "$@"
}

case $1 in
  "start")
    docker compose up --attach vite
    ;;

  "stop")
    docker compose stop
    ;;

  "shell")
    run bash
    ;;

  "lint")
    run pnpm lint
    ;;

  "format")
    run pnpm format
    ;;

  "build")
    run pnpm build
    ;;

  "wp")
    shift
    run wp "$@"
    ;;

  "cli")
    shift
    run pnpm vilare "$@"
    ;;

  "link")
    script=$(ls .vilare/shell/link.sh wp-content/themes/*/.vilare/shell/link.sh 2> /dev/null | head -1)

    if [ -z "$script" ]; then
      echo "The link command was not found in this project."
      exit 1
    fi

    bash "$script"
    ;;

  "init")
    if [ ! -d .vilare ]; then
      echo "The init command works only in a fresh copy of the Vilare repository."
      exit 1
    fi

    bash .vilare/shell/init.sh
    docker compose up --attach vite
    ;;

  *)
    echo "Usage: ./vilare.sh <command>"
    echo
    echo "Commands:"
    echo "  start   start the environment"
    echo "  stop    stop the environment"
    echo "  shell   open a terminal in the theme"
    echo "  lint    check the coding standards"
    echo "  format  fix the coding standards"
    echo "  build   build the theme assets"
    echo "  wp      run WP-CLI commands"
    echo "  cli     run Vilare CLI commands"
    echo "  link    install the vilare command"
    echo "  init    create a new project"
    ;;
esac
