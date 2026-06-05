import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import config from "./config";

import "./Navbar.css"; // Add styles separately
import { ToastContainer, toast } from "react-toastify";
import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";
import { useGlobal, useSelectedEmployee, useGlobalName } from "./GlobalContext";
import '@fortawesome/fontawesome-free/css/all.min.css';

const Navbar = () => {

    const { logout } = useAuth();
    const navigate = useNavigate();
    const { globalValue, setGlobalValue } = useGlobal();
    const [menuAccess, setMenuAccess] = useState(false);
    const [selectedEmployeeCode, setSelectedEmployeeCode] = useSelectedEmployee();
    const [globalName, setGlobalName] = useGlobalName();
    const [userprofile, setuserprofile] = useState([]);
    const [empcode, setEmpid] = useState('');
    const [userlevel, setuserlevel] = useState('');

    const fetchuserprofile = async () => {        
        setuserprofile([]);
        setuserlevel('');
        setEmpid("");
        try {
            const actionUser = globalValue;
            //console.log("Navigation user",actionUser);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeUserprofile}/${actionUser}`);

            if (response.ok) {
                const data = await response.json();
                setuserprofile(data);
                //console.log("Emp Data", data);
                setEmpid(data[0].PK_EMP_CODE);
                setuserlevel(data[0].FK_LEVEL_CODE)

            } else {
                setuserprofile([]);
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };

    const handleLogout = () => {
        logout();
        setGlobalValue("Guest");
        navigate("/login");
    };

    useEffect(() => {

        fetchuserprofile();
        // Replace with your API endpoint
        const fetchData = async () => {
            setSelectedEmployeeCode("");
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
            <nav className="navbar navbar-expand-lg custom-navbar fixed-header">
                <div className="container-fluid" style={{ paddingLeft: '0px' }}
                >
                    {/* Logo */}
                    <Link className="navbar-brand" style={{ backgroundColor: 'white' }} to="/dashboard">
                        <img src="/iiclogo.png" className="img-fluid logo_size" alt="Logo" />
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
                        <ul className="navbar-nav me-auto" style={{ fontSize: "14px" }}>
                            <li className="nav-item" style={{ fontSize: "14px" }}>
                                <Link className="nav-link active" to="/Dashboard">Home</Link>
                            </li>

                            {/* Approval Dropdown */}
                                 <li className="nav-item dropdown" style={{ fontSize: "14px" }}>
                                <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                                    Request
                                </a>
                                <ul className="dropdown-menu" style={{ fontSize: "14px" }}>
                                    {[ 
                                    { name: "Leave Request", value: "LeaveRequest" },
                                    { name: "Leaves View", value: "LeavesView" },
                                    { name: "On duty / Attendance Request", value: "AttendanceView" },
                                    { name: "Team", value: "EmpTeam" },
                                    { name: "Separation Request", value: "ResignationRequest" },
                                    
                                    // Conditionally add "LeaveAll" if empcode is 'DMKM1186'
                                    ...(empcode === 'DMKM1186'  || empcode === 'SCHL6568'|| empcode === 'SNSU6420' ? [{ name: "Logs Tracking", value: "LogsTracking" }] : [])
                                    ].map((item, index) => (
                                    <li key={index}>
                                        <Link className="dropdown-item" to={"/" + item.value}>
                                        {item.name}
                                        </Link>
                                    </li>
                                    ))}
                                </ul>
                                </li>
                            {/* // Approval forms */}
                            {userlevel !== 'T2' && (
                                <li className="nav-item dropdown" style={{ fontSize: "14px" }}>
                                    <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                                        Approval's
                                    </a>
                                    <ul className="dropdown-menu" style={{ fontSize: "14px" }}>
                                        {[
                                            { name: "Leave Approve", value: "LeaveApprove" },
                                            { name: "On duty / Attendance Approve", value: "AttendanceApprove" },
                                            { name: "Workforce", value: "SeparationApproval" },
                                            { name: "Confirmation", value: "ConfirmationApproval" },
                                            // { name: "Shift add", value: "CreateShiftMaster" },  

                                        ].map((item, index) => (

                                            <li><Link className="dropdown-item" to={"/" + item.value}>{item.name}</Link></li>
                                        ))}
                                    </ul>
                                </li>
                            )}

                            {menuAccess &&
                                <>
                                    <li className="nav-item dropdown" style={{ fontSize: "14px" }}>
                                        <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                                            Work Force
                                        </a>
                                        <ul className="dropdown-menu" style={{ fontSize: "14px" }}>
                                            {[
                                                { name: "Manage Employee", value: "ManageEmployeeTabs" },                                                
                                            ].map((item, index) => (
                                                <li><Link className="dropdown-item" to={"/" + item.value}>{item.name}</Link></li>
                                            ))}
                                        </ul>
                                    </li>
                                    {(empcode === 'DMKM1186' || empcode === 'SMY01016') && <>
                                        <li className="nav-item dropdown" style={{ fontSize: "14px" }}>
                                            <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                                                Time Office
                                            </a>
                                            <ul className="dropdown-menu" style={{ fontSize: "14px" }}>
                                                <li className="dropdown-submenu" style={{ fontSize: "14px" }}>
                                                    <a className="dropdown-item dropdown-toggle" href="#">Attendance</a>
                                                    <ul className="dropdown-menu" style={{ fontSize: "14px" }}>
                                                        {[
                                                            { name: "All Request", value: "AllRequest" },
                                                            { name: "Mark Punches", value: "AttendanceDetails" },
                                                            { name: "Mark Status", value: "AttendanceMarkStatus" },
                                                            { name: "Attendance Not Process", value: "attendancenotprocess" },
                                                            { name: "Attendance Process", value: "attendanceprocess" },

                                                        ].map((item, index) => (

                                                            <li><Link className="dropdown-item" to={"/" + item.value}>{item.name}</Link></li>
                                                        ))}

                                                    </ul>
                                                </li>
                                                <li style={{ fontSize: "14px" }}><Link className="dropdown-item" to="/ManageShiftView">Manage Shift</Link></li>
                                                <li style={{ fontSize: "14px" }}><Link className="dropdown-item" to="/Leave">Leave</Link></li>
                                            </ul>
                                        </li>

                                        <li className="nav-item dropdown" style={{ fontSize: "14px" }}>
                                            <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                                                PayRoll
                                            </a>
                                            <ul className="dropdown-menu" style={{ fontSize: "14px" }}>

                                                <li style={{ fontSize: "14px" }}><Link className="dropdown-item" to="/Salary">Salary</Link></li>
                                                <li style={{ fontSize: "14px" }}><Link className="dropdown-item" to="/Payments">Payments</Link></li>
                                                <li style={{ fontSize: "14px" }}><Link className="dropdown-item" to="/PayRoll">Upload Salary Data</Link></li>
                                            </ul>
                                        </li>
                                    </>
                                    }
                                </>
                            }

                        </ul>
                        <label style={{ color: "white", fontSize: "14px", paddingLeft: "20%" }}>Welcome  {globalName}</label>
                        {/* Right Side: Notification & Profile */}
                        <ul className="navbar-nav ms-auto d-flex align-items-center" style={{ fontSize: "14px" }}>
                            {menuAccess &&
                                <>
                                    {/* Settings Icon */}
                                    <li className="nav-item me-3" style={{ fontSize: "14px" }}>
                                        <Link to="/Settings"><i className="fas fa-cog fa-lg"
                                            style={{ cursor: "pointer", color: "white", fontSize: "22px" }}
                                            title="Settings"
                                        ></i></Link>
                                    </li>
                                </>
                            }

                            {/* Profile Dropdown */}
                            <li className="nav-item dropdown">
                                <a className="nav-link dropdown-toggle d-flex align-items-center" href="#" id="profileDropdown" role="button" data-bs-toggle="dropdown">
                                    <img src="/dashboardprofile.png" alt="Profile" className="profile-pic me-2" />
                                </a>
                                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="profileDropdown">
                                    <li><Link className="dropdown-item" to="/EmployeeProfileUpdate">Profile</Link></li>
                                    {/* <li><Link className="dropdown-item" to="/change-password">Change Password</Link></li>                                     */}
                                    <li><hr className="dropdown-divider" /></li>
                                    <li><Link className="dropdown-item " to="/login" onClick={handleLogout}>Logout</Link></li>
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
