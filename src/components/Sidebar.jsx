import { useNavigate } from "react-router-dom";
import { FaChartLine, FaUser, FaComments, FaBell, FaFileLines, FaGear, FaStore } from "react-icons/fa6";

function Sidebar({ role, activeSection, setActiveSection, countByKey = {} }) {
  const navigate = useNavigate();

  const safeRole = role ? role.toLowerCase() : "farmer";

  const roleMenuMap = {
    farmer: [
      { key: "dashboard", label: "Dashboard", icon: <FaChartLine /> },
      { key: "queries", label: "Queries", icon: <FaComments /> },
      { key: "direct-sales", label: "Direct Sales", icon: <FaStore /> },
      { key: "reports", label: "Reports", icon: <FaFileLines /> },
      { key: "notifications", label: "Notifications", icon: <FaBell /> },
      { key: "profile", label: "Profile", icon: <FaUser /> }
    ],
    public: [
      { key: "study-content", label: "Study Content", icon: <FaFileLines /> },
      { key: "buy-crops", label: "Buy Crops", icon: <FaStore /> },
      { key: "post-queries", label: "Post Queries", icon: <FaComments /> }
    ],
    default: [
      { key: "dashboard", label: "Dashboard", icon: <FaChartLine /> },
      { key: "profile", label: "Profile", icon: <FaUser /> },
      { key: "settings", label: "Settings", icon: <FaGear /> }
    ]
  };

  const baseItems = roleMenuMap[safeRole] || roleMenuMap.default;

  const handleMenuClick = (key) => {
    if (typeof setActiveSection === "function") {
      setActiveSection(key);
      return;
    }

    if (key === "dashboard") {
      navigate(`/${safeRole}`);
    }

    if (key === "profile") {
      navigate("/profile");
    }
  };

  return (
    <div className="sidebar">
      <h3>{role || "User"} Portal</h3>

      <ul>
        {baseItems.map((item) => (
          <li
            key={item.key}
            className={activeSection === item.key ? "active-menu" : ""}
            onClick={() => handleMenuClick(item.key)}
          >
            <span className="menu-icon">{item.icon}</span>
            <span>{item.label}</span>
            {typeof countByKey[item.key] === "number" && (
              <span className="menu-badge">{countByKey[item.key]}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Sidebar;