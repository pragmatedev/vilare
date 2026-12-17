#!/bin/bash

set -e

cd "$(dirname "$0")/../.."

run() {
  docker compose exec -u www-data wordpress "$@"
}

rm -rf .git

cp .vilare/templates/docker/docker-compose.yml docker-compose.yml

docker run --rm -it -v "$PWD:/var/www/html" -w /var/www/html "$(docker compose config --images | grep -m 1 pragmatedev/vilare)" \
  runuser -u www-data -- sh -c "pnpm --dir .vilare install && node .vilare/index.js install --prepare"

docker compose up -d --wait database wordpress

run node .vilare/index.js install

run sh -c "composer install && pnpm install && pnpm build"

run node .vilare/index.js install --activate

git add .
git commit -m "install wordpress" --quiet --no-verify
git checkout -b develop

if git remote get-url origin > /dev/null 2>&1; then
  git push -u origin master
  git push -u origin develop
fi
