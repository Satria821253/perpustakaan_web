import { DashboardSidebar, DashboardSidebarPetugas, DashboardTopbar } from "../components/layout";

export default function DashboardLayout({ title = "Dashboard", children }) {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isPetugas = user.role === "petugas";

  return (
    <div className="dashboard-container">
      {isPetugas ? < DashboardSidebarPetugas/> : <DashboardSidebar />}
      <div className="main">
        <DashboardTopbar title={title} />
        <div className="content">
          {children}
        </div>
      </div>
    </div>
  );
}
