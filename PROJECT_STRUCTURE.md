# Project Structure - Green Mart

## Directory Organization

```
green-mart/
├── backend/                    # Express.js API server
│   ├── app.js                 # Main app entry point
│   ├── package.json
│   ├── README.md
│   │
│   ├── db/                    # Database configuration
│   │   └── index.js          # MongoDB connection
│   │
│   ├── models/               # Data models
│   │   ├── userModel.js
│   │   ├── productModel.js
│   │   ├── chatModel.js
│   │   ├── messageModel.js
│   │   ├── squadModel.js
│   │   ├── squadParticipantModel.js
│   │   └── adminMessageViewLogModel.js
│   │
│   ├── controllers/          # Request handlers
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── productController.js
│   │   ├── uploadsController.js
│   │   └── adminController.js
│   │
│   ├── services/            # Business logic layer
│   │   ├── userService.js
│   │   └── productService.js
│   │
│   ├── routes/              # API routes
│   │   ├── index.js         # Route aggregator
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── productRoutes.js
│   │   ├── uploadsRoutes.js
│   │   └── adminRoutes.js
│   │
│   ├── middlewares/         # Express middleware
│   │   ├── auth.js          # Authentication verification
│   │   ├── authJwt.js       # JWT verification
│   │   ├── authorize.js     # Role-based authorization
│   │   ├── errorHandler.js  # Error handling
│   │   └── sanitizeUserInput.js
│   │
│   ├── tests/              # Test files
│   │   └── sample.test.js
│   │
│   ├── .env.example        # Example environment variables
│   └── AUTHORIZATION.md    # Authorization documentation
│
├── frontend/               # Next.js React app
│   ├── pages/             # Page components (Next.js routing)
│   │   ├── _app.js        # App wrapper
│   │   ├── _document.js   # Document wrapper
│   │   ├── index.js       # Home page
│   │   ├── products.js    # Products listing
│   │   ├── products/
│   │   │   └── [id].js    # Product details (dynamic)
│   │   ├── login.js
│   │   ├── register.js
│   │   ├── profile.js
│   │   └── complete-profile.js
│   │
│   ├── components/        # Reusable components
│   │   ├── Layout.js      # Main layout wrapper
│   │   ├── Header.js      # Navigation header
│   │   ├── Footer.js      # Footer
│   │   ├── ProductCard.js
│   │   └── ProductList.js
│   │
│   ├── styles/           # CSS/Tailwind styles
│   │   └── globals.css
│   │
│   ├── public/           # Static assets
│   │
│   ├── utils/            # Helper functions (TODO: create)
│   │   ├── api.js        # API client utilities
│   │   └── auth.js       # Auth helpers
│   │
│   ├── config/           # Configuration files (TODO: create)
│   │   └── api.config.js
│   │
│   ├── .env.example      # Example environment variables
│   ├── next.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.mjs
│   ├── tsconfig.json
│   └── eslint.config.mjs
│
├── scripts/              # Utility scripts
│   ├── check_syntax.js
│   └── test_register_role.ps1
│
├── .gitignore           # Git ignore rules
├── package.json         # Root package.json
├── README.md            # Main project README
├── LICENSE
└── PROJECT_STRUCTURE.md # This file
```

## Key Features by Module

### Authentication

- JWT-based authentication
- Role-based authorization (consumer, investor, designer, admin)
- User profile management
- Admin user management

### Products

- Product CRUD operations
- Product listing and filtering
- Product details page
- Image support

### User Management

- User registration and login
- Profile completion and editing
- Admin dashboard
- KYC verification tracking

### Admin Panel

- User management (list, role assignment, status updates)
- Statistics dashboard
- Admin-only operations

## Environment Configuration

### Backend (.env)

```
PORT=3000
MONGODB_URI=mongodb://localhost/green-mart
JWT_SECRET=your-secret-key-here
FRONTEND_ORIGIN=http://localhost:3001
```

### Frontend (.env.local)

```
NEXT_PUBLIC_API_BASE=http://localhost:3000
```

## API Routes Structure

```
/api
├── /auth
│   ├── POST /register
│   ├── POST /login
│   ├── POST /logout
│   └── GET /me
├── /users
│   ├── GET / (admin only)
│   ├── GET /:id
│   └── PATCH /me/profile
├── /products
│   ├── GET /
│   ├── GET /:id
│   ├── POST / (admin, designer)
│   ├── PUT /:id (admin, designer)
│   └── DELETE /:id (admin only)
├── /uploads
│   └── POST /presign
└── /admin
    ├── GET /users (admin only)
    ├── PATCH /users/:id/role (admin only)
    ├── PATCH /users/:id/status (admin only)
    ├── DELETE /users/:id (admin only)
    └── GET /stats (admin only)
```

## Component Hierarchy

```
Layout
├── Header
│   └── User Dropdown
│       ├── View Profile
│       ├── Edit Profile
│       └── Logout
├── [Pages]
│   ├── Home
│   ├── Products Listing
│   ├── Product Details
│   ├── Login/Register
│   └── Profile Pages
└── Footer
```

## Data Models

### User

- name, email, passwordHash
- role (consumer, investor, designer, admin)
- profile (phone, dob)
- addresses
- kycVerified, isMobileVerified
- status (pending, active, rejected, suspended)

### Product

- name, description, price
- brand, category, sku
- images, stock
- rating, reviewsCount
- tags, metadata
- isActive, deletedAt
- createdBy, updatedBy

## Development Workflow

1. **Feature Development**
    - Backend: Create model → service → controller → route
    - Frontend: Create component/page → connect to API

2. **Testing**
    - Manual API testing with Postman/Thunder Client
    - Frontend UI testing in browser

3. **Deployment**
    - Backend: Node.js server
    - Frontend: Next.js static export or vercel deployment

## Best Practices

- ✓ MVC pattern for backend
- ✓ JWT authentication with refresh tokens
- ✓ Role-based authorization middleware
- ✓ Input sanitization and validation
- ✓ Error handling with proper HTTP codes
- ✓ Responsive design with Tailwind CSS
- ✓ Dark mode support
- ✓ Component composition in React

## To-Do: Improvements

- [ ] Create `frontend/utils/` folder for API helpers
- [ ] Create `frontend/config/` folder for constants
- [ ] Create `backend/utils/` folder for helpers
- [ ] Add request/response logging
- [ ] Add database migrations
- [ ] Add API documentation (Swagger/OpenAPI)
- [ ] Add unit and integration tests
- [ ] Add CI/CD pipeline
