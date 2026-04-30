# Cart System - Integration Steps

## Overview
This guide shows how to integrate the new cart components into existing GreenMart pages and components.

---

## Step 1: Add CartIcon to Header Component

**File**: `frontend/components/Header.js`

### Before
```jsx
// ... existing imports ...

export default function Header() {
  return (
    <header className="bg-white shadow">
      <nav className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <div className="text-2xl font-bold">GreenMart</div>
        
        <div className="flex gap-4">
          {/* existing nav items */}
        </div>
      </nav>
    </header>
  );
}
```

### After
```jsx
// ... existing imports ...
import CartIcon from './CartIcon';  // ✨ ADD THIS

export default function Header() {
  return (
    <header className="bg-white shadow">
      <nav className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <div className="text-2xl font-bold">GreenMart</div>
        
        <div className="flex gap-4 items-center">
          {/* existing nav items */}
          <CartIcon />  {/* ✨ ADD THIS - Shows cart count badge */}
        </div>
      </nav>
    </header>
  );
}
```

---

## Step 2: Add AddToCartButton to ProductCard Component

**File**: `frontend/components/ProductCard.js`

### Before
```jsx
import React from 'react';

export default function ProductCard({ product }) {
  return (
    <div className="border rounded-lg p-4 shadow">
      <img
        src={product["Product Thumbnail"]}
        alt={product.Title}
        className="w-full h-40 object-cover rounded"
      />
      
      <h3 className="font-bold mt-4">{product.Title}</h3>
      
      <p className="text-gray-600 text-sm">
        {product["Product Description"]}
      </p>
      
      <div className="mt-4 flex justify-between items-center">
        <span className="text-lg font-bold">
          ${parseFloat(product["Product Price"] || 0).toFixed(2)}
        </span>
        
        {/* Old button - replace this */}
        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          View Details
        </button>
      </div>
    </div>
  );
}
```

### After
```jsx
import React from 'react';
import AddToCartButton from './AddToCartButton';  // ✨ ADD THIS

export default function ProductCard({ product }) {
  return (
    <div className="border rounded-lg p-4 shadow">
      <img
        src={product["Product Thumbnail"]}
        alt={product.Title}
        className="w-full h-40 object-cover rounded"
      />
      
      <h3 className="font-bold mt-4">{product.Title}</h3>
      
      <p className="text-gray-600 text-sm">
        {product["Product Description"]}
      </p>
      
      <div className="mt-4">
        <div className="flex justify-between items-center mb-3">
          <span className="text-lg font-bold">
            ${parseFloat(product["Product Price"] || 0).toFixed(2)}
          </span>
        </div>
        
        {/* ✨ ADD THIS - AddToCartButton with success handling */}
        <AddToCartButton
          productId={product._id || product.product_id}
          productName={product.Title}
          quantity={1}
          onSuccess={() => {
            // Optional: Could show a success toast/notification here
            console.log(`Added ${product.Title} to cart`);
          }}
          className="w-full"
          label="Add to Cart"
        />
      </div>
    </div>
  );
}
```

---

## Step 3: Create/Update Cart Page

**File**: `frontend/pages/cart.js`

```jsx
/**
 * Cart Page
 * Route: /cart
 * Displays user's shopping cart with items and totals
 */
import React from 'react';
import Head from 'next/head';
import Cart from '../components/Cart';
import Layout from '../components/Layout';

export default function CartPage() {
  return (
    <>
      <Head>
        <title>Shopping Cart - GreenMart</title>
        <meta name="description" content="View and manage your shopping cart" />
      </Head>

      <Layout>
        <Cart />
      </Layout>
    </>
  );
}
```

---

## Step 4: Add Cart Link to Navigation

**File**: `frontend/components/Header.js` or `frontend/components/Layout.js`

Add a link to the cart page:

```jsx
// In navigation menu
<a href="/cart" className="text-gray-700 hover:text-blue-600">
  Cart
</a>

// OR using Next.js Link
import Link from 'next/link';

<Link href="/cart">
  <a className="text-gray-700 hover:text-blue-600">
    Cart
  </a>
</Link>
```

---

## Step 5: Update API Config (Optional)

If not already added to `frontend/config/api.config.js`:

```javascript
export const API_CONFIG = {
  BASE_URL: API_BASE,
  ENDPOINTS: {
    // ... existing endpoints ...
    
    // Cart endpoints
    CART_GET: `${API_BASE}/api/cart`,
    CART_ADD: `${API_BASE}/api/cart/items`,
    CART_UPDATE: (productId) => `${API_BASE}/api/cart/items/${productId}`,
    CART_REMOVE: (productId) => `${API_BASE}/api/cart/items/${productId}`,
    CART_CLEAR: `${API_BASE}/api/cart`,
    CART_TOTAL: `${API_BASE}/api/cart/total`,
  },
};
```

---

## Step 6: Test Integration

### Test Case 1: Add to Cart from Product Page
1. Navigate to products page
2. Click "Add to Cart" button
3. **Expected**: Green success message, CartIcon updates count

### Test Case 2: View Cart
1. Click CartIcon in header OR navigate to `/cart`
2. **Expected**: See all added items with quantities and prices

### Test Case 3: Update Quantity
1. In cart page, click +/- buttons
2. **Expected**: Quantity updates, totals recalculate

### Test Case 4: Remove Item
1. In cart page, click "Remove"
2. **Expected**: Item removed, cart total updates

### Test Case 5: Add Multiple Items
1. Add different products from product page
2. Navigate to cart
3. **Expected**: All items appear with correct totals

---

## Step 7: Optional Enhancements

### Add Cart Notification Toast

If you have a toast notification system:

```jsx
import AddToCartButton from './AddToCartButton';
import { useNotification } from '../hooks/useNotification'; // if available

<AddToCartButton
  productId={product._id}
  productName={product.Title}
  onSuccess={() => {
    // Show notification
    showNotification({
      type: 'success',
      message: `${product.Title} added to cart!`,
      duration: 3000,
    });
  }}
  onError={(err) => {
    showNotification({
      type: 'error',
      message: err.message,
      duration: 5000,
    });
  }}
/>
```

### Add Quick View Modal

```jsx
import { useState } from 'react';
import AddToCartButton from './AddToCartButton';

export default function ProductCard({ product }) {
  const [quantity, setQuantity] = useState(1);
  
  return (
    <div>
      {/* ... product display ... */}
      
      <div className="flex gap-2">
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
          className="w-16 px-2 py-2 border rounded"
        />
        
        <AddToCartButton
          productId={product._id}
          productName={product.Title}
          quantity={quantity}
          label={`Add ${quantity} to Cart`}
        />
      </div>
    </div>
  );
}
```

---

## File Changes Summary

| File | Action | Changes |
|------|--------|---------|
| `frontend/components/Header.js` | **UPDATE** | Add CartIcon import and component |
| `frontend/components/ProductCard.js` | **UPDATE** | Add AddToCartButton import and component |
| `frontend/pages/cart.js` | **CREATE** | New cart page |
| `frontend/config/api.config.js` | **OPTIONAL** | Add cart endpoints constants |
| `frontend/pages/products.js` | **NO CHANGE** | Works as-is if using ProductCard |

---

## Database & Backend

**No changes needed to backend routes.** Cart routes already integrated in:
- `backend/routes/index.js` ✅ DONE
- All cart endpoints ready to use ✅ DONE

---

## Testing with cURL

### Before Frontend Integration

```bash
# 1. Get product ID
curl http://localhost:3000/api/products | head

# 2. Add to cart
curl -X POST http://localhost:3000/api/cart/items \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": "PRODUCT_ID_FROM_STEP_1",
    "quantity": 2
  }'

# 3. View cart
curl http://localhost:3000/api/cart \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Common Integration Issues

| Issue | Solution |
|-------|----------|
| CartIcon not showing | Import not added to Header.js |
| Add to Cart button not working | JWT token missing/expired |
| Quantity not updating | Check useCart hook return values |
| Cart page blank | Verify Cart.js imported in cart.js page |
| Product not added | Check product_id format (should be UUID) |

---

## Rollout Plan

1. **Phase 1**: Add cart backend (DONE ✅)
2. **Phase 2**: Add cart frontend (DONE ✅)
3. **Phase 3**: Integrate into Header (Step 1)
4. **Phase 4**: Integrate into ProductCard (Step 2)
5. **Phase 5**: Create cart page (Step 3)
6. **Phase 6**: Test end-to-end
7. **Phase 7**: Deploy to production

---

## Support & Debugging

### Enable Debug Logs

In `frontend/utils/cart.js` and `frontend/hooks/useCart.js`, logs are already included:

```javascript
console.error('Error fetching cart:', err);
console.error('Error adding to cart:', err);
// etc.
```

Check browser console for detailed error messages.

### Backend Debugging

Check backend logs for:
- Auth failures
- Product not found errors
- Database connection issues

```bash
# Terminal showing backend server
# Look for error messages like:
# [ERROR] Product not found
# [ERROR] Unauthorized
```

---

**Next Steps After Integration**:
1. Test all cart operations
2. Optimize UI as needed
3. Add checkout functionality
4. Implement payment processing
5. Add order history

---

**Integration Guide Created**: May 2026  
**Status**: Ready for Implementation
