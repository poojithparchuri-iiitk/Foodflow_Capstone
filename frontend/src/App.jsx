import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Landing from './pages/Landing.jsx';
import Admin from './pages/admin/Admin.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Home from './pages/customer/Home.jsx';
import Menu from './pages/customer/Menu.jsx';
import Cart from './pages/customer/Cart.jsx';
import Track from './pages/customer/Track.jsx';
import Orders from './pages/customer/Orders.jsx';
import RestaurantOrders from './pages/restaurant/Orders.jsx';
import RestaurantMenu from './pages/restaurant/Menu.jsx';
import RestaurantEarnings from './pages/restaurant/Earnings.jsx';
import Deliveries from './pages/delivery/Deliveries.jsx';
import RiderEarnings from './pages/delivery/Earnings.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login/:kind" element={<Login />} />
      <Route path="/register/:kind" element={<Register />} />

      <Route element={<ProtectedRoute role="CUSTOMER" />}>
        <Route path="/customer" element={<Home />} />
        <Route path="/customer/restaurant/:id" element={<Menu />} />
        <Route path="/customer/cart" element={<Cart />} />
        <Route path="/customer/orders" element={<Orders />} />
        <Route path="/customer/orders/:id" element={<Track />} />
      </Route>

      <Route element={<ProtectedRoute role="RESTAURANT" />}>
        <Route path="/restaurant" element={<RestaurantOrders />} />
        <Route path="/restaurant/menu" element={<RestaurantMenu />} />
        <Route path="/restaurant/earnings" element={<RestaurantEarnings />} />
      </Route>

      <Route element={<ProtectedRoute role="DELIVERY" />}>
        <Route path="/delivery" element={<Deliveries />} />
        <Route path="/delivery/earnings" element={<RiderEarnings />} />
      </Route>

      <Route element={<ProtectedRoute role="ADMIN" />}>
        <Route path="/admin" element={<Admin />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
