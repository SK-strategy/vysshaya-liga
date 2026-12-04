# Высшая Лига — лендинг интенсива Евгении Ниловой

Статический сайт (чистый HTML/CSS/JS, без сборки). Продакшен: https://personalcoach.pro.

## Структура

- `index.html` — главная: hero, полоса фактов, «Для кого» (#audience), «Задачи» (#tasks), «Подход» (#approach), «Интенсив» (#intensive, внутри — программа по дням .program и тарифы .plans#tariffs), «Подарки» (#gifts, три лид-магнита с обложками), «Что ты получишь» (#gets), «Этапы» (#stages), «Евгения» (#about), «Правила» (#rules), «Вопросы» (#faq), финальный CTA с «лестницей» (.stairs), футер.
- `prompts.html` — лид-магнит «18 промптов, которые пишут за тебя»: библиотека промптов с якорным меню и кнопками «Скопировать» (clipboard API).
- `tg-analytics.html` — лид-магнит «Аналитика ТГ канала и чата с ИИ»: инструкция выгрузки данных из Telegram (3 шага со скриншотами) + промпты SWOT-анализа канала и поиска тем по чату.
- `fonts/` — woff2 сабсеты (cyr/lat): Cormorant Garamond 600 (--serif), Manrope 400/500/600 (--sans), JetBrains Mono 400/500 (--mono).
- `img/` — фото и обложки. Обложки лид-магнитов: `gift-prompts.jpg`, `gift-analytics.jpg`, `gift-reels.jpg` (тёмный графит + бронза, 1536×1024). Скриншоты шагов TG: `tg-step-1.jpg`, `tg-step-2.jpg`.

## Стиль

- Палитра: ink `#171819`, graphite `#343331`, bronze `#D5AC91`, bronze-deep `#8E6A52`, milk `#EAE1D8`, paper `#F4EEE7`.
- Тон текстов: уверенный, экспертный, обращение на «ты» (исключение — подзаголовок блока подарков на «вы», так решил заказчик).
- Секции чередуют фоны: .light (milk), .paper, .dark (graphite), .deep (ink).
- Кнопки .btn имеют варианты под фон секции (.light .btn, .paper .btn.ghost и т.д.) — при добавлении кнопок проверять контраст на фоне секции.
- Мобильная адаптация: брейкпоинты 900px, 820px, 700px, 620px, 540px. Hero-плашки .chip-ai на мобильном: верхняя справа, нижняя слева (не перекрывать лицо на фото!).

## Контентные правила

- Интенсив: 18–20 января 2027, онлайн. Цена пакета записей 790 ₽ → 1590 ₽ после `switchAt = '2027-01-12T10:00:00+03:00'` (скрипт в index.html).
- Регистрация — только через выбор тарифа в #tariffs; кнопка блока подарков ведёт якорем туда.

## Заглушки, ждущие данных от заказчика

- `data-todo="tg"` / `data-todo="max"` — ссылки на каналы и ботов Telegram/MAX.
- `PAY_LINK_790` / `PAY_LINK_1590` — платёжные ссылки (скрипт внизу index.html).
- `data-todo="doc"` — политика персональных данных и договор-оферта.
- Контакт поддержки, реквизиты в футере, время эфиров.

## Деплой

```bash
git add -A && git -c user.name="SK-strategy" -c user.email="SK-strategy@users.noreply.github.com" commit -m "..." && git push
```

После push в `main` продакшен обновляется автоматически: cron на VPS `138.16.183.89` раз в минуту запускает `/usr/local/bin/personalcoach-deploy`, забирает репозиторий через read-only GitHub deploy key и синхронизирует файлы только в `/var/www/personalcoach.pro`. Лог: `/var/log/personalcoach-deploy.log`, исходник скрипта: `deploy/server-update.sh`. GitHub Pages не используется.

Для немедленной выкладки без ожидания cron можно выполнить `./deploy.sh`: rsync по SSH (`root`, ключ `~/.ssh/oknalog_deploy`) загружает файлы только в `/var/www/personalcoach.pro` и выставляет права 755/644. Если SSH зависает до запроса пароля, сначала отключить VPN.

Сайт работает в отдельном Docker-контейнере `personalcoach-site` (nginx), без публикации портов на хост. Общий Caddy проекта `ok-nalog` проксирует на него `personalcoach.pro` и выпускает TLS; блок домена хранится в `deploy/personalcoach.caddy` и добавлен в `/opt/ok-nalog/Caddyfile.prod`. Не изменять контейнеры, Compose и каталоги `ok-nalog`. При обновлении его `Caddyfile.prod` проверять, что блок `personalcoach.pro` сохранён.

После правок: дождаться автоматической выкладки, проверить изменения на https://personalcoach.pro, ответ 200 у https://oknalog.net и визуально мобильную версию.
