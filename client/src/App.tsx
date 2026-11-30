/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { AuthPage, User } from './types';
import { authService } from './services/authService';
import { Navbar } from './components/Navbar';
import { RegisterView } from './components/RegisterView';
import { EmailVerifyView } from './components/EmailVerifyView';
import { LoginView } from './components/LoginView';
import { ForgotPasswordView } from './components/ForgotPasswordView';
import { ResetPasswordView } from './components/ResetPasswordView';
import { TodoView } from './components/TodoView';

const pagePaths: Record<AuthPage, string> = {
  register: '/register',
  'verify-email': '/verify-email',
  login: '/login',
  'forgot-password': '/forgot-password',
  'reset-password': '/reset-password',
  todos: '/todos',
};

const pathPages: Record<string, AuthPage> = Object.fromEntries(
  Object.entries(pagePaths).map(([page, path]) => [path, page]),
) as Record<string, AuthPage>;

function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [pendingEmail, setPendingEmail] = useState('');
  const currentPage = pathPages[location.pathname] ?? 'register';

  useEffect(() => {
    const existingUser = authService.getCurrentUser();
    if (existingUser) {
      setCurrentUser(existingUser);
    }
  }, []);

  const handleNavigate = (page: AuthPage) => {
    navigate(pagePaths[page]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVerified = (user: User) => {
    setCurrentUser(user);
    handleNavigate('todos');
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    handleNavigate('todos');
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    handleNavigate('login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-indigo-500 selection:text-white">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main className="flex-1 flex flex-col justify-center items-center p-3 sm:p-6 lg:p-8">
        <Routes>
          <Route path="/register" element={
            <RegisterView onNavigate={handleNavigate} />
          } />
          <Route path="/verify-email" element={
            <EmailVerifyView
              email={pendingEmail}
              onNavigate={handleNavigate}
              onVerified={handleVerified}
            />
          } />
          <Route path="/login" element={
            <LoginView
              onNavigate={handleNavigate}
              onLoginSuccess={handleLoginSuccess}
            />
          } />
          <Route path="/forgot-password" element={
            <ForgotPasswordView
              onNavigate={handleNavigate}
              onCodeSent={(email) => {
                setPendingEmail(email);
                handleNavigate('reset-password');
              }}
            />
          } />
          <Route path="/reset-password" element={
            <ResetPasswordView
              email={pendingEmail}
              onNavigate={handleNavigate}
            />
          } />
          <Route path="/todos" element={
            <TodoView currentUser={currentUser} onLogout={handleLogout} />
          } />
          <Route path="*" element={<Navigate to="/register" replace />} />
        </Routes>
      </main>

      <footer className="py-4 border-t border-slate-200 text-center text-xs text-slate-500 bg-white">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} TaskFlow · Built with React & Tailwind CSS</p>
          <div className="flex items-center gap-3">
            <span className="text-slate-400">Ready for Express / REST API integration</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/register" replace />} />
        <Route path="*" element={<AppLayout />} />
      </Routes>
    </BrowserRouter>
  );
}
