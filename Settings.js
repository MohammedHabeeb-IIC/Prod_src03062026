import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { Link } from "react-router-dom";
import "./setting.css";
import AttendanceRule from "./AttendanceRule";

const Settings = () => {
  return (
    <div className="container form-container" style={{ backgroundColor: "#f0f8ff", marginTop: "50px", borderRadius: "10px", padding: "30px", boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)" }}>
      <div className="row">
        {[
          {
            icon: "bi-wrench-adjustable",
            title: "General",
            items: ["Settings", "Work Flow" , "Imports"],
            comp: ["Settings", "WorkFlow" , "Imports"],
          },
          {
            icon: "bi-people-fill",
            title: "Employee Policy",
            items: ["Confirmation", "Separation","Documents"],
            comp: ["EmployeePolicy", "EmployeePolicy","EmployeePolicy"],
          },
          {
            icon: "bi-clock-history",
            title: "Time Office Policy",
            items: ["Attendance", "Leave", "Holiday"],
            comp: ["TimeOfficePolicy","TimeOfficePolicy", "TimeOfficePolicy"],
          },
          {
            icon: "bi-cash",
            title: "Pay Policy",
            items: ["Statutory Configuration", "Pay Component", "Pay Group"],
            comp: ["Statutory Configuration", "Pay Component", "Pay Group"],
          },
          {
            icon: "bi-credit-card",
            title: "Taxation",
            items: ["Tax Slab",  "Deductor Information", "Tax Settings"],
            comp: ["TaxSlabTab", "DeductorInformationTab", "TaxSettingsTab"],
          },
          {
            icon: "bi-diagram-3-fill",
            title: "Roles and Permissions",
            items: ["Manage Group", "Assign Group", "Manage Role", "Data Access Rights"],
            comp: ["Rolesandpermission", "Rolesandpermission", "Rolesandpermission", "Rolesandpermission"],
          },
          {
            icon: "bi-file-earmark-easel",
            title: "Recruitment",
            items: ["Position", "Interview", "Skill"],
             comp: ["PositionTab", "InterviewTab", "SkillTab"],
          },
          {
            icon: "bi-currency-rupee",
            title: "Expense",
            items: ["Local Conveyance", "Other Expense", "Setting"],
            comp: ["Local Conveyance", "Other Expense", "Setting"],
          },
          {
            icon: "bi-link-45deg",
            title: "Integration",
            items: ["Active Directory"],
            comp: ["ActiveDirectory"],
          },
        ].map((section, index) => (
          <div className="col-md-4 list-type" key={index} >
            <div className="row">
              <div className="col-md-3 text-center">
                <a href="#" className="hvr-float-shadow">
                  <i className={`bi ${section.icon} icon-size`} ></i>
                </a>
              </div>
              <div className="col-md-9">
                <h2>
                  <a href="#" >
                    {section.title}
                  </a>
                </h2>
                <ul className="Stp_content" >
                  {section.items.map((item, idx) => (
                    <li key={idx}>
                      <Link to={`/${section.comp[idx]}`} state={{ activeTab: item }}>
                        {item}
                      </Link>
                    </li>
                  ))}

                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Settings;
