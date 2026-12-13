import { jwtDecode } from "jwt-decode";

export const getToken = () => localStorage.getItem("token");

export const isAuthenticated = () => !!getToken();

export const getUserRole = () => {
  const token = getToken();
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    return decoded.role;
  } catch (err) {
    console.error("Token invalid:", err);
    return null;
  }
};

export const logout = () => {
  const confirmLogout = window.confirm("Yakin ingin logout?");
  if (!confirmLogout) return;

  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/";
};
