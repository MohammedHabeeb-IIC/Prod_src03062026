// VersionChecker.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const VersionChecker = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const checkVersion = async () => {
      try {
        const res = await fetch('/version.json?_=' + new Date().getTime());
        const { version } = await res.json();

        const currentVersion = localStorage.getItem('app-version');
        if (currentVersion && currentVersion !== version) {
          if (window.confirm("A new version is available. Reload?")) {
            localStorage.setItem('app-version', version);
            localStorage.removeItem("auth-token");
            sessionStorage.clear();

            // staging login page
          // window.location.href = "http://iichrms:8090/";
            // Production login page
            window.location.href = "https://hr.iictechnologies.com/";
          }
        } else {
          localStorage.setItem('app-version', version);
        }
      } catch (err) {
        console.error('Version check failed:', err);
      }
    };

    const interval = setInterval(checkVersion, 30000);
    return () => clearInterval(interval);
  }, [navigate]);

  return null;
};

export default VersionChecker;
