# 🔧 Technical Implementation Details

## Full-Stack Architecture Deep Dive

---

## 1️⃣ Frontend Architecture

### **React Component Structure**

```
Component Hierarchy:
├── RootLayout (app/layout.jsx)
│   ├── QueryClientProvider (@tanstack/react-query)
│   ├── AuthProvider (context/AuthContext.jsx)
│   └── CartProvider (context/CartContext.jsx)
│       └── Page Components
│           ├── Navbar (shared)
│           └── Page-specific content
```

### **State Management Strategy**

#### **Global State (Context API)**
1. **AuthContext** - User authentication
   ```javascript
   {
     user: { id, name, email, role },
     login: (userData) => void,
     logout: () => void,
     loading: boolean
   }
   ```

2. **CartContext** - Shopping cart
   ```javascript
   {
     cart: [{ id, name, price, quantity, image_url }],
     addToCart: (item) => void,
     removeFromCart: (id) => void,
     updateQuantity: (id, delta) => void,
     clearCart: () => void,
     totalAmount: number,
     itemCount: number
   }
   ```

#### **Server State (React Query)**
```javascript
// Example: Fetching food items
const { data, isLoading, error } = useQuery({
  queryKey: ['food_items'],
  queryFn: async () => {
    const res = await fetch('/api/food');
    if (!res.ok) throw new Error('Failed to fetch');
    return res.json();
  },
  staleTime: 5 * 60 * 1000, // 5 minutes
  cacheTime: 30 * 60 * 1000, // 30 minutes
});
```

### **Routing System**

File-based routing (Next.js style):
- `app/page.jsx` → `/`
- `app/home/page.jsx` → `/home`
- `app/menu/page.jsx` → `/menu`
- `app/receipt/[id]/page.jsx` → `/receipt/123` (dynamic)

---

## 2️⃣ Backend Architecture

### **API Route Structure**

Each route follows this pattern:

```javascript
// Example: /apps/web/src/app/api/food/route.js

export async function GET(request) {
  try {
    // 1. Parse request (query params, headers)
    const { searchParams } = new URL(request.url);
    
    // 2. Database query
    const items = await sql`SELECT * FROM food_items ORDER BY category`;
    
    // 3. Return response
    return Response.json({ items });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    // 1. Parse JSON body
    const { name, category, price, description, image_url } = await request.json();
    
    // 2. Validation
    if (!name || !price) {
      return Response.json({ error: 'Missing fields' }, { status: 400 });
    }
    
    // 3. Insert into database
    const result = await sql`
      INSERT INTO food_items (name, category, price, description, image_url)
      VALUES (${name}, ${category}, ${price}, ${description}, ${image_url})
      RETURNING *
    `;
    
    // 4. Return created item
    return Response.json({ item: result[0] }, { status: 201 });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

### **Database Connection (Neon Serverless)**

```javascript
// /apps/web/src/app/api/utils/sql.js

import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

export default sql;

// Usage:
const users = await sql`SELECT * FROM users WHERE email = ${email}`;
```

**Why Neon?**
- ✅ HTTP-based queries (works in serverless)
- ✅ Auto-scaling
- ✅ Instant cold starts
- ✅ Built-in connection pooling

---

## 3️⃣ Authentication Implementation

### **Registration Flow (Technical)**

```javascript
// Frontend: /apps/web/src/app/register/page.jsx
const handleRegister = async (e) => {
  e.preventDefault();
  
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name,
      email,
      password,
      adminSecret: role === 'admin' ? adminSecret : null
    })
  });
  
  const data = await response.json();
  
  if (response.ok) {
    login(data.user); // Save to AuthContext
    navigate(data.user.role === 'admin' ? '/admin/dashboard' : '/home');
  }
};

// Backend: /apps/web/src/app/api/auth/register/route.js
import argon2 from 'argon2';
import sql from '@/app/api/utils/sql';

export async function POST(request) {
  const { name, email, password, adminSecret } = await request.json();
  
  // Check if user exists
  const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
  if (existing.length > 0) {
    return Response.json({ error: 'Email already exists' }, { status: 400 });
  }
  
  // Hash password
  const hashedPassword = await argon2.hash(password);
  
  // Determine role
  const role = (adminSecret === 'SAMARTH_ADMIN_2026') ? 'admin' : 'customer';
  
  // Create user
  const result = await sql`
    INSERT INTO users (name, email, password, role)
    VALUES (${name}, ${email}, ${hashedPassword}, ${role})
    RETURNING id, name, email, role
  `;
  
  return Response.json({ user: result[0] }, { status: 201 });
}
```

### **Password Security**

**Argon2 Configuration:**
```javascript
// Default settings (secure)
await argon2.hash(password);
// Uses Argon2id variant
// Time cost: 3 iterations
// Memory cost: 4096 KB
// Parallelism: 1 thread
```

**Verification:**
```javascript
const isValid = await argon2.verify(storedHash, inputPassword);
```

---

## 4️⃣ Order Placement (Complete Flow)

### **Frontend Cart Component**

```javascript
// /apps/web/src/app/cart/page.jsx

const handleCheckout = async (e) => {
  e.preventDefault();
  
  // 1. Validation
  if (!user) {
    toast.error("Please login");
    return;
  }
  
  if (!address.street || !address.city || !address.phone) {
    toast.error("Fill all fields");
    return;
  }
  
  // 2. Calculate final total (with 5% tax)
  const finalTotal = (totalAmount * 1.05).toFixed(2);
  
  // 3. Send order request
  const response = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: user.id,
      items: cart, // [{ id, name, price, quantity }]
      total_amount: parseFloat(finalTotal),
      delivery_details: {
        street: address.street,
        city: address.city,
        phone: address.phone
      }
    }),
  });
  
  const data = await response.json();
  
  if (response.ok && data.order) {
    // 4. Success - clear cart and redirect
    clearCart();
    window.location.href = `/receipt/${data.order.id}`;
  } else {
    toast.error(data.error || "Failed to place order");
  }
};
```

### **Backend Order Creation**

```javascript
// /apps/web/src/app/api/orders/route.js

export async function POST(request) {
  try {
    const { user_id, items, total_amount, delivery_details } = await request.json();
    
    console.log('Order Request:', { user_id, items, total_amount });
    
    // Validation
    if (!items || items.length === 0 || !total_amount) {
      return Response.json({ error: "Invalid order data" }, { status: 400 });
    }
    
    // Step 1: Create order
    const orderResult = await sql`
      INSERT INTO orders (user_id, total_amount, delivery_details, status)
      VALUES (${user_id || null}, ${total_amount}, ${JSON.stringify(delivery_details)}, 'pending')
      RETURNING id, user_id, total_amount, status, created_at, delivery_details
    `;
    
    const order = orderResult[0];
    const orderId = order.id;
    
    console.log('Order created:', orderId);
    
    // Step 2: Create order items (sequential for reliability)
    for (const item of items) {
      await sql`
        INSERT INTO order_items (order_id, food_item_id, quantity, price_at_order)
        VALUES (${orderId}, ${item.id}, ${item.quantity}, ${parseFloat(item.price)})
      `;
    }
    
    // Step 3: Fetch complete order with items
    const orderItems = await sql`
      SELECT oi.*, fi.name, fi.image_url, fi.category
      FROM order_items oi
      JOIN food_items fi ON oi.food_item_id = fi.id
      WHERE oi.order_id = ${orderId}
    `;
    
    console.log('Order completed successfully');
    
    return Response.json({
      success: true,
      order: { ...order, items: orderItems }
    }, { status: 201 });
    
  } catch (error) {
    console.error('❌ Create order error:', error);
    return Response.json({
      error: "Failed to create order",
      details: error.message
    }, { status: 500 });
  }
}
```

### **Why Sequential Queries (Not Transactions)?**

Neon serverless uses HTTP-based queries, where traditional PostgreSQL transactions are not fully supported. Sequential queries are:
- ✅ **More reliable** in serverless environments
- ✅ **Easier to debug** (each query logged separately)
- ✅ **Still atomic** at the row level (PostgreSQL ACID guarantees)

---

## 5️⃣ Database Query Patterns

### **Parameterized Queries (SQL Injection Prevention)**

❌ **WRONG** (SQL Injection Risk):
```javascript
const email = userInput;
const users = await sql`SELECT * FROM users WHERE email = '${email}'`;
// If email = "' OR '1'='1", this would return all users!
```

✅ **CORRECT** (Safe):
```javascript
const email = userInput;
const users = await sql`SELECT * FROM users WHERE email = ${email}`;
// Neon automatically escapes the parameter
```

### **Common Query Patterns**

**1. Simple SELECT:**
```javascript
const items = await sql`SELECT * FROM food_items`;
```

**2. WHERE Clause:**
```javascript
const item = await sql`SELECT * FROM food_items WHERE id = ${id}`;
```

**3. INSERT with RETURNING:**
```javascript
const result = await sql`
  INSERT INTO food_items (name, price)
  VALUES (${name}, ${price})
  RETURNING *
`;
const newItem = result[0];
```

**4. UPDATE:**
```javascript
await sql`
  UPDATE orders
  SET status = ${status}
  WHERE id = ${orderId}
`;
```

**5. DELETE:**
```javascript
await sql`DELETE FROM food_items WHERE id = ${id}`;
```

**6. JOIN:**
```javascript
const orders = await sql`
  SELECT o.*, u.name as user_name
  FROM orders o
  LEFT JOIN users u ON o.user_id = u.id
  WHERE o.user_id = ${userId}
`;
```

**7. Complex Query with Multiple Conditions:**
```javascript
const results = await sql`
  SELECT *
  FROM food_items
  WHERE category = ${category}
    AND price < ${maxPrice}
  ORDER BY price DESC
  LIMIT 10
`;
```

---

## 6️⃣ React Query Implementation

### **Configuration**

```javascript
// /apps/web/src/app/layout.jsx

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,       // Data fresh for 5 minutes
      cacheTime: 1000 * 60 * 30,      // Cache for 30 minutes
      retry: 1,                        // Retry failed queries once
      refetchOnWindowFocus: false,     // Don't refetch on tab focus
    },
  },
});
```

### **Usage Patterns**

**1. Fetch Data (GET):**
```javascript
const { data, isLoading, error } = useQuery({
  queryKey: ['food_items'],
  queryFn: async () => {
    const res = await fetch('/api/food');
    if (!res.ok) throw new Error('Failed to fetch');
    return res.json();
  },
});
```

**2. Mutations (POST/PUT/DELETE):**
```javascript
const updateStatusMutation = useMutation({
  mutationFn: async ({ id, status }) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Failed to update');
    return res.json();
  },
  onSuccess: () => {
    // Invalidate and refetch orders
    queryClient.invalidateQueries(['orders']);
    toast.success('Order updated');
  },
  onError: (error) => {
    toast.error(error.message);
  }
});

// Usage:
updateStatusMutation.mutate({ id: 123, status: 'completed' });
```

**3. Conditional Queries:**
```javascript
const { data } = useQuery({
  queryKey: ['user_orders', userId],
  queryFn: async () => {
    const res = await fetch(`/api/orders?userId=${userId}`);
    return res.json();
  },
  enabled: !!userId, // Only run if userId exists
});
```

---

## 7️⃣ Styling System (Tailwind CSS)

### **Custom Configuration**

Tailwind is extended with:
- **Custom fonts**: Crimson Text (Google Fonts)
- **Custom animations**: Defined in layout.jsx
- **Arbitrary values**: `bg-[#FF5733]`, `w-[450px]`

### **Utility Patterns**

**Responsive Design:**
```jsx
<div className="
  w-full           // Mobile: 100% width
  md:w-1/2         // Tablet: 50% width
  lg:w-1/3         // Desktop: 33% width
  xl:w-1/4         // Large: 25% width
">
```

**Gradient Backgrounds:**
```jsx
<div className="bg-gradient-to-r from-orange-500 to-red-600">
```

**Hover Effects:**
```jsx
<button className="
  bg-orange-600
  hover:bg-orange-700
  hover:scale-105
  transition-all
  duration-300
">
```

**Custom Animations:**
```jsx
<div className="animate-float">       // Uses @keyframes float
<div className="animate-pulse-slow">  // Custom slow pulse
```

---

## 8️⃣ Error Handling Strategy

### **Frontend Error Handling**

```javascript
try {
  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData),
  });
  
  const data = await response.json();
  
  if (response.ok) {
    toast.success('Order placed!');
  } else {
    // Server returned error response
    toast.error(data.error || 'Failed to place order');
    console.error('Order failed:', data);
  }
} catch (error) {
  // Network error or JSON parse error
  toast.error('Network error. Please try again.');
  console.error('Network error:', error);
}
```

### **Backend Error Handling**

```javascript
export async function POST(request) {
  try {
    const data = await request.json();
    
    // Validation errors (400)
    if (!data.required_field) {
      return Response.json(
        { error: 'Missing required field' },
        { status: 400 }
      );
    }
    
    // Business logic...
    
  } catch (error) {
    // Server errors (500)
    console.error('❌ Error:', error);
    console.error('Stack:', error.stack);
    
    return Response.json({
      error: 'Internal server error',
      details: error.message,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
```

---

## 9️⃣ Performance Optimizations

### **React Query Caching**
- Food items cached for 5 minutes (rarely change)
- Orders cached for 30 seconds (change frequently)
- Automatic background refetching

### **Image Optimization**
- Use Unsplash `?w=500` parameter for smaller images
- Lazy loading with native `loading="lazy"`
- Responsive images with `srcset` (future enhancement)

### **Code Splitting**
- Each page is a separate chunk (automatic with Vite)
- React.lazy() for heavy components (future enhancement)

### **Database Optimization**
- Indexed columns: `users.email`, `orders.user_id`
- JOIN queries to reduce round trips
- Limited result sets with LIMIT clause

---

## 🔟 Environment Variables

Required in `.env` file:

```env
# Database (required)
DATABASE_URL=postgresql://user:pass@host/db

# Optional (pre-configured by platform)
NEXT_PUBLIC_CREATE_APP_URL=...
NEXT_PUBLIC_CREATE_ENV=...
```

---

## 1️⃣1️⃣ Testing the Application

### **Manual Test Checklist**

**Customer Flow:**
- [ ] Register new customer account
- [ ] Login with customer credentials
- [ ] Browse menu and search
- [ ] Add items to cart
- [ ] Update cart quantities
- [ ] Complete checkout form
- [ ] Place order successfully
- [ ] View receipt
- [ ] Check order history
- [ ] View profile

**Admin Flow:**
- [ ] Register admin account (with secret)
- [ ] Login with admin credentials
- [ ] View dashboard statistics
- [ ] Add new food item
- [ ] Edit food item
- [ ] Delete food item
- [ ] View all orders
- [ ] Update order status
- [ ] View customer list

### **Browser Console Debugging**

Check logs for order placement:
```javascript
// In browser console:
localStorage.getItem('foodhub_cart')    // View cart data
localStorage.getItem('foodhub_user')    // View user data

// Expected console logs during order:
"Order Request: { user_id: 1, items: [...], ... }"
"Order created with ID: 42"
"Order item created: { ... }"
"Order completed successfully: { orderId: 42, itemCount: 3 }"
```

---

## 📊 Data Flow Diagram

```
User Action (Frontend)
    ↓
React Component
    ↓
Event Handler (e.g., handleCheckout)
    ↓
fetch('/api/orders', { method: 'POST', body: ... })
    ↓
Backend API Route (/apps/web/src/app/api/orders/route.js)
    ↓
SQL Query (via Neon)
    ↓
PostgreSQL Database
    ↓
Response (JSON)
    ↓
Frontend receives data
    ↓
React Query updates cache
    ↓
UI re-renders with new data
```

---

## 🎓 Code Quality Standards

### **Naming Conventions**
- **Components**: PascalCase (`OrdersPage`, `Navbar`)
- **Functions**: camelCase (`handleCheckout`, `addToCart`)
- **Files**: kebab-case or camelCase (`orders/route.js`, `CartContext.jsx`)
- **Constants**: UPPER_SNAKE_CASE (`ADMIN_SECRET`)

### **File Organization**
- One component per file
- Related functions grouped together
- API routes follow RESTful patterns
- Shared utilities in `/utils` folder

### **Comments**
- Explain "why", not "what"
- Document complex algorithms
- Add JSDoc for reusable functions

---

**Built with ❤️ using React, Node.js, PostgreSQL, and Tailwind CSS**
