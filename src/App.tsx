import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './modules/auth/application/AuthContext';
import { AuthLayout } from './modules/auth/ui/AuthLayout';
import { LoginView } from './modules/auth/ui/LoginView';
import { Navbar } from './shared/components/Navbar';
import { DashboardLayout } from './modules/dashboard/ui/DashboardLayout';
import { SessionsCalendar } from './modules/sessions/ui/SessionsCalendar';
import { AdminGuard } from './modules/auth/ui/AdminGuard';
import { AdminDashboard } from './modules/admin/ui/AdminDashboard';
import { DisciplineManager } from './modules/disciplines/ui/DisciplineManager';
import { ClassManager } from './modules/classes/ui/ClassManager';
import { TierManager } from './modules/tiers/ui/TierManager';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        {/* Public / Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginView />} />
        </Route>

        {/* Protected Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/sessions" 
          element={
            <ProtectedRoute>
              <SessionsCalendar />
            </ProtectedRoute>
          } 
        />

        {/* Admin Routes */}
        <Route 
          path="/admin" 
          element={
            <AdminGuard>
              <AdminDashboard />
            </AdminGuard>
          } 
        />
        <Route 
          path="/admin/disciplines" 
          element={
            <AdminGuard>
              <div className="p-4 md:p-8 max-w-7xl mx-auto w-full"><DisciplineManager /></div>
            </AdminGuard>
          } 
        />
        <Route 
          path="/admin/classes" 
          element={
            <AdminGuard>
              <div className="p-4 md:p-8 max-w-7xl mx-auto w-full"><ClassManager /></div>
            </AdminGuard>
          } 
        />
        <Route 
          path="/admin/tiers" 
          element={
            <AdminGuard>
              <div className="p-4 md:p-8 max-w-7xl mx-auto w-full"><TierManager /></div>
            </AdminGuard>
          } 
        />
        
        {/* Default Redirect */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
}

export default App;
