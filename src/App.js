import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import LandingPage from './pages/LandingPage';
import OtpVerification from './components/auth/OtpVerification';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import PrivateRoute from './components/PrivateRoute';
import CompanyLayout from './components/company/CompanyLayout';
import Dashboard from './components/company/Dashboard';
import UserList from './components/company/UserList';
import LeadList from './components/company/LeadList';
import DealList from './components/company/DealList';
import SaleList from './components/company/SaleList';
import TargetList from './components/company/TargetList';
import Reports from './components/company/Reports';
import ProfileEdit from './components/company/ProfileEdit';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" />
          <Routes>
            {/* Unified login for all users */}
            <Route path="/login" element={<Login />} />
            <Route path="/verify-otp" element={<OtpVerification />} />

            {/* Super Admin routes */}
            <Route path="/super-admin" element={
              <PrivateRoute allowedRoles={['SUPER_ADMIN']}>
                <SuperAdminDashboard />
              </PrivateRoute>
            } />

            {/* Company routes – now includes SUPER_ADMIN and VIEWER */}
            <Route path="/company" element={
              <PrivateRoute allowedRoles={['SUPER_ADMIN', 'COMPANY_ADMIN', 'SALES_MANAGER', 'SALES_EXECUTIVE', 'VIEWER']}>
                <CompanyLayout />
              </PrivateRoute>
            }>
              <Route index element={<Navigate to="dashboard" />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="users" element={
                <PrivateRoute requiredPermission="USER_VIEW">
                  <UserList />
                </PrivateRoute>
              } />
              <Route path="leads" element={
                <PrivateRoute requiredPermission="LEAD_VIEW">
                  <LeadList />
                </PrivateRoute>
              } />
              <Route path="deals" element={
                <PrivateRoute requiredPermission="DEAL_VIEW">
                  <DealList />
                </PrivateRoute>
              } />
              <Route path="sales" element={
                <PrivateRoute requiredPermission="SALE_VIEW">
                  <SaleList />
                </PrivateRoute>
              } />
              <Route path="targets" element={
                <PrivateRoute requiredPermission="TARGET_VIEW">
                  <TargetList />
                </PrivateRoute>
              } />
              <Route path="reports" element={
                <PrivateRoute requiredPermission="REPORT_VIEW">
                  <Reports />
                </PrivateRoute>
              } />
              <Route path="profile" element={<ProfileEdit />} />
            </Route>

            <Route path="/" element={<LandingPage />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;