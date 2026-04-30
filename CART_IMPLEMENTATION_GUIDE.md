# Cart System Implementation Guide

## Overview
A complete shopping cart system for GreenMart that allows consumers to:
- Add items to their personal cart
- Remove items from cart
- Adjust quantities
- View individual prices and running totals
- Cart data persists with user account
- Real-time cart updates across the application

## Architecture

### Backend Components

#### 1. Cart Model (`backend/models/cartModel.js`)
Stores cart data in MongoDB with:
- `user_id`: Unique reference to user account
- `items`: Array of cart items with product details
- `cart_total`: Calculated sum of all item totals
- `item_count`: Total quantity of items

**Item Structure:**
```json
{
  "product_id": "uuid",
  "product_name": "Product Name",
  "product_thumbnail": "image_url",
  "quantity": 2,
  "unit_price": 29.99,
  "item_total": 59.98
}
```

#### 2. Cart Service (`backend/services/cartService.js`)
Core business logic:
- `getCart(userId)`: Retrieve user's cart
- `addItem(userId, productId, quantity)`: Add/increment item in cart
- `removeItem(userId, productId)`: Remove item from cart
- `updateItemQuantity(userId, productId, quantity)`: Change item quantity
- `clearCart(userId)`: Empty entire cart
- `getCartTotal(userId)`: Get cart totals without fetching full cart

**Auto-calculation features:**
- Fetches real-time product price
- Calculates item totals and running totals
- Validates quantities
- Handles duplicate products gracefully

#### 3. Cart Controller (`backend/controllers/cartController.js`)
HTTP handlers:
- `GET /api/cart`: Get cart
- `POST /api/cart/items`: Add item
- `PATCH /api/cart/items/:productId`: Update quantity
- `DELETE /api/cart/items/:productId`: Remove item
- `DELETE /api/cart`: Clear cart
- `GET /api/cart/total`: Get totals only

#### 4. Cart Routes (`backend/routes/cartRoutes.js`)
REST endpoints - all require JWT authentication

**Authentication:**
- All endpoints protected by `authJwt` middleware
- User context from JWT token
- Each user can only access their own cart

### Frontend Components

#### 1. Cart API Utils (`frontend/utils/cart.js`)
Axios-based API calls:
- `getCart()`: Fetch cart
- `addToCart(productId, quantity)`: Add item
- `removeFromCart(productId)`: Remove item
- `updateCartItemQuantity(productId, quantity)`: Change quantity
- `clearCart()`: Empty cart
- `getCartTotal()`: Get totals

#### 2. useCart Hook (`frontend/hooks/useCart.js`)
State management for cart:
- Fetches cart on mount
- `cart`: Current cart state
- `addItem(productId, quantity)`: Add to cart
- `removeItem(productId)`: Remove from cart
- `updateQuantity(productId, quantity)`: Change quantity
- `clear()`: Clear cart
- `isProductInCart(productId)`: Check if product exists
- `getCartItem(productId)`: Get specific item

#### 3. Cart Component (`frontend/components/Cart.js`)
Main cart display page:
- Table view of all items
- Product thumbnail, name, unit price
- Quantity controls (+/- buttons)
- Item total calculation
- Remove button per item
- Clear cart button
- Cart summary section
- Cart total display
- Item count display
- Proceed to checkout button

#### 4. AddToCartButton Component (`frontend/components/AddToCartButton.js`)
Reusable button for adding items:
- Can be used in ProductCard or anywhere
- Shows loading state
- Displays success/error messages
- Customizable label and styling
- Auto-clears messages after timeout

#### 5. CartIcon Component (`frontend/components/CartIcon.js`)
Header navigation component:
- Shows cart item count as badge
- Links to cart page
- Real-time updates
- Animated badge notification

## API Endpoints

### Cart Endpoints (all require JWT auth)

**GET /api/cart**
- Returns: Complete cart object with items and totals
- Response: `{ items, cart_total, item_count, user_id, createdAt, updatedAt }`

**POST /api/cart/items**
- Body: `{ product_id: string, quantity?: number }`
- Returns: Updated cart

**PATCH /api/cart/items/:productId**
- Body: `{ quantity: number }`
- Returns: Updated cart
- Note: quantity=0 removes item

**DELETE /api/cart/items/:productId**
- Returns: Updated cart

**DELETE /api/cart**
- Returns: Empty cart

**GET /api/cart/total**
- Returns: `{ cart_total, item_count }`

## Usage Examples

### Frontend - Adding to Cart

**In ProductCard Component:**
```jsx
import AddToCartButton from './AddToCartButton';

export default function ProductCard({ product }) {
  return (
    <div>
      {/* ... product details ... */}
      <AddToCartButton
        productId={product._id}
        productName={product.Title}
        quantity={1}
      />
    </div>
  );
}
```

**Using useCart Hook:**
```jsx
import { useCart } from '../hooks/useCart';

export default function MyComponent() {
  const { cart, addItem, removeItem } = useCart();
  
  const handleAdd = async (productId) => {
    try {
      await addItem(productId, 2);
      console.log('Added to cart');
    } catch (err) {
      console.error('Failed:', err);
    }
  };
  
  return (
    <div>
      <p>Cart has {cart.item_count} items</p>
      <button onClick={() => handleAdd(productId)}>Add</button>
    </div>
  );
}
```

### Frontend - Displaying Cart

```jsx
import Cart from './components/Cart';
import CartIcon from './components/CartIcon';

// In header
export function Header() {
  return (
    <nav>
      {/* ... other nav items ... */}
      <CartIcon />
    </nav>
  );
}

// In a page
export default function CartPage() {
  return <Cart />;
}
```

### Backend - Custom Cart Operations

```javascript
const cartService = require('./services/cartService');

// Get cart
const userCart = await cartService.getCart(userId);

// Add item with quantity
const updated = await cartService.addItem(userId, productId, 3);

// Update quantity
const updated = await cartService.updateItemQuantity(userId, productId, 5);

// Remove item
const updated = await cartService.removeItem(userId, productId);

// Clear cart
const cleared = await cartService.clearCart(userId);

// Get totals only (lightweight)
const totals = await cartService.getCartTotal(userId);
```

## Data Persistence

### Storage
- All cart data stored in MongoDB
- Associated with `user_id` for persistence
- Survives page refreshes and browser restarts

### Real-time Updates
- useCart hook fetches cart on component mount
- Every operation returns updated cart state
- UI automatically reflects changes

## Authentication & Authorization

**Requirements:**
- User must be authenticated (valid JWT token)
- Each user can only access/modify their own cart
- Token extracted from:
  - Authorization header (Bearer token)
  - Cookies (for browser clients)

## Error Handling

**Common Errors:**
- 401 Unauthorized: Missing or invalid token
- 400 Bad Request: Invalid product_id or quantity
- 404 Not Found: Product doesn't exist
- 500 Server Error: Database issues

**Error Messages:**
- Frontend displays error toasts/alerts
- Backend returns descriptive error messages
- Hook state includes `error` field

## Security Features

1. **Authentication**: JWT required for all endpoints
2. **Authorization**: Users only access own cart
3. **Input Validation**:
   - Quantity must be positive integer
   - Product ID must exist in database
   - Prevents SQL injection via mongoose sanitization
4. **Rate Limiting**: Can be applied via Redis middleware
5. **CORS**: Configured in main app.js

## Next Steps / Future Enhancements

1. **Wishlist Feature**: Save items for later
2. **Cart Persistence**: Show saved carts across sessions
3. **Quantity Discounts**: Apply bulk discounts
4. **Coupon/Promo Codes**: Add discount calculation
5. **Checkout Integration**: Convert cart to order
6. **Abandoned Cart Recovery**: Email reminders
7. **Product Recommendations**: Suggest related items
8. **Cart Sharing**: Share cart with others
9. **Analytics**: Track cart abandonment rates
10. **Mobile Optimizations**: Responsive cart UI

## File Structure

```
backend/
├── models/
│   └── cartModel.js          [NEW]
├── services/
│   └── cartService.js        [NEW]
├── controllers/
│   └── cartController.js     [NEW]
├── routes/
│   ├── cartRoutes.js         [NEW]
│   └── index.js              [MODIFIED]

frontend/
├── utils/
│   └── cart.js               [NEW]
├── hooks/
│   └── useCart.js            [NEW]
├── components/
│   ├── Cart.js               [NEW]
│   ├── AddToCartButton.js    [NEW]
│   └── CartIcon.js           [NEW]
└── pages/
    └── cart.js               [TO CREATE]
```

## Testing the Cart System

### Using cURL

```bash
# Add to cart
curl -X POST http://localhost:3000/api/cart/items \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"product_id":"product-uuid","quantity":2}'

# Get cart
curl -X GET http://localhost:3000/api/cart \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Update quantity
curl -X PATCH http://localhost:3000/api/cart/items/product-uuid \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quantity":5}'

# Remove item
curl -X DELETE http://localhost:3000/api/cart/items/product-uuid \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Clear cart
curl -X DELETE http://localhost:3000/api/cart \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using Postman

1. Set up environment variable `{{api_url}}` = `http://localhost:3000`
2. Add Bearer token to Authorization header
3. Create requests for each endpoint above

## Troubleshooting

**Cart is empty after refresh**
- Check JWT token is valid and not expired
- Verify user_id is correctly extracted from token
- Check MongoDB connection

**Add to cart fails with 404**
- Verify product_id exists in products collection
- Check product ID format matches database

**Numbers not calculating correctly**
- Verify unit_price is numeric in database
- Check quantity input is integer

**Cannot authenticate**
- Verify JWT_SECRET matches in backend
- Check token is included in headers correctly
- Verify token not expired

## Performance Considerations

1. **Database Indexes**:
   - `user_id` indexed for fast lookups
   - Supports efficient queries even with many carts

2. **Data Transfer**:
   - `/api/cart/total` endpoint for lightweight data
   - Avoid fetching full cart when only totals needed

3. **Caching** (Future):
   - Could cache cart totals in Redis
   - Invalidate on changes

4. **Batch Operations** (Future):
   - Support adding multiple items at once
   - Reduce API calls

---

**Created**: May 2026
**Status**: Initial Implementation Complete
