import { NavLink } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function Navbar() {
  const { logout, busy, error } = useAuthStore();
  return (
    <header className="brand-gradient text-white shadow-sm">
      <nav aria-label="Admin" className="mx-auto flex max-w-[1140px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <div className="mr-auto flex items-center gap-3 font-semibold">
          <img className="h-12 w-24 rounded-lg bg-white object-cover" src="/logo.png" alt="" />
          <span className="hidden sm:block">EBMA Foundation</span>
        </div>
        <div className="order-last grid w-full grid-cols-2 gap-1.5 sm:grid-cols-4 lg:order-none lg:flex lg:w-auto lg:gap-2">
          <NavLink className="nav-link" to="/blogs">Blogs</NavLink>
          <NavLink className="nav-link" to="/resources">Resources</NavLink>
          <NavLink className="nav-link" to="/subscribers">Subscribers</NavLink>
          <NavLink className="nav-link" to="/donors">Donors</NavLink>
        </div>
        <button className="nav-link sm:ml-3" disabled={busy} onClick={logout}>
          {busy ? "Signing out…" : "Sign out"}
        </button>
      </nav>
      {error && <p className="error text-center" role="alert">{error}</p>}
    </header>
  );
}
