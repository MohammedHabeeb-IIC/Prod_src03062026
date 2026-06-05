import { useEffect, useState } from "react";
import "./VersionModal.css";

const APP_VERSION_KEY = "appVersion";

const VersionChecker = () => {
  const [showModal, setShowModal] = useState(false);
  const [newVersion, setNewVersion] = useState(null);

  useEffect(() => {
    const checkVersion = async () => {
      try {
        const res = await fetch(`/version.json?cache-bust=${Date.now()}`, {
          cache: "no-store",
        });
        const data = await res.json();
        const storedVersion = localStorage.getItem(APP_VERSION_KEY);

        if (!storedVersion) {
          // First-time load
          localStorage.setItem(APP_VERSION_KEY, data.version);
        } else if (storedVersion !== data.version) {
          // New version detected
          setNewVersion(data.version);
          setShowModal(true); // ✅ Show modal instead of reloading
        }
      } catch (err) {
        console.error("Version check failed:", err);
      }
    };

    // Run immediately
    checkVersion();

    // Optional: Run periodically every 1 min
    const interval = setInterval(checkVersion, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleReload = () => {
    if (newVersion) {
      localStorage.setItem(APP_VERSION_KEY, newVersion);
      localStorage.removeItem("auth-token");
      sessionStorage.clear();
     // window.location.href = "http://hrconnectstg:8090/";
      window.location.href = "https://hr.iictechnologies.com/";
      
    
    }
  };
  const handleDismiss = () => {
    setShowModal(false);
  };

  return (
    <>
      {showModal && (
        <div className="version-modal-overlay">
          <div className="version-modal">
            <h2>New Version Available</h2>
            <p>A new version of the app is available. Reload to update?</p>
            <div className="modal-buttons">
              <button onClick={handleReload}>Reload</button>
              <button onClick={handleDismiss}>Dismiss</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VersionChecker;
