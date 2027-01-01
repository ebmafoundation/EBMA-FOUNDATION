import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import Navbar from "./Navbar";

export default function ProtectedRoute() {
  const status = useAuthStore(state => state.status);
  const location = useLocation();
  if (status !== "authenticated") {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-[1140px] px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </>
  );
}
