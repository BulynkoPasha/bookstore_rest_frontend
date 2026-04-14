import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BookDetailPage from './pages/BookDetailPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';
import AboutPage from './pages/AboutPage';
import ManagerPage from './pages/ManagerPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#8B5E3C', light: '#B48968', dark: '#5E3D2A', contrastText: '#FFF8EF' },
    secondary: { main: '#C49A6C', light: '#DFC29F', dark: '#9B744B', contrastText: '#3E2B1E' },
    background: { default: '#F4ECE3', paper: '#FFF9F2' },
    text: { primary: '#2F241D', secondary: '#6E5A4A' },
    divider: 'rgba(94, 61, 42, 0.16)',
  },
  typography: {
    fontFamily: '"Lora", "Merriweather", "Georgia", "Times New Roman", serif',
    h4: { fontWeight: 700, letterSpacing: '0.01em' },
    h5: { fontWeight: 600, letterSpacing: '0.01em' },
    h6: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.01em' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#F4ECE3',
          backgroundImage:
            'radial-gradient(circle at top right, rgba(196,154,108,0.12), transparent 42%)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#5E3D2A',
          color: '#FFF8EF',
          borderRadius: 0,
          borderBottom: '1px solid rgba(255, 248, 239, 0.12)',
          boxShadow: '0 6px 18px rgba(0,0,0,0.18)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 14,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: 16,
        },
        contained: {
          boxShadow: '0 6px 16px rgba(94, 61, 42, 0.22)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: '1px solid rgba(94, 61, 42, 0.12)',
          boxShadow: '0 8px 20px rgba(42, 28, 19, 0.08)',
          backgroundColor: '#FFF9F2',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
        },
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          fontVariantNumeric: 'lining-nums proportional-nums',
        },
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined' },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: '#FFFCF8',
        },
      },
    },
  },
});

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin)         return <Navigate to="/" replace />;
  return children;
}

function ManagerRoute({ children }) {
  const { isAuthenticated, isManager, isAdmin } = useAuth();
  if (!isAuthenticated)          return <Navigate to="/login" replace />;
  if (!isManager && !isAdmin)    return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/"          element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetailPage />} />
        <Route path="/login"     element={<LoginPage />} />
        <Route path="/register"  element={<RegisterPage />} />
        <Route path="/cart"      element={<PrivateRoute><CartPage /></PrivateRoute>} />
        <Route path="/orders"    element={<PrivateRoute><OrdersPage /></PrivateRoute>} />
        <Route path="/profile"   element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
        <Route path="/admin"     element={<AdminRoute><AdminPage /></AdminRoute>} />
        <Route path="/manager"   element={<ManagerRoute><ManagerPage /></ManagerRoute>} />
        <Route path="/about"            element={<AboutPage />} />
        <Route path="/forgot-password"  element={<ForgotPasswordPage />} />
        <Route path="/reset-password"   element={<ResetPasswordPage />} />
        <Route path="*"          element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <SettingsProvider>
              <AppRoutes />
            </SettingsProvider>
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}