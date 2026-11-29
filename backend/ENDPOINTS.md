# MoneyWise API reference

Open [openapi.yaml](openapi.yaml) in a Swagger editor that supports OpenAPI 3.1 to browse operations, request fields, and response schemas. For a local authenticated request, log in with the session endpoint and use the returned access token as the bearer credential.

Use `/api` as the base path, or `http://localhost:3000/api` when calling the development backend directly. Paths below are relative to that base unless marked otherwise. The existing [frontend API client](../frontend/src/lib/api.js) adds the base path, JSON content type, bearer token and cookie credentials.

```js
const { data: balance } = await apiRequest("/balance");
```

Protected requests identify the user from `Authorization: Bearer <token>`. Omit the user ID from request bodies. Dates use `YYYY-MM-DD`. Monetary totals and record amounts in responses are decimal strings such as `"150.00"`. IDs are numbers.

## Session

| Method and path | Credentials and body | Success response |
| --- | --- | --- |
| POST `/auth/register` | Public. Send `username`, `email`, `password` | 201, `{ user }`. Log in next. |
| POST `/auth/login` | Public. Send `email`, `password` | 200, `{ token, tokenType, expiresIn, user }`. Sets the refresh cookie. |
| POST `/auth/refresh` | Refresh cookie, empty body | 200, `{ token, tokenType, expiresIn }`. Rotates the cookie. |
| GET `/auth/me` | Bearer token | 200, `{ user }` |
| POST `/auth/logout` | Bearer token, empty body. Include the refresh cookie to revoke that session as well | 200, `{ message }`. Revokes the access token and clears the cookie. |

Registration accepts a username of up to 50 characters, an email of up to 254 characters, and a password of at least 8 characters and at most 72 bytes.

The session user contains `userId`, `username`, `email`, and `profileImage` (avatar filename or `null`). Token lifetime is in seconds. For direct browser requests use `credentials: "include"` so login, refresh and logout can exchange the HttpOnly cookie. The frontend client retries a protected request once after refreshing an expired token.

## Balance

**GET `/balance`** returns the signed-in user’s totals. Income and expense totals include all saved records. Savings includes allocations on active and completed goals. Available balance equals income minus expenses minus savings.

```json
{
  "message": "Balance retrieved successfully",
  "data": {
    "total_income": "1200.00",
    "total_expenses": "200.00",
    "total_savings": "150.00",
    "available_balance": "850.00"
  }
}
```

Refresh this endpoint after a successful transaction edit, goal allocation or funded goal deletion. An allocation moves money from available balance to savings. It does not create an expense.

Period reports are calculated in the frontend from transaction records. To retrieve a month of transactions, request each personal list with inclusive dates, for example `GET /api/income?startDate=2026-11-01&endDate=2026-11-30`.

## Savings goals

All four routes require a bearer token. Use the numeric goal ID for edits and deletion. The goal name maps to `title`, the due date to `target_date`, and progress to `current_savings / target_amount`. The API has no emoji field.

| Method and path | Request | Success response |
| --- | --- | --- |
| GET `/saving-goals` | Empty body | 200, `{ message, data: Goal[] }`. Empty list is `[]`. |
| POST `/saving-goals` | Required `title`, `target_amount`. Optional `description`, `target_date`, `initial_amount` | 201, `{ message, data: Goal }` |
| PATCH `/saving-goals/:id` | One or more of `title` (alias `name`), `description`, `target_date`, `allocation_amount` | 200, `{ message, data: Goal }` |
| DELETE `/saving-goals/:id` | Empty body for initial request. Confirmation body below. | 200, `{ message, data: { id, transferred_amount } }` |

**Create.** Send monetary inputs as JSON numbers with at most two decimal places. The title must be nonempty and at most 150 characters. The target must be positive. The opening allocation defaults to zero and must fit both the target and the available balance.

```json
{
  "title": "Buy a laptop",
  "target_amount": 2000,
  "target_date": "2027-06-01",
  "initial_amount": 150
}
```

Example create response. GET and PATCH use the same goal fields.

```json
{
  "message": "Saving goal created successfully",
  "data": {
    "id": 2,
    "user_id": 1,
    "title": "Buy a laptop",
    "description": null,
    "target_amount": "2000.00",
    "target_date": "2027-06-01",
    "status": "active",
    "created_at": "2026-11-27 05:03:58",
    "current_savings": "150.00"
  }
}
```

**Edit or fund.** Send only the fields being changed. Use `null` to clear the description or due date. The target amount is set at creation. To contribute $50 to goal 2, send `{"allocation_amount":50}` to `PATCH /saving-goals/2`. The example goal would return `"current_savings":"200.00"`. Contributions must be positive and fit both the remaining target and available balance. Reaching the target sets `status` to `completed`. A rejected contribution returns 400 and rolls back any edits sent with it. Each successful contribution adds money again, so avoid submitting a pending request twice.

**Delete and confirm.** Send DELETE when the user chooses Delete. A goal with no reserved funds is deleted immediately. A funded goal returns 409 and stays intact:

```json
{
  "code": "TRANSFER_CONFIRMATION_REQUIRED",
  "error": "Transfer the saved money back to your available balance and delete this goal?",
  "data": { "id": 2, "current_savings": "150.00" }
}
```

On confirmation, repeat DELETE with `{"transfer_to_balance":true}`. On cancel, dismiss the dialog. Sending `false` also leaves a funded goal intact and returns 409. On success, remove the card and refresh the balance. The frontend client exposes the parsed response on `ApiError.body`. Read `body.data.current_savings` to display the transfer amount.

## Income and expenses

All transaction routes require a bearer token. In the table, replace `{type}` with `income` or `expense`.

| Method and path | Behavior | Success response |
| --- | --- | --- |
| GET `/{type}` | List the user’s records newest transaction date first. Optional query parameters `categoryId`, `startDate`, `endDate` | 200, `{ message, count, data: Record[] }` |
| GET `/{type}/:id` | Read one owned record | 200, `{ message, data: Record }` |
| POST `/{type}` | Create a record | 201, `{ message, data: Record }` |
| PATCH `/{type}/:id` | Send only fields being changed | 200, `{ message, data: Record }` |
| DELETE `/{type}/:id` | Delete an owned record | 200 with a success `message` |
| GET `/expenses` | Alias for the current user’s expense list | 200, same as GET `/expense` |
| GET `/incomes` | Returns raw income rows across **all accounts**. Use singular `/income` for personal screens. | 200, `{ message, count, data }` |

Create income with an ID from GET `/income/categories`. For expenses, use an expense category and replace `incomeDate` with `expenseDate`.

```json
{
  "categoryId": 9,
  "title": "Website project",
  "amount": 350.50,
  "incomeDate": "2026-11-27",
  "description": "Freelance payment"
}
```

Category ID, title, amount and transaction date are required on create. Titles allow up to 150 characters. Amounts must be positive with at most eight integer digits and two decimal places. For date filters, the start and end dates are inclusive.

The joined record exposes `id`, `user_id`, `title`, `description`, `amount`, `category_id`, `category_name`, `category_type`, `created_at`, `updated_at`, and `income_date` or `expense_date`. Read the snake_case response fields even though write requests use camelCase.

## Categories, users and utilities

| Method and path | Access and behavior | Success response |
| --- | --- | --- |
| GET `/income/categories`, GET `/expense/categories` | Protected. Global and personal categories available for that transaction type | 200, `{ message, count, data }`. Rows contain `id, user_id, name, category_type`. |
| POST `/income/category`, POST `/expense/category` | Protected. Send `{"name":"Freelance"}`. Names allow up to 100 characters. | 201, `{ message, data: { id, userId, name, categoryType } }` |
| GET `/categories` | Protected. Personal categories across both types | 200, `{ message, count, data }` |
| GET `/seedCategories` | Bearer token required by earlier middleware mounted under `/api`. Returns global categories | 200, `{ message, count, data }` |
| GET `/users` | Public. All users | 200, `{ message, count, data }`. Rows contain `id, username, email, profile_image, created_at`. |
| GET `/users/me` | Protected. Current user’s database record | 200, same envelope as `/users`, including the array |
| POST `/users/me/avatar`, PUT `/users/me/avatar` | Protected. `multipart/form-data` with one file in `avatar` (aliases `profileImage` and `image`). Accepts JPEG, PNG, or WebP, max 2 MiB | 200, `{ message, user }`. Rejects unsupported types with 400 and oversized files with 413. |
| DELETE `/users/me/avatar` | Protected. Removes the signed-in user's custom profile image | 200, `{ message, user }` |
| GET `/uploads/avatars/:filename` | Public. Serves a validated uploaded avatar image | 200 image stream, or 404 |
| GET `/` (outside /api) | Public. Server check | 200, plain text `Hello World!` |
| GET `/tables` (outside /api) | Public. Database utility | 200, raw JSON array from MySQL `SHOW TABLES` |

## Handling errors

Read the HTTP status and the JSON `error` string. A 400 indicates invalid input, including insufficient funds. A 401 means invalid credentials or an invalid or expired session. An owned-record lookup can return 404 when the ID is missing or belongs to another user. A 409 signals a duplicate account or category, or the funded-goal confirmation described above. A 413 means the request body is too large. A 500 indicates a server error.
