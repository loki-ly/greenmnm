## FRONTEND DESIGN PROMPT FOR LLM AGENT

You are a frontend development expert tasked with building a complete e-commerce web application called **Green Mart**. Build the frontend from scratch using the specifications below.

### TECH STACK

- Framework: **Next.js 16.2.4** (React 19.2.4)
- Styling: **Tailwind CSS 4.2.2** (utility-first, no custom CSS)
- HTTP Client: **Axios 1.15.0**
- Language: **JavaScript** (TypeScript-ready)
- Session: **HTTP-only cookies** (server-managed, never access via JS)
- Dev Server: Port 3001
- Backend API: http://localhost:3000

### PROJECT STRUCTURE

```
frontend/
├── components/
│   ├── Layout.js (Header + main + Footer wrapper)
│   ├── Header.js (Navigation + user session display)
│   ├── Footer.js (Copyright + links)
│   ├── ProductCard.js (Individual product display)
│   └── ProductList.js (Product grid renderer)
├── pages/
│   ├── _app.js (Global app wrapper)
│   ├── _document.js (HTML structure)
│   ├── index.js (Home/landing page)
│   ├── login.js (Email/password login)
│   ├── register.js (User signup with role selection)
│   ├── products.js (Product listing)
│   └── complete-profile.js (Post-registration profile completion)
├── styles/
│   └── globals.css (Tailwind imports)
└── Configuration files (next.config.ts, tsconfig.json, etc.)
```

### PAGES TO BUILD

#### 1. HOME PAGE (/)

- Hero banner with "Browse Products" CTA button
- "Featured Products" section with product grid
- Server-side fetch from `/api/products`
- Responsive grid: 1→2→3→4 columns (mobile→tablet→desktop)
- Handle API errors gracefully
- Limit featured items to 12

#### 2. LOGIN PAGE (/login)

- Email & password inputs
- Pre-filled: demo@example.com / demo123 (for testing)
- Client validation: email required, password ≥6 chars
- Error display, loading state
- `POST /api/auth/login` with `credentials: 'include'`
- Redirect to `/products` on success
- Normalize email (trim + lowercase)

#### 3. REGISTER PAGE (/register)

- Fields: name, email, password, role (dropdown: Consumer/Investor/Designer)
- Profile: phone, date of birth
- Address: street, city, state, zip, country
- Pre-filled demo values
- Client validation with error display
- `POST /api/auth/register` with payload: `{ name, email, password, role, profile: {phone, dob}, addresses: [{street, city, state, zip, country}] }`
- Redirect to `/complete-profile` on success
- Use `credentials: 'include'`

#### 4. PRODUCTS PAGE (/products)

- Server-side render with `getServerSideProps`
- Fetch all products from `/api/products`
- Display using ProductCard component
- Responsive grid
- Graceful error handling

#### 5. COMPLETE PROFILE PAGE (/complete-profile)

- **Protected route**: Redirect to /login if not authenticated
- Prefill form from `GET /api/auth/me` and `GET /api/users/:id`
- Fields: name, email, phone, DOB, address (street, city, state, zip, country)
- **File upload**:
    - Max 50MB
    - Image preview for images
    - Flow: GET presigned URL (`POST /api/uploads/presign`) → PUT to S3 → PATCH profile
- Loading state on mount, saving state on submit
- `PATCH /api/users/me/profile` with sanitized data
- Success/error messages

### COMPONENTS

**Layout** - Wrapper: Header + main (max-w-1900px, px-8, py-10) + Footer

**Header** - Nav (Home, Products) | User session (if logged in: name + "Complete Profile" + "Logout"; if not: "Login" + "Register")

- Fetch `GET /api/auth/me` on mount to check auth
- Handle logout: `POST /api/auth/logout` → redirect to /login

**Footer** - © 2026 Demo Store | Privacy | Terms | Contact

**ProductCard** - Props: product (id/\_id, name, price, description)

- Image placeholder
- Name (truncated), Description (2-line max)
- Price (bold)
- "View" link → `/products/[id]`
- "Add" button (placeholder)
- Hover shadow effect

### AUTHENTICATION & SESSION

- **CRITICAL**: Never read/write cookies from JavaScript. Use `credentials: 'include'` in all fetch calls.
- Backend sets HTTP-only cookie on login/register
- Browser automatically sends cookie on subsequent requests
- Session check: `GET /api/auth/me` returns 200 + user data if valid, 401 if invalid
- Logout: `POST /api/auth/logout` clears server-side session

### STYLING

- **Mobile-first responsive**: sm: 640px, md: 768px, lg: 1024px, 1900px max-width
- Color scheme: Blue (primary: #2563EB), Gray (neutral), Red (alerts)
- Typography: Tailwind defaults, text-2xl/3xl for headings, text-lg for body
- Spacing: px-4/px-8 for horizontal, py-2/py-4/py-6/py-10 for vertical
- Cards: bg-white, rounded-md, shadow-sm, hover:shadow-md, transition
- Buttons: px-6 py-3 (large) / px-3 py-1 (small), rounded, bg-blue-600, text-white
- Inputs: w-full, border, rounded, px-3, py-2
- Borders: border-gray-200 (dividers), border-t/border-b for header/footer

### FORM HANDLING

- **Client-side**: Trim inputs, lowercase email, validate required fields, show errors
- **Server-side**: Server is source of truth; sanitizes all inputs, ignores admin flags
- Error response format: `{ error: "message" }`
- Always check `res.ok` before parsing JSON

### KEY FEATURES

1. **Server-Side Rendering**: Use `getServerSideProps` for dynamic pages (home, products)
2. **Responsive Design**: Mobile-first grid layouts
3. **Form Validation**: Client UX, server enforcement
4. **File Uploads**: Presigned S3 URLs, direct PUT (not through backend)
5. **Error Handling**: User-friendly messages, graceful degradation
6. **Loading States**: Show loading indicators during async operations
7. **No Global State**: Use React component state (Context API if needed later)

### API ENDPOINTS CALLED

| Endpoint                | Method | Purpose           |
| ----------------------- | ------ | ----------------- |
| `/api/auth/me`          | GET    | Current user info |
| `/api/auth/login`       | POST   | Login             |
| `/api/auth/register`    | POST   | Register          |
| `/api/auth/logout`      | POST   | Logout            |
| `/api/products`         | GET    | All products      |
| `/api/users/:id`        | GET    | User profile      |
| `/api/users/me/profile` | PATCH  | Update profile    |
| `/api/uploads/presign`  | POST   | S3 presigned URL  |

### IMPORTANT CONSTRAINTS

1. **No JWT tokens** in client-side JavaScript
2. **All URLs hardcoded** to `http://localhost:3000` (use env vars in production)
3. **No external UI libraries** (Tailwind only)
4. **Security**: Always sanitize inputs before sending; never trust client data on backend
5. **Accessibility**: Semantic HTML, proper labels, alt text
6. **Browser support**: Modern browsers (Chrome, Firefox, Safari, Edge)
7. **Demo credentials**: email: demo@example.com, password: demo123

### TESTING WORKFLOW

1. Ensure backend runs on localhost:3000
2. Start frontend: `npm run dev` (runs on 3001)
3. Test login/register flow with demo credentials
4. Test product browsing
5. Test profile completion with file upload

### BUILD & RUN COMMANDS

```
npm run dev      # Development server (port 3001)
npm run build    # Production build
npm start        # Production server
npm run lint     # ESLint
```

---

**Now build this frontend application exactly as specified. Ensure every page, component, and API integration matches the requirements above. All styling must use only Tailwind utilities. No custom CSS. No external component libraries beyond what's in the tech stack.**
