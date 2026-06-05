import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Timeline.css"; // styles moved to external CSS for clarity

const TimelineFlow = () => {
  const steps = [
    { label: "Step 1", date: "Jan 2023" },
    { label: "Step 2", date: "Feb 2023" },
    { label: "Step 3", date: "Mar 2023" },
    { label: "Step 4", date: "Apr 2023" },
    { label: "Step 5", date: "May 2023" },
  ];

   return (
    <div className="container mt-5">
      <h4 className="text-center mb-4">Horizontal Timeline</h4>
      <div className="timeline d-flex">
        {steps.map((step, index) => (
          <div key={index} className="timeline-step text-center">
            <div className="timeline-dot"></div>
            <p>
              {step.label}
              <br />
              <small>{step.date}</small>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};


export default TimelineFlow;
