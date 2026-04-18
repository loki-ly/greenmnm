# multi-vendor marketplaces Frontend - Comprehensive Design Specification

## Project Overview

You are building a modern e-commerce frontend application called **Mart**. This is a demo store that showcases product listings, user authentication (registration/login), profile completion, and user role management. The frontend is a customer-facing web application that connects to a backend API for all business logic, authentication, and data persistence.

## Tech Stack & Dependencies

- **Framework**: Next.js 16.2.4 (React 19.2.4)
- **Styling**: Tailwind CSS 4.2.2 + PostCSS 8.5.10
- **HTTP Client**: Axios 1.15.0
- **Language**: JavaScript (with TypeScript configuration support)
- **Backend Communication**: REST API via HTTP
- **Session Management**: HTTP-only cookies (server-managed sessions)
- **Server Port**: Frontend runs on `localhost:3001`, Backend on `localhost:3000`

## Architecture & Project Structure

### Directory Layout

```
frontend/
├── components/          # Reusable React components
│   ├── Layout.js       # Main page wrapper with Header + Footer
│   ├── Header.js       # Navigation and user session display
│   ├── Footer.js       # Footer with links
│   ├── ProductCard.js  # Individual product display card
│   └── ProductList.js  # Product list grid renderer
├── pages/              # Next.js page routes (SSR-ready)
│   ├── _app.js         # Global app wrapper and layout injection
│   ├── _document.js    # HTML document structure
│   ├── index.js        # Home/landing page
│   ├── login.js        # User login page
│   ├── register.js     # User registration page
│   ├── products.js     # Products listing page
│   └── complete-profile.js  # Profile completion page
├── styles/
│   └── globals.css     # Global Tailwind CSS imports
├── package.json        # Dependencies and build scripts
├── tsconfig.json       # TypeScript configuration
├── next.config.ts      # Next.js configuration with React Compiler enabled
├── tailwind.config.js  # Tailwind CSS configuration
└── postcss.config.mjs  # PostCSS configuration
```

### Build & Development Commands

```bash
npm run dev      # Start development server on port 3001
npm run build    # Production build
npm start        # Start production server
npm run lint     # Run ESLint
```

## Pages & Routes

### 1. Home Page (`/`)

**Purpose**: Landing page with hero section and featured products
**Features**:

- Hero banner with call-to-action ("Browse Products" button)
- "Featured Products" section displaying up to 12 products
- Server-side rendering using `getServerSideProps` to fetch products from `/api/products`
- Responsive grid layout (1 col on mobile → 4 cols on large screens)
- Graceful fallback if API fails

**Key Implementation**:

- Uses `axios` for backend communication
- Limits featured products to first 12 items for performance
- Component: `ProductCard` for each item

### 2. Login Page (`/login`)

**Purpose**: User authentication via email and password
**Features**:

- Email input field (pre-filled with `demo@example.com` for testing)
- Password input field (pre-filled with `demo123` for testing)
- Form validation:
    - Email is required
    - Password must be ≥ 6 characters
- Error message display on failed login
- Loading state during submission
- Redirect to `/products` on successful login
- Uses `credentials: 'include'` to enable cookie-based sessions

**Key Implementation**:

- Client-side validation for UX, server is source of truth
- Email normalization: trim + lowercase
- Fetches `POST /api/auth/login` endpoint
- HTTP-only cookies automatically set by backend for session management

### 3. Register Page (`/register`)

**Purpose**: User account creation with role selection and address collection
**Features**:

- **User Credentials**:
    - Name (required, trimmed)
    - Email (required, normalized to lowercase/trimmed)
    - Password (required, ≥ 6 characters)
    - Role selection (dropdown: Consumer, Investor, Designer)
- **Profile Information**:
    - Phone (required)
    - Date of Birth (date input)
- **Address Information**:
    - Street
    - City
    - State
    - Zip Code
    - Country
- Form validation (client-side for UX)
- Error message display
- Redirect to `/complete-profile` on successful registration
- Pre-filled demo values for testing

**Key Implementation**:

- Sends `POST /api/auth/register` with JSON payload
- Payload structure: `{ name, email, password, role, profile: { phone, dob }, addresses: [{ street, city, state, zip, country }] }`
- Server sanitizes all inputs and ignores admin-only flags (kycVerified, status, isMobileVerified)
- Uses `credentials: 'include'` for cookie session establishment

### 4. Products Page (`/products`)

**Purpose**: Display all available products in a grid
**Features**:

- Server-side rendering with `getServerSideProps`
- Fetches full product list from `/api/products`
- Responsive grid: 1 col mobile → 3 cols tablet → 3 cols desktop
- Uses `ProductCard` component for each product
- Graceful error handling (displays empty list if API fails)

**Key Implementation**:

- Fetches data on every request (consider caching for production)
- Alternative: Use `getStaticProps` + `revalidate` for better performance

### 5. Complete Profile Page (`/complete-profile`)

**Purpose**: Post-registration profile completion with file upload
**Features**:

- Protected route (redirects to `/login` if not authenticated)
- Prefills form with existing user data from `/api/auth/me` and `/api/users/:id`
- **Profile Fields**:
    - Name (read from account)
    - Email (read from account)
    - Phone
    - Date of Birth
- **Address Fields**:
    - Street, City, State, Zip, Country
- **File Upload**:
    - Avatar/document upload with preview
    - Max file size: 50MB
    - Image preview for image files
    - Upload flow:
        1. Get presigned S3 URL via `POST /api/uploads/presign`
        2. Direct PUT to S3
        3. PATCH `/api/users/me/profile` with profile and address data
- Loading state during initial data fetch
- Saving state during form submission
- Success/error message display

**Key Implementation**:

- UseEffect to fetch user data on mount
- Handles both logged-in and logged-out states
- Direct S3 upload via presigned URLs (not through backend)
- Server sanitizes profile data and ignores admin fields
- Cleans up object URLs after unmount

## Components

### Layout Component

```javascript
// Wrapper for all pages
// Contains: <Header /> + <main>{children}</main> + <Footer />
// Tailwind classes: min-h-screen, flex, flex-col, bg-gray-50
// Max width: 1900px, centered
```

### Header Component

**Features**:

- Navigation links: Home, Products
- User session display:
    - If logged in: Show name/email + "Complete profile" link + "Logout" button
    - If not logged in: Show "Login" and "Register" links
- Fetches `/api/auth/me` on mount to check auth status
- Handles logout via `POST /api/auth/logout`
- Redirects to login page after logout

### Footer Component

**Features**:

- Copyright year (dynamic)
- Footer links: Privacy, Terms, Contact
- Simple, minimal design
- Border-top styling

### ProductCard Component

**Input Props**: `product` object with properties:

- `id` or `_id` or `_rev` (for product key)
- `name` (product name)
- `price` (numeric price)
- `description` (optional)

**Features**:

- Image placeholder (gray box)
- Product name (truncated)
- Product description (optional, 2-line limit)
- Price display (bold, large font)
- "View" link (redirects to `/products/[id]`)
- "Add" button (placeholder for future cart functionality)
- Responsive card with hover shadow effect

### ProductList Component

**Input Props**: `products` array
**Features**:

- Simple grid display
- Fallback message if no products
- Note: Currently minimal implementation; used in some pages but superseded by ProductCard for more features

## Global Layout & Design System

### Layout Structure

```
┌─ Header (white, border-bottom) ────────────────────────────┐
│  Home | Products        User Name | Complete Profile | Logout │
├─ Main Content Area ───────────────────────────────────────┤
│ max-width: 1900px                                           │
│ padding: px-8 py-10                                         │
│ content flex-1                                              │
├─ Footer (white, border-top) ──────────────────────────────┤
│ © 2026 Demo Store    Privacy | Terms | Contact              │
└─────────────────────────────────────────────────────────────┘
```

### Tailwind CSS Utilities Used

- **Colors**: `bg-white`, `bg-gray-50`, `bg-blue-600`, `text-gray-700`, `border-gray-200`, `text-gray-900`
- **Spacing**: `px-8`, `py-10`, `mb-4`, `mr-4`, `space-y-4`, `gap-6`
- **Typography**: `text-lg`, `text-2xl`, `font-bold`, `font-semibold`, `truncate`, `line-clamp-2`
- **Grid**: `grid`, `grid-cols-1`, `sm:grid-cols-2`, `md:grid-cols-3`, `lg:grid-cols-4`
- **Flex**: `flex`, `flex-col`, `justify-between`, `items-center`, `mt-auto`
- **Responsive**: Mobile-first design with `sm:`, `md:`, `lg:` breakpoints
- **Effects**: `rounded`, `shadow-sm`, `hover:shadow-md`, `transition`, `hover:underline`

## Authentication & Session Management

### Authentication Flow

1. **Login Flow**:
    - User submits email + password on `/login`
    - Frontend sends `POST /api/auth/login` with credentials
    - Backend validates and sets HTTP-only cookie
    - Frontend redirects to `/products`
    - On subsequent requests, browser automatically sends cookie

2. **Registration Flow**:
    - User submits form on `/register`
    - Frontend sends `POST /api/auth/register` with user data
    - Backend creates user, sets HTTP-only cookie, sanitizes inputs
    - Frontend redirects to `/complete-profile`

3. **Session Verification**:
    - Header component calls `GET /api/auth/me` on mount
    - If cookie is valid, returns user info
    - If cookie invalid/expired, returns 401
    - Used to show/hide login/logout buttons

4. **Logout**:
    - User clicks "Logout" button
    - Frontend calls `POST /api/auth/logout`
    - Backend clears session cookie
    - Frontend redirects to `/login`

### Important Security Notes

- **NEVER** attempt to read or store JWT tokens in client-side JavaScript
- **ALWAYS** use `credentials: 'include'` in fetch/axios calls to enable cookie transmission
- **DO** let the backend handle all validation and sanitization
- **DO NOT** trust any client-side validation as the source of truth
- **DO NOT** send admin-only fields from the client (server will ignore them anyway)
- HTTP-only cookies cannot be accessed by JavaScript; they're automatically managed by the browser

## API Integration

### Base URL

- **Development**: `http://localhost:3000`
- **Production**: Replace with environment variable (e.g., `process.env.NEXT_PUBLIC_API_BASE_URL`)

### Endpoints Called by Frontend

| Endpoint                | Method | Purpose               | Auth Required |
| ----------------------- | ------ | --------------------- | ------------- |
| `/api/auth/me`          | GET    | Get current user info | Yes           |
| `/api/auth/login`       | POST   | User login            | No            |
| `/api/auth/register`    | POST   | User registration     | No            |
| `/api/auth/logout`      | POST   | User logout           | Yes           |
| `/api/products`         | GET    | List all products     | No            |
| `/api/users/:id`        | GET    | Get user profile      | No            |
| `/api/users/me/profile` | PATCH  | Update user profile   | Yes           |
| `/api/uploads/presign`  | POST   | Get S3 presigned URL  | Yes           |

### Request/Response Patterns

- **Content-Type**: `application/json` for all requests
- **Error Response**: `{ error: "error message" }` (check `res.ok` before parsing)
- **Success Response**: JSON object or array depending on endpoint
- **Credentials**: All requests should include `credentials: 'include'`

## State Management

### Local Component State

- **Header**: `user` state for logged-in user info
- **Login/Register/Forms**: Input field states, loading state, error messages
- **Complete Profile**: File upload state, preview URLs, form fields, loading/saving states

### No Global State Management

This app does not use Redux, Zustand, or Context API. State is managed locally in components. For more complex features, consider adding a state management library.

## Styling & Design System

### CSS Framework

- **Tailwind CSS v4.2.2** for all styling
- Utility-first approach
- No custom CSS classes (all styling via Tailwind utilities)
- Responsive design with mobile-first breakpoints

### Color Palette

- **Primary**: Blue (`bg-blue-600`, `text-blue-600`, `text-blue-800`)
- **Neutral**: White, Gray (50-900)
- **Alerts**: Red (`text-red-600`, `bg-red-500`)
- **Borders**: Gray-200, Gray-900

### Typography

- Body text: Gray-700 or Gray-900
- Headings: Font-bold or font-semibold, larger sizes (text-2xl, text-3xl)
- Links: Blue-600 with hover:underline

### Spacing System

- Base unit: 4px (Tailwind default rem conversion)
- Padding: `px-4`, `px-8`, `py-2`, `py-4`, `py-6`, `py-10`
- Margins: `mb-4`, `mb-6`, `mr-4`, `mt-auto`, `mt-12`
- Gaps: `gap-6`, space-y-4

### Components Styling

- Cards: `bg-white`, `rounded-md`, `shadow-sm`, `hover:shadow-md`, `transition`
- Buttons: `px-3 py-1` (small) or `px-6 py-3` (large), `rounded`, `text-white`, `disabled:opacity-50`
- Inputs: `w-full`, `border`, `rounded`, `px-3`, `py-2`
- Forms: `space-y-4` for vertical stacking

## Form Handling & Validation

### Client-Side Validation

- Check required fields before submission
- Validate email format (basic)
- Validate password length (≥ 6 characters)
- Trim whitespace from text inputs
- Normalize email to lowercase
- Show user-friendly error messages

### Server-Side Validation

- Backend is the source of truth
- Backend sanitizes all inputs
- Backend enforces business rules
- Backend ignores client-provided admin fields
- Backend validates file uploads and sizes

### Error Handling Pattern

```javascript
try {
  const res = await fetch(endpoint, { method: 'POST', ... });
  if (res.ok) {
    // Success
  } else {
    const data = await res.json();
    setError(data.error || 'Operation failed');
  }
} catch (err) {
  setError(err.message || 'Network error');
}
```

## Development Guidelines & Best Practices

### Code Organization

1. **Keep components focused**: One responsibility per component
2. **Use descriptive names**: `ProductCard` not `Card`, `CompleteProfile` not `Profile`
3. **Extract reusable logic**: If used in multiple places, extract to component
4. **Prop drilling**: Acceptable for small apps; consider Context API if it becomes excessive

### Performance Considerations

- Use `getServerSideProps` for dynamic content that needs fresh data
- Consider `getStaticProps` + `revalidate` for static product listings (production)
- Lazy load images if product images are added
- Implement pagination for large product lists
- Use `next/image` for automatic image optimization

### Security Best Practices

1. Never store sensitive data in localStorage or sessionStorage
2. Always use HTTPS in production
3. Use HTTP-only cookies for session tokens (enforced by backend)
4. Sanitize user inputs before sending (basic trim/lowercase for email)
5. Never pass admin flags from client
6. Always validate backend responses before using

### Testing Credentials (for local development)

- **Email**: `demo@example.com`
- **Password**: `demo123`
- **Role Options**: Consumer, Investor, Designer

### Common Development Tasks

#### Adding a New Page

1. Create file in `pages/` directory (e.g., `pages/about.js`)
2. Import `Layout` component
3. Wrap content in `<Layout>{content}</Layout>`
4. Add navigation link in `Header.js`

#### Adding a New Component

1. Create file in `components/` directory
2. Export default function component
3. Document props with comments
4. Use Tailwind classes for styling

#### Adding a New Route/Feature

1. Identify required backend endpoints
2. Create page or component
3. Use `getServerSideProps` for data fetching if needed
4. Handle loading and error states
5. Add navigation links

#### Connecting to a New Backend Endpoint

1. Determine HTTP method and request shape
2. Add `credentials: 'include'` to fetch/axios call
3. Handle response parsing
4. Display error messages to user
5. Implement loading states

## Important Notes for Frontend Designers

1. **No Backend Running**: This frontend is useless without a backend. Ensure backend is running on `localhost:3000` before testing
2. **Hardcoded URLs**: API URLs are hardcoded to `http://localhost:3000` in development. Use env vars for production
3. **Cookie-Based Auth**: Don't try to read/manipulate cookies from JavaScript; let the browser handle it
4. **Image Uploads**: Use presigned S3 URLs; don't upload through backend
5. **Responsive Design**: Mobile-first approach; test on mobile (sm: 640px), tablet (md: 768px), desktop (lg: 1024px)
6. **Error Recovery**: Show friendly error messages; never expose technical stack details to users
7. **Loading States**: Show loading indicators during async operations to prevent double-submission
8. **Accessibility**: Use semantic HTML, proper labels for form inputs, alt text for images
9. **Browser Compatibility**: Modern browsers (Chrome, Firefox, Safari, Edge); IE not supported
10. **Development Server**: Run `npm run dev` to start on port 3001

## Future Enhancement Ideas

- Add product detail page (`/products/[id]`)
- Implement shopping cart functionality
- Add order history page
- Product search and filtering
- User profile editing page
- Admin dashboard
- Real product images
- Product reviews and ratings
- Wishlist functionality
- Payment integration
- Mobile app version

---

## Summary for LLM Implementation

You now have the complete specification to build this frontend from scratch. Key points:

- Next.js 16 with React 19 and Tailwind CSS
- Server-side rendering with `getServerSideProps` for dynamic pages
- HTTP-only cookie-based authentication (no JWT tokens in JS)
- RESTful API communication with error handling
- Responsive grid layouts
- Form validation (client-side UX, server-side enforcement)
- File uploads via presigned S3 URLs
- Clean, modular component structure
- Zero external UI libraries (pure Tailwind styling)

Build with simplicity and security in mind. The backend handles all complex logic; the frontend is primarily a presentation layer.
