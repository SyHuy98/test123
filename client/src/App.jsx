import React, { useState, useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './router';
import { Toast } from './components/Toast';
import { useToast } from './hooks/useToast';
import './ui/primitives.css';
import './ui/form.css';
import './ui/table.css';

export default function App() {
  const [user, setUser] = useState(null);
  const toast = useToast();

  useEffect(() => {
    // Load user from localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Error parsing stored user:', error);
      }
    }
  }, []);

  return (
    <BrowserRouter>
      <AppRoutes user={user} setUser={setUser} toast={toast} />
      <Toast toasts={toast.toasts} onRemove={toast.remove} />
    </BrowserRouter>
  );
}
