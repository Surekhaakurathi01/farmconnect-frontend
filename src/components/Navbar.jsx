import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { FaLeaf, FaMoon, FaSun, FaArrowRightFromBracket } from "react-icons/fa6";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const [darkMode, setDarkMode] = useState(false);

  const roleHomeMap = {
    FARMER: "/farmer",
    EXPERT: "/expert",
    ADMIN: "/admin",
    PUBLIC: "/public-dashboard"
  };

  const homePath = user
    ? roleHomeMap[(user.role || "").toUpperCase()] || "/"
    : "/public";

  useEffect(() => {
    document.body.className = darkMode ? "dark-mode" : "";
  }, [darkMode]);

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to={homePath} className="logo">
        <FaLeaf />
        <span>FarmConnect</span>
      </Link>

      <div className="navbar-actions">
        <button className="icon-button" onClick={() => setDarkMode(!darkMode)}>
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