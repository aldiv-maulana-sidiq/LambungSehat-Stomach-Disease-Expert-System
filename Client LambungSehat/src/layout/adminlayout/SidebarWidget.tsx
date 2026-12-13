import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react"; // Icon logout

export default function SidebarWidget() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/"); // Redirect ke login
  };

  return (
    <div
      className={`
        mx-auto mb-10 w-full max-w-60 rounded-2xl 
        bg-gray-50 dark:bg-gray-800/80 
        px-4 py-5 text-center
        transition-colors
      `}
    >
      {/* Tombol Logout */}
      <button
        onClick={handleLogout}
        className={`
          group inline-flex w-full items-center justify-center gap-2 
          rounded-lg border border-red-600 px-4 py-2 font-medium 
          text-red-600 transition-all 
          hover:bg-red-600 hover:text-white
          dark:hover:bg-red-500
        `}
      >
        <LogOut className="h-5 w-5 transition-transform group-hover:-rotate-45" />
        <span>Logout</span>
      </button>
    </div>
  );
}