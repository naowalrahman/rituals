import { NavLink, Outlet } from "react-router-dom";
import { useTheme } from "../lib/useTheme";

export function Layout() {
  const { theme, toggle } = useTheme();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <NavLink to="/" className="brand">
            <span className="brand-mark">Rituals</span>
            <span className="brand-sub">AM · PM</span>
          </NavLink>

          <nav className="nav">
            <NavLink to="/" end className="nav-link">
              Today
            </NavLink>
            <NavLink to="/insights" className="nav-link">
              Insights
            </NavLink>
            <NavLink to="/routines" className="nav-link">
              Routines
            </NavLink>
          </nav>

          <button
            className="theme-toggle"
            onClick={toggle}
            aria-label="Toggle theme"
            title={theme === "dark" ? "Switch to light" : "Switch to dark"}
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>

      <footer className="app-footer">
        Small rituals, repeated. Your data stays on this device.
      </footer>
    </div>
  );
}
