
import { Link, Outlet, useNavigate } from "react-router-dom";
import { logoutUser } from "../api/auth";

function DashboardLayout() {
  const navigate = useNavigate();

  function handleLogout() {
    logoutUser();
    navigate("/login");
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <h2>EventFlow</h2>
        <p className="sidebar-label">WORKSPACE</p>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/dashboard/events">My Events</Link>
        <Link to="/dashboard/events/new">Create Event</Link>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
