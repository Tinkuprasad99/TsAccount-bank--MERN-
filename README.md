# TsAccount Banking Demo

## Local setup

This project is a learning/demo app, not a real bank. Do not use it to store
real financial data or process real funds. MongoDB must be running locally.

In PowerShell, configure and start the backend:

```powershell
cd backend
Copy-Item .env.example .env
```

Edit `backend/.env` and set a random `JWT_SECRET` of at least 32 characters.
The first Main Admin is created through a one-time signup page after the
backend starts. Then run:

```powershell
node -p "require('node:crypto').randomBytes(32).toString('hex')"
npm install
npm run dev
```

In a second terminal, start the Vite frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. On a fresh database, visit `/admin/login` and
choose **First-time setup: create Main Admin** (or open `/admin/signup`).
Enter the Main Admin's name, address, email, phone number and a password of at
least 12 characters. Setup is allowed only once and locks after the first
administrator is created. If the database already contains an Admin, setup is
considered complete and that Admin must sign in.

Customers are account-holder records, not
sign-in users: customer self-signup and customer login are disabled. Managers
sign up at `/signup` and require administrator approval. An approved Manager
can create and manage their own customer records; account changes and removals
are scoped to the Manager's customers. Removing a customer deactivates the
account while preserving its transaction history.

The Main Admin can invite additional administrators by email. Administrator
signup is completed from a one-time email invitation link; the signup page
verifies it automatically without asking for a code. The header lock icon
opens Main Admin sign-in at `/admin/login`; Manager sign-in is available in
the header at `/manager/login`. The Main Admin dashboard manages Manager
records and all customer accounts, displays manager/customer data and account
transaction history, and can activate or deactivate Managers.

Administrators can add an international-format phone number to an account and
open a prefilled email or SMS draft from the account detail view. These drafts
use the device's configured mail/messaging app and must be reviewed and sent
there; the demo does not deliver messages through a server provider.

## API routes

- `POST /api/signup` (creates a pending Manager only), `POST /api/signup/admin/confirm` (creates an invited admin after code verification)
- `POST /api/login`, `POST /api/manager/login` (Manager-only sign in)
- `POST /api/admin/login` (administrator-only sign in)
- `GET /api/admin/setup/status`, `POST /api/admin/setup` (public, one-time Main Admin setup; closed after first Admin)
- `POST /api/admin/admin-invitations` (admin-only; sends a signup link by SMTP)
- `GET /api/me` (signed-in Manager or administrator; customer sign-in is disabled)
- `GET /api/admin/customers`, `GET /api/admin/customers/:id`
- `GET /api/admin/managers`, `PATCH /api/admin/managers/:id/approval`
- `PATCH /api/admin/managers/:id`, `PATCH /api/admin/managers/:id/status`
- `POST /api/admin/accounts` (admin-only creation of customer accounts)
- `PATCH /api/admin/customers/:id`, `PATCH /api/admin/customers/:id/approval`
- `PATCH /api/admin/customers/:id/reopen`, `DELETE /api/admin/customers/:id`
- `POST /api/admin/customers/:id/transactions`
- `GET /api/admin/transactions`
- `GET|POST /api/manager/customers`, `GET /api/manager/customers/:id`
- `PATCH /api/manager/customers/:id`, `DELETE /api/manager/customers/:id`
- `PATCH /api/manager/customers/:id/reopen`
- `POST /api/manager/customers/:id/transactions`, `GET /api/manager/transactions`

Admin endpoints require an administrator JWT. Manager endpoints require an
approved manager JWT and scope every customer/transaction query to that
manager's `managerId`. Manager and administrator passwords are hashed;
customer records do not have login credentials. Balances are stored as integer
paise. Debits cannot make a balance negative.

Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`,
`SMTP_PASSWORD`, and `SMTP_FROM` in the backend environment before sending
administrator invitations. Invitation links expire after 10 minutes and can
be used once. Set `FRONTEND_ORIGIN` to the deployed frontend URL so links open
the correct signup page.
