# E-Commerce ShopNest Frontend Overhaul Plan

This document outlines the plan to build a complete, production-ready frontend for your e-commerce application, featuring a slick, modern design inspired by Amazon and Flipkart, and fully integrated with your existing Node.js/MongoDB backend.

## 🎯 Goal Description
To transform the current frontend into a high-quality, feature-rich web application with perfect UI/UX, robust state management using Redux Toolkit, and seamless connection to all backend services (Auth, Products, Orders, Payments, Analytics).

## ⚠️ User Review Required
> [!IMPORTANT]
> **Design Library:** Do you have a preference for a component library (e.g., Tailwind CSS, Material UI, Bootstrap), or would you prefer I build the slick design using pure CSS/SCSS modules to keep dependencies minimal and customizability high? (I will use pure CSS as requested in the system prompt unless otherwise instructed).
> 
> **State Management:** I plan to use Redux Toolkit's `createAsyncThunk` with `axios` for API calls, as it integrates perfectly with the Redux setup we just started.
>
> **Payment Gateway:** The backend has a `/api/payment` route. What payment gateway is integrated there (e.g., Stripe, Razorpay)? I'll need to know to build the correct frontend checkout form.

## ❓ Open Questions
1. Do you want to use **React Toastify** or a similar library for slick popup notifications (success/error messages)?
2. Should the Admin Panel be a separate layout (with a sidebar) or integrated into the main navbar? (A separate sidebar layout is typical and recommended for admin panels).

## 🛠️ Proposed Architecture & Changes

### 1. Project Setup & Routing
- Set up a clean folder structure: `src/pages`, `src/components`, `src/redux`, `src/styles`, `src/utils`, `src/hooks`.
- Configure `react-router-dom` with Public Routes, Protected Routes (logged-in users), and Admin Routes.

### 2. State Management (Redux Toolkit)
- **`authSlice.js`**: Handle login, register, logout, and user info.
- **`productSlice.js`**: Fetch all products, fetch single product, admin product management (create, update, delete).
- **`cartSlice.js`**: Manage cart state (already started, will refine to persist properly).
- **`orderSlice.js`**: Handle order creation, fetching user's orders, and admin order management.

### 3. API Integration Layer (`src/utils/api.js`)
- Create an `axios` instance with interceptors to automatically attach the JWT token from local storage to outgoing requests.

### 4. UI/UX Design System (CSS)
- Define a global color palette (Amazon/Flipkart vibe - rich blues, vibrant yellows/oranges, crisp whites, and subtle grays).
- Create reusable, slick CSS classes for buttons, inputs, cards, and modals.

### 5. Pages to Implement

#### Public Pages
- **Home**: Hero banner, featured products, categories, slick product carousels.
- **Shop/Product List**: Grid of products with filtering (if supported by backend) and pagination.
- **Product Details**: Large image, detailed info, "Add to Cart", and "Buy Now" actions.
- **Cart**: List of items, quantity controls, price summary, checkout button.
- **Login & Register**: Slick forms with validation.

#### Protected User Pages
- **Profile**: View/edit user details.
- **My Orders**: History of past orders with status.
- **Checkout**: Shipping details, order summary, and payment integration.

#### Admin Panel (Admin Only)
- **Dashboard**: Overview of analytics (using `/api/analytics`).
- **Product Management**: Table of products, Add/Edit product form (handling image uploads via `multer`).
- **Order Management**: Table of all orders, ability to update order status.
- **User Management**: View registered users.

## ✅ Verification Plan

### Automated/Manual Testing
- Verify user registration, login, and JWT persistence.
- Test adding items to the cart, modifying quantities, and persisting across reloads.
- Perform an end-to-end checkout flow (creating an order).
- Verify Admin access control (ensure standard users cannot access admin routes).
- Test CRUD operations on products from the Admin Panel.
- Ensure responsive design on mobile, tablet, and desktop views.