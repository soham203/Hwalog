// ============================================================
// Header (all sizes) and bottom bar (phones)
// ============================================================

import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useUi } from "../context/uiContext";
import { avatarOf } from "../lib/avatars";
import Avatar from "./Avatar";
import LogoMark from "./LogoMark";
import { BookmarkIcon, CloseIcon, HistoryIcon, HomeIcon, PlusIcon, SearchIcon, UserIcon } from "./icons";

const Logo = ({ compact }) => (
  <>
    <LogoMark />
    <span className={`font-heading font-semibold text-lg ${compact ? "hidden md:inline" : ""}`}>
      HwaLog
    </span>
  </>
);

const SearchBox = () => {
  const ui = useUi();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const onSeriesMoments = pathname.startsWith("/moments/");
  const onMoments = pathname === "/moments" || onSeriesMoments;
  const query = onMoments ? ui.momentQuery : ui.query;
  const setQuery = onMoments ? ui.setMomentQuery : ui.setQuery;
  const label = onSeriesMoments
    ? "Search these moments"
    : onMoments ? "Search your moments" : "Search your library";

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (pathname !== "/" && !onMoments) navigate("/");
      }}
      className="relative flex-1 max-w-xl"
    >
      <SearchIcon className="size-4.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
      <input
        id="library-search"
        type="text"
        enterKeyHint="search"
        aria-label={label}
        placeholder={label}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full h-11 pl-10 pr-11 rounded-lg bg-bg-input border border-border text-base placeholder-text-muted hover:border-border-hover focus:border-accent focus:outline-none"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery("")}
          aria-label="Clear search"
          className="absolute right-0 top-0 size-11 grid place-items-center text-text-muted hover:text-text-primary"
        >
          <CloseIcon className="size-4" />
        </button>
      )}
    </form>
  );
};

const Navbar = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const { setQuery, setAddQuery } = useUi();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return (
      <header className="max-w-[1248px] mx-auto h-16 px-4 md:px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5"><Logo /></Link>
        {pathname === "/" && !loading && (
          <nav aria-label="Account" className="flex items-center gap-1 sm:gap-3">
            <Link to="/login" className="min-h-11 px-3 flex items-center rounded-lg font-semibold text-text-secondary hover:text-text-primary">
              Log in
            </Link>
            <Link to="/register" className="min-h-11 px-4 flex items-center rounded-lg bg-bg-elevated hover:bg-border font-semibold">
              Sign up
            </Link>
          </nav>
        )}
      </header>
    );
  }

  const openAdd = () => {
    setAddQuery("");
    if (pathname !== "/") navigate("/");
  };

  const topLink = ({ isActive }) =>
    `min-h-11 px-3 flex items-center rounded-lg font-semibold ${
      isActive ? "text-text-primary" : "text-text-muted hover:text-text-primary"
    }`;

  const tab = ({ isActive }) =>
    `flex flex-col items-center justify-center gap-1 text-xs font-medium ${
      isActive ? "text-text-primary" : "text-text-muted"
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 bg-bg-primary border-b border-border">
        <div className="max-w-[1248px] mx-auto h-16 px-4 md:px-6 flex items-center gap-3 md:gap-8">
          <Link to="/" onClick={() => setQuery("")} aria-label="HwaLog home" className="flex items-center gap-2.5">
            <Logo compact />
          </Link>
          <nav aria-label="Main" className="hidden md:flex items-center gap-1 -mx-3">
            <NavLink to="/" end className={topLink}>Library</NavLink>
            <NavLink to="/moments" className={topLink}>Moments</NavLink>
            <NavLink to="/history" className={topLink}>History</NavLink>
          </nav>
          <SearchBox />
          <div className="hidden md:flex items-center gap-4 ml-auto">
            <button
              onClick={openAdd}
              className="h-11 px-4 flex items-center gap-2 rounded-lg bg-accent hover:bg-accent-hover text-on-accent font-semibold transition-colors"
            >
              <PlusIcon className="size-4.5" /> Add title
            </button>
            <Link
              to="/profile"
              aria-label="Your profile and settings"
              title={user.username}
              className="rounded-full hover:opacity-80 transition-opacity"
            >
              <Avatar src={avatarOf(user)} name={user.username} className="size-11" />
            </Link>
          </div>
        </div>
      </header>

      <nav
        aria-label="Main"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-bg-card border-t border-border pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16">
          <NavLink to="/" end className={tab}><HomeIcon />Library</NavLink>
          <NavLink to="/moments" className={tab}><BookmarkIcon />Moments</NavLink>
          <button onClick={openAdd} className="flex flex-col items-center justify-center gap-1 text-xs font-medium text-accent">
            <PlusIcon />Add title
          </button>
          <NavLink to="/history" className={tab}><HistoryIcon />History</NavLink>
          <NavLink to="/profile" className={tab}>
            {user.avatar ? <Avatar src={avatarOf(user)} className="size-6" /> : <UserIcon />}
            Profile
          </NavLink>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
