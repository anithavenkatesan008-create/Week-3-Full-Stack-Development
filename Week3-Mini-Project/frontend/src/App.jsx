
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import { useAuth } from "./context/AuthContext";

function ProtectedRoute({ children }) {
    const { user } = useAuth();

    return user ? children : <Navigate to="/login" />;
}

function App() {
    const { user } = useAuth();

    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={
                        <Navigate to={user ? "/dashboard" : "/login"} />
                    }
                />

                <Route
                    path="/login"
                    element={
                        user ? <Navigate to="/dashboard" /> : <Login />
                    }
                />

                <Route
                    path="/register"
                    element={
                        user ? <Navigate to="/dashboard" /> : <Register />
                    }
                />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
