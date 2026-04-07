import { useNavigate } from "react-router-dom";
import { FaChartLine, FaUser, FaComments, FaBell, FaFileLines, FaGear, FaStore } from "react-icons/fa6";

const ROLE_MENU_MAP = {
  farmer: [
    { key: "dashboard", label: "Dashboard", Icon: FaChartLine },
    { key: "queries", label: "Queries", Icon: FaComments },
    { key: "direct-sales", label: "Direct Sales", Icon: FaStore },
    { key: "reports", label: "Reports", Icon: FaFileLines },
    { key: "notifications", label: "Notifications", Icon: FaBell },
    { key: "profile", label: "Profile", Icon: FaUser }
  ],
  public: [
    { key: "study-content", label: "Study Content", Icon: FaFileLines },
    { key: "buy-crops", label: "Buy Crops", Icon: FaStore },
    { key: "post-queries", label: "Post Queries", Icon: FaComments }
  ],
  default: [
    { key: "dashboard", label: "Dashboard", Icon: FaChartLine },
    { key: "profile", label: "Profile", Icon: FaUser },
    { key: "settings", label: "Settings", Icon: FaGear }
  ]
};

const normalizeRole = (role) => String(role || "farmer").trim().toLowerCase();

function Sidebar({ role, activeSection, setActiveSection, countByKey = {} }) {
  const navigate = useNavigate();

  const safeRole = normalizeRole(role);
  const baseItems = ROLE_MENU_MAP[safeRole] || ROLE_MENU_MAP.default;

  const routeByMenuKey = {
    dashboard: `/${safeRole}`,
    profile: "/profile",
  };

  const handleMenuClick = (key) => {
    if (typeof setActiveSection === "function") {
      setActiveSection(key);
      return;
    }

    const targetPath = routeByMenuKey[key];
    if (targetPath) {
      navigate(targetPath);
    }
  };

  const onMenuKeyDown = (event, menuKey) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleMenuClick(menuKey);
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
            role="button"
            tabIndex={0}
            onClick={() => handleMenuClick(item.key)}
            onKeyDown={(event) => onMenuKeyDown(event, item.key)}
          >
            <span className="menu-icon"><item.Icon /></span>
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