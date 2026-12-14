// ============================================================
// App.jsx — Root Component with Routing
// ============================================================

import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { UiProvider } from "./context/UiProvider";
import { MomentsProvider } from "./context/MomentsProvider";
import Navbar from "./components/Navbar";
import MyList from "./pages/MyList";
import MangaDetail from "./pages/MangaDetail";
import Moments from "./pages/Moments";
import SeriesMoments from "./pages/SeriesMoments";
import History from "./pages/History";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Landing from "./pages/Landing";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Register from "./pages/Register";

// ── Protected Route Wrapper ──────────────────────────────────
// Without a logged-in user, shows `fallback`, or redirects to /login
const ProtectedRoute = ({ children, fallback = <Navigate to="/login" replace /> }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <svg className="animate-spin h-10 w-10 text-accent" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  return isAuthenticated ? children : fallback;
};

// ── Public Route Wrapper ─────────────────────────────────────
// Redirects to / if user IS authenticated (prevents visiting login when logged in)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <svg className="animate-spin h-10 w-10 text-accent" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  return isAuthenticated ? <Navigate to="/" replace /> : children;
};

const AppContent = () => {
  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute fallback={<Landing />}>
              <MyList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manga/:id"
          element={
            <ProtectedRoute>
              <MangaDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/moments"
          element={
            <ProtectedRoute>
              <Moments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/moments/:id"
          element={
            <ProtectedRoute>
              <SeriesMoments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <History />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          }
        />
        {/* Open to everyone: the link may be used while still logged in */}
        <Route path="/reset-password" element={<ResetPassword />} />
        {/* Catch-all → redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <UiProvider>
            <MomentsProvider>
              <AppContent />
            </MomentsProvider>
          </UiProvider>
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
