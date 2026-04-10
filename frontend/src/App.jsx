import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import DashboardAdmin from "./pages/DashboardAdmin";
import DashboardPetugas from "./pages/DashboardPetugas";
import PinjamOffline from "./pages/PinjamOffline";
import PinjamOnline from "./pages/PinjamOnline";
import KembaliOffline from "./pages/KembaliOffline";
import KembaliOnline from "./pages/KembaliOnline";
import PeminjamanAktif from "./pages/PeminjamanAktif";    
import RiwayatPeminjaman from "./pages/RiwayatPeminjaman";
import ExtensionRequests from "./pages/ExtensionRequests";
import ManageBooks from "./pages/ManageBooks";
import BookCatalog from "./pages/BookCatalog";
import ManageCategories from "./pages/ManageCategories";
import ManageGenres from "./pages/ManageGenres";
import AddCategory from "./pages/AddCategory";
import AddGenre from "./pages/AddGenre";
import AddBook from "./pages/AddBook";
import BookDetail from "./pages/BookDetail";
import EditBook from "./pages/EditBook";
import Reports from "./pages/Reports";
import AnalyticsBuku from "./pages/AnalyticsBuku";
import LaporanPeminjaman from "./pages/LaporanPeminjaman";
import LaporanKeuangan from "./pages/LaporanKeuangan";
import LaporanPengguna from "./pages/LaporanPengguna";
import TrendPeminjaman from "./pages/TrendPeminjaman";
import TrendRating from "./pages/TrendRating";
import TrendUlasan from "./pages/TrendUlasan";
import TrendBaca from "./pages/TrendBaca";
import TrendPendaftaranAnggota from "./pages/TrendPendaftaranAnggota";
import ManageMembers from "./pages/ManageMembers";
import ManageStaff from "./pages/ManageStaff";
import RiwayatPengembalian from "./pages/RiwayatPengembalian";
import RiwayatDenda from "./pages/RiwayatDenda";
import DendaAktif from "./pages/DendaAktif";
import BukuTerlambat from "./pages/BukuTerlambat";
import BukuHilang from "./pages/BukuHilang";
import Payments from "./pages/Payments";
import Settings from "./pages/Settings";
import ProtectedRoute from "./routes/ProtectedRoute";
import ManageKoin from "./pages/ManageKoin";
import "./App.css";

// Define roles outside component to avoid re-creating arrays
const ADMIN_ROLES = ["admin"];
const PETUGAS_ROLES = ["petugas"];
const ADMIN_PETUGAS_ROLES = ["admin", "petugas"];

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem("token"));
  const [userRole, setUserRole] = useState(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    return user.role || null;
  });

  useEffect(() => {
    const handleStorageChange = () => {
      const token = localStorage.getItem("token");
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setIsLoggedIn(!!token);
      setUserRole(user.role || null);
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const getDashboardPath = () => {
    if (userRole === "admin") return "/dashboard/admin";
    if (userRole === "petugas") return "/dashboard/petugas";
    return "/dashboard/admin";
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={isLoggedIn ? <Navigate to={getDashboardPath()} replace /> : <Login setIsLoggedIn={setIsLoggedIn} />} />
        <Route path="/dashboard" element={<Navigate to={getDashboardPath()} replace />} />
        <Route path="/dashboard/admin" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <DashboardAdmin />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/extension-requests" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <ExtensionRequests />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/books" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <ManageBooks />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/categories" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <ManageCategories />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/genres" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <ManageGenres />
          </ProtectedRoute>
        } />
        <Route path="/add-category" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <AddCategory />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/categories/edit/:id" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <AddCategory />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/genres/add" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <AddGenre />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/genres/edit/:id" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <AddGenre />
          </ProtectedRoute>
        } />
        <Route path="/add-book" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <AddBook />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/books/:id" element={
          <ProtectedRoute allowedRoles={ADMIN_PETUGAS_ROLES}>
            <BookDetail />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/books/edit/:id" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <EditBook />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/reports" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <Reports />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/analytics-buku" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <AnalyticsBuku />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/analytics-buku/peminjaman" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <TrendPeminjaman />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/analytics-buku/rating" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <TrendRating />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/analytics-buku/ulasan" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <TrendUlasan />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/analytics-buku/baca" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <TrendBaca />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/laporan-peminjaman" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <LaporanPeminjaman />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/laporan-keuangan" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <LaporanKeuangan />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/laporan-pengguna" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <LaporanPengguna />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/laporan-pengguna/trend" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <TrendPendaftaranAnggota />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/members" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <ManageMembers />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/staff" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <ManageStaff />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/borrowing-history" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <RiwayatPeminjaman />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/return-history" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <RiwayatPengembalian />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/fine-history" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <RiwayatDenda />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/payments" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <Payments />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/financial-reports" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <LaporanKeuangan />
          </ProtectedRoute>
        } />
<Route path="/dashboard/settings" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <Settings />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/manage-koin" element={
          <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <ManageKoin />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/petugas" element={
          <ProtectedRoute allowedRoles={PETUGAS_ROLES}>
            <DashboardPetugas />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/petugas/pinjam-offline" element={
          <ProtectedRoute allowedRoles={PETUGAS_ROLES}>
            <PinjamOffline />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/petugas/pinjam-online" element={
          <ProtectedRoute allowedRoles={PETUGAS_ROLES}>
            <PinjamOnline />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/petugas/perpanjangan" element={
          <ProtectedRoute allowedRoles={PETUGAS_ROLES}>
            <ExtensionRequests />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/petugas/kembali-offline" element={
          <ProtectedRoute allowedRoles={PETUGAS_ROLES}>
            <KembaliOffline />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/petugas/kembali-online" element={
          <ProtectedRoute allowedRoles={PETUGAS_ROLES}>
            <KembaliOnline />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/petugas/peminjaman-aktif" element={
          <ProtectedRoute allowedRoles={PETUGAS_ROLES}>
            <PeminjamanAktif />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/petugas/riwayat" element={
          <ProtectedRoute allowedRoles={ADMIN_PETUGAS_ROLES}>
            <RiwayatPeminjaman />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/petugas/katalog" element={
          <ProtectedRoute allowedRoles={PETUGAS_ROLES}>
            <BookCatalog />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/petugas/denda" element={
          <ProtectedRoute allowedRoles={PETUGAS_ROLES}>
            <DendaAktif />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/petugas/terlambat" element={
          <ProtectedRoute allowedRoles={PETUGAS_ROLES}>
            <BukuTerlambat />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/petugas/hilang" element={
          <ProtectedRoute allowedRoles={PETUGAS_ROLES}>
            <BukuHilang />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
