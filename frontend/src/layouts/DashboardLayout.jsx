import DashboardSidebar from "../components/DashboardSidebar";
import DashboardTopbar from "../components/DashboardTopbar";

export default function DashboardLayout({ title = "Dashboard", children }) {
  return (
    <div className="dashboard-container">
      <DashboardSidebar />
      <div className="main">
        <DashboardTopbar title={title} />
        <div className="content">
          {children}
        </div>
      </div>
    </div>
  );
}
