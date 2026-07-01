import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import PickupAlert from '@/components/PickupAlert';
import MenuPage from '@/pages/MenuPage';
import CartPage from '@/pages/CartPage';
import PickupPage from '@/pages/PickupPage';
import OrderHistoryPage from '@/pages/OrderHistoryPage';
import AdminPage from '@/pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 2000,
          style: {
            borderRadius: '12px',
            padding: '12px 16px',
            fontSize: '14px',
          },
        }}
      />

      {/* Global pickup alert banner */}
      <PickupAlert />

      <Routes>
        {/* Customer routes */}
        <Route path="/" element={<MenuPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/pickup/:orderId" element={<PickupPage />} />
        <Route path="/orders" element={<OrderHistoryPage />} />

        {/* Admin route */}
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </BrowserRouter>
  );
}
