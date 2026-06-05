import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";
import { useGlobal } from "./GlobalContext";
import config from "./config";
import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

import "./VersionModal.css";
import "./login.css";
import { blue } from "@mui/material/colors";
import { logData } from "./logdata";
import { useLocation } from 'react-router-dom';

const Login = () => {
    const [formData, setFormData] = useState({
        Username: "",
        Password: "",
    });

    const { login } = useAuth();
    const [userNameError, setUserNameError] = useState("");

    const [passwordError, setPasswordError] = useState("");
    const [invalidCred, setInvalidCred] = useState("");
    const { globalValue, setGlobalValue } = useGlobal();
    const navigate = useNavigate();
    const [sessionval, setsessionvalue] = useState("");
    const [sessionData, setSessiondata] = useState([]);
    const [showModal, setShowModal] = useState(false);

    const [Appversion, setAppversion] = useState("");
    const location = useLocation();

    const handleReload = () => {

        localStorage.removeItem("auth-token");
        sessionStorage.clear();
        localStorage.clear();
        //window.location.href = "http://172.16.33.58:8090/";
        //window.location.href = "https://hr.iictechnologies.com/";
        setShowModal(false);
    };
    const handleDismiss = () => {
        localStorage.removeItem("auth-token");
        sessionStorage.clear();
        localStorage.clear();
        //window.location.href = "http://172.16.33.58:8090/";
        //window.location.href = "https://hr.iictechnologies.com/";
        setShowModal(false);
    };
    const host = window.location.hostname;
    //console.log("IP Adress:",host);
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (formData.Username != "") { setUserNameError("") }

        if (formData.Password != "") { setPasswordError("") }

        setInvalidCred("");
    };

    useEffect(() => {

        //setAppversion(versionid); 
        //console.log("App version:",versionid);     
    }, []);

    

    const handleSubmit = async (e) => {
        e.preventDefault(); // Prevent the form from submitting by default.

        // Initial validation
        if (formData.Username === "" && formData.Password === "") {
            setUserNameError("Username is required.");
            setPasswordError("Password is required.");
            return;
        }

        if (formData.Username === "") {
            setUserNameError("Username is required.");
            return;
        } else {
            setUserNameError("");
        }

        if (formData.Password === "") {
            setPasswordError("Password is required.");
            return;
        } else {
            setPasswordError("");
        }

        const startTime = Date.now();
        const strdate = new Date(startTime);
        strdate.setHours(strdate.getHours() + 5);  // Add 5 hours
        strdate.setMinutes(strdate.getMinutes() + 30);  // Add 30 minutes
        const startdate = strdate.toISOString().slice(0, 19).replace('T', ' ');        
       let logactionstatus="";let logremarks="";

        try {
            const versionid = "1.2.1";
            // Check version first
            const vchk = await fetch(`${config.apiBaseUrl}${config.endpoints.versioncheck}/${versionid}`);
            const data = await vchk.json();
            console.log('versionchk:', data[0].version_exists);
            console.log('version no:', versionid);
            console.log('emp no:', formData.Username);
            if (data[0].version_exists === "0" || data[0].version_exists === "False") {
                alert('Please clear your browser\'s cache and sessions or Contact HRMS admin team.');
                return;
            }

            // Proceed to login if version check is successful
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.validateLogin}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    Username: formData.Username,
                    Password: formData.Password,
                }),
            });

            if (!response.ok) {
                setFormData({ Username: "", Password: "" });
                setInvalidCred("Invalid Credentials.");
                logremarks="Invalid Credentials.";
               logactionstatus="Failed";
                return;
            }

            // If login is successful
            const result = await response.json();
            login(); // Update Auth State
            setGlobalValue(formData.Username);

            setGlobalValue('BSUJ9436');
            // Navigate to dashboard
            navigate("/dashboard");

            console.log("Login Success:", result);
            logremarks="Login Success";
            logactionstatus="Success";

        } catch (error) {
            // Handle network or any other errors
            console.error("Error during login or version check:", error);
            alert("An error occurred. Please try again later.");
            logremarks="Invalid Credentials.";
               logactionstatus="Failed";
               console.log("Login Failed-",error);
        }

        //logs tracking start
        const pageUrl = location.pathname;
        const pageName = pageUrl.split('/').pop() || 'Home';
        console.log('Page Name:', pageName);
        console.log('Page URL:', pageUrl);

       const endTime = Date.now();
        const endate = new Date(endTime);
         endate.setHours(endate.getHours() + 5);  // Add 5 hours
        endate.setMinutes(endate.getMinutes() + 30);  // Add 30 minutes
        const enddate = endate.toISOString().slice(0, 19).replace('T', ' ');

        const timeTaken = enddate - startdate;
        // Fetch IP Address asynchronously
        const ipAddress = await getIpAddress();
        console.log("IP address",ipAddress);
        const requestData = {
            page_name: pageName,
            page_url: pageUrl,
            sys_name:window.location.hostname,
            action_method: "validateLogin",
            action_status: logactionstatus,
            action_start: startdate,
            action_end: enddate,
            remarks:logremarks,
            created_by: formData.Username,
        };

        console.log(requestData);
        logData(requestData);
    //logs tracking end

    };
// IP address retrive
    const getIpAddress = async () => {
    try {
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        return data.ip; // Returns the public IP address
    } catch (error) {
        console.error('Error fetching IP address:', error);
        return ''; // If there's an error, return an empty string
    }
};

    const getSessiondata = async () => {
        // setclearanceDetails([]);
        try {

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetVerssionhistory}`);

            if (response.ok) {
                const data = await response.json();
                return data;
            }
            else { return ''; }

        } catch (error) {
            console.error("Error:", error);
        }
    };

    const handleReset = () => {
        setFormData({ Username: "", Password: "" });
        setInvalidCred(""); setUserNameError(""); setPasswordError("");
    };

    const handleKeyDown = (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            // Your logic here
            handleSubmit();
        }
    };

    return (

        <div className="container-fluid">
            <div className="row align-items-center py-3" style={{ backgroundColor: "#AABCC8" }}>
                <div className="col-6">
                    <img src="/leftlogo.png" alt="Left Logo" className="img-fluid" style={{ maxHeight: "50px" }} />
                </div>
                <div className="col-6 text-end">
                    <img src="/iic_right_logo.png" alt="Right Logo" className="img-fluid" style={{ maxHeight: "50px" }} />
                </div>
            </div>
            <div className="row">
                <div className="col-sm-12 bg-image img-fluid">
                    <div className="card login_bg  shadow p-4 login_box">
                        <h4 className="text-center" style={{ textShadow: "1px 1px #fff" }}>
                            HRConnect LOG-IN
                        </h4>
                        <hr style={{ marginTop: '0px' }} />
                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label htmlFor="username" className="form-label" style={{ fontWeight: "bold", fontSize: "16px" }}>
                                    USER-NAME *
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="Username"
                                    name="Username"
                                    placeholder="Enter your username"
                                    value={formData.Username}
                                    onChange={handleChange} style={styles.mandatory}
                                    required
                                />
                                <label htmlFor="usernameerror" style={{ display: userNameError ? "block" : "none", color: "red" }} className="form-label">
                                    {userNameError}
                                </label>
                            </div>
                            <div className="mb-3">
                                <label htmlFor="password" className="form-label" style={{ fontWeight: "bold", fontSize: "16px", }}>
                                    PASSWORD *
                                </label>
                                <input
                                    type="password"
                                    className="form-control"
                                    id="Password"
                                    name="Password"
                                    placeholder="Enter your password"
                                    value={formData.Password}
                                    onChange={handleChange} style={styles.mandatory}
                                    required onKeyDown={handleKeyDown}
                                />
                                <label htmlFor="passwordError" style={{ display: passwordError ? "block" : "none", color: "red" }} className="form-label">
                                    {passwordError}
                                </label>
                            </div>
                            <div className="d-flex justify-content-center">
                                <button type="button" className="btn btn-primary" onClick={handleSubmit}>
                                    LOGIN
                                </button>
                                <button type="button" className="btn btn-secondary ms-2" onClick={handleReset}>
                                    RESET
                                </button>
                            </div>
                            <div className="d-flex justify-content-center">
                                <label htmlFor="invalidCred" style={{ display: invalidCred ? "block" : "none", color: "red" }} className="form-label">
                                    {invalidCred}
                                </label>
                            </div>

                        </form>
                    </div>

                    {showModal && (
                        <div className="version-modal-overlay">
                            <div className="version-modal">
                                <h2>New Version Alert</h2>
                                <p>A new version of the app is available. Reload to update?</p>
                                <div className="modal-buttons">
                                    <button onClick={handleReload}>Reload</button>
                                    <button onClick={handleDismiss}>Dismiss</button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* <footer className="text-light text-center py-2 fixed-bottom">
                        &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" className="a_color" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                        
                    </footer> */}
                    <footer className="text-light py-2 fixed-bottom d-flex justify-content-between align-items-center">
                        <div className="mx-auto text-center">
                            &copy; Copyright 2025 by <a href="http://www.iictechnologies.com/" className="a_color" target="_blank">IIC Technologies.</a> All Rights Reserved.
                        </div>
                        <div className="pr-3" style={{ marginRight: "20px" }}>
                            <label className="form-label">
                                {"Verssion: 1.2.3"}
                            </label>
                        </div>
                    </footer>
                </div>
            </div>
        </div>

    );
};

// Inline styles for simplicity
const styles = {


    mandatory: {
        borderLeft: "2px solid red"
    }
};

export default Login;
