import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../application/AuthContext';

export const AuthLayout = () => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="flex justify-center items-center flex-1 relative overflow-hidden min-h-screen">
      <div className="absolute -top-[20%] -left-[10%] w-[60vw] h-[60vw] rounded-none bg-[#d21919]/10 blur-[100px] -z-10 animate-pulse"></div>
      <div className="z-10 w-full max-w-[420px] p-5">
        <Outlet />
      </div>
    </div>
  );
};
