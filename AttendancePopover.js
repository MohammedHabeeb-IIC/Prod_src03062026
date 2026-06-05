import React, { useState } from "react";
import "./style.css"; // Make sure Bootstrap and your custom styles are included

const AttendancePopover = ({ show, onClose }) => {
  if (!show) return null;

  const handleGoToLeave = () => {
    // Your logic here
    console.log("Go to Leave Page");
  };

  const handleGoToCorrection = () => {
    console.log("Go to Attendance Correction Page");
  };

  const handleGoToOnDuty = () => {
    console.log("Go to On Duty Page");
  };

  return (
    <div
      className="popover fade top in"
      role="tooltip"
      style={{
        top: "234.725px",
        left: "1247.76px",
        display: "block",
        position: "absolute", // Important for proper placement
        zIndex: 1000,
      }}
    >
      <div className="arrow" style={{ left: "50.5495%" }}></div>
      <h3 className="popover-title">
        <i className="icon-user"></i> Request
        <button
          type="button"
          className="close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
      </h3>
      <div className="popover-content">
        <div className="inline p-xxs">
          <a onClick={handleGoToLeave} className="dt_link1">
            <h4 className="no-margin">
              <small className="dt_link1">Leave</small>
            </h4>
          </a>
        </div>
        <div className="inline p-xxs">
          <a onClick={handleGoToCorrection} className="dt_link1">
            <h4 className="no-margin">
              <small className="dt_link1">Attendance Correction</small>
            </h4>
          </a>
        </div>
        <div className="inline p-xxs">
          <a onClick={handleGoToOnDuty} className="dt_link1">
            <h4 className="no-margin">
              <small className="dt_link1">On Duty</small>
            </h4>
          </a>
        </div>
      </div>
    </div>
  );
};

export default AttendancePopover;
