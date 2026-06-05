import React, { useState, useEffect } from "react";
import { Tooltip, OverlayTrigger } from "react-bootstrap";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import "flatpickr/dist/flatpickr.min.css";
import flatpickr from "flatpickr";
import { ToastContainer, toast } from "react-toastify";
import "./AttendanceCorrection.css";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import { useNavigate,useLocation  } from "react-router-dom";
import "./Timeline.css";

const AttendanceCorrectionForm = () => {
    const location = useLocation();
  const selectedDate = location.state?.selectedDate;

  
    const [workFlowData, setWorkFlowData] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [empCode, setEmployeeCode] = useState("");
    const [regularizationDate, setRegularizationDate] = useState(selectedDate);
    const [arCategory, setARCategory] = useState("3");
    const [inDate, setInDate] = useState("");
    const [inTime, setInTime] = useState("");
    const [outDate, setOutDate] = useState("");
    const [outTime, setOutTime] = useState("");
    const [remarks, setRemarks] = useState("");
    const [alertMessage, setAlertMessage] = useState("");
    const [shiftInOut, setShiftInOut] = useState("");
    const [items, setItems] = useState([]);
    const reasons = ["Forgot Check-in", "Forgot Check-out", "Forgot Both"];
    
    // Function to add a new item to the array
    const addItem = (newItem) => {
        // Update the state with a new array containing existing items and the new item
        setItems((prevItems) => [...prevItems, newItem]);
    };

    // Example usage
    const handleAddItem = (itemData) => {
        const newItem = { name: itemData };

        if (newItem && !items.includes(newItem)) {
            // Update the state with a new array including the new item
            addItem(newItem);
        }

    };




    useEffect(() => {
        handleRegularizationDate(regularizationDate);
        // Replace with your API endpoint
        const fetchData = async () => {
            const empID = globalValue;
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getempapprovalflowunique}/${empID}`);
                const data = await response.json();
                handleAddItem(data[0].empname);
                handleAddItem(data[0].mngr);
                handleAddItem(data[0].fnmngr);
                handleAddItem(data[0].hrcno);

            } catch (error) {
                console.error('Error fetching data:', error);
            }

        };

        fetchData();
    }, []);

    //Multiple dropdown change 
    /*useEffect(() => {
        if (multipleFromDate && multipleToDate) {
            const diffInDays = calculateDateRange(multipleFromDate, multipleToDate);
            const newDropdowns = [];
            for (let i = 0; i <= diffInDays; i++) {
                const currentDate = new Date(multipleFromDate);
                currentDate.setDate(currentDate.getDate() + i);
                newDropdowns.push({
                    date: currentDate.toISOString().split("T")[0],
                    value: "",
                });
            }
            setDropdowns(newDropdowns);
        }
    }, [multipleFromDate, multipleToDate]);*/

    const formatDateTime = (date, time) => {
        return `${date}T${time}:00`; // ✅ Converts to "2025-01-15T09:30:00"
    };

    const handleRegularizationDate = async (ardate) => {
        setRegularizationDate(ardate);
        const empCode = globalValue; // Hardcoded; update as needed
        const baseUrl = `${config.apiBaseUrl}${config.endpoints.GetEMPLOYEE_ATTENDANCE_DETAILSDataset}`;

        const params = new URLSearchParams({
            empCode,
            date: ardate,
            ACTIONUSER: empCode,
            REQUEST_TYPE: "AR",
            TYPE: "",
        });

        const url = `${baseUrl}?${params.toString()}`;
        //console.log("API URL:", url);

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const responseData = await response.json(); // Parse response
            // console.log("Fetched Data:", responseData);

            const attendanceDetails = responseData?.[0]?.employeeAttendanceDetails || [];
            //console.log("Extracted Attendance Details:", attendanceDetails);

            if (attendanceDetails.length > 0) {
                const firstEntry = attendanceDetails[0]; // Get the first object from the array
                setShiftInOut(`Shift - ${firstEntry.shftcode_1}, 
               Check-in - ${firstEntry.timein}, 
               Check-out - ${firstEntry.timeout}`);


                if (firstEntry.timein === "--:--") { setInTime(firstEntry.shift_strt_time); } else { setInTime(firstEntry.timein); }
                if (firstEntry.timeout === "--:--") { setOutTime(firstEntry.shift_end_time); } else { setOutTime(firstEntry.timeout); }


            } else {
                console.log("No attendance details found for the selected date.");
            }

        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const parseDate = (dateString) => {
        // Check if '/' exists in the string
        if (dateString.includes("/")) {
            const [day, month, year] = dateString.split("/");

            // Convert to "yyyy-MM-dd" format
            return `${year}-${month}-${day}`;
        }
        else {
            return dateString;
        }

    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {

            // Construct request body, omitting time if missing
            const requestBody = {
                RegularizeDate: parseDate(regularizationDate),
                FromDate: parseDate(inDate ? inDate : regularizationDate),
                ToDate: parseDate(outDate ? outDate : regularizationDate),
                RegularizeCategory: arCategory,
                TimeIn: inTime,
                TimeOut: outTime,
                Reason: remarks,
                EmpCode: globalValue,
                SpecialApprover: null,
                ActionUser: globalValue,
                RequestMode: "W",
                RequestSource: "E"
            };

            // console.log("Submitting:", requestBody); // Debugging output

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertRequestRegularization}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Server error: ${response.status} ${response.statusText} - ${errorText}`);
            }

            const data = await response.json();
            toast.success(data.results == 11 ? "Request submitted successfully." : data.results);


        } catch (error) {
            toast.error(`An error occurred: ${error.message}`);
            console.error("Error:", error);
        }

        // Reset Form
        setARCategory("3");
        setInDate("");
        setInTime("");
        setOutDate("");
        setOutTime("");
        setRegularizationDate("");
        setRemarks("");
        setShiftInOut("");
    };

    useEffect(() => {
        // Replace with your API endpoint
        const fetchWorkFlowData = async () => {
            const requestData = {
                flowid: 2,
                empcode: globalValue,

            };

            //console.log("requestData", requestData);

            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetFlowForEmployee}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(requestData)
                });
                //Flow
                const results = await response.json();
                //Last row Update with HRTEAM
                if (
                    results.length > 0 &&
                    results[results.length - 1].Flow === " Manikyamba Devarakonda"
                ) {
                    results[results.length - 1] = {
                        ...results[results.length - 1],
                        IsFlowMissing: "HRTEAM",
                        Flow: "HRTEAM"
                    };
                }
                //Last-1 row Update with HRTEAM
                if (
                    results.length > 0 &&
                    results[results.length - 2].Flow === " Manikyamba Devarakonda"
                ) {
                    results[results.length - 2] = {
                        ...results[results.length - 2],
                        IsFlowMissing: "HRTEAM",
                        Flow: "HRTEAM"
                    };
                }
                //end



                console.log("API Results", results);

                if (response.ok) {
                    setWorkFlowData(results);
                } else {
                    toast.error(`No work flow details`);
                }

            } catch (error) {
                console.error("Error:", error);
                toast.error("An error occurred while submitting the request.");
            }

        };

        fetchWorkFlowData();
    }, []);

    useEffect(() => {
        // Initialize Bootstrap tooltips
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map((tooltipTriggerEl) => new window.bootstrap.Tooltip(tooltipTriggerEl));
    }, []);
    const navigate = useNavigate();
    const handleClose = () => {
        navigate("/AttendanceView"); // Redirect to the NewComponent
    };

    /*const handleSubmit = () => {
        const formData = {
            employee,
            attendanceDate,
            reason,
            inDate,
            inTime,
            outDate,
            outTime,
            remarks
        };
        console.log("Form Data Submitted:", formData);
    };*/

    return (
        <>
            <div className="container form-container topbar_margin">
                <div className="form-container">
                <h4 class="text-primary mb-3 text_color" style={{ textDecoration: "underline", color: "red" }} >Attendance </h4>
                <h6 className="mb-3">REGULARIZATION APPLICATION FORM</h6>
                <span style={{ fontWeight: 500 }}>Request Flow</span>
                <div className="row">
                    {/* <div className="col-sm-8 timeline_flow_margin">
                <div className="timeline">
                {workFlowData.map((item, index) => (
                            item.IsFlowMissing && item.IsFlowMissing.trim() !== "" && (
                                <div className="timeline-step completed" key={index}>
                                    <div className="circle"></div>
                                    <div className="label">{item.IsFlowMissing}</div>
                                </div>
                            )
                        ))}

                </div>
                </div> */}
                    <div className="timeline d-flex">
                        {workFlowData.map((item, index) => (
                            <div key={index} className="timeline-step text-center">
                                <div className="timeline-dot"></div>
                                <p>
                                    {item.IsFlowMissing}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>  

                </div>
                <div className="row mt-4">
                    <div className="col-sm-1"></div>
                    <div className="col-sm-11">

                        <div className="row mb-3">
                            <label className="col-sm-2 col-form-label">Attendance Date:</label>
                            <div className="col-sm-6">
                                <input
                                    type="date"
                                    className="form-control mandatory"
                                    id="arDate"
                                    value={regularizationDate}
                                    onChange={(e) => handleRegularizationDate(e.target.value)}
                                />
                                {shiftInOut && (

                                    <spam>{shiftInOut}</spam>

                                )}
                                <OverlayTrigger
                                    placement="bottom"
                                    overlay={
                                        <Tooltip id="tooltip-info">
                                            Attendance Date: Date for which attendance is regularized.<br />
                                            In Punch: Regularized Punch In Date Time.<br />
                                            Out Punch: Regularized Punch Out Date Time.
                                        </Tooltip>
                                    }
                                >
                                    <img
                                        src="/information.png"
                                        alt="info"
                                        style={{ width: 16, height: 16, float: "right", position: "relative", left: 31, bottom: 27 }}
                                    />
                                </OverlayTrigger>

                            </div>
                        </div>


                        <div className="row mb-3">
                            <label className="col-sm-2 col-form-label">Reason</label>
                            <div className="col-sm-8">
                                <div>
                                    <div className={`form-check form-check-inline ${arCategory === "1" ? "highlighted" : ""}`}>
                                        <input
                                            type="radio"
                                            className="form-check-input"
                                            id="forgotCheckIn"
                                            value="1"
                                            checked={arCategory === "1"}
                                            onChange={(e) => setARCategory(e.target.value)}
                                        />
                                        <label htmlFor="forgotCheckIn" className="form-check-label">
                                            Forgot Check-in
                                        </label>
                                    </div>

                                    <div className={`form-check form-check-inline ${arCategory === "2" ? "highlighted" : ""}`}>
                                        <input
                                            type="radio"
                                            className="form-check-input"
                                            id="forgotCheckOut"
                                            value="2"
                                            checked={arCategory === "2"}
                                            onChange={(e) => setARCategory(e.target.value)}
                                        />
                                        <label htmlFor="forgotCheckOut" className="form-check-label">
                                            Forgot Check-out
                                        </label>
                                    </div>

                                    <div className={`form-check form-check-inline ${arCategory === "3" ? "highlighted" : ""}`}>
                                        <input
                                            type="radio"
                                            className="form-check-input"
                                            id="forgotBoth"
                                            value="3"
                                            checked={arCategory === "3"}
                                            onChange={(e) => setARCategory(e.target.value)}
                                        />
                                        <label htmlFor="forgotBoth" className="form-check-label">
                                            Forgot Both
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* In Punch */}
                        <div className="row mb-3">
                            <label className="col-sm-2 col-form-label">In Punch</label>
                            <div className="col-sm-8">
                                <div className="row">
                                    <div className="col-sm-5">
                                        <input
                                            type="date"
                                            className="form-control mandatory"
                                            id="arfdate"
                                            value={regularizationDate}
                                            onChange={(e) => setInDate(e.target.value)}
                                            readOnly={arCategory === '2'}
                                        />

                                    </div>
                                    <div className="col-sm-3">
                                        <input
                                            type="time"
                                            className="form-control mandatory"
                                            id="arInTime"
                                            value={inTime}
                                            onChange={(e) => setInTime(e.target.value)}
                                            readOnly={arCategory === '2'}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Out Punch */}
                        <div className="row mb-3">
                            <label className="col-sm-2 col-form-label">Out Punch</label>
                            <div className="col-sm-8">
                                <div className="row">
                                    <div className="col-sm-5">
                                        <input
                                            type="date"
                                            className="form-control mandatory"
                                            id="artodate"
                                            value={regularizationDate}
                                            onChange={(e) => setOutDate(e.target.value)}
                                            readOnly={arCategory === '1'}
                                        />
                                    </div>
                                    <div className="col-sm-3">
                                        <input
                                            type="time"
                                            className="form-control mandatory"
                                            id="arOutTime"
                                            value={outTime}
                                            onChange={(e) => setOutTime(e.target.value)}
                                            readOnly={arCategory === '1'}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* Remarks */}
                        <div className="row mb-4">
                            <label htmlFor="remarks" className="col-sm-2 col-form-label">Remarks</label>
                            <div className="col-sm-6">
                                <input
                                    type="text"
                                    className="form-control mandatory"
                                    id="txtArRemark"
                                    maxLength="200"
                                    placeholder="Remarks (max 200 characters)"
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="row">
                            <div className="col-sm-2"></div>
                            <div className="col-sm-6">
                                {/* Buttons */}
                                <div className="text-center">
                                    <button className="btn btn-secondary me-3 btn_color" type="button"
                                        onClick={() => {
                                            handleClose();
                                        }}
                                    >
                                        Close
                                    </button>
                                    <button className="btn btn-primary btn_color" type="button" onClick={handleSubmit}>
                                        Submit
                                    </button>

                                </div>
                            </div>
                        </div>


                    </div>
                </div>
                <ToastContainer />

            </div>
            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>

        </>
    );
};

export default AttendanceCorrectionForm;
