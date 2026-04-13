import { useEffect, useState } from 'react';
import axios from 'axios';
import Login from './components/Login';
import UserLayout from './components/user/UserLayout';
import AdminLayout from './components/admin/AdminLayout';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(localStorage.getItem('token')));
  const [role, setRole] = useState(localStorage.getItem('role') || 'user');
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedRole = localStorage.getItem('role');
    if (token) {
      axios.defaults.headers.common.Authorization = `Bearer ${token}`;
    }
    if (savedRole) {
      setRole(savedRole);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    document.documentElement.className = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    delete axios.defaults.headers.common.Authorization;
    setIsLoggedIn(false);
    setRole('user');
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
      {isLoggedIn ? (
        role === 'admin' ? (
          <AdminLayout onLogout={handleLogout} theme={theme} setTheme={setTheme} />
        ) : (
          <UserLayout onLogout={handleLogout} theme={theme} setTheme={setTheme} />
        )
      ) : (
        <Login setIsLoggedIn={setIsLoggedIn} />
      )}
    </div>
  );
}

export default App;