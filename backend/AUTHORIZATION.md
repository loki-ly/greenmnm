# Backend Authorization Implementation

## Overview

A complete role-based authorization system has been implemented for the Green Mart backend. This system controls who can perform specific actions based on user roles.

## Roles

The system supports four user roles:

- **consumer**: Regular users who can browse products
- **investor**: Users who invest in projects
- **designer**: Users who create/manage products
- **admin**: System administrators with full control

## Components Implemented

### 1. Authorization Middleware

**File**: `middlewares/authorize.js`

A role-based authorization middleware that checks if the authenticated user has the required role(s).

```javascript
// Usage examples:
router.post("/products", authJwt, authorize("admin"), handler);
router.put("/products/:id", authJwt, authorize(["admin", "designer"]), handler);
```

### 2. Authentication Middleware (Updated)

**File**: `middlewares/auth.js`

Updated from placeholder to fully functional authentication verification. Checks for JWT tokens in Authorization header or cookies.

### 3. Protected Routes

#### User Routes (`routes/userRoutes.js`)

- `GET /api/users` - **Admin only** - List all users
- `GET /api/users/:id` - **Authenticated** - Get user profile
- `PATCH /api/users/me/profile` - **Authenticated** - Update own profile

#### Product Routes (`routes/productRoutes.js`)

- `GET /api/products` - **Public** - List all products
- `GET /api/products/:id` - **Public** - Get product details
- `POST /api/products` - **Admin or Designer** - Create product
- `PUT /api/products/:id` - **Admin or Designer** - Update product (designers can only update their own)
- `DELETE /api/products/:id` - **Admin only** - Delete product

#### Admin Routes (`routes/adminRoutes.js`) - New

- `GET /api/admin/users` - List all users with optional filtering
- `PATCH /api/admin/users/:id/role` - Update user's role
- `PATCH /api/admin/users/:id/status` - Update user's status and KYC verification
- `DELETE /api/admin/users/:id` - Delete a user account
- `GET /api/admin/stats` - Get dashboard statistics

### 4. Enhanced Controllers

#### Product Controller (`controllers/productController.js`)

Added new methods:

- `createProduct()` - Create new product with ownership tracking
- `updateProduct()` - Update product (designers can only update their own)
- `deleteProduct()` - Delete product (admin only)

#### Admin Controller (`controllers/adminController.js`) - New

Methods for administrative operations:

- `listAllUsers()` - List users with optional role/status filtering
- `updateUserRole()` - Change user's role
- `updateUserStatus()` - Update account status and KYC verification
- `deleteUser()` - Remove user account
- `getStats()` - Get platform statistics

### 5. Enhanced Services

#### User Service (`services/userService.js`)

Added methods:

- `update()` - Generic update
- `updateRole()` - Update user role
- `delete()` - Delete user

#### Product Service (`services/productService.js`)

Added methods:

- `create()` - Create product
- `update()` - Update product
- `delete()` - Delete product

### 6. Enhanced Models

#### Product Model (`models/productModel.js`)

Added fields:

- `createdBy` - User ID of product creator
- `updatedBy` - User ID of last updater

Added methods:

- `updateById()` - Update product
- `deleteById()` - Delete product

#### User Model (`models/userModel.js`)

Added method:

- `deleteById()` - Delete user

## Security Features

### 1. Role-Based Access Control (RBAC)

- All protected endpoints check user role
- Middleware ensures authentication before checking roles

### 2. Ownership Verification

- Designers can only update their own products
- Users can only update their own profiles
- Admins cannot delete their own account (self-deletion prevention)

### 3. Admin Safeguards

- Cannot assign/remove admin role from self via standard route
- Cannot delete own account
- Sensitive operations (user deletion, role changes) are admin-only

### 4. Input Sanitization

- `sanitizeUserInput` middleware strips protected fields
- Server-controlled fields (role, status, kycVerified) cannot be set by users directly

## Authorization Flow

```
1. Client sends request with JWT token
2. authJwt middleware verifies token and extracts user data
3. authorize middleware checks if user.role matches required roles
4. If authorized, route handler executes
5. Handler may perform additional ownership checks
6. Response returned to client
```

## Error Responses

### 401 Unauthorized

```json
{ "error": "Unauthorized - no user" }
{ "error": "Invalid or expired token" }
```

### 403 Forbidden

```json
{ "error": "Forbidden - insufficient permissions", "requiredRoles": ["admin"], "userRole": "consumer" }
{ "error": "You can only update your own products" }
```

## Testing Authorization

### Example: Creating a Product

```bash
# As Designer (should succeed)
POST /api/products
Authorization: Bearer <designer-token>
Content-Type: application/json
{ "name": "New Product", "price": 99.99 }

# As Consumer (should fail with 403)
POST /api/products
Authorization: Bearer <consumer-token>
Content-Type: application/json
{ "name": "New Product", "price": 99.99 }
```

### Example: Listing All Users

```bash
# As Admin (should succeed)
GET /api/admin/users
Authorization: Bearer <admin-token>

# As Consumer (should fail with 403)
GET /api/admin/users
Authorization: Bearer <consumer-token>
```

## Next Steps (Optional Enhancements)

1. **Audit Logging**: Log who performed what actions
2. **Rate Limiting**: Limit API calls by role/user
3. **Permission Matrix**: More granular permissions per role
4. **Soft Deletes**: Instead of hard delete, mark as deleted
5. **Pagination**: Add pagination to list endpoints
6. **Activity Logging**: Track admin actions
7. **Email Notifications**: Notify users of role/status changes
8. **Two-Factor Authentication**: Additional security for admins

## Environment Variables

Ensure these are set:

```
JWT_SECRET=your-secret-key
```

The JWT_SECRET should be a strong, random string in production.
