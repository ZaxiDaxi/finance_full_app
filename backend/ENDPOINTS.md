# MoneyWise API Progress and Endpoint Guide

This document describes the API routes currently implemented in the project. It is intended to help teammates understand what works, which routes require authentication, and what remains to be built.

## Base URL

```text
http://localhost:3000
```

Requests with a JSON body must include:

```http
Content-Type: application/json
```

Protected endpoints must also include the JWT returned by login:

```http
Authorization: Bearer YOUR_TOKEN_HERE
```

## Endpoint tree

```text
http://localhost:3000
|
|-- GET  /                         Public: server health message
|-- GET  /tables                   Public: list database tables (development utility)
|
`-- /api
    |
    |-- /auth
    |   |-- POST /register         Public: create an account
    |   |-- POST /login            Public: verify credentials and receive a JWT
    |   |-- POST /refresh          Exchange the refresh cookie for a fresh JWT
    |   `-- GET  /me               Protected: current user from the JWT
    |
    |-- /users
    |   |-- GET /users             Public: list all users without password hashes
    |   `-- GET /users/me          Protected: current user's database record
    |
    |-- /categories
    |   |-- GET /categories        Protected: categories owned by current user
    |   `-- GET /seedCategories    Public: global categories (`user_id IS NULL`)
    |
    `-- /income
        |-- GET  /income            Protected: current user's incomes with category names
        |-- POST /income            Protected: create income for current user
        |-- GET  /incomes           Protected: all users' incomes (needs review)
        |-- POST /income/category   Protected: create a personal income category
        `-- GET  /income/categories Protected: available global and personal income categories
```

## Progress summary

| Area | Status | Notes |
| --- | --- | --- |
| Registration | Implemented | Passwords are hashed with bcrypt cost factor 12 |
| Login | Implemented | Returns an HS256 JWT; default lifetime is 3,600 seconds |
| Authentication middleware | Implemented | Validates the JWT and loads the current user into `req.user` |
| Current-user lookup | Implemented | Available through `/api/auth/me` and `/api/users/me` |
| Public user list | Implemented | Does not return password hashes |
| Category reads | Implemented | Global, personal, and income-specific reads exist |
| Create income category | Implemented | Creates an `income` category for the current user |
| Create income | Implemented | Validates input, category type, and category ownership |
| Read current user's incomes | Implemented | Uses a SQL join to include the category name |
| Update/delete income | Not implemented | No `PUT`, `PATCH`, or `DELETE` routes yet |
| Expenses | Not implemented | Database table exists, but no routes/controllers exist |
| Savings goals | Not implemented | Database table exists, but no routes/controllers exist |
| Savings allocations | Not implemented | Database table exists, but no routes/controllers exist |
| Logout/revocation | Not implemented | Client can discard its token; server-side revocation does not exist |

## Recommended testing order

```text
Register
   |
   v
Login and copy token
   |
   v
Check /api/auth/me
   |
   v
List available income categories
   |
   +--> Use an existing category ID
   |
   `--> Or create a personal income category
              |
              v
Create income using the category ID
   |
   v
Get current user's incomes with populated category information
```

## Authentication endpoints

### Register

```http
POST /api/auth/register
```

Authentication: not required.

Request:

```json
{
  "username": "income_test",
  "email": "income_test@example.com",
  "password": "Password123!"
}
```

Rules:

- `username`, `email`, and `password` are required strings.
- Username is limited to 50 characters.
- Email is normalized to lowercase, validated, and limited to 254 characters.
- Username and email must be unique.
- Password must contain at least 8 characters and cannot exceed bcrypt's 72-byte limit.
- The password is never stored directly; its bcrypt hash is stored.

Success: `201 Created`.

```json
{
  "user": {
    "userId": 3,
    "username": "income_test",
    "email": "income_test@example.com"
  }
}
```

### Login

```http
POST /api/auth/login
```

Authentication: not required.

Request:

```json
{
  "email": "income_test@example.com",
  "password": "Password123!"
}
```

Success: `200 OK`.

```json
{
  "token": "JWT_VALUE",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": {
    "userId": 3,
    "username": "income_test",
    "email": "income_test@example.com"
  }
}
```

Use the returned token on protected requests:

```http
Authorization: Bearer JWT_VALUE
```

### Get the authenticated user

```http
GET /api/auth/me
```

Authentication: required.

This route returns the user loaded by the authentication middleware:

```json
{
  "user": {
    "userId": 3,
    "username": "income_test",
    "email": "income_test@example.com"
  }
}
```

## User endpoints

### List all users

```http
GET /api/users
```

Authentication: not required.

Returns `id`, `username`, `email`, and `created_at` for every user. Password hashes are excluded.

### Get the current user's database record

```http
GET /api/users/me
```

Authentication: required.

Returns the database record associated with `req.user.userId`. This overlaps with `/api/auth/me`, but the response shape is different: this endpoint returns `count` and a `data` array.

## Category endpoints

### List current user's categories

```http
GET /api/categories
```

Authentication: required.

Returns only categories where `user_id` equals the authenticated user's ID. It does not include global categories.

### List global seed categories

```http
GET /api/seedCategories
```

Authentication: not required.

Returns categories where `user_id IS NULL`. The current route uses a capital `C`, so the URL should be copied exactly.

### Create a personal income category

```http
POST /api/income/category
```

Authentication: required.

Request:

```json
{
  "name": "Freelance"
}
```

Behavior:

- Gets `user_id` from the JWT instead of the request body.
- Sets `category_type` to `income` automatically.
- Rejects an empty name or a name longer than 100 characters.
- Prevents duplicate income-category names for the same user, ignoring letter case.

Success: `201 Created`.

```json
{
  "message": "Income category created successfully",
  "data": {
    "id": 9,
    "userId": 3,
    "name": "Freelance",
    "categoryType": "income"
  }
}
```

### List categories available for income creation

```http
GET /api/income/categories
```

Authentication: required.

Returns both:

- Global income categories where `user_id IS NULL`.
- Personal income categories owned by the authenticated user.

The frontend should display `name` to the user and submit the associated `id` as `categoryId` when creating income.

## Income endpoints

### Create income

```http
POST /api/income
```

Authentication: required.

Request:

```json
{
  "categoryId": 9,
  "title": "Website project",
  "description": "Payment for a freelance project",
  "amount": 350.50,
  "status": "cleared"
}
```

Required fields:

| Field | Required | Rules |
| --- | --- | --- |
| `categoryId` | Yes | Positive integer; must be an available income category |
| `title` | Yes | Non-empty string; maximum 150 characters |
| `description` | No | Must be a string when supplied |
| `amount` | Yes | Greater than zero; maximum two decimal places |
| `status` | No | `pending` or `cleared`; defaults to `pending` |

The client does not send `userId` or `incomeDate`:

- `user_id` comes from the verified JWT.
- `income_date` is assigned with SQL `CURRENT_DATE` when the record is inserted.

The selected category must have `category_type = 'income'` and must either be global or belong to the authenticated user.

Success: `201 Created`. The returned record includes `category_id`, `category_name`, and `category_type` through a SQL join.

### List the current user's incomes

```http
GET /api/income
```

Authentication: required.

Returns only incomes belonging to the authenticated user, newest first. It joins `incomes.category_id` with `categories.id` so the response includes readable category information:

```json
{
  "message": "Income fetched successfully",
  "count": 1,
  "data": [
    {
      "id": 1,
      "user_id": 3,
      "title": "Website project",
      "description": "Payment for a freelance project",
      "amount": "350.50",
      "income_date": "2026-11-21",
      "status": "cleared",
      "category_id": 9,
      "category_name": "Freelance",
      "category_type": "income"
    }
  ]
}
```

MySQL may return a `DECIMAL` value such as `amount` as a string. This preserves decimal precision.

### List all incomes

```http
GET /api/incomes
```

Authentication: required.

Current behavior: returns every income row from every user.

> Review before production: any authenticated user can currently see other users' incomes through this endpoint. It should be removed, restricted to an administrator, or changed to filter by `req.user.userId`.

## Utility endpoints

### Root message

```http
GET /
```

Authentication: not required. Returns `Hello World!`.

### List database tables

```http
GET /tables
```

Authentication: not required.

This is a development utility that runs `SHOW TABLES`.

> Review before production: database structure should generally not be exposed through a public endpoint. Remove this route or protect it before deployment.

## Common status codes

| Code | Meaning in this API |
| --- | --- |
| `200` | Successful read or login |
| `201` | Account, category, or income created successfully |
| `400` | Missing or invalid request data |
| `401` | Bearer token missing, invalid, or expired; or login credentials invalid |
| `409` | Duplicate account or category |
| `500` | Unexpected server or database error |

## Current data relationships

```text
users
  |--< categories
  |       `-- category_type: income or expense
  |
  |--< incomes >-- categories
  |       `-- income.category_id identifies Salary, Freelance, etc.
  |
  |--< expenses >-- categories
  |
  `--< savings_goals
            `--< savings_allocations
```

Legend: `A --< B` means one record in A can be related to many records in B.

## Known cleanup items

- Decide whether both `/api/auth/me` and `/api/users/me` are needed.
- Secure or remove `GET /api/incomes` because it exposes all users' income records to any authenticated user.
- Secure or remove the public `GET /tables` development endpoint.
- Consider changing `/api/seedCategories` to lowercase REST-style naming, such as `/api/categories/global`.
- Add update and delete income endpoints with ownership checks.
- Add expense and savings controllers/routes.
- Add automated API tests; the project currently has no test suite.
- Keep this document updated whenever a route or request format changes.
