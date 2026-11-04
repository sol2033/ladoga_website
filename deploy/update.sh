#!/bin/sh
set -eu

project_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$project_dir"

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Эта папка должна быть клоном Git-репозитория сайта." >&2
  exit 1
fi

if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "Есть локальные изменения кода. Сохраните их перед обновлением." >&2
  exit 1
fi

git rev-parse --abbrev-ref --symbolic-full-name '@{upstream}' >/dev/null
git pull --ff-only

# Старый контейнер продолжает работать до успешного завершения сборки.
docker compose build --pull web
docker compose up -d --wait web
docker compose ps
