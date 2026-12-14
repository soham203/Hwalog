// ============================================================
// Navbar — matches the user's original MyList nav design
// ============================================================

import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navLinks = isAuthenticated
    ? [
        { name: "My List", path: "/" },
      ]
    : [];

  return (
    <nav className="flex items-center justify-between px-4 md:px-8 h-16 bg-[#0a0a18] border-b border-[#1a1a30] sticky top-0 z-50">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 no-underline">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#FF6B35] to-[#ff3864] flex items-center justify-center font-['Bebas_Neue'] text-xl text-white tracking-widest">
          M
        </div>
        <span className="hidden sm:inline font-['Bebas_Neue'] text-[22px] tracking-[2px] text-white">
          MANGATRACK
        </span>
        <span className="text-[10px] bg-[#FF6B35] text-white px-1.5 py-px rounded-full font-extrabold tracking-widest uppercase ml-1">
          18+
        </span>
      </Link>

      {/* Nav Links */}
      <div className="flex gap-4 md:gap-6 text-[13px] text-[#888]">
        {isAuthenticated ? (
          navLinks.map(link => (
            <Link
              key={link.name}
              to={link.path}
              style={{
                color: location.pathname === link.path ? "#FF6B35" : "#888",
                fontWeight: location.pathname === link.path ? 700 : 400,
                borderBottom: location.pathname === link.path ? "2px solid #FF6B35" : "none",
                paddingBottom: 2,
              }}
              className="cursor-pointer no-underline"
            >{link.name}</Link>
          ))
        ) : (
          <>
            <Link
              to="/login"
              style={{
                color: location.pathname === "/login" ? "#FF6B35" : "#888",
                fontWeight: location.pathname === "/login" ? 700 : 400,
              }}
              className="cursor-pointer no-underline"
            >Login</Link>
            <Link
              to="/register"
              className="cursor-pointer no-underline bg-[#FF6B35] text-[#07070f] font-bold px-4 py-1 rounded-full text-xs tracking-wide"
            >Register</Link>
          </>
        )}
      </div>

      {/* User Avatar / Auth */}
      {isAuthenticated && (
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-xs text-[#888]">{user?.username}</span>
          <div
            onClick={handleLogout}
            className="w-9 h-9 rounded-full bg-gradient-to-br from-[#a855f7] to-[#FF6B35] flex items-center justify-center text-sm font-bold cursor-pointer text-white"
            title="Click to logout"
          >{user?.username?.charAt(0).toUpperCase() || "U"}</div>
        </div>
      )}

      {!isAuthenticated && <div className="w-9" />}
    </nav>
  );
};

export default Navbar;
