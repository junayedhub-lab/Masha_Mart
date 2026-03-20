import { createBrowserRouter, Navigate } from 'react-router-dom';
import App from '../App';
import LoginPage from '../features/auth/pages/LoginPage';
import SignupPage from '../features/auth/pages/SignupPage';
import ForgotPasswordPage from '../features/auth/pages/ForgotPasswordPage';
import HomePage from '../features/home/pages/HomePage';
import CategoriesPage from '../features/products/pages/CategoriesPage';
import ProductListingPage from '../features/products/pages/ProductListingPage';
import ProductDetailsPage from '../features/products/pages/ProductDetailsPage';
import CartPage from '../features/cart/pages/CartPage';
import CheckoutPage from '../features/checkout/pages/CheckoutPage';
import OrdersPage from '../features/orders/pages/OrdersPage';
import OrderSuccessPage from '../features/orders/pages/OrderSuccessPage';
import OrderDetailsPage from '../features/orders/pages/OrderDetailsPage';
import ProfilePage from '../features/profile/pages/ProfilePage';
import ProtectedRoute from '../components/shared/ProtectedRoute';
import SearchPage from '../features/products/pages/SearchPage';
import WishlistPage from '../features/profile/pages/WishlistPage';
import NotificationsPage from '../features/profile/pages/NotificationsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        path: '/',
        element: <Navigate to="/home" replace />,
      },
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/signup',
        element: <SignupPage />,
      },
      {
        path: '/forgot-password',
        element: <ForgotPasswordPage />,
      },
      {
        path: '/home',
        element: <HomePage />,
      },
      {
        path: '/categories',
        element: <CategoriesPage />,
      },
      {
        path: '/products',
        element: <ProductListingPage />,
      },
      {
        path: '/products/:slug',
        element: <ProductDetailsPage />,
      },
      {
        path: '/cart',
        element: <CartPage />,
      },
      {
        path: '/checkout',
        element: <CheckoutPage />,
      },
      {
        path: '/orders',
        element: <ProtectedRoute><OrdersPage /></ProtectedRoute>,
      },
      {
        path: '/orders/:id',
        element: <ProtectedRoute><OrderDetailsPage /></ProtectedRoute>,
      },
      {
        path: '/orders/:id/success',
        element: <OrderSuccessPage />,
      },
      {
        path: '/profile',
        element: <ProtectedRoute><ProfilePage /></ProtectedRoute>,
      },
      {
        path: '/search',
        element: <SearchPage />,
      },
      {
        path: '/wishlist',
        element: <ProtectedRoute><WishlistPage /></ProtectedRoute>,
      },
      {
        path: '/notifications',
        element: <ProtectedRoute><NotificationsPage /></ProtectedRoute>,
      },
    ],
  },
]);
