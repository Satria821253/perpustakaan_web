import DashboardSidebar from "../components/DashboardSidebar";
import DashboardSidebarPetugas from "../components/DashboardSidebarPetugas";
import DashboardTopbar from "../components/DashboardTopbar";

export default function DashboardLayout({ title = "Dashboard", children }) {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isPetugas = user.role === "petugas";

  return (
    <div className="dashboard-container">
      {isPetugas ? <DashboardSidebarPetugas /> : <DashboardSidebar />}
      <div className="main">
        <DashboardTopbar title={title} />
        <div className="content">
          {children}
        </div>
      </div>
    </div>
  );
}
