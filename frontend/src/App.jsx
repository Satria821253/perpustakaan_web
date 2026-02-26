import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import DashboardAdmin from "./pages/DashboardAdmin";
import ExtensionRequests from "./pages/ExtensionRequests";
import ManageBooks from "./pages/ManageBooks";
import AddBook from "./pages/AddBook";
import BookDetail from "./pages/BookDetail";
import EditBook from "./pages/EditBook";
import ProtectedRoute from "./routes/ProtectedRoute";
import "./App.css";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);

    const handleStorageChange = () => {
      const token = localStorage.getItem("token");
      setIsLoggedIn(!!token);
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={isLoggedIn ? <Navigate to="/dashboard" /> : <Login setIsLoggedIn={setIsLoggedIn} />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Navigate to="/dashboard/admin" />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/admin" element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <DashboardAdmin />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/extension-requests" element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <ExtensionRequests />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/books" element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <ManageBooks />
          </ProtectedRoute>
        } />
        <Route path="/add-book" element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AddBook />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/books/:id" element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <BookDetail />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/books/edit/:id" element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <EditBook />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
