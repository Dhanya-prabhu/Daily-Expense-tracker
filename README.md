# Daily Expense Tracker

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** web application built as part of the technical assessment for the **Software Developer Intern position at Frigga Cloud**.

---

## 1. Project Description

**Daily Expense Tracker** is a responsive personal finance dashboard that helps users record, organize, search, filter, update, delete, and visualize their daily spending in one place. All data is persisted in MongoDB through a RESTful Express.js backend and displayed in real time using a Vite-powered React frontend.

---

## 2. Problem Statement

People often struggle to track their everyday expenses consistently. Without a centralized log, it is easy to lose sight of:
- Where money is being spent each day.
- Which categories account for the largest share of spending.
- How much is spent within the current calendar month.

Daily Expense Tracker solves this with a clean, fast, beginner-friendly interface backed by persistent database storage and automated aggregations.

---

## 3. Project Objectives

- Record daily expenses with validation on both frontend and backend.
- View all recorded expenses sorted from newest to oldest.
- Edit and delete existing expenses safely (with confirmation modal).
- Categorize expenses and track payment methods.
- Search expenses by title and filter by category, payment method, exact date, or date range.
- Monitor real-time totals (overall, today, current month, transaction count) from MongoDB aggregations.
- Understand spending patterns through interactive category and monthly charts.
- Demonstrate clean separation of concerns across frontend, backend, and database layers.

---

## 4. Features and Functionality

- **Dashboard:** Displays 4 live summary cards (*Total Expenses*, *Today's Expenses*, *This Month's Expenses*, *Total Transactions*), a category-wise donut chart, and the 5 most recent transactions with quick Edit/Delete actions.
- **Add Expense:** Validated form supporting Title, Amount (₹), Category, Date, Payment Method, and optional Description. Prevents duplicate submissions while saving.
- **All Expenses:** Responsive table displaying all records newest-first with proper Indian Rupee (`₹`) formatting, category badges, payment pills, tooltips for descriptions, and an empty state when no records exist.
- **Edit Expense:** Modal form pre-populated with the selected expense's values, validated before updating MongoDB.
- **Delete Expense:** In-app confirmation modal displaying the expense details before permanently removing the record from MongoDB and refreshing all totals.
- **Search & Filters:**
  - Search by expense title (case-insensitive, debounced, regex-safe)
  - Filter by Category
  - Filter by Payment Method
  - Filter by Exact Date
  - Filter by Date Range (*From Date* / *To Date*)
  - Clear All Filters button with live filtered count and total
- **Expense Analytics:** Key KPIs (*Total Expenditure*, *Highest Spending Category*, *Average Expense*, *Total Transactions*), *Monthly Spending Summary* bar chart, *Category-Wise Distribution* donut chart, ranked *Category Breakdown* bars, and *Payment Methods Used* breakdown.
- **Error Handling & Health Indicator:** Live sidebar badge showing backend + MongoDB connectivity, friendly error banners with Retry buttons when the API is unreachable, inline field validation errors, and toast notifications for all mutations.

---

## 5. Technologies Used

| Layer | Technologies |
|---|---|
| **Frontend** | React.js, JavaScript (ES6+), HTML5, CSS3 (Vanilla CSS), Axios, React Hooks (`useState`, `useEffect`, `useCallback`), Vite, Recharts |
| **Backend** | Node.js, Express.js, JavaScript (CommonJS), REST API, CORS, dotenv |
| **Database** | MongoDB, Mongoose |
| **Testing** | Jest, Supertest |
| **Tools** | Visual Studio Code, Code0 VS Code Extension, Antigravity, Git & GitHub |

---

## 6. Application Architecture

The application follows a decoupled three-tier MERN architecture:

```
┌───────────────────────────┐        HTTP / JSON (Axios)        ┌───────────────────────────┐
│   React Frontend (Vite)   │  ──────────────────────────────►  │   Express.js REST API     │
│   http://localhost:5173   │  ◄──────────────────────────────  │   http://localhost:5000   │
└───────────────────────────┘                                   └─────────────┬─────────────┘
                                                                              │ Mongoose ODM
                                                                              ▼
                                                                ┌───────────────────────────┐
                                                                │    MongoDB Database       │
                                                                │  daily_expense_tracker    │
                                                                └───────────────────────────┘
```

- **Frontend (`client/`)**: Uses React components and pages to collect user input, perform client-side validation, and call REST APIs via a centralized Axios service (`expenseService.js`).
- **Backend (`server/`)**: Separates concerns into `config/`, `models/`, `controllers/`, `routes/`, and `middleware/`. `app.js` configures Express so Jest/Supertest can import it without starting a network port, while `server.js` connects to MongoDB and starts listening.
- **Database (MongoDB)**: Stores documents in the `expenses` collection with schema validation, timestamps, and indexes for fast sorting and filtering.

---

## 7. Project Folder Structure

```text
Daily-Expense-Tracker/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── EditExpenseModal.jsx
│   │   │   ├── ExpenseChart.jsx
│   │   │   ├── ExpenseForm.jsx
│   │   │   ├── ExpenseTable.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Icons.jsx
│   │   │   ├── Notification.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── SummaryCard.jsx
│   │   ├── pages/
│   │   │   ├── AddExpense.jsx
│   │   │   ├── AllExpenses.jsx
│   │   │   ├── Analytics.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── services/
│   │   │   └── expenseService.js
│   │   ├── utils/
│   │   │   └── constants.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── expenseController.js
│   ├── middleware/
│   │   └── errorMiddleware.js
│   ├── models/
│   │   └── Expense.js
│   ├── routes/
│   │   └── expenseRoutes.js
│   ├── tests/
│   │   └── expense.test.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## 8. MongoDB Database Schema

Collection: `expenses` (defined in `server/models/Expense.js`)

| Field | Type | Required | Constraints / Notes |
|---|---|---|---|
| `_id` | `ObjectId` | Auto | Unique MongoDB document identifier |
| `title` | `String` | Yes | Trimmed, 2–120 characters |
| `amount` | `Number` | Yes | Finite number strictly greater than `0` |
| `category` | `String` | Yes | Enum: `Food`, `Transportation`, `Shopping`, `Entertainment`, `Healthcare`, `Education`, `Bills & Utilities`, `Other` |
| `date` | `Date` | Yes | Valid calendar date (stored at UTC midnight for timezone consistency) |
| `paymentMethod` | `String` | Yes | Enum: `Cash`, `UPI`, `Debit Card`, `Credit Card`, `Net Banking` |
| `description` | `String` | No | Trimmed, max 500 characters, defaults to `""` |
| `createdAt` | `Date` | Auto | Added via Mongoose `timestamps: true` |
| `updatedAt` | `Date` | Auto | Updated automatically via `timestamps: true` |

Indexes: `{ date: -1, createdAt: -1 }`, `{ category: 1 }`, `{ paymentMethod: 1 }`.

---

## 9. API Documentation

Base URL: `http://localhost:5000/api`

| HTTP Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Check API server and MongoDB connection state |
| `POST` | `/api/expenses` | Create a new expense |
| `GET` | `/api/expenses` | Get all expenses (supports query params below) |
| `GET` | `/api/expenses/:id` | Get a single expense by MongoDB ObjectId |
| `PUT` | `/api/expenses/:id` | Update an existing expense |
| `DELETE` | `/api/expenses/:id` | Delete an expense |
| `GET` | `/api/expenses/summary` | Get dashboard totals, category breakdown, and 5 recent expenses |
| `GET` | `/api/expenses/analytics` | Get category distribution, monthly totals, average, and top category |

### Supported Query Parameters for `GET /api/expenses`
- `search` — case-insensitive partial title search (special regex characters safely escaped)
- `category` — filter by category name
- `paymentMethod` — filter by payment method
- `date` — exact day (`YYYY-MM-DD`)
- `startDate` & `endDate` — inclusive date range (`YYYY-MM-DD`)

### Supported Query Parameter for `GET /api/expenses/summary`
- `today` — optional client local calendar date (`YYYY-MM-DD`) so "Today's Expenses" and "This Month's Expenses" accurately match the user's timezone.

### Sample `POST /api/expenses` Request Body
```json
{
  "title": "Metro Card Recharge",
  "amount": 500,
  "category": "Transportation",
  "date": "2026-12-30",
  "paymentMethod": "UPI",
  "description": "Monthly commute recharge"
}
```

### Standard Response Shape
Success:
```json
{
  "success": true,
  "message": "Expense added successfully.",
  "data": { "...expense document..." }
}
```
Error:
```json
{
  "success": false,
  "message": "Amount must be a positive number greater than 0.",
  "errors": ["Amount must be a positive number greater than 0."]
}
```

---

## 10. Installation Instructions

### Prerequisites
- **Node.js** (v18 or higher; developed with v22.23.5)
- **npm**
- **MongoDB** (Local installation, Docker `mongo:7`, or MongoDB Atlas cluster)

### Steps
1. Clone the repository:
   ```bash
   git clone <your-github-repo-url>
   cd Daily-Expense-Tracker
   ```
2. Install backend dependencies:
   ```bash
   cd server
   npm install
   ```
3. Install frontend dependencies:
   ```bash
   cd ../client
   npm install
   ```

---

## 11. Environment Configuration

Copy the example files and fill in your local values (never commit `.env` files to GitHub):

**Backend (`server/.env`):**
```bash
cp server/.env.example server/.env
```
Variables:
- `PORT=5000`
- `NODE_ENV=development`
- `MONGO_URI=mongodb://127.0.0.1:27017/daily_expense_tracker` (or your MongoDB Atlas SRV URI)
- `CLIENT_URL=http://localhost:5173`
- `TEST_MONGO_URI=mongodb://127.0.0.1:27017/daily_expense_tracker_test`

**Frontend (`client/.env` — optional):**
```bash
cp client/.env.example client/.env
```
Variables:
- `VITE_API_URL=http://localhost:5000/api`

---

## 12. How to Run the Application

1. Ensure MongoDB is running (e.g., local `mongod`, MongoDB Atlas, or Docker):
   ```bash
   docker run -d --name expense-tracker-mongo -p 27017:27017 mongo:7
   ```
2. Start the **backend** server (in terminal 1):
   ```bash
   cd server
   npm run dev   # or: npm start
   ```
   Backend runs at `http://localhost:5000`.
3. Start the **frontend** app (in terminal 2):
   ```bash
   cd client
   npm run dev
   ```
   Frontend runs at `http://localhost:5173`.
4. Open `http://localhost:5173` in your browser. Confirm the sidebar badge shows **API & MongoDB Connected**.

---

## 13. Testing and Debugging

### Automated Backend Integration Tests (Jest + Supertest)
Run against a real MongoDB test database (`TEST_MONGO_URI`):
```bash
cd server
npm test
```

Executed test results (`tests/expense.test.js` — **11 passed, 11 total** in `2.639 s`):
- `GET /api/health` returns healthy status and connected database
- `POST /api/expenses` creates a valid expense and persists it in MongoDB
- `POST /api/expenses` rejects empty payload, negative amount, zero amount, invalid category, and invalid calendar date (`2026-02-31`)
- `GET /api/expenses` returns an empty list cleanly when no records exist
- `GET /api/expenses` returns newest expenses first and accurately handles title search (including regex metacharacters like `(Dec)`), category filter, payment method filter, exact date filter, date range filter, and invalid date range (`400`)
- `GET /api/expenses/:id` fetches a record and returns `400` for invalid ObjectIds and `404` for missing IDs
- `PUT /api/expenses/:id` updates an existing expense and validates updated fields
- `DELETE /api/expenses/:id` removes the record and returns `404` on repeat deletion
- `GET /api/expenses/summary` accurately computes total, today, monthly, transaction count, and category breakdown
- `GET /api/expenses/analytics` accurately computes total, average, highest spending category, and monthly summary
- Unknown route returns consistent `404` JSON response

### Frontend Build Verification
```bash
cd client
npm run build
```
Verified cleanly with Vite (`dist/` bundle generated with zero errors).

### Manual / Browser End-to-End Test Results
Tested live against running Express (`:5000`), React (`:5173`), and MongoDB 7:
- **Empty State:** Verified Dashboard showed `₹0` totals, `0` transactions, and empty state guidance.
- **Invalid Form Submissions:** Verified empty submit triggered inline errors for title, amount, and category; negative amount (`-100`) triggered `"Amount must be a positive number greater than 0."`.
- **Backend Unavailable Behavior:** Observed sidebar displaying `Backend Disconnected` and error banner `"Unable to reach the backend server. Please make sure the server is running on port 5000."` when requests to port 5000 were blocked.
- **Create Flow:** Added 4 expenses (`₹180`, `₹500`, `₹1,850`, `₹650`), confirming toast notifications and live total updates (`₹3,180`).
- **Search & Filtering:** Verified search (`"Metro"` -> 1 record, `₹500`), category filter (`"Food"` -> 1 record, `₹180`), date range filter (`2026-12-01` to `2026-12-30` -> 3 records, `₹2,530`), and `Clear All Filters`.
- **Edit Flow:** Edited `JavaScript Mastery Book` (`₹650`) to `MERN Stack Book` (`₹700`); confirmed updated row and new total (`₹3,230`).
- **Delete Flow:** Added `Temp Coffee` (`₹95`), confirmed deletion modal appeared, deleted record, and verified total returned to `₹3,230`.
- **Dashboard & Analytics Verification:** Confirmed Dashboard (`Total: ₹3,230`, `Today: ₹680`, `This Month: ₹2,530`, `Transactions: 4`) and Analytics (`Total: ₹3,230`, `Top Category: Bills & Utilities`, `Average: ₹807.50`, `Transactions: 4`) matched actual MongoDB records with zero console errors.
- **UI Polish Fixes Applied After Testing:**
  1. Repositioned toast notifications from top-right to bottom-right so they never overlap header buttons.
  2. Changed the All Expenses filter bar from 6 cramped columns to a balanced 3-column, 2-row grid.
  3. Added a compact Dashboard table layout (stacking Date & Payment under Title) to prevent horizontal scrolling at 1280px.
  4. Aligned Analytics KPI card top rows on a consistent baseline.

*(Note: Manual Postman / Thunder Client collection verification can also be performed directly against the endpoints documented in Section 9.)*

---

## 14. Screenshots



- **Dashboard:** `![Dashboard Screenshot](Daily-Expense-Tracker\screenshots\dashboard.png)` 
- **All Expenses (Search & Filters):** `![All Expenses Screenshot](Daily-Expense-Tracker\screenshots\AllExpenses.png)` *
- **Add / Edit Expense Form:** `![Add Expense Screenshot](Daily-Expense-Tracker\screenshots\Add_expense.png)` 
- **Analytics Page:** `![Analytics Screenshot](Daily-Expense-Tracker\screenshots\Analytics2.png)` 

---

## 15. Code0 AI Development Experience

The Frigga Cloud assessment requires using the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0).

> **Placeholder:** Complete the activities below yourself inside VS Code with Code0, then replace the placeholder cells with your actual prompts, suggestions, verification steps, and outcomes before submitting.

| Development Activity | Code0 Usage | Independent Verification | Outcome |
|---|---|---|---|
| **1. Application Understanding** | Explain how React, Express, and MongoDB communicate across `expenseService.js`, `expenseRoutes.js`, `expenseController.js`, and `Expense.js`. Describe the complete flow when a user adds an expense. | Read and traced the frontend service, backend routes, controller, model, and server configuration to understand how data moves through the application. | Understood the complete request-response flow: React → Axios → Express → Controller → Mongoose → MongoDB. Learned the responsibility of each layer. |
| **2. React Component Review** | Review the expense form validation in `ExpenseForm.jsx`. Identify potential issues in title, amount, date, category, and payment method validation. | Reviewed the component's validation logic and compared frontend validation rules with backend validation. Identified an issue where invalid calendar dates could pass frontend validation. | Understood the importance of consistent frontend and backend validation. Identified an opportunity to improve date validation and error handling. |
| **3. Backend API Review** | Explain why static routes such as `/summary` and `/analytics` should be declared before the dynamic `/:id` route in `expenseRoutes.js`. | Traced the Express route definitions and controller functions to understand how incoming API requests are matched and handled. | Learned that Express processes routes in declaration order. Static routes should be placed before dynamic routes to prevent incorrect route matching. Also understood centralized error handling and HTTP status codes. |
| **4. MongoDB & Mongoose Integration** | Explain the Mongoose schema defined in `Expense.js`, including field validation, enums, timestamps, and database indexes. | Inspected the schema and traced how the controller uses `Expense.create()` to validate and save expense data. | Understood required fields, minimum and maximum values, enum restrictions, automatic timestamps, and indexes used to improve database query performance. |
| **5. Debugging & Refactoring** | Identify and fix the issue where an impossible calendar date, such as `2026-02-30`, could pass the frontend date validation. | Compared frontend and backend date validation logic. Attempted to improve validation by checking whether the parsed date's year, month, and day match the original input. Final browser and test verification is still pending. | Learned how JavaScript date parsing can automatically roll invalid dates into another month. Understood the importance of testing edge cases and verifying fixes before considering them complete. |

### Key Takeaways

- Understood the complete MERN application architecture and data flow.
- Improved understanding of React form validation and component responsibilities.
- Learned Express route matching and backend error handling.
- Explored Mongoose schema validation, timestamps, and indexing.
- Practised identifying bugs, reviewing code, and suggesting improvements.
- Learned the importance of testing edge cases and verifying code changes.

---

## 16. Known Limitations

- **Single-user workspace:** No user authentication or login system is included (all expenses share one collection).
- **Fixed currency (INR ₹):** Currency formatting uses `en-IN` (`₹`) without multi-currency conversion.
- **No CSV/PDF export yet:** Reports are viewed interactively inside the browser.
- **No budget limits / alerts:** Tracks actual spending without monthly budget threshold alerts.

---

## 17. Future Enhancements

- Add user authentication and authorization (JWT + bcrypt) so multiple users have private expense logs.
- Add monthly budget targets with visual progress alerts.
- Support exporting filtered expenses as CSV or PDF reports.
- Support recurring expenses (rent, subscriptions, utility bills).
- Support receipt image uploads and multi-currency selection.

---

## 18. Author Information

- **Author:** Dhanya Gajanan Prabhu
- **Assessment:** Software Developer Intern Technical Assessment — Frigga Cloud
- **GitHub:** https://github.com/Dhanya-prabhu
- **Email:** dhanyaprabhu23@gmail.com
