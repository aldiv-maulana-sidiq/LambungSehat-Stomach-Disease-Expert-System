import { jwtDecode } from "jwt-decode";

// ✅ FIX: definisikan tipe payload sendiri
type CustomJwtPayload = {
  role?: string;
  // kalau ada field lain di token kamu, tambahin di sini
};

export const getToken = () => localStorage.getItem("token");

export const isAuthenticated = () => !!getToken();

export const getUserRole = () => {
  const token = getToken();
  if (!token) return null;

  try {
    // ✅ FIX: kasih generic type ke jwtDecode
    const decoded = jwtDecode<CustomJwtPayload>(token);
    return decoded.role || null;
  } catch (err) {
    console.error("Token invalid:", err);
    return null;
  }
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user"); // simpan user info di localStorage? hapus juga
  window.location.href = "/";
};