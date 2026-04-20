# Green Mart - Project Organization Guide

Welcome to the Green Mart project! This guide will help you understand the directory structure and navigate the codebase efficiently.

## 📁 Quick Directory Reference

### Root Level (`/`)

- **backend/** - Express.js REST API server
- **frontend/** - Next.js React web application
- **scripts/** - Utility scripts for development
- **PROJECT_STRUCTURE.md** - Detailed project structure documentation
- **package.json** - Root package dependencies (if monorepo)

## 🔧 Backend Structure (`/backend`)

```
backend/
├── app.js                    # Application entry point
├── package.json             # Backend dependencies
├── README.md               # Backend-specific documentation
│
├── db/                     # Database configuration
│   └── index.js           # MongoDB connection setup
│
├── models/                # Data models (Mongoose schemas)
│   ├── userModel.js
│   ├── productModel.js
│   ├── chatModel.js
│   ├── messageModel.js
│   ├── squadModel.js
│   ├── squadParticipantModel.js
│   └── adminMessageViewLogModel.js
│
├── controllers/           # Request handlers
│   ├── authController.js      # Auth endpoints
│   ├── userController.js      # User endpoints
│   ├── productController.js   # Product endpoints
│   ├── uploadsController.js   # File upload endpoints
│   └── adminController.js     # Admin endpoints
│
├── services/             # Business logic
│   ├── userService.js
│   └── productService.js
│
├── routes/              # API route definitions
│   ├── index.js         # Route aggregator
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── productRoutes.js
│   ├── uploadsRoutes.js
│   └── adminRoutes.js
│
├── middlewares/         # Express middleware
│   ├── auth.js          # JWT verification
│   ├── authJwt.js       # JWT extraction
│   ├── authorize.js     # Role-based authorization
│   ├── errorHandler.js  # Global error handling
│   └── sanitizeUserInput.js  # Input sanitization
│
├── utils/              # Helper functions (NEW)
│   └── helpers.js      # Common utility functions
│
├── tests/             # Test files
│   └── sample.test.js
│
├── AUTHORIZATION.md   # Authorization documentation
└── .env.example      # Example environment variables
```

### Backend Key Features

| Feature         | Location                                                      |
| --------------- | ------------------------------------------------------------- |
| Authentication  | `controllers/authController.js`, `routes/authRoutes.js`       |
| User Management | `controllers/userController.js`, `routes/userRoutes.js`       |
| Products        | `controllers/productController.js`, `routes/productRoutes.js` |
| Admin Panel     | `controllers/adminController.js`, `routes/adminRoutes.js`     |
| Authorization   | `middlewares/authorize.js`                                    |

### Backend Workflow

```
Request → Middleware → Route → Controller → Service → Model → Database
```

## 💻 Frontend Structure (`/frontend`)

```
frontend/
├── pages/                  # Next.js pages (routes)
│   ├── _app.js            # App wrapper
│   ├── _document.js       # HTML wrapper
│   ├── index.js           # Home page
│   ├── login.js           # Login page
│   ├── register.js        # Registration page
│   ├── profile.js         # User profile (NEW)
│   ├── complete-profile.js # Profile editing
│   ├── products.js        # Products listing
│   └── products/
│       └── [id].js        # Product details (dynamic)
│
├── components/            # Reusable React components
│   ├── Layout.js          # Main layout wrapper
│   ├── Header.js          # Navigation header with user menu
│   ├── Footer.js          # Footer component
│   ├── ProductCard.js     # Product card display
│   └── ProductList.js     # Products list
│
├── styles/               # Stylesheets
│   └── globals.css       # Tailwind CSS imports
│
├── config/              # Configuration (NEW)
│   └── api.config.js    # API endpoints configuration
│
├── utils/              # Helper functions (NEW)
│   ├── api.js          # API client utilities
│   └── auth.js         # Authentication helpers
│
├── public/             # Static assets
│
├── next.config.ts      # Next.js configuration
├── tailwind.config.js  # Tailwind CSS config
├── tsconfig.json       # TypeScript config
├── eslint.config.mjs   # ESLint config
├── postcss.config.mjs  # PostCSS config
├── package.json        # Frontend dependencies
└── .env.example        # Example environment variables
```

### Frontend Key Features

| Page            | Location                    | Purpose                             |
| --------------- | --------------------------- | ----------------------------------- |
| Home            | `pages/index.js`            | Landing page with featured products |
| Products        | `pages/products.js`         | Browse all products                 |
| Product Details | `pages/products/[id].js`    | View product details                |
| Login           | `pages/login.js`            | User authentication                 |
| Register        | `pages/register.js`         | User registration                   |
| Profile         | `pages/profile.js`          | View profile (NEW)                  |
| Edit Profile    | `pages/complete-profile.js` | Update profile                      |

### Frontend API Integration

Use the helper functions in `utils/api.js`:

```javascript
import { productApi, userApi, authApi } from "../utils/api";

// Get products
const products = await productApi.getAll();

// Get user
const user = await userApi.getById(userId);

// Login
const response = await authApi.login(credentials);
```

## 🔗 Database Models

### User

```javascript
{
  name: String,
  email: String (unique),
  passwordHash: String,
  role: enum ['consumer', 'investor', 'designer', 'admin'],
  profile: { phone, dob },
  addresses: Array,
  kycVerified: Boolean,
  isMobileVerified: Boolean,
  status: enum ['pending', 'active', 'rejected', 'suspended'],
  createdAt: Date,
  updatedAt: Date
}
```

### Product

```javascript
{
  name: String,
  description: String,
  price: Number,
  brand: String,
  category: String,
  sku: String,
  images: Array,
  stock: Number,
  rating: Number,
  reviewsCount: Number,
  tags: Array,
  isActive: Boolean,
  createdBy: ObjectId (User),
  updatedBy: ObjectId (User),
  createdAt: Date,
  updatedAt: Date
}
```

## 🛣️ API Routes

### Authentication

- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Current user

### Users

- `GET /api/users` - List all users (admin only)
- `GET /api/users/:id` - Get user details
- `PATCH /api/users/me/profile` - Update own profile

### Products

- `GET /api/products` - List products
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (admin, designer)
- `PUT /api/products/:id` - Update product (admin, designer)
- `DELETE /api/products/:id` - Delete product (admin only)

### Admin

- `GET /api/admin/users` - List all users
- `PATCH /api/admin/users/:id/role` - Update user role
- `PATCH /api/admin/users/:id/status` - Update user status
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/stats` - Get statistics

## 🔐 Authorization Roles

| Role         | Permissions                       |
| ------------ | --------------------------------- |
| **consumer** | Browse products, view own profile |
| **investor** | Consumer + invest in projects     |
| **designer** | Consumer + create/manage products |
| **admin**    | Full system control               |

## 🚀 Getting Started

### Backend Setup

```bash
cd backend
npm install
npm start
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3001` (frontend) and `http://localhost:3000/api` (backend)

## 📚 New Utility Files

### Frontend

- **`config/api.config.js`** - Centralized API endpoint configuration
- **`utils/api.js`** - API client with helper functions
- **`utils/auth.js`** - Authentication helper functions

### Backend

- **`utils/helpers.js`** - Common utility functions

## 🎯 Common Tasks

### Adding a New Feature

1. **Backend:**
    - Create model in `models/`
    - Create service in `services/`
    - Create controller in `controllers/`
    - Create routes in `routes/`
    - Add middleware if needed in `middlewares/`

2. **Frontend:**
    - Create component in `components/` if reusable
    - Create page in `pages/` if a new route
    - Use utilities from `utils/` for API calls
    - Reference endpoints from `config/api.config.js`

### Adding Authorization

Use the `authorize` middleware:

```javascript
router.post("/products", authJwt, authorize(["admin", "designer"]), handler);
```

### Making API Calls

Use the API utilities:

```javascript
import { productApi } from "../utils/api";

const products = await productApi.getAll();
```

## 📝 Environment Variables

### Backend `.env`

```
PORT=3000
MONGODB_URI=mongodb://localhost/green-mart
JWT_SECRET=your-secret-key
FRONTEND_ORIGIN=http://localhost:3001
```

### Frontend `.env.local`

```
NEXT_PUBLIC_API_BASE=http://localhost:3000
```

## 🔍 File Navigation Tips

- **Need to add authentication?** → Look in `backend/middlewares/auth.js`
- **Need authorization logic?** → Look in `backend/middlewares/authorize.js`
- **Need to create new API endpoint?** → Follow: Model → Service → Controller → Route
- **Need to consume API in frontend?** → Use functions from `frontend/utils/api.js`
- **Need to handle authentication in frontend?** → Use functions from `frontend/utils/auth.js`

## ✅ Best Practices

- ✓ Always use service layer for business logic
- ✓ Always sanitize and validate user input
- ✓ Use role-based authorization for sensitive endpoints
- ✓ Keep components small and reusable
- ✓ Use utility functions instead of duplicating code
- ✓ Handle errors gracefully on both frontend and backend
- ✓ Use environment variables for configuration
- ✓ Keep API endpoints consistent with REST principles

## 📖 Additional Resources

- **Project Structure** → See `PROJECT_STRUCTURE.md`
- **Authorization Details** → See `backend/AUTHORIZATION.md`
- **Backend README** → See `backend/README.md`
- **Frontend README** → See `frontend/README.md`

---

**Last Updated:** April 20, 2026
