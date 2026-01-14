import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import Settings from './pages/Settings';
import Setup from './pages/Setup';
import Unlock from './pages/Unlock';
import LoadingSpinner from './components/ui/LoadingSpinner';

// Protected routes wrapper
const ProtectedRoute = ({ children }) => {
  const { isSetup, isUnlocked } = useAuth();

  // Still loading
  if (isSetup === null) {
    return (
      <div className="min-h-screen bg-base-200 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Not set up yet
  if (!isSetup) {
    return <Navigate to="/setup" replace />;
  }

  // Set up but locked
  if (!isUnlocked) {
    return <Navigate to="/unlock" replace />;
  }

  return children;
};

// Auth routes (setup/unlock) wrapper
const AuthRoute = ({ children }) => {
  const { isSetup, isUnlocked } = useAuth();

  // Still loading
  if (isSetup === null) {
    return (
      <div className="min-h-screen bg-base-200 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Already unlocked, redirect to dashboard
  if (isSetup && isUnlocked) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Auth routes */}
      <Route path="/setup" element={
        <AuthRoute>
          <Setup />
        </AuthRoute>
      } />
      <Route path="/unlock" element={
        <AuthRoute>
          <Unlock />
        </AuthRoute>
      } />

      {/* Protected routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <DataProvider>
            <Layout />
          </DataProvider>
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="budgets" element={<Budgets />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
