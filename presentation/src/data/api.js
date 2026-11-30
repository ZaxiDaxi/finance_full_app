// Rows use the effective access policy after router mounting in src/router/index.js.
const bearer = "Bearer";
function route(method, path, purpose, input, codes, access = bearer) {
  return { method, path, purpose, input, codes, access };
}
function transactions(type) {
  const date = type + "Date";
  const base = "/api/" + type;
  const filters = "Query · categoryId?, startDate?, endDate?";
  const create = "JSON · categoryId, title, amount, " + date + ", description?";
  return [
    route(
      "GET",
      base,
      "List owned entries with category details",
      filters,
      "200 · 400",
    ),
    type === "income"
      ? route(
          "GET",
          base + "s",
          "Test handler lists entries across accounts",
          "No input",
          "200",
        )
      : route(
          "GET",
          base + "s",
          "Alias for the owned expense list",
          filters,
          "200 · 400",
        ),
    route("POST", base, "Create a dated entry", create, "201 · 400"),
    route(
      "GET",
      base + "/:id",
      "Read one owned entry",
      "Path · id",
      "200 · 404",
    ),
    route(
      "PATCH",
      base + "/:id",
      "Edit one owned entry",
      "Path · id. JSON · any create field, at least one.",
      "200 · 400 · 404",
    ),
    route(
      "DELETE",
      base + "/:id",
      "Remove one owned entry",
      "Path · id",
      "200 · 404",
    ),
  ];
}
export const modules = [
  {
    title: "Authentication & sessions",
    caption:
      "Registration creates an account. Login issues a bearer token and sets the refresh cookie.",
    rows: [
      route(
        "POST",
        "/api/auth/register",
        "Register an account",
        "JSON · username, email, password",
        "201 · 400 · 409",
        "Public",
      ),
      route(
        "POST",
        "/api/auth/login",
        "Issue access and refresh tokens",
        "JSON · email, password",
        "200 · 400 · 401",
        "Public",
      ),
      route(
        "POST",
        "/api/auth/refresh",
        "Rotate refresh token and issue access JWT",
        "Cookie · refresh_token",
        "200 · 401",
        "Cookie",
      ),
      route(
        "GET",
        "/api/auth/me",
        "Return the authenticated user",
        "No body",
        "200",
      ),
      route(
        "POST",
        "/api/auth/logout",
        "Revoke access and clear cookie",
        "Cookie · refresh_token, if present",
        "200",
      ),
    ],
  },
  {
    title: "User profiles & avatars",
    caption:
      "Upload one JPEG, PNG, or WebP up to 2 MiB. Multer accepts avatar, profileImage, or image as the multipart field.",
    rows: [
      route(
        "GET",
        "/api/users",
        "List accounts, including username and email",
        "No input",
        "200",
        "Public",
      ),
      route("GET", "/api/users/me", "Read current profile", "No input", "200"),
      route(
        "GET",
        "/api/uploads/avatars/:filename",
        "Serve validated avatar filename",
        "Path · filename",
        "200 · 404",
        "Public",
      ),
      ...["POST", "PUT"].map((m) =>
        route(
          m,
          "/api/users/me/avatar",
          "Upload or replace avatar",
          "Multipart · one image file",
          "200 · 400 · 413",
        ),
      ),
      route(
        "DELETE",
        "/api/users/me/avatar",
        "Clear stored image reference and remove file",
        "No body",
        "200",
      ),
    ],
  },
  {
    title: "Income management",
    caption:
      "Dates use YYYY-MM-DD. The singular list filters by owner. The plural test handler reads all income rows.",
    rows: transactions("income"),
  },
  {
    title: "Expense management",
    caption:
      "Creation and edits accept a positive amount with up to two decimal places. Category selection must match the transaction type and be shared or owned.",
    rows: transactions("expense"),
  },
  {
    title: "Category management",
    caption:
      "Both transaction routers run requireAuth at /api before the category router. This also protects the seed category listing.",
    rows: [
      route(
        "GET",
        "/api/categories",
        "List the user’s custom categories",
        "No input",
        "200",
      ),
      route(
        "GET",
        "/api/seedCategories",
        "List shared defaults",
        "No input",
        "200",
      ),
      ...["income", "expense"].flatMap((type) => [
        route(
          "GET",
          "/api/" + type + "/categories",
          "List shared and owned " + type + " categories",
          "No input",
          "200",
        ),
        route(
          "POST",
          "/api/" + type + "/category",
          "Create a custom " + type + " category",
          "JSON · name (1–100 characters)",
          "201 · 400 · 409",
        ),
      ]),
    ],
  },
  {
    title: "Savings goals & allocations",
    caption:
      "Funding is a PATCH on the goal. Deleting a funded goal requires explicit transfer confirmation.",
    rows: [
      route(
        "GET",
        "/api/saving-goals",
        "List owned goals and current_savings",
        "No input",
        "200",
      ),
      route(
        "POST",
        "/api/saving-goals",
        "Create goal with optional opening funds",
        "JSON · title, target_amount, description?, target_date?, initial_amount?",
        "201 · 400",
      ),
      route(
        "PATCH",
        "/api/saving-goals/:id",
        "Update details or allocate funds",
        "Path · id. JSON · title (or name)?, description?, target_date?, allocation_amount?",
        "200 · 400 · 404",
      ),
      route(
        "DELETE",
        "/api/saving-goals/:id",
        "Release reserves and delete goal",
        "Path · id. JSON · transfer_to_balance? (boolean)",
        "200 · 400 · 404 · 409",
      ),
    ],
  },
  {
    title: "Available balance",
    caption:
      "The account ID comes from the verified request. The client supplies no user ID or date filter.",
    rows: [
      route(
        "GET",
        "/api/balance",
        "Aggregate income, expenses, reserves and spendable funds",
        "No input",
        "200",
      ),
    ],
    example: [
      "200 · example response",
      JSON.stringify(
        {
          message: "Balance retrieved successfully",
          data: {
            total_income: "1000.00",
            total_expenses: "300.00",
            total_savings: "200.00",
            available_balance: "500.00",
          },
        },
        null,
        2,
      ),
    ],
  },
  {
    title: "Server endpoints",
    caption:
      "The server entry point also registers two diagnostic routes outside /api.",
    rows: [
      route(
        "GET",
        "/",
        "Return the plain-text greeting",
        "No input",
        "200",
        "Public",
      ),
      route(
        "GET",
        "/tables",
        "Return MySQL SHOW TABLES results",
        "No input",
        "200 · 500",
        "Public",
      ),
    ],
    extra:
      "For the configured frontend origin, CORS middleware handles OPTIONS preflight with 204 when Access-Control-Request-Method is present. Express parses JSON before dispatch and returns 400 for malformed JSON or 413 for oversized JSON.",
  },
];
