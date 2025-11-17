import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Login } from '../pages/Login';
import { Dashboard } from '../pages/Dashboard';

function PrivateRoute({ children, user }) {
  return user ? children : <Navigate to="/login" replace />;
}

export function AppRoutes({ user, setUser, toast }) {
  return (
    <Routes>
      <Route path="/login" element={<Login setUser={setUser} />} />
      <Route
        path="/"
        element={
          <PrivateRoute user={user}>
            <Dashboard user={user} toast={toast} />
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
