import React, { useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

const CustomAlert = ({ type, message, onClose }) => {
  useEffect(() => {
    // Automatically close the alert after 5 seconds
    const timer = setTimeout(() => {
      onClose();
    }, 3500);

    return () => clearTimeout(timer); // Cleanup the timer on component unmount
  }, [onClose]);

  return (
    <div
      className={`alert alert-${type} alert-dismissible fade show position-fixed top-0 end-0 m-3`}
      role="alert"
      style={{ zIndex: 1050 }}
    >
      {message}
      <button
        type="button"
        className="btn-close"
        onClick={onClose}
        aria-label="Close"
      ></button>
    </div>
  );
};

export default CustomAlert;
