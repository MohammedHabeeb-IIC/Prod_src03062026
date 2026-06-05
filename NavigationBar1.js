import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import config from "./config";

import "./Navbar.css"; // Add styles separately

import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";
import { useGlobal } from "./GlobalContext";

const Navbar = () => {

    const { logout } = useAuth();
    const navigate = useNavigate();
    const { globalValue, setGlobalValue } = useGlobal();
    const [menuAccess, setMenuAccess] = useState(false);

    const handleLogout = () => {
        logout();
        setGlobalValue("Guest");
        navigate("/login");
    };

    useEffect(() => {
        // Replace with your API endpoint
        const fetchData = async () => {

            const empID = globalValue;

            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmpMenuAccess}/${empID}`);
                const data = await response.json();
                //alert(data);
                setMenuAccess(data);


            } catch (error) {
                console.error('Error fetching data:', error);
            }

        };

        fetchData();
    }, []);

    return (
        <>
            <nav className="navbar navbar-expand-lg custom-navbar">
                <div className="container-fluid">
                    {/* Logo */}
                    <Link className="navbar-brand" to="/">
                        <img src="/iic_logo.png" className="img-fluid logo_size" alt="Logo" />
                    </Link>

                    {/* Navbar Toggle Button */}
                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#navbarNav"
                        aria-controls="navbarNav"
                        aria-expanded="false"
                        aria-label="Toggle navigation"
                    >
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="navbarNav">
                        <ul className="navbar-nav me-auto">
                            <li className="nav-item">
                                <Link className="nav-link active" to="/Dashboard">Home</Link>
                            </li>

                            {/* Approval Dropdown */}
                            <li className="nav-item dropdown">
                                <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                                    Leave Management
                                </a>
                                <ul className="dropdown-menu">
                                    {[
                                        { name: "Leave Approve", value: "LeaveApprove" },
                                        { name: "Leave Request", value: "LeaveRequest" },
                                        { name: "Leaves View", value: "LeavesView" },
                                        { name: "On-Duty/Attandance View All", value: "AttendanceView" },
                                        { name: "On-Duty/Attandance Approve", value: "AttendanceApprove" },                                        
                                        { name: "Manage Shift", value: "ManageShiftView" },

                                    ].map((item, index) => (

                                        <li><Link className="dropdown-item" to={"/" + item.value}>{item.name}</Link></li>
                                    ))}
                                </ul>
                            </li>

                           
                            {menuAccess &&
                            <>
                            <li className="nav-item dropdown">
                                <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                                    Employee Management
                                </a>
                                <ul className="dropdown-menu">
                                    {[
                                        { name: "Employee Onboarding", value: "employee" },
                                        { name: "Employees View All", value: "employeeall" },
                                        { name: "Employee Update", value: "employeeupdate" }
                                    ].map((item, index) => (

                                        <li><Link className="dropdown-item" to={"/" + item.value}>{item.name}</Link></li>
                                    ))}
                                </ul>
                            </li>


                            <li className="nav-item dropdown">
                                <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                                    Time Office
                                </a>
                                <ul className="dropdown-menu">
                                    <li className="dropdown-submenu">
                                        <a className="dropdown-item dropdown-toggle" href="#">Attendance</a>
                                        <ul className="dropdown-menu">
                                            {[
                                                { name: "All Request", value: "AllRequest" },
                                                { name: "Mark Punches", value: "AttendanceDetails" },
                                                { name: "Mark Status", value: "AttendanceMarkStatus" },
                                                { name: "Attendance Not Process", value: "attendancenotprocess" },
                                                { name: "Attendance Process", value: "salaryprocess" },
                                                
                                            ].map((item, index) => (

                                                <li><Link className="dropdown-item" to={"/" + item.value}>{item.name}</Link></li>
                                            ))}

                                        </ul>
                                    </li>
                                    <li><Link className="dropdown-item" to="/ManageShiftView">Manage Shift</Link></li>
                                </ul>
                                
                            </li>
                            </>
}

                        </ul>

                        {/* Right Side: Notification & Profile */}
                        <ul className="navbar-nav ms-auto">
                            <li className="nav-item">
                                <a href="#" className="nav-link">
                                    <i className="fa-solid fa-bell"></i>
                                </a>
                            </li>

                            {/* Profile Dropdown */}
                            <li className="nav-item dropdown">
                                <a className="nav-link dropdown-toggle d-flex align-items-center" href="#" id="profileDropdown" role="button" data-bs-toggle="dropdown">
                                    <img src="/dashboardprofile.png" alt="Profile" className="profile-pic me-2" />
                                </a>
                                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="profileDropdown">
                                    <li><Link className="dropdown-item" to="/employeeupdate">Profile</Link></li>
                                    <li><Link className="dropdown-item" to="/change-password">Change Password</Link></li>
                                    <li><hr className="dropdown-divider" /></li>
                                    <li><Link className="dropdown-item text-danger" to="/login" onClick={handleLogout}>Logout</Link></li>
                                </ul>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>

        </>

    );
};

export default Navbar;
