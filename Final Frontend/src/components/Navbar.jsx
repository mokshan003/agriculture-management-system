import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { logout } from "../features/authSlice";
import { useState, useEffect } from "react";

const Navbar = () => {
  const { user, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);

  const handleLogout = () => {
    dispatch(logout());
    setIsOpen(false);
  };

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Track window resize
  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <nav
      className={`p-4 text-white shadow-md sticky top-0 z-50  ${
        scrolled ? "bg-green-600/80 backdrop-blur-md" : "bg-green-600"
      }`}
    >
      <div className="container mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold">
          Agri Connect
        </Link>

        {/* Desktop Menu */}
        {isDesktop && (
          <div className="flex items-center space-x-6">
            <Link to="/" className="hover:underline">Home</Link>
            <Link to="/cart" className="hover:underline">Cart</Link>

            {token && user ? (
              <>
                {user.role === "admin" && (
                  <Link to="/admin/orders" className="hover:underline">
                    Admin Orders
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="bg-red-600 px-3 py-1 rounded hover:bg-red-700 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:underline">Login</Link>
                <Link to="/register" className="hover:underline">Register</Link>
              </>
            )}
          </div>
        )}

        {/* Mobile Hamburger */}
        {!isDesktop && (
          <button
            className="text-white focus:outline-none text-2xl"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? "✖" : "☰"}
          </button>
        )}
      </div>

      {/* Mobile Dropdown with smooth slide-down */}
      {!isDesktop && (
        <div
          className={`overflow-hidden transition-all duration-500 ease-in-out bg-green-600 ${
            isOpen ? "max-h-96 p-4" : "max-h-0 p-0"
          }`}
        >
          <Link to="/" className="block py-2" onClick={() => setIsOpen(false)}>Home</Link>
          <Link to="/cart" className="block py-2" onClick={() => setIsOpen(false)}>Cart</Link>

          {token && user ? (
            <>
              {user.role === "admin" && (
                <Link
                  to="/admin/orders"
                  className="block py-2"
                  onClick={() => setIsOpen(false)}
                >
                  Admin Orders
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="block w-full text-left bg-red-600 px-3 py-1 rounded mt-2 hover:bg-red-700 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="block py-2" onClick={() => setIsOpen(false)}>Login</Link>
              <Link to="/register" className="block py-2" onClick={() => setIsOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
