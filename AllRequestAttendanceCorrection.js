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
import { Autocomplete, TextField, CircularProgress } from "@mui/material";

const AllRequestAttendanceCorrection = () => {
    const [selectedEmployee, setSelectedEmployee] = useState("");
    const [search, setSearch] = useState("");
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(false);

    const { globalValue, setGlobalValue } = useGlobal();
    const [empCode, setEmployeeCode] = useState("");
    const [regularizationDate, setRegularizationDate] = useState("");
    const [arCategory, setARCategory] = useState("");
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
        const empCode = selectedEmployee; // Hardcoded; update as needed
        const baseUrl =`${config.apiBaseUrl}${config.endpoints.GetEMPLOYEE_ATTENDANCE_DETAILSDataset}`;

        const params = new URLSearchParams({
            empCode,
            date: ardate,
            ACTIONUSER: globalValue,
            REQUEST_TYPE: "AR",
            TYPE: "",
        });

        const url = `${baseUrl}?${params.toString()}`;
       // console.log("API URL:", url);

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const responseData = await response.json(); // Parse response
            console.log("Fetched Data:", responseData);

            const attendanceDetails = responseData?.[0]?.employeeAttendanceDetails || [];
            console.log("Extracted Attendance Details:", attendanceDetails);

            if (attendanceDetails.length > 0) {
                const firstEntry = attendanceDetails[0]; // Get the first object from the array
                setShiftInOut(`Shift - ${firstEntry.shftcode_1}, 
               Check-in - ${firstEntry.timein}, 
               Check-out - ${firstEntry.timeout}`);

                console.log(
                    "Shift -", firstEntry.shftcode_1,
                    "Check-in -", firstEntry.timein,
                    "Check-out -", firstEntry.timeout
                );
            } else {
                console.log("No attendance details found for the selected date.");
            }

        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
    
        try {
            // Ensure outTime is not undefined or empty
            const formattedInDate = regularizationDate && inTime ? formatDateTime(regularizationDate, inTime) : regularizationDate;
            const formattedOutDate = regularizationDate && outTime ? formatDateTime(regularizationDate, outTime) : regularizationDate;

    
            // Construct request body, omitting time if missing
            const requestBody = {
                RegularizeDate: regularizationDate,
                        FromDate: formattedInDate,
                        ToDate: formattedOutDate,
                        RegularizeCategory: arCategory,
                        TimeIn: formattedInDate,
                        TimeOut: formattedOutDate,
                        Reason: remarks,
                        EmpCode: selectedEmployee,
                        SpecialApprover: null,
                        ActionUser: globalValue,
                        RequestMode: "W",
                        RequestSource: "A"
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
        setARCategory(null);
        setInDate(null);
        setInTime(null);
        setOutDate(null);
        setOutTime(null);
        setRegularizationDate(null);
        setRemarks("");
    };

    useEffect(() => {
        // Initialize Bootstrap tooltips
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map((tooltipTriggerEl) => new window.bootstrap.Tooltip(tooltipTriggerEl));
    }, []);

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

    const fetchEmployees = async (inputValue) => {
        if (inputValue.length < 2) return; // Avoid unnecessary API calls
        setLoading(true);
        setOptions([]);
        const keyValue = inputValue;
        const actionUser = globalValue;
        const dirFlag = "D";

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeAutoComplete}/${keyValue}/${actionUser}/${dirFlag}`
                
            );
            const data = await response.json();

            if (Array.isArray(data)) {
                setOptions(data); // Store full objects for better control
            } else {
                console.error("Unexpected response format:", data);
                setOptions([]);
            }
        } catch (error) {
            console.error("Error fetching employees:", error);
            setOptions([]);
        } finally {
            setLoading(false);
        }
    };


    return (

        <div className="container form-container topbar_margin">
            
            <h6 className="mb-4">REGULARIZATION APPLICATION FORM</h6>
            <div className="row mb-3">
                <label htmlFor="remarks" className="col-sm-2 col-form-label">Employee</label>
                <div className="col-sm-8">
                <Autocomplete
            sx={{ width: 500}}
            options={options}  // Pass full objects
            getOptionLabel={(option) => option.name || ""} // Extract `name`
            loading={loading}
            onChange={(event, value) => {
                if (value) {
                    const employeeId = value.name.split(" ~ ")[0]; // Extract employee ID
                    setSelectedEmployee(employeeId); 
                } else {
                    setSelectedEmployee(""); // Reset if no selection
                }
            }}
            onInputChange={(event, value) => {
                setSearch(value);
                fetchEmployees(value);
            }}
            renderInput={(params) => (
                <TextField
                    {...params}
                    label="Search Employee"
                    variant="outlined"
                    className="form-select mandatory"
                    fullWidth
                    InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                            <>
                                {loading ? <CircularProgress color="inherit" size={15} /> : null}
                                {params.InputProps.endAdornment}
                            </>
                        ),
                    }}
                />
            )}
        />
                </div>
            </div>
            <div className="row mb-3">
                <label className="col-sm-2 col-form-label">Attendance Date:</label>
                <div className="col-sm-8">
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
                        <div className="form-check form-check-inline">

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
                        <div className="form-check form-check-inline">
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
                        <div className="form-check form-check-inline">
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
                        <div className="col-sm-6">
                            <input
                                type="date"
                                className="form-control mandatory"
                                id="arfdate"
                                value={regularizationDate}
                                onChange={(e) => setInDate(e.target.value)}
                                readOnly={arCategory === '2'}
                            />

                        </div>
                        <div className="col-sm-4">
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
                        <div className="col-sm-6">
                            <input
                                type="date"
                                className="form-control mandatory"
                                id="artodate"
                                value={regularizationDate}
                                onChange={(e) => setOutDate(e.target.value)}
                                readOnly={arCategory === '1'}
                            />
                        </div>
                        <div className="col-sm-4">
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
                <div className="col-sm-8">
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
            

            {/* Buttons */}
            <div className="text-center">
                <button className="btn btn-secondary me-3 btn_color" type="button">
                    Close
                </button>
                <button className="btn btn-primary btn_color" type="button" onClick={handleSubmit}>
                    Submit
                </button>

            </div>
            <ToastContainer />
        </div>
    );
};

export default AllRequestAttendanceCorrection;
