import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [otpEmail, setOtpEmail] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const roles = JSON.parse(localStorage.getItem('roles') || '[]') || decoded.roles || [];
        const permissions = JSON.parse(localStorage.getItem('permissions') || '[]') || decoded.permissions || [];
        const userId = decoded.userId || localStorage.getItem('userId');
        const companyId = decoded.companyId || localStorage.getItem('companyId');
        const name = decoded.name || decoded.sub?.split('@')[0] || 'User';
        const email = decoded.sub || decoded.email || '';
        setUser({
          token,
          roles,
          permissions,
          userId,
          companyId,
          name,
          email
        });
      } catch (e) {
        console.error('Invalid token', e);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const res = await authAPI.login(email, password);
      if (res.data.accessToken) {
        const { accessToken, roles, permissions: resPerms, userId, companyId } = res.data;
        const decoded = jwtDecode(accessToken);
        const permissions = resPerms || decoded.permissions || [];
        const name = decoded.name || decoded.sub?.split('@')[0] || 'User';
        const userEmail = decoded.sub || decoded.email || email;

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('roles', JSON.stringify(roles || []));
        localStorage.setItem('permissions', JSON.stringify(permissions || []));
        localStorage.setItem('userId', userId);
        localStorage.setItem('companyId', companyId);

        setUser({
          token: accessToken,
          roles: roles || [],
          permissions: permissions || [],
          userId,
          companyId,
          name,
          email: userEmail
        });

        toast.success('Login successful');
        return {
          success: true,
          redirect: (roles || []).includes('SUPER_ADMIN') ? '/super-admin' : '/company/dashboard'
        };
      }
      if (res.data.requiresOtp) {
        setOtpEmail(email);
        if (res.data.debugOtp) {
          localStorage.setItem('debugOtp', res.data.debugOtp);
        }
        toast.success('OTP code generated!');
        return { requiresOtp: true, debugOtp: res.data.debugOtp };
      }
      return { error: 'Unexpected response' };
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const verifyOtp = async (email, otp) => {
    try {
      const res = await authAPI.verifyOtp(email, otp);
      const { accessToken, roles, permissions: resPerms, userId, companyId } = res.data;
      const decoded = jwtDecode(accessToken);
      const permissions = resPerms || decoded.permissions || [];
      const name = decoded.name || decoded.sub?.split('@')[0] || 'User';
      const userEmail = decoded.sub || decoded.email || email;

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('roles', JSON.stringify(roles || []));
      localStorage.setItem('permissions', JSON.stringify(permissions || []));
      localStorage.setItem('userId', userId);
      localStorage.setItem('companyId', companyId);

      setUser({
        token: accessToken,
        roles: roles || [],
        permissions: permissions || [],
        userId,
        companyId,
        name,
        email: userEmail
      });
      setOtpEmail(null);
      toast.success('Login successful');
      return true;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    window.location.href = '/login';
  };

  const hasPermission = (code) => {
    if (!user) return false;
    const roles = user.roles || [];
    if (roles.includes('SUPER_ADMIN') || roles.includes('COMPANY_ADMIN')) return true;
    const perms = user.permissions || [];
    return perms.includes(code);
  };

  const hasAnyPermission = (codes = []) => {
    if (!user) return false;
    const roles = user.roles || [];
    if (roles.includes('SUPER_ADMIN') || roles.includes('COMPANY_ADMIN')) return true;
    const perms = user.permissions || [];
    return codes.some(c => perms.includes(c));
  };

  const isCompanyAdmin = user?.roles?.includes('COMPANY_ADMIN') || user?.roles?.includes('SUPER_ADMIN');
  const isSuperAdmin = user?.roles?.includes('SUPER_ADMIN');

  return (
    <AuthContext.Provider value={{ 
      user, 
      setUser, 
      loading, 
      login, 
      verifyOtp, 
      otpEmail, 
      logout,
      hasPermission,
      hasAnyPermission,
      isCompanyAdmin,
      isSuperAdmin
    }}>
      {children}
    </AuthContext.Provider>
  );
};