import React, { useState, useEffect, useRef,useMemo } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "flatpickr/dist/flatpickr.min.css";
import flatpickr from "flatpickr";
import { ToastContainer, toast } from "react-toastify";
import { FaMinus } from 'react-icons/fa';
import './AttendanceOnduty.css';
import config from "./config";
import { useGlobal } from "./GlobalContext";
import { Autocomplete, TextField, CircularProgress } from "@mui/material";

const AllRequestOnDuty = () => {
    const { globalValue, setGlobalValue } = useGlobal();
    const [selectionType, setApplyType] = useState("single");
    const [odTypes, setOdTypes] = useState([]);
    const [odType, setOdType] = useState("");
    const [odTypeName, setOdTypeName] = useState("");
    const [date, setDate] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [fromTime, setFromTime] = useState("");
    const [toTime, setToTime] = useState("");
    const [remarks, setRemarks] = useState("");
    const [multipleFromDate, setMultipleFromDate] = useState("");
    const [multipleToDate, setMultipleToDate] = useState("");
    const [multipleRemarks, setMultipleRemarks] = useState("");
    const [dropdowns, setDropdowns] = useState([]);
    const [alertMessage, setAlertMessage] = useState(""); // State to store alert message
    const [shiftInOut, setShiftInOut] = useState("");
    const [items, setItems] = useState([]);
    const [errorMessage, setErrorMessage] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [selectedEmployee, setSelectedEmployee] = useState("");

    const [search, setSearch] = useState("");
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(false);
    
    

    const workFromHomeRef = useRef(null);
    const dateRef = useRef(null);
    const fromDateRef = useRef(null);
    const toDateRef = useRef(null);
    const fromTimeRef = useRef(null);
    const toTimeRef = useRef(null);
    const remarksRef = useRef(null);
    const multipleFromDateRef = useRef(null);
    const multipleToDateRef = useRef(null);
    const multipleRemarksRef = useRef(null);

    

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
        const fetchOdTypes = async () => {
            try {
               // console.log(selectedEmployee);
                const empID = selectedEmployee;
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.EmpODTypeLoad}/${empID}`);

                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }

                const data = await response.json();
              //  console.log("API Response:", data); // Debugging

                if (Array.isArray(data)) {
                    setOdTypes(data); // Store array in state
                } else {
                    throw new Error("Invalid data format: Expected an array");
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchOdTypes();
    }, [selectedEmployee]);

    const handleShiftInOut = async (odDate) => {
        setDate(odDate);
        setShiftInOut("");
        const empCode = selectedEmployee; // Hardcoded; update as needed
        const baseUrl =`${config.apiBaseUrl}${config.endpoints.GetEMPLOYEE_ATTENDANCE_DETAILSDataset}`;

        const params = new URLSearchParams({
            empCode,
            date: odDate,
            ACTIONUSER: globalValue,
            REQUEST_TYPE: "OD",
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
           // console.log("Extracted Attendance Details:", attendanceDetails);

            if (attendanceDetails.length > 0) {
                const firstEntry = attendanceDetails[0]; // Get the first object from the array
                const shiftValue=`Shift - ${firstEntry.shftcode_1}, 
                Check-in - ${firstEntry.timein}, 
                Check-out - ${firstEntry.timeout}`;
                setShiftInOut(shiftValue);
                return shiftValue;
                
            } else {
                return "";
                console.log("No attendance details found for the selected date.");
            }
            

        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const calculateDateRange = (from, to) => {
        if (from && to) {
            const start = new Date(from);
            const end = new Date(to);
            const diffInTime = end.getTime() - start.getTime();
            return Math.ceil(diffInTime / (1000 * 3600 * 24));
        }
        return 0;
    };

    const handleOdTypeChange = (event) => {
        setApplyType(event.target.value);
        setDropdowns([]);
        setDate("");
        setRemarks("");
        setMultipleFromDate("");
        setMultipleToDate("");
        setFromDate("");
        setFromTime("");
        setToDate("");
        setToTime("");
        setOdType("");
        setMultipleRemarks("");
    };

    const handleDropdownChange = (index, field, value) => {
        setDropdowns((prev) =>
            prev.map((dropdown, i) =>
                i === index ? { ...dropdown, [field]: value } : dropdown
            )
        );
    };

    const handleAddDropdown = () => {
        setDropdowns((prev) => [
            ...prev,
            { id: Date.now(), date: "", fromDate: "", toDate: "", fromTime: "", toTime: "", remarks: "" },
        ]);
    };

    const handleDelete = (id) => {
        setDropdowns((prev) => prev.filter((dropdown) => dropdown.id !== id));
    };


    /*const handleDropdownChange = (index, field, value) => {
        const updatedDropdowns = [...dropdowns];
        updatedDropdowns[index][field] = value;
        setDropdowns(updatedDropdowns);
    };

    const handleDelete = (id) => {
        const updatedDropdowns = dropdowns.filter((dropdown) => dropdown.id !== id);
        setDropdowns(updatedDropdowns);
    };
*/
    const validateForm = () => {
        const todayDate = new Date().toISOString().split("T")[0]; // Get today's date

        if (!odType) {
            toast.error("Please select an OD type.");
            //workFromHomeRef.current.focus();
            return false;
        }
        if (!date) {
            toast.error("Please select a valid date.");
            //dateRef.current.focus();
            return false;
        }
        if (new Date(date) > new Date(todayDate)) {
            toast.error("Date should be less than or equal to today’s date.");
            //dateRef.current.focus();
            return false;
        }

        if (!fromDate) {
            toast.error("Please select a valid 'From Date'.");
            //fromDateRef.current.focus();
            return false;
        }
        if (!fromTime) {
            toast.error("Please select a valid 'From Time'.");
            //fromTimeRef.current.focus();
            return false;
        }
        if (!toDate) {
            toast.error("Please select a valid 'To Date'.");
            //toDateRef.current.focus();
            return false;
        }
        if (new Date(toDate) < new Date(fromDate)) {
            toast.error('"To Date" cannot be earlier than "From Date".');
            //toDateRef.current.focus();
            return false;
        }
        if (!toTime) {
            toast.error("Please select a valid 'To Time'.");
            //toTimeRef.current.focus();
            return false;
        }
        if (!remarks) {
            toast.error("Please enter remarks.");
            //remarksRef.current.focus();
            return false;
        }

        if (!multipleFromDate) {
            toast.error("Please select a valid 'From Date'.");
            if (multipleFromDateRef?.current) //multipleFromDateRef.current.focus();
                return false;
        }
        if (!multipleToDate) {
            toast.error("Please select a valid 'To Date'.");
            if (multipleToDateRef?.current) //multipleToDateRef.current.focus();
                return false;
        }
        if (new Date(multipleToDate) < new Date(multipleFromDate)) {
            toast.error('"To Date" cannot be earlier than "From Date".');
            if (multipleToDateRef?.current) //multipleToDateRef.current.focus();
                return false;
        }
        if (new Date(multipleFromDate) > new Date(todayDate)) {
            toast.error('"From Date" cannot be later than today’s date.');
            if (multipleFromDateRef?.current) //multipleFromDateRef.current.focus();
                return false;
        }
        if (!multipleRemarks) {
            toast.error("Please enter remarks.");
            if (multipleRemarksRef?.current) //multipleRemarksRef.current.focus();
                return false;
        }
        return true; // Validation passed
    };

    const handleProceed = (event) => {
        event.preventDefault(); // Prevent form submission and page reload
        setDropdowns([]);
        //if (validateForm()) {
        if (multipleFromDate && multipleToDate) {
            const diffInDays = calculateDateRange(multipleFromDate, multipleToDate);
            const newDropdowns = [];
            for (let i = 0; i <= diffInDays; i++) {
                const currentDate = new Date(multipleFromDate);
                currentDate.setDate(currentDate.getDate() + i);
                newDropdowns.push({
                    id: Date.now() + i, // Unique ID
                    date: currentDate.toISOString().split("T")[0],
                    fromTime: "",
                    toTime: "",
                    fromDate: currentDate.toISOString().split("T")[0],
                    toDate: currentDate.toISOString().split("T")[0],
                    remarks: multipleRemarks,
                });
            }
            setDropdowns(newDropdowns);
        }
        //}

    };

    const formatDateTime = (date, time) => {
        return `${date}T${time}:00`; // ✅ Converts to "2025-01-15T09:30:00"
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertODRequest}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify([
                    {   // Wrap in an array
                        Request_Date: date,
                        From_Date: formatDateTime(fromDate, fromTime),
                        To_Date: formatDateTime(toDate, toTime),
                        From_Time: formatDateTime(fromDate, fromTime),
                        To_Time: formatDateTime(toDate, toTime),
                        Reason: remarks,
                        EMP_Code: selectedEmployee,
                        New_Approver: "",
                        Action_User: globalValue,
                        Request_Mode: "W",
                        ODType: parseInt(odType),
                        MSGHERE: "",
                        Mail_Code: "",
                        Mail_Shoot: "",
                        Request_Source: "A"
                    }
                ])
            });

            const data = await response.json(); // Properly awaiting the response
           // console.log(data);

            if (response.ok) {
                if (data.results[0].message === "11") { // Accessing the first result's message
                    toast.success("OD details Inserted Successfully");
                } else {
                    toast.success(data.results[0].message); // Handling other messages if needed
                }
            } else {
                toast.error("Error: " + (data.message || "Failed to insert request"));
            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
        }

        // Reset Form
        setOdType("");
        setDate("");
        setFromDate("");
        setFromTime("");
        setToDate("");
        setToTime("");
        setRemarks("");
    };
    

    const handleDateChange = (e) => {
        const newDate = e.target.value;
        handleShiftInOut(newDate); // Call the function with the selected date
    };

    const handleValidation = (requestDate) => {
        return requestDate;
    };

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

            
            <h6 class="mb-2">ON DUTY APPLICATION FORM</h6>
            <div id="div1" class="mt-3 p-3" >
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
            
                    <div id="div1" class="mt-3 p-3" >
                        <div class="row g-3 align-items-top">
                            <div class="col-auto">
                                <select
                                    ref={workFromHomeRef}
                                    className="form-select mandatory"
                                    value={odType}
                                    style={{ width: "160px" }}
                                    onChange={(e) => setOdType(e.target.value)}
                                >
                                    <option value="">Select OD Type</option>
                                    {odTypes.map((od) => (
                                        <option key={od.odTypeId} value={od.odTypeId}>
                                            {od.odType}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            
                            <div className="col-auto">
                                <input
                                    ref={dateRef}
                                    type="date"
                                    className="form-control mandatory"
                                    value={date}
                                    style={{ width: "140px" }}
                                    onChange={(e) => handleShiftInOut(e.target.value)}

                                />
                                {shiftInOut && (
                                    <span style={{
                                        color: "black",
                                        fontSize: "10px",
                                        width: "140px",
                                        minHeight: "14px", // Ensures space is reserved
                                        display: "block", // Prevents layout shifts
                                        wordWrap: "break-word",
                                        whiteSpace: "normal",

                                    }}>
                                        {shiftInOut || <span>&nbsp;</span>}

                                    </span>
                                )}
                            </div>

                            <div className="col-auto">
                                <input
                                    ref={fromDateRef}
                                    type="date"
                                    className="form-control mandatory"
                                    value={fromDate}
                                    style={{ width: "140px" }}
                                    onChange={(e) => {
                                        const newFromDate = e.target.value;
                                        setFromDate(newFromDate);

                                        if (toDate && new Date(toDate) < new Date(newFromDate)) {
                                            toast.error('"From Date" should be less than or equal to "To Date"');
                                            setFromDate("");
                                        }
                                    }}
                                />
                            </div>
                            <div className="col-auto">
                                <input
                                    ref={fromTimeRef}
                                    type="time"
                                    className="form-control mandatory"
                                    value={fromTime}
                                    style={{ width: "100px" }}
                                    onChange={(e) => setFromTime(e.target.value)}
                                />
                            </div>
                            <div className="col-auto">
                                <input
                                    ref={toDateRef}
                                    type="date"
                                    className="form-control mandatory"
                                    value={toDate}
                                    style={{ width: "140px" }}
                                    onChange={(e) => {
                                        const newToDate = e.target.value;
                                        setToDate(newToDate);

                                        if (fromDate && new Date(newToDate) < new Date(fromDate)) {
                                            toast.error('"To Date" cannot be earlier than "From Date"');
                                            setToDate("");
                                        }
                                    }}
                                />
                            </div>
                            <div className="col-auto">
                                <input
                                    ref={toTimeRef}
                                    type="time"
                                    className="form-control mandatory"
                                    value={toTime}
                                    style={{ width: "100px" }}
                                    onChange={(e) => setToTime(e.target.value)}
                                />
                            </div>
                            <div className="col-auto">
                                <input
                                    ref={remarksRef}
                                    type="text"
                                    className="form-control mandatory"
                                    placeholder="Enter remarks"
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="form-footer mt-4 text-end">
                        <button className="btn btn-secondary me-2 btn_color">Close</button>
                        <button className="btn btn-primary btn_color" onClick={handleSubmit}>
                            Submit
                        </button>
                    </div>
                    <ToastContainer />
        </div>
    );
};

export default AllRequestOnDuty;
