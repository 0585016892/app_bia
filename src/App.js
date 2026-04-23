import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Tables from "./pages/Tables";
import Order from "./pages/Order";
import Products from "./pages/Products";
import Staff from "./pages/Staff";
import Shifts from "./pages/ShiftPage";
import Reports from "./pages/Reports";

import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./layout/MainLayout";
import CategoryPage from "./pages/CategoryPage";
import OrderPage from "./pages/OrderPage";
import SystemLogs from "./pages/SystemLogs";
import ProfilePage from "./pages/ProfilePage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* LOGIN (public) */}
        <Route path="/" element={<Login />} />

        {/* PROTECTED AREA */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Dashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/tables"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Tables />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Order />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Products />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/staff"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Staff />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/shifts"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Shifts />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Reports />
              </MainLayout>
            </ProtectedRoute>
          }
        />
<Route
          path="/categories"
          element={
            <ProtectedRoute>
              <MainLayout>
                <CategoryPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/hoa-don"
          element={
            <ProtectedRoute>
              <MainLayout>
                <OrderPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
         <Route
          path="/log"
          element={
            <ProtectedRoute>
              <MainLayout>
                <SystemLogs />
              </MainLayout>
            </ProtectedRoute>
          }
        />
         <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ProfilePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}