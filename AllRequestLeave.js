import React, { useState, useRef, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./LeaveRequest.css"; // Create a separate CSS file for custom styles
import CustomAlert from "./CustomAlert";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import { Autocomplete, TextField, CircularProgress } from "@mui/material";

import { useAuth } from "./AuthContext";

const AllRequestLeave = () => {
    const [selectedEmployee, setSelectedEmployee] = useState("");
    const [search, setSearch] = useState("");
    const [option, setOption] = useState([]);
    const [loading, setLoading] = useState(false);

    // Handle the inputs data
    const [leaveType, setLeaveType] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [reason, setReason] = useState("");
    const [halfDayValue, setHalfDayValue] = useState(null);
    const [halfDayType, setHalfDayType] = useState('');

    const [selectedText, setSelectedText] = useState('');

    const handleChange = (event) => {
        const selectedOption = event.target.selectedOptions[0];
        setSelectedText(selectedOption.label);
    };

    const handleHalfDayType = (halfValue, halftype) => {
        setHalfDayValue(halfValue);
        setHalfDayType(halftype);
      };

    const [leaveStatement, setLeaveStatement] = useState("")

    const [sameDay, setSameDay] = useState(false);

    //Handle Focus Data
    const leaveTypeRef = useRef(null);
    const fromDateRef = useRef(null);
    const toDateRef = useRef(null);
    const remarksRef = useRef(null);


    const { globalValue, setGlobalValue } = useGlobal();



    //Validation messages
    const funValidations = () => {
        if (leaveType == "") {

            toast.error('Leave type is required..!');
            leaveTypeRef.current.focus();
            return false;
        }
        else if (startDate == "") {

            toast.warning('Start date is required..!');
            fromDateRef.current.focus();
            return false;
        }
        else if (endDate == "") {

            toast.warning('End date is required..!');
            toDateRef.current.focus();
            return false;
        }
        else if (reason == "") {

            toast.warning('Reason is required..!');
            remarksRef.current.focus();
            return false;
        }
        else if (new Date(startDate) > new Date(endDate)) {

            toast.warning('End date should be greaterthan from date..!');
            toDateRef.current.focus();
            return false;
        } else {
            toast.dismiss(); // Dismisses all active toasts

            return true;
        }
    }


    const updateLeaveStatement = (event) => {

        if (leaveType == "") {

            toast.error('Leave type is required..!');
            return false;
        }

        setEndDate(event.target.value)

        const d1 = new Date(startDate);
        const d2 = new Date(event.target.value);

        if (d1 > d2) {

            toast.error('End date should be greaterthan from date..!');
            setEndDate("");
            toDateRef.current.focus();
            return false;
        }

        if (d1 === d2) { setSameDay(true); }
        else { setSameDay(false); }

        const diffInMs = Math.abs(d2 - d1);

        // Convert milliseconds to days
        const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));

        if (leaveType != "")
            setLeaveStatement("Your applying " + selectedText + " for " + (diffInDays + 1) + " day(s)");

    };

    const funSaveChildData = async () => {

        const d1 = new Date(startDate);

        const d2 = new Date(endDate);

        const diffInMs = Math.abs(d2 - d1);

        // Convert milliseconds to days
        const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));

        const employeeID = selectedEmployee;

        const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertLeaveDetailsValidation}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              "EmpCode": employeeID,        
              "LeaveID": Number(leaveType),
              "FromDate": startDate,
              "ToDate": endDate,
              "IsHalfDay":halfDayType !=='' ? true : false,
              "HalfDayType":halfDayType,
              //(diffInDays + 1) - (halfDayType !== 0 ? 0.5 : 0),
              "Reason": reason,        
              "ActionUser":globalValue
      
            }),
          });

        if (!response.ok) {
            throw new Error("Failed to submit form");
        }

        const result = await response.json();
        //console.log("Success:", result.results);
        toast.success(result.results);
        //navigate("/LeavesView");


    }



    // Submit button click event
    const handleSubmit = (e) => {
        e.preventDefault();

        if (funValidations()) {

            funSaveChildData();

        };


    }

    const navigate = useNavigate();

    const handleClose = () => {
        navigate("/"); // Redirect to the NewComponent
    };

    const [options, setOptions] = useState([]);
    const [items, setItems] = useState([]);

    const empID = globalValue;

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
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getSalutation}`);
                const data = await response.json();
                setOptions(data[0].empleaves); // Store the fetched data in state
            } catch (error) {
                console.error('Error fetching data:', error);
            }

        };

        fetchData();
    }, []);

    const fetchEmployees = async (inputValue) => {
        if (inputValue.length < 2) return; // Avoid unnecessary API calls
        setLoading(true);
        setOption([]);
        const keyValue = inputValue;
        const actionUser = globalValue;
        const dirFlag = "D";

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeAutoComplete}/${keyValue}/${actionUser}/${dirFlag}`
                
            );
            const data = await response.json();

            if (Array.isArray(data)) {
                setOption(data); // Store full objects for better control
            } else {
                console.error("Unexpected response format:", data);
                setOption([]);
            }
        } catch (error) {
            console.error("Error fetching employees:", error);
            setOption([]);
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="container form-container topbar_margin">
            <h6 className="mb-4">LEAVE APPLICATION FORM</h6>


            {/* Form */}
            <form>
                <div className="row mb-3">
                    <label htmlFor="employee" className="col-sm-2 col-form-label">Employee</label>
                    <div className="col-sm-8">
                        <Autocomplete
                            sx={{ width: 500 }}
                            options={option}  // Pass full objects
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
                    <label htmlFor="leaveType" className="col-sm-2 col-form-label">
                        Leave Type
                    </label>
                    <div className="col-sm-8">
                        <select ref={leaveTypeRef}
                            className="form-select mandatory"
                            id="leaveType"
                            value={leaveType}
                            onChange={(e) => {
                                setLeaveType(e.target.value);
                                setSelectedText(e.target.selectedOptions[0].label);
                            }}

                        > <option value="" disabled>
                                Select Leave Type
                            </option>{options.map((option) => (
                                <option key={option.lcode} value={option.lcode}>
                                    {option.lname}
                                </option>
                            ))}


                        </select>
                    </div>
                </div>

                <div className="row mb-3">
                    <label htmlFor="startDate" className="col-sm-2 col-form-label">
                        Start Date
                    </label>
                    <div className="col-sm-8">
                        <input
                            type="date"
                            ref={fromDateRef}
                            className="form-control mandatory"
                            id="startDate"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}

                        />
                    </div>
                </div>
                {
                    leaveStatement && (
                        <div className="d-flex justify-content-end">
                            <ul className="nav nav-pills" role="tablist">
                                <li className="nav-item">
                                    <a
                                        className={`nav-link ${halfDayValue === 0 ? 'active' : ''}`}
                                        href="#"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleHalfDayType(0, "F");
                                        }}
                                    >
                                        1st Half
                                    </a>
                                </li>
                                <li className="nav-item">
                                    <a
                                        className={`nav-link ${halfDayValue === 1 ? 'active' : ''}`}
                                        href="#"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleHalfDayType(1, "S");
                                        }}
                                    >
                                        2nd Half
                                    </a>
                                </li>
                            </ul>
                        </div>
                    )}

                <div className="row mb-3">
                    <label htmlFor="endDate" className="col-sm-2 col-form-label">
                        End Date
                    </label>
                    <div className="col-sm-8">
                        <input
                            type="date"
                            ref={toDateRef}
                            className="form-control mandatory"
                            id="endDate"
                            value={endDate}
                            onChange={(e) => { updateLeaveStatement(e) }}

                        />
                    </div>
                </div>

                <div className="row mb-3">
                    <label htmlFor="reason" className="col-sm-2 col-form-label">
                        Reason for Leave
                    </label>
                    <div className="col-sm-8">
                        <textarea
                            className="form-control mandatory"
                            ref={remarksRef}
                            id="reason"
                            rows="4"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Enter the reason for your leave"

                        ></textarea>
                    </div>
                </div>

                <div className="row mb-3">
                    <label className="col-sm-2 col-form-label"></label>
                    <div className="col-sm-8">
                        <label class="">{leaveStatement}</label>
                    </div>
                </div>


                <div className="text-center">
                    <button
                        type="button"
                        className="btn btn-secondary btn_color"
                        onClick={() => {
                            setLeaveType("");
                            setStartDate("");
                            setEndDate("");
                            setReason("");
                            handleClose();
                        }}
                    >
                        Close
                    </button>
                    <button type="button" className="btn btn-primary mx-2 on btn_color" onClick={handleSubmit}>
                        Submit
                    </button>
                </div>
            </form >

            <ToastContainer />


        </div >
    );
};


export default AllRequestLeave;
