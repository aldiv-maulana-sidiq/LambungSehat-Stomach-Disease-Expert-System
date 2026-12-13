import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ThemeToggleButton } from "../../components/common/ThemeToggleButton";

const Navbar: React.FC = () => {
  const [show, setShow] = useState(false);
  const [scroll, setScroll] = useState(false);
  const [dark, setDark] = useState(
    document.documentElement.classList.contains("dark")
  );

  const location = useLocation();
  const navigate = useNavigate();

  const toggleMenu = () => setShow(!show);
  const closeMenu = () => setShow(false);
  const toggleDark = () => setDark(!dark);

  const scrollToSection = (id: string) => {
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 200);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
    closeMenu();
  };

  useEffect(() => {
    const handleScroll = () => {
      setScroll(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  const navLink = (path: string) =>
    `transition ${
      location.pathname === path
        ? scroll
          ? "text-blue-600 dark:text-blue-400 font-semibold"
          : "text-white font-semibold"
        : scroll
        ? "text-gray-700 dark:text-gray-200 hover:text-blue-600"
        : "text-white/80 hover:text-white"
    }`;

  const navbarStyle = scroll
    ? "py-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-md"
    : "py-5 bg-transparent";

  return (
    <>
      {/* NAVBAR */}
      <header
        className={`fixed w-full z-50 transition-all duration-300 ${navbarStyle}`}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            {/* LOGO */}
            <Link
              to="/"
              className={`text-xl sm:text-2xl font-bold transition ${
                scroll
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-white drop-shadow"
              }`}
            >
              LambungSehat.site
            </Link>

            {/* DESKTOP MENU */}
            <ul className="hidden md:flex items-center gap-8 font-medium">
              <li>
                <button
                  onClick={() => scrollToSection("home")}
                  className={navLink("/")}
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("statistik")}
                  className={navLink("/")}
                >
                  Statistik
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection("blog")}
                  className={navLink("/")}
                >
                  Blog
                </button>
              </li>
            </ul>

            {/* RIGHT SIDE */}
            <div className="flex items-center gap-3">
              <div
                onClick={toggleDark}
                className="flex items-center cursor-pointer"
              >
                <ThemeToggleButton />
              </div>

              {/* DESKTOP AUTH BUTTONS */}
              <div className="hidden md:flex items-center gap-3">
                <Link
                  to="/signin"
                  className="px-4 py-2 rounded-full bg-blue-800 text-white hover:bg-blue-700 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-full bg-blue-800 text-white hover:bg-blue-700 transition"
                >
                  Sign Up
                </Link>
              </div>

              {/* MOBILE MENU BUTTON */}
              <button
                onClick={toggleMenu}
                className={`md:hidden text-3xl ${
                  scroll ? "text-gray-800 dark:text-white" : "text-white"
                }`}
                aria-label="Toggle menu"
              >
                ☰
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* OVERLAY */}
      {show && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={closeMenu}
        />
      )}

      {/* MOBILE SIDEBAR */}
      <aside
        className={`fixed top-0 ${
          show ? "left-0" : "-left-full"
        } h-full w-72 bg-blue-700 dark:bg-slate-900 z-50 p-6 transition-all duration-300 md:hidden shadow-2xl`}
      >
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-white">Menu</h2>
          <button
            onClick={closeMenu}
            className="text-white text-3xl leading-none"
          >
            ×
          </button>
        </div>

        <ul className="flex flex-col gap-5 text-white font-medium">
          <li>
            <button
              onClick={() => scrollToSection("home")}
              className="w-full text-left"
            >
              Home
            </button>
          </li>
          <li>
            <button
              onClick={() => scrollToSection("statistik")}
              className="w-full text-left"
            >
              Statistik
            </button>
          </li>
          <li>
            <button
              onClick={() => scrollToSection("blog")}
              className="w-full text-left"
            >
              Blog
            </button>
          </li>
        </ul>

        {/* MOBILE AUTH BUTTONS */}
        <div className="mt-8 flex flex-col gap-3">
          <Link
            to="/signin"
            onClick={closeMenu}
            className="w-full text-center px-4 py-3 rounded-full bg-white text-blue-700 font-semibold hover:bg-gray-100 transition"
          >
            Sign In
          </Link>
          <Link
            to="/signup"
            onClick={closeMenu}
            className="w-full text-center px-4 py-3 rounded-full border border-white text-white font-semibold hover:bg-white hover:text-blue-700 transition"
          >
            Sign Up
          </Link>
        </div>
      </aside>
    </>
  );
};

export default Navbar;