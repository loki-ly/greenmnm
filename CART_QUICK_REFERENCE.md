# Cart System - Quick Reference & Testing Guide

## What Was Built

A complete shopping cart system for GreenMart consumers with the following features:

### ✅ Core Functionality
- **Add Items**: Add products to cart with quantity
- **Remove Items**: Delete items from cart
- **Update Quantities**: Increase/decrease quantity per item
- **Clear Cart**: Empty entire cart at once
- **Persist Data**: Cart saved to MongoDB with user account
- **Real-time Totals**: Automatic calculation of:
  - Individual item totals (quantity × price)
  - Cart total (sum of all items)
  - Item count (total quantity)

### ✅ User Experience
- Beautiful table view with product thumbnails
- Quantity adjustment buttons (+/-)
- Live price calculations
- Success/error notifications
- Clear error messages
- Responsive design with Tailwind CSS

### ✅ Security
- JWT authentication required
- Users can only access their own cart
- Input validation and sanitization
- Protected endpoints

---

## Backend API Reference

### Authentication
All endpoints require JWT token in:
- Authorization header: `Authorization: Bearer {token}`
- OR Cookie: `token={token}`

### Endpoints

| Method | Endpoint | Body | Returns |
|--------|----------|------|---------|
| GET | `/api/cart` | - | Full cart with items |
| POST | `/api/cart/items` | `{product_id, quantity}` | Updated cart |
| PATCH | `/api/cart/items/{productId}` | `{quantity}` | Updated cart |
| DELETE | `/api/cart/items/{productId}` | - | Updated cart |
| DELETE | `/api/cart` | - | Empty cart |
| GET | `/api/cart/total` | - | `{cart_total, item_count}` |

### Response Format

```json
{
  "_id": "mongo_id",
  "user_id": "user_uuid",
  "items": [
    {
      "_id": "item_id",
      "product_id": "product_uuid",
      "product_name": "Product Name",
      "product_thumbnail": "url",
      "quantity": 2,
      "unit_price": 29.99,
      "item_total": 59.98
    }
  ],
  "cart_total": 89.97,
  "item_count": 3,
  "createdAt": "2026-05-01T...",
  "updatedAt": "2026-05-01T..."
}
```

---

## Frontend Components

### 1. Cart Component
Main display page showing all cart items.

**Location**: `frontend/components/Cart.js`
**Usage**:
```jsx
import Cart from '../components/Cart';

export default function CartPage() {
  return <Cart />;
}
```

### 2. AddToCartButton Component
Reusable button for adding products to cart.

**Location**: `frontend/components/AddToCartButton.js`
**Usage**:
```jsx
import AddToCartButton from '../components/AddToCartButton';

<AddToCartButton
  productId={product._id}
  productName={product.Title}
  quantity={1}
  onSuccess={() => console.log('Added!')}
/>
```

### 3. CartIcon Component
Header badge showing cart item count.

**Location**: `frontend/components/CartIcon.js`
**Usage**:
```jsx
import CartIcon from '../components/CartIcon';

export function Header() {
  return (
    <nav>
      <CartIcon /> {/* Shows count badge */}
    </nav>
  );
}
```

### 4. useCart Hook
State management for cart operations.

**Location**: `frontend/hooks/useCart.js`
**Usage**:
```jsx
import { useCart } from '../hooks/useCart';

const { cart, addItem, removeItem, updateQuantity } = useCart();

// Add item
await addItem(productId, quantity);

// Remove item
await removeItem(productId);

// Update quantity
await updateQuantity(productId, newQuantity);

// Access cart state
console.log(cart.items);
console.log(cart.cart_total);
console.log(cart.item_count);
```

---

## Testing the Cart System

### Test 1: Add Item to Cart

**Backend (cURL):**
```bash
curl -X POST http://localhost:3000/api/cart/items \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": "product-uuid-here",
    "quantity": 2
  }'
```

**Expected**: Returns updated cart with item added

**Frontend**: Click "Add to Cart" on any product

### Test 2: View Cart

**Backend (cURL):**
```bash
curl -X GET http://localhost:3000/api/cart \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected**: Returns full cart with all items and totals

**Frontend**: Navigate to `/cart` page

### Test 3: Update Quantity

**Backend (cURL):**
```bash
curl -X PATCH http://localhost:3000/api/cart/items/product-uuid \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quantity": 5}'
```

**Expected**: Item quantity updates, totals recalculate

**Frontend**: Click +/- buttons or type quantity in cart page

### Test 4: Remove Item

**Backend (cURL):**
```bash
curl -X DELETE http://localhost:3000/api/cart/items/product-uuid \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected**: Item removed, totals recalculate

**Frontend**: Click "Remove" button in cart page

### Test 5: Clear Cart

**Backend (cURL):**
```bash
curl -X DELETE http://localhost:3000/api/cart \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected**: Empty cart returned

**Frontend**: Click "Clear Cart" button in cart page

### Test 6: Persistence

1. Add items to cart
2. Refresh page
3. **Expected**: Cart items still there

### Test 7: Price Calculations

1. Add product with price $29.99, quantity 2
2. **Expected**: Item total = $59.98
3. Add another product with price $19.99, quantity 1
4. **Expected**: Cart total = $79.97, item count = 3

---

## File Structure

```
backend/
├── models/
│   └── cartModel.js              ✨ NEW - Cart data schema
├── services/
│   └── cartService.js            ✨ NEW - Business logic
├── controllers/
│   └── cartController.js         ✨ NEW - HTTP handlers
├── routes/
│   ├── cartRoutes.js             ✨ NEW - REST endpoints
│   └── index.js                  📝 MODIFIED - Added cart routes

frontend/
├── components/
│   ├── Cart.js                   ✨ NEW - Main cart display
│   ├── AddToCartButton.js        ✨ NEW - Add button
│   └── CartIcon.js               ✨ NEW - Header badge
├── hooks/
│   └── useCart.js                ✨ NEW - State management
├── utils/
│   └── cart.js                   ✨ NEW - API calls
└── pages/
    └── cart.js                   ✨ NEW - Cart page

Documentation/
├── CART_IMPLEMENTATION_GUIDE.md  ✨ NEW - Full guide
└── CART_QUICK_REFERENCE.md       ✨ NEW - This file
```

---

## Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| "Unauthorized" error | Missing/invalid token | Ensure JWT token is valid and not expired |
| "Product not found" | Invalid product_id | Verify product exists in database |
| Empty cart after refresh | Token expired | Re-authenticate/login |
| Totals not calculating | Database issue | Check MongoDB connection |
| Add to cart button disabled | Already loading | Wait for operation to complete |

---

## Integration Checklist

- [ ] Backend running on port 3000
- [ ] MongoDB connected and cart collections created
- [ ] Frontend running on port 3001
- [ ] JWT authentication working
- [ ] Test add item to cart
- [ ] Test view cart page
- [ ] Test update quantity
- [ ] Test remove item
- [ ] Test clear cart
- [ ] Test persistence (refresh page)
- [ ] Integrate CartIcon into Header
- [ ] Integrate AddToCartButton into ProductCard
- [ ] Create Cart page route link

---

## API Credentials for Testing

**Note**: Use valid credentials for testing

1. **Register**: POST `/api/auth/register`
2. **Login**: POST `/api/auth/login` → Get JWT token
3. **Use token**: Add to Authorization header for cart requests

---

## Performance Notes

- Cart queries indexed by `user_id` for fast lookups
- Use `/api/cart/total` endpoint for lightweight data
- Full cart fetch includes all item details for display
- Calculations done server-side for accuracy

---

## Security Notes

- All endpoints require authentication
- User can only access own cart (via JWT user_id)
- Input validation prevents invalid quantities
- Product prices fetched from database (can't be overridden)

---

## Future Enhancements

1. **Checkout Integration**: Convert cart to order
2. **Wishlist**: Save for later
3. **Discounts**: Coupon/promo code support
4. **Analytics**: Track cart abandonment
5. **Recommendations**: Suggest related items
6. **Cart Sharing**: Share with friends
7. **Saved Carts**: Multiple saved carts
8. **Bulk Actions**: Add/remove multiple items at once

---

**Created**: May 2026  
**Status**: Complete & Ready for Integration  
**Last Updated**: May 1, 2026
