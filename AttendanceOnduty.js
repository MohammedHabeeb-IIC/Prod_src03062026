import React, { useState, useEffect, useRef, useMemo } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "flatpickr/dist/flatpickr.min.css";
import flatpickr from "flatpickr";
import { ToastContainer, toast } from "react-toastify";
import { FaMinus } from 'react-icons/fa';
import './AttendanceOnduty.css';
import config from "./config";
import { useGlobal } from "./GlobalContext";
import { useNavigate, useLocation } from "react-router-dom";
import { logData } from "./logdata";

const OnDutyApplicationForm = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const location = useLocation();
    const selectedDate = location.state?.selectedDate;
    const { globalValue, setGlobalValue } = useGlobal();
    const [selectionType, setApplyType] = useState("single");
    const [odTypes, setOdTypes] = useState([]);
    const [odType, setOdType] = useState("");
    const [odTypeName, setOdTypeName] = useState("");
    const [date, setDate] = useState(selectedDate);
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
    const [validationMessage, setValidationMessage] = useState("");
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
    const [workFlowData, setWorkFlowData] = useState([]);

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
        const fetchWorkFlowData = async () => {
            const requestData = {
                flowid: 4,
                empcode: globalValue,

            };

            //console.log("requestData", requestData);

            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetFlowForEmployee}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(requestData)
                });

                const results = await response.json();
                console.log(results);
                //Last row Update with HRTEAM
                if (
                    results.length > 0 &&
                    results[results.length - 1].IsFlowMissing === " Manikyamba Devarakonda"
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
                    results[results.length - 2].IsFlowMissing === " Manikyamba Devarakonda"
                ) {
                    results[results.length - 2] = {
                        ...results[results.length - 2],
                        IsFlowMissing: "HRTEAM",
                        Flow: "HRTEAM"
                    };
                }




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
        handleShiftInOut(date);
        const fetchOdTypes = async () => {
            try {
                const empID = globalValue;
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.EmpODTypeLoad}/${empID}`);

                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }

                const data = await response.json();
                //("API Response:", data); // Debugging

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
    }, []);

    const handleShiftInOut = async (odDate) => {
        setDate(odDate);
        setShiftInOut("");
        setValidationMessage("");
        const empCode = globalValue; // Hardcoded; update as needed
        const baseUrl = `${config.apiBaseUrl}${config.endpoints.GetEMPLOYEE_ATTENDANCE_DETAILSDataset}`;

        const params = new URLSearchParams({
            empCode,
            date: odDate,
            ACTIONUSER: empCode,
            REQUEST_TYPE: "OD",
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
            // console.log("Fetched Data:", responseData);

            const attendanceDetails = responseData?.[0]?.employeeAttendanceDetails || [];
            //  console.log("Extracted Attendance Details:", attendanceDetails);

            if (attendanceDetails.length > 0) {
                const firstEntry = attendanceDetails[0]; // Get the first object from the array
                const shiftValue = `Shift - ${firstEntry.shftcode_1}, 
                Check-in - ${firstEntry.timein}, 
                Check-out - ${firstEntry.timeout}`;
                setShiftInOut(shiftValue);
                setFromDate(odDate);
                setToDate(odDate);
                if (firstEntry.timein === "--:--") { setFromTime(firstEntry.shift_strt_time); } else { setFromTime(firstEntry.timein); }
                if (firstEntry.timeout === "--:--") { setToTime(firstEntry.shift_end_time); } else { setToTime(firstEntry.timeout); }
                //setToTime(firstEntry.timeout);
                //setFromTime(firstEntry.timein);
                return shiftValue;

            } else {
                return "";
                console.log("No attendance details found for the selected date.");
            }


        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const handleMultiShiftInOut = async (odDate) => {
        setShiftInOut("");
        setValidationMessage("");

        const empCode = globalValue; // Hardcoded; update as needed
        const baseUrl = `${config.apiBaseUrl}${config.endpoints.GetEMPLOYEE_ATTENDANCE_DETAILSDataset}`;

        const params = new URLSearchParams({
            empCode,
            date: odDate,
            ACTIONUSER: empCode,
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

            const responseData = await response.json();
            //console.log("Fetched Data:", responseData);

            const attendanceDetails = responseData?.[0]?.employeeAttendanceDetails || [];

            if (attendanceDetails.length > 0) {
                const firstEntry = attendanceDetails[0];
                const shiftValue = `Shift - ${firstEntry.shftcode_1}, 
                Check-in - ${firstEntry.timein}, 
                Check-out - ${firstEntry.timeout}`;

                setShiftInOut(shiftValue);
                //setMultipleFromDate(odDate);
                //setMultipleToDate(odDate);
                if (firstEntry.timein === "--:--") { setFromTime(firstEntry.shift_strt_time); } else { setFromTime(firstEntry.timein); }
                if (firstEntry.timeout === "--:--") { setToTime(firstEntry.shift_end_time); } else { setToTime(firstEntry.timeout); }
                //setToTime(firstEntry.timeout);
                //setFromTime(firstEntry.timein);

                return {
                    shiftValue,
                    fromTime: firstEntry.timein === "--:--" ? firstEntry.shift_strt_time : firstEntry.timein,
                    toTime: firstEntry.timeout === "--:--" ? firstEntry.shift_end_time : firstEntry.timeout,
                };
            } else {
                //  console.log("No attendance details found for the selected date.");
                return { shiftValue: "", fromTime: "", toTime: "" };
            }
        } catch (error) {
            console.error("Error fetching data:", error);
            return { shiftValue: "", fromTime: "", toTime: "" };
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
        setShiftInOut("");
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

    const validatemultipe = () => {
        const todayDate = new Date().toISOString().split("T")[0]; // Get today's date
        if (!odType) {
            toast.error("Please select an OD type.");
            if (workFromHomeRef?.current)
                //workFromHomeRef.current.focus();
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

        if (!multipleRemarks) {
            toast.error("Please enter remarks.");
            if (multipleRemarksRef?.current) //multipleRemarksRef.current.focus();
                return false;

        }
        return true;
    };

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


        return true; // Validation passed
    };

    const handleProceed = async (event) => {
        event.preventDefault(); // Prevent form submission and page reload
        setDropdowns([]); // Clear existing dropdowns
        const bVal = validatemultipe();

        if (bVal) {
            if (multipleFromDate && multipleToDate) {
                const diffInDays = calculateDateRange(multipleFromDate, multipleToDate);
                const newDropdowns = [];

                for (let i = 0; i <= diffInDays; i++) {
                    const currentDate = new Date(multipleFromDate);
                    currentDate.setDate(currentDate.getDate() + i);
                    const formattedDate = currentDate.toISOString().split("T")[0];

                    try {
                        // Fetch attendance details for this date
                        const shiftDetails = await handleMultiShiftInOut(formattedDate);

                        newDropdowns.push({
                            id: i, // Unique ID
                            date: formattedDate,
                            fromTime: shiftDetails?.fromTime || "", // Use fetched data if available
                            toTime: shiftDetails?.toTime || "",
                            fromDate: formattedDate,
                            toDate: formattedDate,
                            remarks: multipleRemarks,
                        });
                    } catch (error) {
                        console.error(`Error fetching shift details for ${formattedDate}:`, error);
                        newDropdowns.push({
                            id: i,
                            date: formattedDate,
                            fromTime: "",
                            toTime: "",
                            fromDate: formattedDate,
                            toDate: formattedDate,
                            remarks: multipleRemarks,
                        });
                    }
                }

                setDropdowns(newDropdowns);
                //console.log("newDropdowns", newDropdowns);
            }
        }
    };


    const formatDateTime = (date, time) => {
        return `${date}T${time}:00`; // ✅ Converts to "2025-01-15T09:30:00"
    };

    const ODRequestValidation = async (e) => {
        const f = {   // Wrap in an array
            Requestdt: date,
            fromdt: formatDateTime(fromDate, fromTime),
            todt: formatDateTime(toDate, toTime),
            empcode: globalValue,
            od_type: parseInt(odType),
            msg_here: "",
            policyid: 2,
            source: "E",
        };
        //console.log(f);
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertODRequestValidation}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(
                    {   // Wrap in an array
                        Requestdt: date,
                        fromdt: formatDateTime(fromDate, fromTime),
                        todt: formatDateTime(toDate, toTime),
                        empcode: globalValue,
                        od_type: parseInt(odType),
                        policyid: 2,
                        source: "E",
                    }
                )
            });

            const data = await response.json(); // Properly awaiting the response
            setValidationMessage(data.results);
            return data.results;

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
        }
    };

    const escapeXml = (str) => {
        if (typeof str !== 'string') return str;
        return str
            .replace(/&/g, '&amp;')  // Escape '&' to '&amp;'
            .replace(/</g, '&lt;')   // Escape '<' to '&lt;'
            .replace(/>/g, '&gt;')   // Escape '>' to '&gt;'
            .replace(/'/g, '&apos;') // Escape "'" to '&apos;'
            .replace(/"/g, '&quot;'); // Escape '"' to '&quot;'
    };


    const handleSubmit = async (e) => {

//logs data
const startTime = Date.now();
        const strdate = new Date(startTime);
        strdate.setHours(strdate.getHours() + 5);  // Add 5 hours
        strdate.setMinutes(strdate.getMinutes() + 30);  // Add 30 minutes
        const startdate = strdate.toISOString().slice(0, 19).replace('T', ' ');        
       let logactionstatus="";let logremarks="";
//logs data end

        e.preventDefault();
        setIsSubmitting(true);
        setValidationMessage("");
        const bVal = validateForm();

        if (bVal) {
            const dropdowns = [{
                id: 1,
                date,
                fromDate,
                toDate,
                fromTime,
                toTime,
                remarks
            }];

            const buildXmlData = (dropdowns) => {
                const xmlRows = dropdowns.map((item) => `
              <Table1>
                <XML_ID>${item.id}</XML_ID>
                <REQESTDATE>${item.date}</REQESTDATE>
                <FROMDATE>${item.fromDate} ${item.fromTime}</FROMDATE>
                <TODATE>${item.toDate} ${item.toTime}</TODATE>
                <FROMTIME>${item.fromTime}</FROMTIME>
                <TOTIME>${item.toTime}</TOTIME>
                <REASON>${escapeXml(item.remarks)}</REASON>
                <OT_TYPE>${parseInt(odType) || 0}</OT_TYPE>
              </Table1>
            `).join('');

                return `<NewDataSet>${xmlRows}</NewDataSet>`;
            };

            const requestData = {
                xmldata: buildXmlData(dropdowns),
                empcode: globalValue,
                newapprover: "",
                actionuser: globalValue,
                requestmode: "W",
                requestsource: "E"
            };

            //console.log("requestData", requestData);

            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SaveODRequest}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(requestData)
                });

                const results = await response.json();
                //  console.log("API Results", results);

                if (response.ok) {
                    const result = results.find(r => r.XML_ID === "1" || r.XML_ID === 1);
                    if (result) {
                        if (result.STATUS === "1") {
                            toast.success(result.RESULT || "OD request submitted successfully");
                            setOdType("");
                            setDate("");
                            setFromDate("");
                            setFromTime("");
                            setToDate("");
                            setToTime("");
                            setRemarks("");
                            setMultipleFromDate("");
                            setMultipleToDate("");
                            setShiftInOut("");
                              logremarks="OD request submitted successfully";
                                logactionstatus="Success";
                        } else if (result.STATUS === "0") {
                            setValidationMessage(result.RESULT || "Validation failed");
                        } else {
                            toast.warn("Unexpected status received.");
                        }
                    } else {
                        toast.error("No matching result returned from server.");
                    }
                } else {
                    toast.error(`Submission failed: ${response.statusText}`);
                      logremarks="Submission failed.";
                        logactionstatus="Failed";
                }

            } catch (error) {
                console.error("Error:", error);
                toast.error("An error occurred while submitting the request.");
                  logremarks="An error occurred while submitting the request.";
                        logactionstatus="Failed";
            }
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
        const requestData = {
            page_name: pageName,
            page_url: pageUrl,
            sys_name:window.location.host,
            action_method: "SaveODRequest",
            action_status: logactionstatus,
            action_start: startdate,
            action_end: enddate,
            remarks:logremarks,
            created_by: globalValue,
        };

        console.log(requestData);
        logData(requestData);
    //logs tracking end

       
        setIsSubmitting(false);
    };



    const handleMultipleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const bVal = validatemultipe();

        if (bVal) {
            // Reset validation messages
            let updatedDropdowns = dropdowns.map(dropdown => ({
                ...dropdown,
                validationMessage: ""
            }));

            const buildXmlData = (dropdowns) => {
                const xmlRows = dropdowns.map((item) => `
              <Table1>
                <XML_ID>${item.id}</XML_ID>
                <REQESTDATE>${item.date}</REQESTDATE>
                <FROMDATE>${item.fromDate} ${item.fromTime}</FROMDATE>
                <TODATE>${item.toDate} ${item.toTime}</TODATE>
                <FROMTIME>${item.fromTime}</FROMTIME>
                <TOTIME>${item.toTime}</TOTIME>
                <REASON>${escapeXml(item.remarks)}</REASON>
                <OT_TYPE>${parseInt(odType)}</OT_TYPE>
              </Table1>
            `).join('');

                return `<NewDataSet>${xmlRows}</NewDataSet>`;
            };

            const requestData = {
                xmldata: buildXmlData(dropdowns),
                empcode: globalValue,
                newapprover: "",
                actionuser: globalValue,
                requestmode: "W",
                requestsource: "E"
            };

            console.log("requestData", requestData);

            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SaveODRequest}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(requestData)
                });

                const results = await response.json();
                // console.log(results);

                updatedDropdowns = updatedDropdowns.map(dropdown => {
                    const result = results.find(r => Number(r.XML_ID) === dropdown.id);
                    if (result && result.STATUS === "0") {
                        return {
                            ...dropdown,
                            validationMessage: result.RESULT
                        };
                    }
                    return dropdown;
                });

                setDropdowns(updatedDropdowns);

                // Check if there are any validation errors
                const hasError = updatedDropdowns.some(d => d.validationMessage);
                console.log("Has error", hasError);
                if (!hasError) {
                    // No errors, clear form
                    setDropdowns([]);
                    setOdType("");
                    setDate("");
                    setFromDate("");
                    setFromTime("");
                    setToDate("");
                    setToTime("");
                    setRemarks("");
                    setMultipleFromDate("");
                    setMultipleToDate("");
                    toast.success("Request submitted successfully!");
                }

            } catch (error) {
                toast.error("An error occurred while submitting the request.");
                console.error("Error:", error);
            }
        }
        setIsSubmitting(false);
    };


    const handleDateChange = (e) => {
        const newDate = e.target.value;
        handleShiftInOut(newDate); // Call the function with the selected date
    };

    const handleValidation = (requestDate) => {
        return requestDate;
    };

    const navigate = useNavigate();

    const handleClose = () => {

        navigate("/AttendanceView");
    };




    return (

        <>
            <div className="container form-container topbar_margin">
                <div className="form-container">
                    <h4 class="text-primary mb-3 text_color" style={{ textDecoration: "underline", color: "red" }} >Attendance </h4>
                    <h6 class="mb-3">ON DUTY APPLICATION FORM</h6>

                    <p style={{ fontWeight: 500 }}>Request Flow</p>
                    <div class="row">
                        {/* <div class="col-sm-9">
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


                    <div className="row">
                        <div className="col-12 d-flex justify-content-end gap-3 mt-2">
                            <button
                                className={`btn btn-outline-primary btn_color ${selectionType === "single" ? "active" : ""}`}
                                onClick={() => handleOdTypeChange({ target: { value: "single" } })}
                            >
                                Single
                            </button>
                            <button
                                className={`btn btn-outline-primary btn_color ${selectionType === "multiple" ? "active" : ""}`}
                                onClick={() => handleOdTypeChange({ target: { value: "multiple" } })}
                            >
                                Multiple
                            </button>
                        </div>
                    </div>

                </div>
                {selectionType === "single" && (
                    <>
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
                                    <span style={{
                                        color: validationMessage ? "red" : "black", // Red for validationMessage, black otherwise
                                        fontSize: "10px",
                                        width: "140px",
                                        minHeight: "14px", // Ensures space is reserved
                                        display: "block", // Prevents layout shifts
                                        wordWrap: "break-word",
                                        whiteSpace: "normal",
                                    }}>
                                        {validationMessage ? validationMessage : shiftInOut || <span>&nbsp;</span>}
                                    </span>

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
                        <div className="form-footer mt-3 text-end">
                            <button className="btn btn-secondary me-2 btn_color" onClick={handleClose}>Close</button>
                            <button className="btn btn-primary btn_color" onClick={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? "Submitting..." : "Submit"}
                            </button>
                        </div>
                    </>
                )}
                {selectionType === "multiple" && (
                    <>
                        <div id="div2" class="mt-3 p-3 ">
                            <div class="col-sm-12">
                                <p>
                                    <small style={{ fontSize: "13px" }}>
                                        Note: Coloured grid indicates that Holidays/Week offs have been selected. In case you apply OD on Holidays/Week offs, then Comp off/Overtime will be generated as per your policy.
                                        <br />
                                        To exclude Holidays/Weekoffs from the list, click on (-) button at the end of the row.
                                    </small>
                                </p>
                            </div>

                            <div class="row g-5 align-items-top">
                                <div class="col-auto">
                                    <select
                                        ref={workFromHomeRef}
                                        className="form-select mandatory"
                                        value={odType}
                                        onChange={(e) => {
                                            setOdType(e.target.value);
                                            setOdTypeName(e.target.options[e.target.selectedIndex].text);
                                        }}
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
                                        ref={multipleFromDateRef}
                                        type="date"
                                        className="form-control mandatory"
                                        value={multipleFromDate}
                                        onChange={(e) => {
                                            const newFromDate = e.target.value;
                                            setMultipleFromDate(newFromDate);

                                            if (multipleToDate && new Date(multipleToDate) < new Date(newFromDate)) {
                                                toast.error('"From Date" should be less than or equal to "To Date"');
                                                setMultipleFromDate("");
                                            }
                                        }}
                                    />
                                </div>
                                <div className="col-auto">
                                    <input
                                        ref={multipleToDateRef}
                                        type="date"
                                        className="form-control mandatory"
                                        value={multipleToDate}
                                        onChange={(e) => {
                                            const newToDate = e.target.value;
                                            setMultipleToDate(newToDate);

                                            if (multipleFromDate && new Date(newToDate) < new Date(multipleFromDate)) {
                                                toast.error('"To Date" cannot be earlier than "From Date"');
                                                setMultipleToDate("");
                                            }
                                        }}
                                    />
                                </div>
                                <div className="col-auto">
                                    <input
                                        ref={multipleRemarksRef}
                                        type="text"
                                        className="form-control mandatory"
                                        placeholder="Enter remarks"
                                        value={multipleRemarks}
                                        onChange={(e) => setMultipleRemarks(e.target.value)}
                                    />
                                </div>
                                <div className="col-auto">
                                    <button className="btn btn-primary btn_color" onClick={handleProceed}>
                                        Proceed
                                    </button>

                                </div>
                            </div>
                        </div>
                        <div className="row g-3 align-items-top mt-4">
                            {dropdowns.length > 0 && (
                                <>
                                    {dropdowns.map((dropdown, index) => {
                                        //const msgShiftInOut = useMemo(() => handleShiftInOut(dropdown.date), [dropdown.date]);
                                        return (
                                            <form key={dropdown.id} className="row gx-3 align-items-top mt-4">
                                                <div className="col-auto">
                                                    <label >{odTypeName}</label>
                                                </div>

                                                <div className="col-auto">
                                                    <input
                                                        type="date"
                                                        className="form-control mandatory"
                                                        value={dropdown.date}
                                                        onChange={(e) => {
                                                            handleMultiShiftInOut(e.target.value, index); // Call to update shiftInOut based on date
                                                        }}
                                                    />

                                                    <span style={{
                                                        color: dropdown.validationMessage ? "red" : "black",
                                                        fontSize: "10px",
                                                        width: "140px",
                                                        minHeight: "14px",
                                                        display: "block",
                                                        wordWrap: "break-word",
                                                        whiteSpace: "normal",
                                                    }}>
                                                        {dropdown.validationMessage ? dropdown.validationMessage : shiftInOut || <span>&nbsp;</span>}
                                                    </span>
                                                    {/*validationMsg && (
                                                <span style={{
                                                    color: "red", fontSize: "10px",
                                                    width: "140px",
                                                    minHeight: "14px", // Ensures space is reserved
                                                    display: "block", // Prevents layout shifts
                                                    wordWrap: "break-word",
                                                    whiteSpace: "normal",
                                                }}>
                                                    {validationMsg}
                                                </span>
                                            )*/}

                                                </div>
                                                <div className="col-auto">
                                                    <input
                                                        type="date"
                                                        className="form-control mandatory"
                                                        value={dropdown.fromDate}
                                                        style={{ width: "140px" }}
                                                        onChange={(e) =>
                                                            handleDropdownChange(index, "fromDate", e.target.value)
                                                        }
                                                    />
                                                </div>
                                                <div className="col-auto">
                                                    <input
                                                        type="time"
                                                        className="form-control mandatory"
                                                        value={dropdown.fromTime}
                                                        style={{ width: "100px" }}
                                                        onChange={(e) =>
                                                            handleDropdownChange(index, "fromTime", e.target.value)
                                                        }
                                                    />
                                                </div>
                                                <div className="col-auto">
                                                    <input
                                                        type="date"
                                                        className="form-control mandatory"
                                                        value={dropdown.toDate}
                                                        style={{ width: "140px" }}
                                                        onChange={(e) =>
                                                            handleDropdownChange(index, "toDate", e.target.value)
                                                        }
                                                    />
                                                </div>
                                                <div className="col-auto">
                                                    <input
                                                        type="time"
                                                        className="form-control mandatory"
                                                        value={dropdown.toTime}
                                                        style={{ width: "100px" }}
                                                        onChange={(e) =>
                                                            handleDropdownChange(index, "toTime", e.target.value)
                                                        }
                                                    />
                                                </div>
                                                <div className="col-auto">
                                                    <input
                                                        type="text"
                                                        className="form-control mandatory"
                                                        placeholder="Remarks"
                                                        value={dropdown.remarks}
                                                        onChange={(e) =>
                                                            handleDropdownChange(index, "remarks", e.target.value)
                                                        }
                                                    />
                                                </div>
                                                <div className="col-auto">
                                                    <button
                                                        className="fa fa-minus-square Icon_link clsRemoveBtn"
                                                        style={{ backgroundColor: "white", border: "1px solid #ccc", padding: "5px" }}
                                                        onClick={() => handleDelete(dropdown.id)}
                                                    >
                                                    </button>

                                                </div>
                                            </form>
                                        );
                                    })}
                                    <div className="form-footer mt-4 text-end">
                                        <button className="btn btn-secondary me-2 btn_color" onClick={handleClose}>Close</button>

                                        <button className="btn btn-primary btn_color" onClick={handleMultipleSubmit} disabled={isSubmitting}>
                                        {isSubmitting ? "Submitting..." : "Submit"}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </>
                )}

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
export default OnDutyApplicationForm;
