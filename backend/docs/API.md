# Invoza API Documentation

## Authentication

### POST /api/auth/register
- **Description**: Register a new user
- **Request Body**:
  ```json
  {
    "fullName": "string",
    "email": "string",
    "password": "string",
    "confirmPassword": "string"
  }
  ```
- **Success**: 201 - Returns user info and JWT token
- **Errors**: 400 (missing fields), 400 (passwords don't match), 400 (user exists)

### POST /api/auth/login
- **Description**: Log in to existing user
- **Request Body**:
  ```json
  {
    "email": "string",
    "password": "string"
  }
  ```
- **Success**: 200 - Returns user info and JWT token
- **Errors**: 400 (missing fields), 400 (invalid credentials)

### GET /api/auth/me
- **Description**: Get logged-in user profile
- **Headers**: Authorization: Bearer <token>
- **Success**: 200 - Returns user info including theme and accent color
- **Errors**: 401 (not authorized)

### PATCH /api/auth/appearance
- **Description**: Update user appearance settings (theme and accent color)
- **Headers**: Authorization: Bearer <token>
- **Request Body**:
  ```json
  {
    "theme": "light" | "dark",
    "accentColor": "string"
  }
  ```
- **Success**: 200 - Returns updated user info
- **Errors**: 400 (invalid theme), 404 (user not found)

## Invoices

### GET /api/invoices
- **Description**: List user's non-trash invoices
- **Headers**: Authorization: Bearer <token>
- **Success**: 200 - Returns array of invoices
- **Errors**: 401 (not authorized)

### GET /api/invoices/:id
- **Description**: Get a specific invoice
- **Headers**: Authorization: Bearer <token>
- **Success**: 200 - Returns invoice details
- **Errors**: 401 (not authorized), 404 (not found)

### POST /api/invoices
- **Description**: Create a new invoice
- **Headers**: Authorization: Bearer <token>
- **Request Body**:
  ```json
  {
    "template": "Modern" | "Minimal" | "Bold",
    "number": "string",
    "currency": "string",
    "date": "ISO date",
    "dueDate": "ISO date",
    "taxAmount": "number",
    "lineItems": [
      {
        "description": "string",
        "qty": "number",
        "rate": "number"
      }
    ]
  }
  ```
- **Success**: 201 - Returns created invoice
- **Errors**: 400 (missing fields), 401 (not authorized)

### PUT /api/invoices/:id
- **Description**: Update an invoice
- **Headers**: Authorization: Bearer <token>
- **Request Body**: Any of the fields from POST
- **Success**: 200 - Returns updated invoice
- **Errors**: 400 (invalid fields), 401 (not authorized), 404 (not found)

### PATCH /api/invoices/:id/status
- **Description**: Change invoice status
- **Headers**: Authorization: Bearer <token>
- **Request Body**:
  ```json
  {
    "status": "Draft" | "Published" | "Paid"
  }
  ```
- **Success**: 200 - Returns updated invoice
- **Errors**: 400 (invalid status), 401 (not authorized), 404 (not found)

### POST /api/invoices/:id/trash
- **Description**: Move invoice to trash
- **Headers**: Authorization: Bearer <token>
- **Success**: 200 - Returns updated invoice with trashed: true
- **Errors**: 400 (invalid), 401 (not authorized), 404 (not found)

### POST /api/invoices/:id/restore
- **Description**: Restore invoice from trash
- **Headers**: Authorization: Bearer <token>
- **Success**: 200 - Returns restored invoice
- **Errors**: 400 (not in trash), 401 (not authorized), 404 (not found)

### DELETE /api/invoices/:id
- **Description**: Permanently delete invoice
- **Headers**: Authorization: Bearer <token>
- **Success**: 200 - Confirmation message
- **Errors**: 400 (invalid), 401 (not authorized), 404 (not found)

## Dashboard

### GET /api/dashboard
- **Description**: Get user dashboard statistics
- **Headers**: Authorization: Bearer <token>
- **Success**: 200 - Returns total count, month total, pending amount, and recent invoices
- **Errors**: 401 (not authorized), 503 (MongoDB not connected)

## Health

### GET /api/health
- **Description**: Check backend health
- **Success**: 200 - Returns `{ success: true, status: "ready" }` when MongoDB is connected
- **Error**: 503 - Returns `{ success: false, status: "not connected" }` when MongoDB is not connected