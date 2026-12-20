
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { CheckSquare, LogOut } from "lucide-react";

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="navbar">
            <Link to="/dashboard" className="navbar-brand">
                <CheckSquare size={24} />
                <span>TaskFlow</span>
            </Link>

            <div className="navbar-right">
                <span>{user?.name}</span>

                <button onClick={handleLogout}>
                    <LogOut size={18} />
                    Logout
                </button>
            </div>
        </nav>
    );
}

export default Navbar;
