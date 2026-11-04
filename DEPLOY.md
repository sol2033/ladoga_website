# Развёртывание ladoga72.ru

Сайт работает в Docker Compose; установленный на сервере Nginx принимает запросы к `ladoga72.ru` и передаёт их контейнеру. Пример рассчитан на Ubuntu/Debian и не меняет конфигурацию других доменов.

## 1. Подготовить DNS и файлы

В DNS домена задайте A-запись `ladoga72.ru` с внешним IPv4 сервера. Если используется AAAA-запись, её IPv6 тоже должен вести на этот сервер. Для выпуска сертификата домен должен быть доступен извне на портах 80 и 443.

На сервере должны быть установлены Git, Docker Engine, Docker Compose plugin (v2.20 или новее), Nginx и Certbot с плагином Nginx. Команды Docker выполняйте пользователем с доступом к Docker либо через `sudo`. [Docker для Ubuntu](https://docs.docker.com/engine/install/ubuntu/).

Для первой установки клонируйте публичный репозиторий сайта в пустую папку:

```bash
sudo mkdir -p /opt/ladoga-site
sudo chown "$(id -u):$(id -g)" /opt/ladoga-site
git clone https://github.com/sol2033/ladoga_website.git /opt/ladoga-site
cd /opt/ladoga-site
test -f .env || cp .env.example .env
```

В репозитории нет `node_modules`, `.next`, локальных журналов и временных файлов. Docker собирает приложение из исходников. При сборке нужен интернет для npm, шрифтов и проверки GitHub Releases. Установка Node.js и токен GitHub на сервере не требуются.

Альтернативно можно перенести подготовленный архив `deploy/ladoga-site.tar.gz` и распаковать его командой `tar -xzf ladoga-site.tar.gz -C /opt/ladoga-site`. Для обновлений через Git используйте клонирование, описанное выше.

## 2. Собрать и запустить сайт

```bash
cd /opt/ladoga-site
docker compose up -d --build --wait
docker compose ps
curl --fail http://127.0.0.1:3072/api/health
```

Ожидаемый ответ: `{"status":"ok"}`. Контейнер запускается без root; приложение доступно через `127.0.0.1:3072`. Порты 80/443 остаются у Nginx. Если порт 3072 занят, измените `HOST_PORT` в `.env`, а после копирования конфига Nginx — такой же порт в его `proxy_pass`. Исходный файл конфига в Git на сервере редактировать не нужно.

## 3. Подключить домен к Nginx

Если конфигурация этого домена уже есть, сохраните её копию перед заменой. Установите новый virtual host:

```bash
sudo cp deploy/nginx/ladoga72.ru.conf /etc/nginx/sites-available/ladoga72.ru
sudo ln -sfn /etc/nginx/sites-available/ladoga72.ru /etc/nginx/sites-enabled/ladoga72.ru
```

Если меняли `HOST_PORT`, поправьте `proxy_pass` в `/etc/nginx/sites-available/ladoga72.ru`. Затем:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

Проверьте `http://ladoga72.ru`. Сайт должен открываться, а другие virtual hosts остаются на своих доменах.

## 4. Включить HTTPS

На Ubuntu/Debian при отсутствии Certbot:

```bash
sudo apt-get update
sudo apt-get install -y certbot python3-certbot-nginx
```

Получите сертификат и включите перенаправление HTTP → HTTPS:

```bash
sudo certbot --nginx -d ladoga72.ru --redirect
sudo nginx -t
sudo certbot renew --dry-run
```

Проверьте `https://ladoga72.ru`, обе кнопки скачивания, `/robots.txt` и `/sitemap.xml`. Certbot запрашивает контактный email и согласие с условиями центра сертификации при первом запуске.

## Обновление

Если папка на сервере клонирована из Git-репозитория сайта, обновление выполняется одной командой:

```bash
cd /opt/ladoga-site
sh deploy/update.sh
```

Скрипт проверяет отсутствие локальных изменений кода, выполняет `git pull --ff-only`, собирает новый образ и перезапускает Compose после успешной сборки. Файл `.env` исключён из Git и сохраняется. Папка должна находиться на ветке с настроенным upstream — при обычном `git clone` он настраивается автоматически.

После `push` в `main` GitHub Actions проверяет Docker-сборку и healthcheck. Обновление работающего сервера запускается командой выше; доступ по SSH и автоматический перезапуск сервера этот workflow не настраивает.

При установке из архива обновите исходники в `/opt/ladoga-site`, сохранив существующий `.env`, затем:

```bash
cd /opt/ladoga-site
docker compose build --pull
docker compose up -d --wait
docker compose logs --tail=100 web
```

`docker compose restart` сам по себе не пересобирает образ. Для отката сохраните предыдущий архив перед заменой исходников и пересоберите предыдущую версию. `docker compose down` останавливает только этот Compose-проект. Политика `unless-stopped` поднимает сайт после перезапуска Docker/сервера.

## Установщики

Источник файлов — `sol2033/ladoga_in_prod`, имена `Ladoga-7.2.apk` и `Ladoga-7.2-Setup.exe`. После нового релиза приложения пересборка сайта не нужна: кнопки ведут на latest. Наличие первого релиза проверяется с кэшем 5 минут. GitHub-токен на сервере сайта не нужен.

## Диагностика

```bash
docker compose ps
docker compose logs --tail=100 web
curl --fail http://127.0.0.1:3072/api/health
sudo nginx -t
```

Если локальный healthcheck успешен, а домен не открывается, проверьте DNS, Nginx и сертификат. Если контейнер не запущен — смотрите `docker compose logs web`. Выпуск сертификата и изменения DNS выполняются на вашем сервере и у регистратора; локальная подготовка папки их не применяет.
