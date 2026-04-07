import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { FaLeaf, FaMoon, FaSun, FaArrowRightFromBracket } from "react-icons/fa6";

const DARK_MODE_STORAGE_KEY = "farmconnect_dark_mode";

const roleHomeMap = {
  FARMER: "/farmer",
  EXPERT: "/expert",
  ADMIN: "/admin",
  PUBLIC: "/public"
};

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const getInitialDarkMode = () => {
  return localStorage.getItem(DARK_MODE_STORAGE_KEY) === "true";
};

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(getStoredUser);
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);

  useEffect(() => {
    setUser(getStoredUser());
  }, [location.pathname]);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === "user") {
        setUser(getStoredUser());
      }
      if (event.key === DARK_MODE_STORAGE_KEY) {
        setDarkMode(event.newValue === "true");
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const homePath = useMemo(() => {
    return user ? roleHomeMap[(user.role || "").toUpperCase()] || "/" : "/public";
  }, [user]);

  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
    localStorage.setItem(DARK_MODE_STORAGE_KEY, String(darkMode));
  }, [darkMode]);

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to={homePath} className="logo">
        <FaLeaf />
        <span>FarmConnect</span>
      </Link>

      <div className="navbar-actions">
        <button className="icon-button" onClick={() => setDarkMode((previousValue) => !previousValue)}>
          {darkMode ? <FaSun /> : <FaMoon />}
        </button>

        {!user ? (
          <>
            <Link to="/public">Explore</Link>
            <Link to="/">Login</Link>
            <Link to="/register">Register</Link>
          </>
        ) : (
          <button className="logout-btn" onClick={logout}>
            <FaArrowRightFromBracket />
            <span>Logout</span>
          </button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;