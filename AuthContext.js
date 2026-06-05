import { createContext, useContext, useState } from "react";
import { useGlobal } from "./GlobalContext";

// Create Auth Context
const AuthContext = createContext(null);

// Auth Provider Component
export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);


    // Login function
    const login = () => {
        setIsAuthenticated(true);
    };

    // Logout function
    const logout = () => {
        setIsAuthenticated(false);
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

// Custom Hook for using Auth Context
export const useAuth = () => {
    return useContext(AuthContext);
};
