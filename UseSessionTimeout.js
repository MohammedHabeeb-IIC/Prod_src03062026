import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const SESSION_TIMEOUT = 20 * 60 * 1000; // 20 minutes

const useSessionTimeout = () => {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (location.pathname === "/login") return; // Skip session timeout on login page

        let timeout;

        const resetTimer = () => {
            if (timeout) clearTimeout(timeout);
            timeout = setTimeout(() => {
                alert("Session expired. Redirecting to login...");
                localStorage.removeItem("authToken"); // Clear session data
                navigate("/login");
            }, SESSION_TIMEOUT);
        };

        window.addEventListener("mousemove", resetTimer);
        window.addEventListener("keydown", resetTimer);

        resetTimer(); // Start the timer

        return () => {
            clearTimeout(timeout);
            window.removeEventListener("mousemove", resetTimer);
            window.removeEventListener("keydown", resetTimer);
        };
    }, [navigate, location]);

};

export default useSessionTimeout;
