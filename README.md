# Finance Tracker

A full-stack personal finance management app to track expenses, loans, EMIs, credit cards, and money lent out — with an interest calculator and live accrued interest tracking.

---

## Tech Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Backend  | Spring Boot 3.2.5, Java 17, Maven       |
| Database | PostgreSQL (Supabase)                   |
| Frontend | React 18, Vite                          |
| API      | REST — Axios                            |
| AI Chat  | Groq API (Llama 3.1)                    |

---

## Features

- **Dashboard** — monthly expense summary, category breakdown bar chart, overdue finance records
- **Expenses** — add, edit, delete expenses with category filtering and date range filter
- **Finance Tracker** — manage loans, EMIs, credit cards, and money lent out (PAYABLE / RECEIVABLE)
  - Log payments against records
  - Auto-settle when fully paid
  - Live accrued interest based on start date
- **Interest Calculator** — compare simple vs compound interest; pick a start date to auto-fill tenure
- **AI Finance Assistant** — floating chat widget powered by Groq (Llama 3.1); answers questions about your expenses, loans, and financial summary using live DB data

---

## Project Structure

```
finance-tracker/
├── backend/          # Spring Boot API
│   └── src/main/java/com/financetracker/
│       ├── controller/
│       ├── service/
│       ├── entity/
│       ├── dto/
│       ├── repository/
│       ├── enums/
│       ├── config/
│       └── exception/
└── frontend/         # React + Vite
    └── src/
        ├── pages/
        ├── api/
        └── components/
```

---

## Local Setup

### Prerequisites

- Java 17+
- Maven 3.8+
- Node.js 18+
- A PostgreSQL database (Supabase recommended)

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd finance-tracker
```

### 2. Configure the database

Create `backend/src/main/resources/application-local.properties`:

```properties
# Direct connection (recommended)
spring.datasource.url=jdbc:postgresql://db.PROJECTREF.supabase.co:5432/postgres
spring.datasource.username=postgres
spring.datasource.password=YOUR_PASSWORD
spring.datasource.driver-class-name=org.postgresql.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect

server.port=8080

# Groq API key — get a free key at https://console.groq.com
groq.api-key=gsk_YOUR_GROQ_API_KEY
```

> This file is in `.gitignore` — never commit it.

### 3. Run the backend

```bash
cd backend
mvn clean install -DskipTests
mvn spring-boot:run
```

API will be available at `http://localhost:8080/api/v1`

On first startup, 13 default expense categories are seeded automatically.

### 4. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

App will be available at `http://localhost:5173`

---

## API Endpoints

| Method | Endpoint                          | Description                  |
|--------|-----------------------------------|------------------------------|
| GET    | /api/v1/summary                   | Dashboard totals             |
| GET    | /api/v1/categories                | List all categories          |
| POST   | /api/v1/categories                | Create category              |
| GET    | /api/v1/expenses                  | List expenses (with filters) |
| POST   | /api/v1/expenses                  | Add expense                  |
| PUT    | /api/v1/expenses/{id}             | Update expense               |
| DELETE | /api/v1/expenses/{id}             | Delete expense               |
| GET    | /api/v1/finance                   | List finance records         |
| POST   | /api/v1/finance                   | Create finance record        |
| PUT    | /api/v1/finance/{id}              | Update finance record        |
| PUT    | /api/v1/finance/{id}/settle       | Mark as settled              |
| DELETE | /api/v1/finance/{id}              | Delete finance record        |
| GET    | /api/v1/payments/record/{id}      | Payments for a record        |
| POST   | /api/v1/payments                  | Log a payment                |
| DELETE | /api/v1/payments/{id}             | Delete a payment             |
| POST   | /api/v1/calculator/interest       | Calculate interest           |
| POST   | /api/v1/chat                      | AI chat with financial context |

---

## Deployment

### Backend → Render

1. New Web Service → connect GitHub repo
2. Root Directory: `backend`
3. Build: `mvn clean package -DskipTests`
4. Start: `java -jar target/finance-tracker-0.0.1-SNAPSHOT.jar`
5. Add environment variables:
   ```
   SPRING_DATASOURCE_URL=jdbc:postgresql://...
   SPRING_DATASOURCE_USERNAME=postgres
   SPRING_DATASOURCE_PASSWORD=...
   SPRING_JPA_HIBERNATE_DDL_AUTO=update
   GROQ_API_KEY=gsk_...
   ```

### Frontend → Vercel

1. New Project → import repo
2. Root Directory: `frontend`, Framework: Vite
3. Add environment variable:
   ```
   VITE_API_URL=https://your-backend.onrender.com/api/v1
   ```

Update `frontend/src/api/client.js` to use the env variable:

```js
baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1'
```

Update CORS in `CorsConfig.java` to allow your Vercel domain.

---

## Database Tables

| Table          | Description                                    |
|----------------|------------------------------------------------|
| category       | Expense categories (seeded on startup)         |
| expense        | Daily spending records                         |
| finance_record | Loans, EMIs, credit cards, money lent/borrowed |
| payment_log    | Payments made against a finance record         |

---

## Stopping the Servers

```bash
# In each terminal
Ctrl + C
```

Or kill by port:

```bash
lsof -ti :8080 | xargs kill -9   # backend
lsof -ti :5173 | xargs kill -9   # frontend
```
