# Публикация сайта на хостинге (продакшен)

Сайт — это Next.js-приложение с серверной частью (`POST /api/lead`). Поэтому нужен
хостинг, где постоянно работает Node.js-процесс и есть постоянный диск
(счётчик заявок и журнал лежат в папке `data/`).

**Не подойдёт:** чисто статичный хостинг (GitHub Pages и т.п.) и обычный
PHP/shared-хостинг без Node.js — форма заявок там работать не будет.

**Подойдёт:**

- VPS/VDS с Ubuntu 22.04–24.04 (1–2 CPU, 2 ГБ RAM) — инструкция ниже на этот случай;
- либо хостинг с поддержкой Node.js-приложений и постоянным процессом
  (уточните у поддержки: «нужен Node 20+, постоянный процесс, порт настраивается,
  есть постоянный диск»). В этом случае шаги с Nginx/PM2, скорее всего, не нужны —
  просто укажите команды установки и старта из раздела 3.
- Vercel и подобные serverless-площадки без изменения кода **не рекомендуются**:
  их файловая система временная, папка `data/` с номером заявки будет теряться.

## 1. Подготовка

1. **Домен.** Зарегистрируйте домен (например, у того же хостера) и в его DNS
   укажите A-запись на IP вашего VPS: `домен → IP сервера` (и `www` при желании).
2. **VPS.** Закажите сервер с Ubuntu, сохраните IP, логин и пароль/ключ для SSH.
3. **Бот заявок.** Создайте бота через @BotFather, нажмите «Старт» в его диалоге
   и узнайте `chat_id` (см. `.env.example`). Токен и chat_id никуда не публикуйте.

## 2. Установка на VPS (Ubuntu)

Подключитесь по SSH и выполните по шагам:

```bash
# 1) Node.js 22 LTS и инструменты сборки
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs git nginx certbot python3-certbot-nginx
node -v   # должна быть версия 22.x

# 2) Код сайта
git clone https://github.com/Ibragames123/remont-byt.git ~/remont-byt
cd ~/remont-byt
git checkout main

# 3) Переменные окружения — ТОЛЬКО на сервере, в Git не попадают.
#    NEXT_PUBLIC_SITE_URL задавайте ДО сборки: он встраивается в страницы при build.
cp .env.example .env.local
nano .env.local
#    NEXT_PUBLIC_SITE_URL=https://ваш-домен.ru
#    TELEGRAM_BOT_TOKEN=токен-от-BotFather
#    TELEGRAM_CHAT_ID=ваш-chat_id
#    RESEND_* — необязательно, только если нужен дублирующий email

# 4) Зависимости и сборка
npm ci
npm run build

# 5) Автозапуск через PM2 (перезапуск после падений и перезагрузки сервера)
sudo npm install -g pm2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup        # выполните команду, которую напечатает pm2 startup
pm2 status         # приложение remont-byt должно быть online, порт 3000
```

Проверка без домена: откройте `http://IP-сервера:3000` — если открывается сайт,
серверная часть готова. (PM2 запускает ровно **один** экземпляр приложения —
так задумано: счётчик заявок в файле и лимит от спама хранятся в памяти одного процесса.)

## 3. Домен и HTTPS (Nginx + Let's Encrypt)

```bash
# Конфиг почти готовый: замените your-domain.ru на свой домен
sed 's/your-domain.ru/ваш-домен.ru/g' deploy/nginx.conf.example | sudo tee /etc/nginx/sites-available/remont-byt
sudo ln -s /etc/nginx/sites-available/remont-byt /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Сертификат HTTPS (должен быть доступен порт 80 и верный DNS)
sudo certbot --nginx -d ваш-домен.ru -d www.ваш-домен.ru
sudo systemctl enable --now certbot.timer  # автообновление сертификата

# Включите HTTP/2 в блоке 443 того же конфига (иначе сайт отдаётся по HTTP/1.1
# и Lighthouse показывает "Современная версия HTTP" с потерей ~200 мс):
#   sudo nano /etc/nginx/sites-available/remont-byt
# в server-блок с `listen 443 ssl` добавьте строку:  http2 on;
sudo nginx -t && sudo systemctl reload nginx
curl -s -o /dev/null -w '%{http_version} %{http_code}\n' https://ваш-домен.ru  # ожидается "2 200"

# Файрвол: только SSH, HTTP и HTTPS
sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw enable
```

После этого сайт живёт по `https://ваш-домен.ru`, а порт 3000 снаружи лучше не
открывать — Nginx уже проксирует на него локально.

## 4. Проверка после запуска

1. Откройте сайт с телефона и компьютера, проверьте обе темы (тёмную/светлую).
2. Отправьте тестовую заявку через форму: в Telegram придёт «Новая заявка №1…»,
   а на экране успеха покажется её номер. Вторая заявка — №2 и т.д.
3. Если Telegram молчит: на сервере выполните
   `curl https://api.telegram.org/bot<ВАШ_ТОКЕН>/getMe` — должен вернуться JSON бота.
   Заявки при этом всё равно сохраняются в `~/remont-byt/data/leads.jsonl`.
4. Проверьте логи: `pm2 logs remont-byt`.

## 5. Обновление сайта

```bash
cd ~/remont-byt
git pull origin main
npm ci               # нужен, только если менялись зависимости
npm run build
pm2 restart remont-byt --update-env
```

Файлы `.env.local` и папка `data/` в Git не входят — обновление их не трогает.

## 6. Резервные копии

Регулярно сохраняйте вне сервера (хотя бы раз в неделю):

- `data/lead-counter.json` — порядковый номер последней заявки;
- `data/reviews.json` — опубликованные настоящие отзывы (через форму на сайте с одобрением в админке или вручную);
- `data/pending-reviews.json` — отзывы с формы на сайте, ожидающие проверки в `/admin/reviews`;
- `data/leads.jsonl` — журнал заявок (если Telegram недоступен);
- `.env.local` — токен бота (хранить в надёжном месте, не в публичном доступе).

## 7. Перед публикацией не забудьте (контент)

- заменить демонстрационные отзывы на реальные (с согласия клиентов);
- вписать свои реквизиты в «Политику конфиденциальности» и проверить юр. статус;
- указать реальный `NEXT_PUBLIC_SITE_URL` (раздел 2, шаг 3).
