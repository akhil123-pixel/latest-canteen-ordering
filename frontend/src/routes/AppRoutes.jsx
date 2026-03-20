import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Menu from '../pages/student/Menu';
import Cart from '../pages/student/Cart';
import Queue from '../pages/chef/Queue';
import MenuManage from '../pages/admin/MenuManage';
import Login from '../pages/auth/Login';
import Signup from '../pages/auth/Signup';
import Favorites from '../pages/student/Favorites';
import Orders from '../pages/student/Orders';
import AddEditItem from '../pages/admin/AddEditItem';
import Dashboard from '../pages/admin/Dashboard';
import MainLayout from '../components/common/MainLayout';

export default function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F7F8FC] text-gray-700 text-lg font-bold">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/" replace /> : <Signup />} />

        <Route path="/menu" element={
          user ? <MainLayout><Menu /></MainLayout> : <Navigate to="/login" />
        } />
        <Route path="/cart" element={
          user ? <MainLayout><Cart /></MainLayout> : <Navigate to="/login" />
        } />
        <Route path="/favorites" element={
          user ? <MainLayout><Favorites /></MainLayout> : <Navigate to="/login" />
        } />
        <Route path="/orders" element={
          user ? <MainLayout><Orders /></MainLayout> : <Navigate to="/login" />
        } />

        <Route path="/admin/queue" element={
          user?.role === 'ADMIN' ? (
            <MainLayout><Queue /></MainLayout>
          ) : <Navigate to="/login" />
        } />

        <Route path="/admin/dashboard" element={
          user?.role === 'ADMIN' ? (
            <MainLayout><Dashboard /></MainLayout>
          ) : <Navigate to="/login" />
        } />

        <Route path="/admin/menu" element={
          user?.role === 'ADMIN' ? (
            <MainLayout><MenuManage /></MainLayout>
          ) : <Navigate to="/login" />
        } />

        <Route path="/admin/menu/add" element={
          user?.role === 'ADMIN' ? (
            <MainLayout><AddEditItem /></MainLayout>
          ) : <Navigate to="/login" />
        } />

        <Route path="/admin/menu/edit/:id" element={
          user?.role === 'ADMIN' ? (
            <MainLayout><AddEditItem /></MainLayout>
          ) : <Navigate to="/login" />
        } />

        <Route path="/" element={
          user ? (
            user.role === 'ADMIN' ? <Navigate to="/admin/dashboard" replace /> :
              <Navigate to="/menu" replace />
          ) : <Navigate to="/login" replace />
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
