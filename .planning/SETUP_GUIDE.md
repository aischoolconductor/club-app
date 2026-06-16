# ClubApp — Credentials & Setup Guide

## How to obtain everything the Team Lead needs

---

## 1. Stripe Keys (Payments)

### Step-by-step

1. Открой https://dashboard.stripe.com/register
2. Заполни email, имя, пароль, страну
3. Подтверди email (письмо придёт на почту)
4. После входа — ты в Dashboard
5. В левом меню нажми **Developers** → **API keys**
6. На странице увидишь:
   - **Publishable key** — `pk_test_...` (не нужен, фронтенд сам получит)
   - **Secret key** — `sk_test_...` — **скопируй его**
7. Прокрути ниже до **Webhooks** → нажми **Add endpoint**
   - URL: `https://your-domain.com/api/webhooks/stripe` (для локальной разработки пока пропусти)
   - Events: выбери `checkout.session.completed`
   - Нажми **Add endpoint**
8. После создания endpoint, раскрой **Signing secret** — `whsec_...` — **скопируй его**

### Куда вставить

Открой `/Users/posthuman/Projects/Club-App/backend/.env` и добавь:

```env
STRIPE_SECRET_KEY=sk_test_твой_ключ
STRIPE_WEBHOOK_SECRET=whsec_твой_секрет
```

### Проверка

```bash
cd /Users/posthuman/Projects/Club-App/backend
bun run src/index.ts
# Должен запуститься без ошибок "STRIPE_SECRET_KEY not configured"
```

---

## 2. Email Service (Password Reset)

Варианты — выбери один:

### Вариант A: Resend (проще всего)

1. Открой https://resend.com/signup
2. Зарегистрируйся (можно через GitHub)
3. В Dashboard нажми **API Keys** → **Create API Key**
4. Назови `ClubApp Dev`, скопируй ключ `re_...`
5. Там же добавь домен для отправки (Verification → Add Domain) — или используй тестовый режим

### Вариант B: SendGrid

1. Открой https://signup.sendgrid.com
2. Зарегистрируйся (Free tier: 100 писем/день)
3. Settings → API Keys → Create API Key → Full Access
4. Скопируй ключ `SG....`

### Куда вставить

В `.env`:

```env
# Если Resend:
RESEND_API_KEY=re_твой_ключ
# Если SendGrid:
SENDGRID_API_KEY=SG.твой_ключ
EMAIL_FROM=noreply@твой-домен.com
```

---

## 3. DeepSeek API Key (Content Scraper)

DeepSeek API совместим с OpenAI SDK — просто меняем base URL.

1. Открой https://platform.deepseek.com/signup
2. Зарегистрируйся (email или GitHub)
3. После входа: слева **API Keys** (https://platform.deepseek.com/api_keys)
4. Нажми **Create new API key**
5. Назови `ClubApp Scraper`
6. **Скопируй ключ** `sk-...` (показывается только один раз!)
7. Пополни баланс: https://platform.deepseek.com/top_up
   - Минимум $2, DeepSeek-V3 — ~500 скрапингов на $1

### Куда вставить

В `.env`:

```env
DEEPSEEK_API_KEY=sk-твой_ключ
DEEPSEEK_BASE_URL=https://api.deepseek.com
```

### Проверка

```bash
curl -X POST https://api.deepseek.com/v1/chat/completions \
  -H "Authorization: Bearer sk-твой_ключ" \
  -H "Content-Type: application/json" \
  -d '{"model":"deepseek-chat","messages":[{"role":"user","content":"ping"}]}'
# Должен вернуть JSON с ответом
```

## 4. S3 Storage (Logo/Poster Uploads)

Варианты — выбери один:

### Вариант A: Cloudflare R2 (бесплатно 10 ГБ)

1. Открой https://dash.cloudflare.com/sign-up
2. Зарегистрируйся, подтверди email
3. Слева в меню: **R2** → **Create bucket**
4. Название: `clubapp-uploads`
5. После создания: **Settings** → **R2 API Tokens** → **Create API Token**
6. Разрешения: **Object Read & Write**
7. Скопируй:
   - Access Key ID
   - Secret Access Key
   - Endpoint URL (выглядит как `https://<id>.r2.cloudflarestorage.com`)

### Вариант B: AWS S3 (5 ГБ бесплатно на 12 мес)

1. https://aws.amazon.com/free → Create AWS Account (нужна карта)
2. После входа: поиск "S3" → **Create bucket**
3. Название: `clubapp-uploads-<random>`
4. Регион: `us-east-1`
5. IAM → Users → Create user → Attach policy `AmazonS3FullAccess`
6. Security credentials → Create access key → Application outside AWS
7. Скопируй Access Key + Secret Key

### Куда вставить

В `.env`:

```env
S3_ENDPOINT=https://<id>.r2.cloudflarestorage.com
S3_REGION=auto          # для R2 — auto, для AWS — us-east-1
S3_BUCKET=clubapp-uploads
S3_ACCESS_KEY=твой_access_key
S3_SECRET_KEY=твой_secret_key
```

---

## 5. Apple Developer Account (iOS Build)

1. Открой https://developer.apple.com/programs/enroll/
2. Нажми **Start Your Enrollment**
3. Войди в Apple ID (или создай новый)
4. Заполни информацию:
   - Entity Type: **Individual** (если ты физлицо) или **Organization** (если компания, нужен D-U-N-S номер)
   - Имя, адрес, телефон
5. Оплати **$99/год** (карта или Apple Pay)
6. После оплаты — аккаунт активируется в течение 48 часов
7. После активации: https://developer.apple.com/account
   - Иди в **Certificates, Identifiers & Profiles**
   - Это понадобится позже для сборки через Expo EAS Build

### Что нужно от тебя сейчас

Факт наличия аккаунта. Когда приступим к сборке — понадобится:
- Apple ID email + пароль (для Expo EAS)
- App Store Connect Team ID

---

## 6. Google Play Developer Account (Android Build)

1. Открой https://play.google.com/console/signup
2. Войди в Google-аккаунт (или создай новый)
3. Заполни:
   - Developer name (будет видно в магазине)
   - Email, телефон
4. Оплати **$25** (единоразово, карта)
5. Верификация может занять до 48 часов

### Что нужно от тебя сейчас

Факт наличия аккаунта. Для сборки понадобится:
- Google Play Console доступ (email)

---

## 7. Production Domains

Для каждого клуба нужен домен. Для начала:

1. Выбери регистратор: **Namecheap**, **Cloudflare Registrar**, **Porkbun** (дешевле всего)
2. Купи домен для первого тестового клуба, например: `velvetnoir.club`
3. В настройках домена (DNS) добавь:
   - A-запись → IP сервера
   - CNAME `www` → домен

### Куда вставить

В `.env` или `club.config.template.json`:

```env
CLUB_DOMAIN=velvetnoir.club
CORS_ORIGIN=https://velvetnoir.club,https://www.velvetnoir.club
```

---

## 8. Production Database

Варианты — выбери один:

### Вариант A: Supabase (бесплатно 500 МБ)

1. https://supabase.com/dashboard/sign-in → войди через GitHub
2. **New project** → название `clubapp`
3. Пароль для БД: сгенерируй и сохрани
4. Region: выбери ближайший
5. После создания: **Settings** → **Database** → **Connection string**
6. Выбери вкладку **URI**, скопируй строку

### Вариант B: Railway (бесплатный trial $5)

1. https://railway.app → войди через GitHub
2. **New Project** → **Deploy PostgreSQL**
3. Нажми на БД → вкладка **Connect** → скопируй **PostgreSQL Connection URL**

### Куда вставить

В `.env`:

```env
DATABASE_URL=postgresql://postgres.xxx:password@aws-0-region.pooler.supabase.com:5432/postgres
```

---

## Порядок действий (рекомендуемый)

Сделай в этом порядке — от простого к сложному:

1. ✅ **DeepSeek ключ** (5 минут, пополнить от $2, ~500 скрапингов на $1)
2. ✅ **Resend** (5 минут, бесплатно 100 писем/день)
3. ✅ **Cloudflare R2** (10 минут, бесплатно 10 ГБ)
4. ✅ **Stripe** (10 минут, test mode работает сразу)
5. ⏳ **Apple Developer** (до 48 часов, $99/год)
6. ⏳ **Google Play** (до 48 часов, $25)
7. ⏳ **Домен** (мгновенно после покупки, ~$10/год)
8. ⏳ **Production БД** (10 минут, Supabase — бесплатно)

После пунктов 1-4 приложение будет полностью функционально локально.
