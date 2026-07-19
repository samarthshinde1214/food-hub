# 🍔 Samarth & Bhapkar Food HUB - Complete Documentation

## 📋 Project Overview

**Samarth & Bhapkar Food HUB** is a modern, full-stack food ordering web application built with cutting-edge technologies. It features a beautiful, animated user interface, complete order management, and separate portals for customers and administrators.

---

## 🎯 Key Features

### ✅ Customer Features
- **Beautiful Animated Homepage** - Eye-catching hero section with floating decorative elements
- **Food Menu Browsing** - Browse by categories (Fast Food, Beverages, Desserts)
- **Shopping Cart System** - Add/remove items, adjust quantities in real-time
- **Complete Checkout Flow** - Delivery details form with validation
- **Order Placement** - Seamless order creation with instant confirmation
- **Order History** - View all past orders with detailed information
- **Digital Receipts** - Professional, printable order receipts
- **User Profile** - Account details and order statistics

### ✅ Admin Features
- **Admin Dashboard** - Real-time statistics (Total Orders, Customers, Revenue)
- **Food Management** - Add, edit, delete menu items with image uploads
- **Order Management** - View and update order status (Pending/Completed)
- **Customer Management** - View all registered users
- **Analytics** - Revenue tracking and order insights

---

## 🏗️ Technical Architecture

### **Frontend Stack**
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS with custom animations
- **State Management**: 
  - React Context API (Auth & Cart)
  - React Query (@tanstack/react-query) for server state
- **Icons**: Lucide React
- **Notifications**: Sonner (toast notifications)
- **Routing**: File-based routing (Next.js style)

### **Backend Stack**
- **Runtime**: Node.js (Serverless Functions)
- **API Style**: RESTful API routes
- **Authentication**: Custom JWT-based auth with argon2 password hashing
- **File Structure**: `/apps/web/src/app/api/**/*.js`

### **Database**
- **System**: PostgreSQL (via Neon Serverless)
- **ORM/Query**: Direct SQL using `@neondatabase/serverless`
- **Tables**: 
  - `users` - User accounts (customers & admins)
  - `food_items` - Menu items
  - `orders` - Customer orders
  - `order_items` - Order line items

---

## 📁 Project File Structure

```
/apps/web/src/
├── app/
│   ├── page.jsx                    # Landing page (Login selection)
│   ├── layout.jsx                  # Root layout with providers
│   ├── login/page.jsx              # Login page (customer/admin)
│   ├── register/page.jsx           # Registration page
│   ├── home/page.jsx               # Customer home page
│   ├── menu/page.jsx               # Food menu with categories
│   ├── cart/page.jsx               # Shopping cart & checkout
│   ├── orders/page.jsx             # Customer order history
│   ├── profile/page.jsx            # User profile page
│   ├── receipt/[id]/page.jsx       # Order receipt (dynamic)
│   ├── admin/
│   │   ├── dashboard/page.jsx      # Admin dashboard
│   │   ├── food/page.jsx           # Food management
│   │   ├── orders/page.jsx         # Order management
│   │   └── users/page.jsx          # Customer management
│   └── api/
│       ├── auth/
│       │   ├── login/route.js      # Login endpoint
│       │   ├── register/route.js   # Registration endpoint
│       │   └── token/route.js      # Token validation
│       ├── food/
│       │   ├── route.js            # List/Create food items
│       │   └── [id]/route.js       # Update/Delete food items
│       ├── orders/
│       │   ├── route.js            # List/Create orders
│       │   └── [id]/route.js       # Update order status
│       ├── users/
│       │   ├── route.js            # List users
│       │   └── [id]/route.js       # User details
│       └── utils/
│           ├── sql.js              # Database connection
│           └── upload.js           # File upload utility
├── components/
│   ├── Navbar.jsx                  # Navigation bar
│   └── AdminSidebar.jsx            # Admin sidebar
├── context/
│   ├── AuthContext.jsx             # Authentication state
│   └── CartContext.jsx             # Shopping cart state
└── utils/
    ├── useAuth.js                  # Auth hook
    ├── useUser.js                  # User hook
    └── useUpload.js                # Upload hook
```

---

## 🗄️ Database Schema

### **users** Table
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,          -- Hashed with argon2
    role TEXT DEFAULT 'customer',    -- 'customer' or 'admin'
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
```

### **food_items** Table
```sql
CREATE TABLE food_items (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,          -- 'Fast Food', 'Beverages', 'Desserts'
    price NUMERIC(10,2) NOT NULL,
    description TEXT,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
```

### **orders** Table
```sql
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    total_amount NUMERIC(10,2) NOT NULL,
    status TEXT DEFAULT 'pending',   -- 'pending' or 'completed'
    delivery_details JSONB,          -- { street, city, phone }
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
```

### **order_items** Table
```sql
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    food_item_id INTEGER REFERENCES food_items(id),
    quantity INTEGER NOT NULL,
    price_at_order NUMERIC(10,2) NOT NULL
);
```

---

## 🔐 Authentication System

### **Registration Flow**
1. User submits name, email, password (and optional admin secret)
2. Backend validates data and checks for duplicate email
3. Password is hashed using `argon2`
4. User role is set based on admin secret (`SAMARTH_ADMIN_2026`)
5. User object is returned and stored in `AuthContext` + `localStorage`

### **Login Flow**
1. User submits email and password
2. Backend verifies credentials against database
3. Password is verified using `argon2.verify()`
4. JWT token is generated (or user object returned)
5. Frontend stores user in context and localStorage

### **Role-Based Access**
- **Customer Routes**: `/home`, `/menu`, `/cart`, `/orders`, `/profile`
- **Admin Routes**: `/admin/dashboard`, `/admin/food`, `/admin/orders`, `/admin/users`
- **Automatic Redirects**: Customers accessing admin routes → redirect to `/home`
- **Automatic Redirects**: Admins accessing customer routes → redirect to `/admin/dashboard`

---

## 🛒 Shopping Cart System

### **Cart State Management** (`CartContext.jsx`)
```javascript
// Cart Item Structure
{
  id: 123,                    // food_item_id
  name: "Classic Burger",
  price: 12.99,
  quantity: 2,
  image_url: "https://...",
  category: "Fast Food"
}
```

### **Cart Functions**
- `addToCart(item)` - Adds item or increments quantity
- `removeFromCart(id)` - Removes item completely
- `updateQuantity(id, delta)` - Changes quantity (+1 or -1)
- `clearCart()` - Empties cart (after order placement)
- `totalAmount` - Computed total price
- `itemCount` - Total items in cart

### **Persistence**
- Cart data saved to `localStorage` as `foodhub_cart`
- Auto-loads on page refresh
- Clears after successful order

---

## 📦 Order Placement Flow

### **Step-by-Step Process**

1. **Cart Review** (`/cart` - Step 1)
   - User reviews items
   - Can adjust quantities or remove items
   - Sees subtotal, delivery fee (FREE), tax (5%), and total

2. **Checkout Form** (`/cart` - Step 2)
   - User enters:
     - Street address
     - City
     - Phone number
   - Payment method: Cash on Delivery (pre-selected)

3. **Order Submission**
   ```javascript
   POST /api/orders
   {
     user_id: 42,
     items: [{ id, quantity, price }, ...],
     total_amount: 45.67,
     delivery_details: { street, city, phone }
   }
   ```

4. **Backend Processing** (`/apps/web/src/app/api/orders/route.js`)
   - Creates order record in `orders` table
   - Creates order items in `order_items` table (one per cart item)
   - Returns complete order with ID

5. **Receipt Display** (`/receipt/[id]`)
   - Shows order confirmation
   - Displays all items, delivery details, totals
   - Provides print functionality

---

## 🎨 Design & Animations

### **Global Animations** (defined in `/apps/web/src/app/layout.jsx`)
```css
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
}

@keyframes pulse-slow {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@keyframes fade-in-up {
  from { transform: translateY(30px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

@keyframes scale-in {
  from { transform: scale(0.8); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
```

### **Color Palette**
- **Primary**: Orange (#EA580C - orange-600)
- **Secondary**: Red (#DC2626 - red-600)
- **Success**: Green (#16A34A - green-600)
- **Background**: Light Gray (#F9FAFB - gray-50)
- **Text**: Dark Gray (#1F2937 - gray-800)

### **Typography**
- **Headings**: Crimson Text (Google Font)
- **Body**: System default (antialiased)
- **Weights**: 400 (regular), 700 (bold), 800 (black)

---

## 🔧 API Endpoints Reference

### **Authentication**
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create new user account |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/token` | Validate JWT token |

### **Food Items**
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/food` | List all food items |
| POST | `/api/food` | Create new food item (admin) |
| GET | `/api/food/[id]` | Get single food item |
| PUT | `/api/food/[id]` | Update food item (admin) |
| DELETE | `/api/food/[id]` | Delete food item (admin) |

### **Orders**
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders?userId={id}` | Get customer orders |
| GET | `/api/orders?isAdmin=true` | Get all orders (admin) |
| POST | `/api/orders` | Create new order |
| PUT | `/api/orders/[id]` | Update order status (admin) |

### **Users**
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List all users (admin) |
| GET | `/api/users/[id]` | Get single user |
| DELETE | `/api/users/[id]` | Delete user (admin) |

---

## 🚀 User Journey Maps

### **Customer Journey**
```
1. Landing (/) 
   → Choose "Customer Portal"
   
2. Login (/login?role=customer)
   → Enter email & password OR
   → Click "Create Account" → Register
   
3. Home (/home)
   → See hero section, features, food categories
   → Click "Order Now" or category card
   
4. Menu (/menu)
   → Browse food items by category
   → Search for specific items
   → Click "Add to Cart" on desired items
   → Cart badge updates in navbar
   
5. Cart (/cart)
   → Review items (adjust quantity, remove)
   → Click "Proceed to Checkout"
   → Fill delivery form (street, city, phone)
   → Click "Place Order Now"
   
6. Receipt (/receipt/[id])
   → View order confirmation
   → Print receipt (optional)
   → Click "View All Orders" or "Back to Menu"
   
7. Orders (/orders)
   → See complete order history
   → View status of each order
   → Click order to see receipt
   
8. Profile (/profile)
   → View account details
   → See order statistics
```

### **Admin Journey**
```
1. Landing (/)
   → Choose "Admin Portal"
   
2. Admin Login (/login?role=admin)
   → Enter admin credentials
   
3. Dashboard (/admin/dashboard)
   → View stats: orders, customers, revenue
   → Quick actions to manage food/orders/users
   
4. Food Management (/admin/food)
   → View all menu items
   → Add new item (name, category, price, description, image)
   → Edit existing item
   → Delete item
   
5. Order Management (/admin/orders)
   → View all customer orders
   → See order details and items
   → Update status: Pending → Completed
   
6. Customer Management (/admin/users)
   → View registered users
   → See customer details
   → Delete users if needed
```

---

## 🐛 Troubleshooting & Common Issues

### **Issue: Order Placement Fails**
**Symptoms**: "Internal Server Error" when clicking "Place Order Now"

**Solutions**:
1. ✅ **Fixed in latest version** - Order API now uses sequential queries instead of transactions
2. Check browser console for detailed error logs
3. Verify database connection in `.env` file
4. Ensure `DATABASE_URL` environment variable is set
5. Check that all cart items have valid `id` and `price` fields

### **Issue: Cart Not Updating**
**Symptoms**: Items don't appear after clicking "Add to Cart"

**Solutions**:
1. Clear browser localStorage: `localStorage.clear()`
2. Hard refresh page: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
3. Check browser console for errors
4. Verify `CartContext` is properly wrapped in layout

### **Issue: Images Not Loading**
**Symptoms**: Broken image icons on menu/orders

**Solutions**:
1. Check image URLs in database are valid
2. Verify Unsplash URLs are accessible
3. Use placeholder images if external URLs fail
4. Consider uploading images to a CDN

### **Issue: Admin Can't Access Dashboard**
**Symptoms**: Redirected to home page when accessing `/admin/dashboard`

**Solutions**:
1. Verify user role is set to `'admin'` in database
2. Check `localStorage` for user data: `localStorage.getItem('foodhub_user')`
3. Re-login with admin account
4. Ensure admin secret (`SAMARTH_ADMIN_2026`) was used during registration

---

## 🔒 Security Features

- ✅ **Password Hashing**: Argon2 algorithm (industry standard)
- ✅ **Role-Based Access Control**: Automatic route protection
- ✅ **SQL Injection Prevention**: Parameterized queries with Neon
- ✅ **XSS Protection**: React auto-escapes user input
- ✅ **CSRF Protection**: Same-origin policy enforced
- ✅ **Admin Registration**: Requires secret code

---

## 📱 Responsive Design

The application is fully responsive across devices:

- **Mobile** (320px - 768px): Single column layouts, mobile-optimized menus
- **Tablet** (768px - 1024px): Two-column grids, adjusted spacing
- **Desktop** (1024px+): Full multi-column layouts, sidebar navigation

---

## 🎯 Future Enhancement Ideas

- [ ] Real payment gateway integration (Stripe/PayPal)
- [ ] Email notifications for order confirmation
- [ ] SMS delivery updates
- [ ] Customer reviews and ratings
- [ ] Loyalty points system
- [ ] Coupon/discount code system
- [ ] Real-time order tracking
- [ ] Multiple delivery addresses
- [ ] Order scheduling (pre-order for later)
- [ ] Admin analytics dashboard with charts
- [ ] Export orders to CSV/PDF
- [ ] Multi-language support
- [ ] Dark mode toggle
- [ ] Progressive Web App (PWA) support

---

## 📞 Support & Contact

**Project**: Samarth & Bhapkar Food HUB  
**Version**: 1.0.0  
**Last Updated**: April 2026  
**Built with**: React, Node.js, PostgreSQL, Tailwind CSS

---

## 📄 License

© 2026 Samarth & Bhapkar Food HUB. All rights reserved.

---

**Happy Ordering! 🍔🍕🍰**
