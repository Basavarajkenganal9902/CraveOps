import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ThemeProvider } from './context/ThemeContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Restaurants from './pages/Restaurants';
import RestaurantDetails from './pages/RestaurantDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import OrderTracking from './pages/OrderTracking';
import CustomerProfile from './pages/CustomerProfile';

import OwnerDashboard from './pages/owner/OwnerDashboard';
import ManageRestaurant from './pages/owner/ManageRestaurant';
import ManageMenu from './pages/owner/ManageMenu';
import ManageOrders from './pages/owner/ManageOrders';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageRestaurants from './pages/admin/ManageRestaurants';

function StorefrontLayout({ children }) {
  return (
    <div className="app-shell">
      <Navbar />
      <main id="main-content" className="app-main">
        {children}
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
              {/* Public & Customer Storefront Routes */}
              <Route path="/" element={<StorefrontLayout><Home /></StorefrontLayout>} />
              <Route path="/login" element={<StorefrontLayout><Login /></StorefrontLayout>} />
              <Route path="/register" element={<StorefrontLayout><Register /></StorefrontLayout>} />
              <Route path="/restaurants" element={<StorefrontLayout><Restaurants /></StorefrontLayout>} />
              <Route path="/restaurants/:id" element={<StorefrontLayout><RestaurantDetails /></StorefrontLayout>} />
              <Route path="/cart" element={<StorefrontLayout><Cart /></StorefrontLayout>} />

              <Route
                path="/checkout"
                element={
                  <ProtectedRoute>
                    <StorefrontLayout><Checkout /></StorefrontLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders"
                element={
                  <ProtectedRoute>
                    <StorefrontLayout><MyOrders /></StorefrontLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders/:id"
                element={
                  <ProtectedRoute>
                    <StorefrontLayout><OrderTracking /></StorefrontLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <StorefrontLayout><CustomerProfile /></StorefrontLayout>
                  </ProtectedRoute>
                }
              />

              {/* Restaurant Owner Dashboard Routes */}
              <Route
                path="/owner"
                element={
                  <ProtectedRoute allowedRoles={['RESTAURANT_OWNER']}>
                    <OwnerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/owner/restaurant"
                element={
                  <ProtectedRoute allowedRoles={['RESTAURANT_OWNER']}>
                    <ManageRestaurant />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/owner/menu"
                element={
                  <ProtectedRoute allowedRoles={['RESTAURANT_OWNER']}>
                    <ManageMenu />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/owner/orders"
                element={
                  <ProtectedRoute allowedRoles={['RESTAURANT_OWNER']}>
                    <ManageOrders />
                  </ProtectedRoute>
                }
              />

              {/* Admin Dashboard Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/restaurants"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <ManageRestaurants />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <ManageUsers />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
