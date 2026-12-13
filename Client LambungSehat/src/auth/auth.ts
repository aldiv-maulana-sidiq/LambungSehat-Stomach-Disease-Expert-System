import { jwtDecode } from "jwt-decode";

// ✅ FIX: definisi payload token kamu
type CustomJwtPayload = {
  role?: string; // admin | pasien
  // tambahkan kalau ada field lain
};

// Ambil token
export const getToken = () => localStorage.getItem("token");

// Cek login
export const isAuthenticated = () => !!getToken();

// Ambil role dari token
export const getUserRole = () => {
  const token = getToken();
  if (!token) return null;

  try {
    // ✅ FIX: kasih generic
    const decoded = jwtDecode<CustomJwtPayload>(token);
    return decoded.role || null; // admin | pasien
  } catch (err) {
    console.error("Token invalid:", err);
    return null;
  }
};

// Ambil data user (opsional)
export const getUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

// Logout
export const logout = () => {
  const confirmLogout = window.confirm("Yakin ingin logout?");
  if (!confirmLogout) return;

  localStorage.removeItem("token");
  localStorage.removeItem("user");

  window.location.href = "/";
};