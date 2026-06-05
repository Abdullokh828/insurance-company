# Информационная подсистема страховой фирмы

## Описание проекта

**Информационная подсистема страховой фирмы** — это веб-приложение для автоматизации работы страховой компании. Система объединяет клиентскую часть, административную панель, backend API и базу данных MySQL.

Приложение позволяет:
- клиентам регистрироваться и входить в личный кабинет;
- просматривать каталог страховых услуг;
- оформлять онлайн-заявки на страхование;
- отслеживать статус своих заявок;
- просматривать выданные страховые полисы;
- отправлять сообщения через форму обратной связи;
- администратору управлять услугами, клиентами, заявками, полисами и сообщениями.

Система рассчитана на страховую фирму, которой нужен удобный цифровой инструмент для работы с клиентами, заявками и страховыми продуктами.

## Цель проекта

Цель проекта — создать удобную информационную систему для цифровизации процессов страховой фирмы:
- учет клиентов;
- учет страховых услуг;
- обработка заявок;
- выпуск и контроль полисов;
- контроль статусов заявок и полисов;
- административное управление данными.

Проект может использоваться как учебная full-stack система, демонстрационный прототип страховой платформы или основа для дальнейшего развития коммерческого приложения.

## Используемые технологии

Frontend:
- HTML5
- CSS3
- JavaScript
- Vite

Backend:
- Node.js
- Express.js

Database:
- MySQL

Дополнительно:
- mysql2
- dotenv
- cors
- bcryptjs
- jsonwebtoken
- express-validator
- nodemon
- concurrently

## Основной функционал

### Клиентская часть

#### 1. Регистрация клиента

Клиент может создать учетную запись через форму регистрации. При регистрации вводятся:
- имя;
- фамилия;
- email;
- телефон;
- пароль;
- подтверждение пароля.

Backend проверяет корректность email, обязательные поля и минимальную длину пароля. Пароль не сохраняется в открытом виде: он хэшируется с помощью `bcryptjs`. Новому пользователю автоматически назначается роль `client`.

#### 2. Авторизация

Пользователь входит в систему по email и паролю. После успешной авторизации backend выдает JWT-токен. Frontend сохраняет токен и данные пользователя в `localStorage`, после чего перенаправляет:
- клиента в личный кабинет;
- администратора в админ-панель.

#### 3. Каталог страховых услуг

Клиент может просматривать список активных страховых услуг. В каталоге отображаются:
- название услуги;
- категория;
- описание;
- стоимость;
- срок действия;
- кнопка перехода к деталям;
- кнопка оформления заявки.

В интерфейсе предусмотрены поиск и фильтрация по категориям.

#### 4. Оформление заявки

Авторизованный пользователь может оформить заявку на страхование. В форме указываются:
- выбранная страховая услуга;
- ФИО страхователя;
- дата рождения;
- паспортные данные;
- телефон;
- email;
- адрес проживания;
- комментарий.

После отправки заявка сохраняется в таблицу `applications` со статусом `pending`.

#### 5. Личный кабинет

В личном кабинете клиент видит:
- свои персональные данные;
- количество заявок;
- количество активных полисов;
- последние заявки;
- последние полисы.

#### 6. Мои заявки

Раздел заявок показывает список заявок клиента. Для каждой заявки отображаются:
- ID;
- страховая услуга;
- дата создания;
- статус;
- причина отказа, если заявка была отклонена.

Поддерживаемые статусы заявок:
- `pending` — новая заявка;
- `approved` — одобрена;
- `rejected` — отклонена;
- `issued` — выдан полис.

#### 7. Мои полисы

Раздел полисов показывает страховые полисы клиента. Для каждого полиса отображаются:
- номер полиса;
- страховая услуга;
- дата начала;
- дата окончания;
- статус.

Поддерживаемые статусы полисов:
- `active` — активен;
- `expired` — истек;
- `cancelled` — отменен.

#### 8. Контакты

Страница контактов содержит информацию о компании и форму обратной связи. Сообщения сохраняются в таблицу `contact_messages`.

### Административная часть

Админ-панель доступна только пользователю с ролью `admin`. Если пользователь не авторизован или не является администратором, frontend перенаправляет его на страницу входа.

#### 1. Статистика

Администратор видит сводные показатели:
- количество клиентов;
- количество услуг;
- количество заявок;
- количество ожидающих заявок;
- количество полисов;
- количество сообщений.

#### 2. Управление страховыми услугами

Backend поддерживает:
- добавление услуг;
- редактирование услуг;
- отключение услуг;
- soft delete через поле `is_active`.

В админ-панели услуги отображаются в отдельной вкладке.

#### 3. Управление клиентами

Администратор может:
- просматривать клиентов;
- видеть email и телефон;
- видеть статус блокировки;
- блокировать клиента;
- разблокировать клиента.

#### 4. Управление заявками

Администратор может:
- просматривать все заявки;
- видеть клиента, услугу, дату и статус;
- одобрять заявку;
- отклонять заявку с причиной.

#### 5. Автоматическое создание полиса

В системе предусмотрена логика создания полиса на основе заявки. При выпуске полиса backend:
- генерирует номер полиса;
- создает запись в таблице `policies`;
- назначает дату начала;
- рассчитывает дату окончания по сроку услуги;
- устанавливает статус `active`.

Также в админ-панели реализовано управление статусами уже существующих тестовых полисов.

#### 6. Управление полисами

Администратор может:
- просматривать все полисы;
- видеть клиента, услугу, даты начала и окончания;
- менять статус полиса.

#### 7. Сообщения обратной связи

Сообщения обратной связи сохраняются в базе данных. Backend поддерживает получение списка сообщений для администратора. В текущей версии основной интерфейс админ-панели сфокусирован на заявках, клиентах, полисах и услугах.

## Структура проекта

```text
insurance company/
├── frontend/
│   ├── index.html
│   ├── services.html
│   ├── service-details.html
│   ├── apply.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── applications.html
│   ├── policies.html
│   ├── contacts.html
│   ├── admin.html
│   ├── package.json
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── api.js
│       ├── app.js
│       ├── admin.js
│       └── services.js
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── applicationController.js
│   │   ├── authController.js
│   │   ├── contactController.js
│   │   ├── policyController.js
│   │   ├── serviceController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── validationMiddleware.js
│   ├── models/
│   │   ├── applicationModel.js
│   │   ├── contactModel.js
│   │   ├── policyModel.js
│   │   ├── serviceModel.js
│   │   └── userModel.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── authRoutes.js
│   │   ├── contactRoutes.js
│   │   ├── policyRoutes.js
│   │   ├── serviceRoutes.js
│   │   └── userRoutes.js
│   ├── app.js
│   ├── seed.js
│   └── package.json
├── database/
│   ├── schema.sql
│   └── seed.sql
├── .env
├── .env.example
├── package.json
└── README.md
```

## База данных

База данных называется:

```text
insurance_system
```

Основные таблицы:

### users

Хранит пользователей системы.

Основные поля:
- `id`
- `first_name`
- `last_name`
- `email`
- `phone`
- `password_hash`
- `role`
- `is_blocked`
- `created_at`
- `updated_at`

Роли:
- `client`
- `admin`

### insurance_services

Хранит страховые услуги.

Основные поля:
- `id`
- `title`
- `description`
- `category`
- `price`
- `duration_months`
- `conditions`
- `required_documents`
- `is_active`
- `created_at`
- `updated_at`

### applications

Хранит заявки клиентов.

Основные поля:
- `id`
- `user_id`
- `service_id`
- `full_name`
- `birth_date`
- `passport_number`
- `phone`
- `email`
- `address`
- `comment`
- `status`
- `rejection_reason`
- `created_at`
- `updated_at`

### policies

Хранит страховые полисы.

Основные поля:
- `id`
- `application_id`
- `user_id`
- `service_id`
- `policy_number`
- `start_date`
- `end_date`
- `premium_amount`
- `status`
- `created_at`
- `updated_at`

### contact_messages

Хранит сообщения обратной связи.

Основные поля:
- `id`
- `name`
- `email`
- `message`
- `status`
- `created_at`
- `updated_at`

## Установка проекта

Перейдите в папку проекта:

```bash
cd "E:\insurance company"
```

Установите зависимости корневого проекта:

```bash
npm install
```

Установите зависимости backend и frontend:

```bash
npm run install:all
```

## Настройка MySQL

Убедитесь, что MySQL запущен и доступен под пользователем `root`.

Создайте файл `.env` в корне проекта или используйте готовый `.env.example`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password123
DB_NAME=insurance_system
JWT_SECRET=change_this_secret_key
JWT_EXPIRES_IN=7d
```

Для backend также используется файл:

```text
backend/.env
```

Он должен содержать такие же параметры подключения.

## Создание и заполнение базы данных

В проекте есть два SQL-файла:

- `database/schema.sql` — создание базы и таблиц;
- `database/seed.sql` — начальные данные.

Рекомендуемый способ заполнения:

```bash
npm run seed --prefix backend
```

Команда применяет `schema.sql`, затем `seed.sql`.

Альтернативный способ через MySQL CLI в Windows `cmd`:

```cmd
mysql -u root -ppassword123 < database\schema.sql
mysql -u root -ppassword123 insurance_system < database\seed.sql
```

Seed-файл безопасен для повторного запуска: он очищает таблицы, сбрасывает `AUTO_INCREMENT` и заново добавляет тестовые данные.

## Запуск frontend и backend одновременно

Из корня проекта:

```bash
npm install
npm run install:all
npm run dev
```

После запуска:

- frontend: `http://localhost:5173`
- backend: `http://localhost:3000`
- health-check API: `http://localhost:3000/api/health`
- список услуг API: `http://localhost:3000/api/services`

Frontend запускается через Vite и открывается как веб-сайт, а не через `file://`.

## Как пользоваться системой

### Вход администратора

1. Откройте `http://localhost:5173/login.html`.
2. Введите тестовые данные администратора.
3. После входа откройте `http://localhost:5173/admin.html`.
4. Используйте вкладки `Заявки`, `Клиенты`, `Полисы`, `Услуги`.

### Работа клиента

1. Откройте `http://localhost:5173/register.html` и создайте аккаунт либо войдите тестовым клиентом.
2. Откройте каталог услуг.
3. Выберите услугу.
4. Оформите заявку.
5. Проверьте статус заявки в личном кабинете.
6. Просмотрите полисы в разделе `Мои полисы`.

## Тестовые логины и пароли

Администратор:

```text
email: admin@insurance.local
password: admin12345
```

Тестовые клиенты:

```text
email: client1@test.com
password: password123
```

```text
email: client2@test.com
password: password123
```

```text
email: client3@test.com
password: password123
```

## API endpoints

Базовый URL backend:

```text
http://localhost:3000/api
```

### Health

```http
GET /api/health
```

Проверяет работу backend и подключение к MySQL.

### Auth

```http
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

### Services

```http
GET    /api/services
GET    /api/services/:id
POST   /api/services
PUT    /api/services/:id
DELETE /api/services/:id
```

Создание, редактирование и отключение услуг доступны только администратору.

### Applications

```http
POST  /api/applications
GET   /api/applications/my
GET   /api/applications
PATCH /api/applications/:id/status
```

### Policies

```http
GET /api/policies/my
GET /api/policies
```

### Users

```http
GET   /api/users/profile
GET   /api/users
PATCH /api/users/:id/block
```

### Contacts

```http
POST /api/contacts
GET  /api/contacts
```

### Admin

```http
GET /api/admin/dashboard
GET /api/admin/stats
GET /api/admin/applications
GET /api/admin/users
GET /api/admin/policies
PUT /api/admin/applications/:id/approve
PUT /api/admin/applications/:id/reject
PUT /api/admin/users/:id/block
PUT /api/admin/users/:id/unblock
PUT /api/admin/policies/:id/status
```

Admin endpoints требуют JWT-токен пользователя с ролью `admin`.

## Безопасность

В проекте реализованы базовые механизмы безопасности:

- пароли хранятся в виде bcrypt-хэшей;
- авторизация выполняется через JWT;
- приватные маршруты защищены middleware;
- административные маршруты проверяют роль `admin`;
- входные данные валидируются через `express-validator`;
- CORS настроен для frontend на `http://localhost:5173`.

## Проверка работоспособности

Проверить backend:

```bash
curl http://localhost:3000/api/health
```

Проверить услуги:

```bash
curl http://localhost:3000/api/services
```

Проверить frontend:

```text
http://localhost:5173
```

Проверить админ-панель:

```text
http://localhost:5173/admin.html
```

## Примечания для разработки

- Backend запускается на порту `3000`.
- Frontend запускается на порту `5173`.
- Для одновременного запуска используется `concurrently`.
- Для автоматического перезапуска backend используется `nodemon`.
- Для разработки frontend используется Vite.
- Если база очищена, повторно выполните `npm run seed --prefix backend`.
