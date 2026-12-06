import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Board from './pages/Board.jsx'
import Customers from './pages/Customers.jsx'
import CustomerDetail from './pages/CustomerDetail.jsx'
import OrderForm from './pages/OrderForm.jsx'
import Services from './pages/Services.jsx'
import Settings from './pages/Settings.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="pano" element={<Board />} />
        <Route path="musteriler" element={<Customers />} />
        <Route path="musteriler/:id" element={<CustomerDetail />} />
        <Route path="siparis/yeni" element={<OrderForm />} />
        <Route path="siparis/:id" element={<OrderForm />} />
        <Route path="hizmetler" element={<Services />} />
        <Route path="ayarlar" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
