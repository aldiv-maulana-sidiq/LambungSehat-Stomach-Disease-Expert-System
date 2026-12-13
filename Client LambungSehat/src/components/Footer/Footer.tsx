import { useLocation, useNavigate } from "react-router-dom";
import { Mail, MapPin } from "lucide-react";

const Footer: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // function scroll ke section
  const scrollToSection = (id: string) => {
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        const section = document.getElementById(id);
        if (section) section.scrollIntoView({ behavior: "smooth" });
      }, 300);
    } else {
      const section = document.getElementById(id);
      if (section) section.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="mt-20 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 dark:from-gray-900 dark:via-gray-950 dark:to-black text-white">
      
      <div className="max-w-7xl mx-auto px-6 py-14 grid md:grid-cols-4 gap-10">
        
        {/* Brand */}
        <div>
          <h2 className="text-2xl font-bold mb-4 tracking-wide">
            Sistem Pakar Lambung
          </h2>
          <p className="text-sm text-blue-100 dark:text-gray-400 leading-relaxed">
            Aplikasi diagnosis awal penyakit lambung berbasis web
            menggunakan metode Naive Bayes untuk membantu analisis
            kesehatan secara cepat dan efisien.
          </p>
        </div>

        {/* Navigation */}
        <div>
          <h3 className="text-lg font-semibold mb-4">
            Navigasi
          </h3>
          <ul className="space-y-3 text-sm">
            <li>
              <button
                onClick={() => scrollToSection("home")}
                className="hover:text-yellow-300 transition-all duration-300"
              >
                Home
              </button>
            </li>
            <li>
              <button
                onClick={() => scrollToSection("statistik")}
                className="hover:text-yellow-300 transition-all duration-300"
              >
                Statistik
              </button>
            </li>
            <li>
              <button
                onClick={() => scrollToSection("blog")}
                className="hover:text-yellow-300 transition-all duration-300"
              >
                Blog
              </button>
            </li>
          </ul>
        </div>

        {/* Kontak */}
        <div>
          <h3 className="text-lg font-semibold mb-4">
            Kontak
          </h3>
          <ul className="space-y-3 text-sm text-blue-100 dark:text-gray-400">
            <li className="flex items-center gap-2">
              <Mail size={16} /> lambung.sehat.org@gmail.com
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={16} /> Indonesia
            </li>
          </ul>
        </div>

      </div>

      {/* Bottom */}
      <div className="border-t border-white/20 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col md:flex-row justify-between items-center text-sm text-blue-100 dark:text-gray-500">
          <p>
            © {new Date().getFullYear()} Sistem Pakar. All rights reserved.
          </p>
          <p className="mt-2 md:mt-0">
            Built with MERN Stack 🚀
          </p>
        </div>
      </div>

    </footer>
  );
};

export default Footer;