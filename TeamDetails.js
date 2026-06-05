
import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx"; // For Excel export
import DataTable from "react-data-table-component";
import config from "./config";
import axios from "axios";
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip, Modal, Dropdown, Table, Accordion } from "react-bootstrap";
import { useGlobal, useSelectedEmployee } from "./GlobalContext";
import { ToastContainer, toast } from "react-toastify";
import { useAuth } from "./AuthContext";
import { useNavigate, Link } from "react-router-dom";

const TeamDetails = () => {


    const [key, setKey] = useState('attendance_details');

    const [monthid, setMonthID] = useState(3);
    const [yearid, setYearID] = useState(2025);
    const { globalValue, setGlobalValue } = useGlobal();
    const [attendanceData1, setAttendanceData1] = useState([]);
    const [attendanceData2, setAttendanceData2] = useState([]);
    const [selectedEmployeeCode, setSelectedEmployeeCode] = useSelectedEmployee();

    const currentDate = new Date();
    const currentMonth = (currentDate.getMonth() + 1).toString(); // getMonth() is 0-based, so add 1
    const currentYear = currentDate.getFullYear().toString();

    // Initialize state with dynamic values
    const [formData, setFormData] = useState({
        startMonth: currentMonth,
        endYear: currentYear,
    });






    const tableRows = Array(7).fill(
        <tr>
            <td>1/12/2024</td>
            <td>Reason</td>
            <td>5/12/2024</td>
            <td>Request In</td>
            <td>Request Out</td>
            <td>1/12/2024</td>
            <td>Status</td>
            <td>Remarks</td>
            <td>History</td>
        </tr>
    );

    const modalcolumns2 = [
        { name: "Date", selector: row => row.attendanceDate, sortable: true },
        { name: "Time In", selector: row => row.inTime, sortable: true },
        { name: "Time Out", selector: row => row.outTime, sortable: true },
        { name: "Working Hours", selector: row => row.workingHour, sortable: true },
        { name: "Shift", selector: row => row.shift, sortable: true },
        { name: "Shift Start Time", selector: row => row.shiftStartTime, sortable: true },
        { name: "Shift End Time", selector: row => row.shiftEndTime, sortable: true },
        { name: "Work Schedule", selector: row => row.workSchedule, sortable: true },
        { name: "1st Half", selector: row => row.firstHalf, sortable: true },
        { name: "2nd Half", selector: row => row.secondHalf, sortable: true },
        { name: "Status", selector: row => row.status, sortable: true },
    ];

    const modalcolumns1 = [
        { name: "Present days", selector: row => row.presentDays },
        { name: "Leaves availed", selector: row => row.leave },
        { name: "Weekly off", selector: row => row.weekOff },
        { name: "Holidays", selector: row => row.holidays },
        { name: "Absent", selector: row => row.absent },
        { name: "Paid days", selector: row => row.paidDays },
        { name: "Total working hours", selector: row => row.workingHours },

    ];
    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prevState) => ({
            ...prevState,
            [name]: value, // Update only the changed field
        }));
    };

    const fetchAttendanceData = async () => {
        try {
            //console.log(selectedEmployeeCode);
            const empCode = selectedEmployeeCode;
            const month = formData.startMonth;
            const year = formData.endYear;

            const response = await axios.get(
                `${config.apiBaseUrl}${config.endpoints.GetAttendanceProcessTotalWorkingHours}/${empCode}/${month}/${year}`
            );
            //console.log(response.data);
            setAttendanceData1(response.data);

            const response1 = await axios.get(
                `${config.apiBaseUrl}${config.endpoints.GetAttendanceProcessEmpInOutDetails}/${empCode}`,
                {
                    params: {
                        MM: month,
                        YY: year,
                        ATTDATE: ''
                    }
                }
            );
            setAttendanceData2(response1.data);
        } catch (error) {
            console.error('Error fetching attendance data:', error);
        }
    };

    useEffect(() => {
        fetchAttendanceData();

    }, []);


    const customTableStyles = {
        table: {
            style: {
                width: "100%", // Ensures full width
                minWidth: "800px", // Ensures the table doesn't get too narrow
            },
        },
        headRow: {
            style: {
                fontSize: "12px",
                fontWeight: "bold",
                backgroundColor: "#f8f9fa",
            },
        },
        rows: {
            style: {
                fontSize: "12px",
                padding: "12px",
            },
        },
    };
    //Leave
    const [leavepolicyData, setleavepolicyData] = useState([]);
    const [lapsedleaveData, setlapsedleaveData] = useState([]);
    const [leaveType, setLeaveType] = useState("");
    const [leaveFromDate, setFromDate] = useState("");
    const [leaveToDate, setToDate] = useState("");

    const [loading, setLoading] = useState(true);
    const [leavedata, setLeaveData] = useState([]); // Stores API data

    const [workdata, setWorkData] = useState([]);
    const [leaveselectedItem, setLeaveSelectedItem] = useState(null);
    const [headers, setHeaders] = useState([]);

    const fetchlapsedleaveData = async () => {
        try {

            const empcode = selectedEmployeeCode;

            const response = await axios.get(
                `${config.apiBaseUrl}${config.endpoints.GetLapsedLeaveData}/${empcode}`
            );

            if (response.data && response.data.message) {
                // If message is present, handle it gracefully
                setlapsedleaveData([{ message: response.data.message }]);
            } else {
                // If valid data is present, set the data
                setlapsedleaveData(response.data);
            }



        } catch (error) {
            console.error('Error fetching attendance data:', error);
        }
    };

    const fetchleavepolicyData = async () => {
        try {

            const empcode = selectedEmployeeCode;


            const response1 = await axios.get(
                `${config.apiBaseUrl}${config.endpoints.GetLeavePolicyData}/${empcode}`
            );
            //console.log(response.data);
            setleavepolicyData(response1.data);


        } catch (error) {
            console.error('Error fetching attendance data:', error);
        }
    };

    const leavepolicycolumns = [
        { name: "Leave Type", selector: (row) => row.Leave, sortable: true, wrap: true, },
        { name: "Balance", selector: (row) => row.Balance, sortable: true, wrap: true, },
        { name: <div>Maximum Leave <br />Request Per Month</div>, selector: (row) => row.MaxMonthlyRequestCount, sortable: true, wrap: true, },
        { name: <div>Club Weekly <br />Off</div>, selector: (row) => row.ClubWeeklyOff, sortable: true, wrap: true, },
        { name: "Club Holiday", selector: (row) => row.ClubHoliday, sortable: true, wrap: true, },
        { name: <div>Document <br />Required Days</div>, selector: (row) => row.DocumentRequiredDays, sortable: true, wrap: true, },
        { name: "Allow Negative", selector: (row) => row.AllowNegative, sortable: true, wrap: true, },


    ];

    const lapsedleavecolumns = [
        { name: "Leave Type", selector: (row) => row.LeaveType, sortable: true, wrap: true, },
        { name: "Year", selector: (row) => row.Year, sortable: true, wrap: true, },
        { name: "Lapse Leave", selector: (row) => row.LapsLeave, sortable: true, wrap: true, },


    ];

    const toTitleCase = (str) => {
        const result = str.replace(/([A-Z])/g, ' $1');
        return result.charAt(0).toUpperCase() + result.slice(1);
    };

    const [filters, setFilters] = useState({
        fromDate: "",
        toDate: "",
        status: ""
    });

    const handleLeaveInputChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({
            ...prev,
            [name]: value
        }));

    };
    // Fetch Data from API
    useEffect(() => {
        funLoadData();
        fetchleavepolicyData();
        fetchlapsedleaveData();

    }, []);

    const handleGo = async (e) => {
        e.preventDefault();
        funLoadData();
    };

    const funLoadData = () => {
        const employeeID = selectedEmployeeCode;
        const fromDate = filters.fromDate === "" ? "null" : filters.fromDate;
        const toDate = filters.toDate === "" ? "null" : filters.toDate;
        const status = filters.status === "" ? "null" : filters.status;
        //console.log(status);
        axios
            .get(`${config.apiBaseUrl}${config.endpoints.GetLeaveDetailsEmp}/${employeeID}/${fromDate}/${toDate}/${status}`)
            .then((response) => {
                setLeaveData(response.data);
            })
            .catch((error) => {
                console.error("Error fetching data:", error);
            });
    };

    const cancelLeaveRequest = async (item) => {
        //console.log(item);


        const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateLeaveCancellationDetails}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                LeaveID: Number(item.requestId),
                Remark: "Testing",
                LeaveAll: "Y",
                LeaveDate: "1",
                ActionUser: selectedEmployeeCode
            }),
        });

        if (!response.ok) {
            throw new Error("Failed to submit form");
        }
        toast.success("Leave cancellation success.");
        funLoadData();


    }

    // Function to close the popup
    const closePopup = () => {
        setLeaveSelectedItem(null);
    };



    const leavecolumns = [
        { name: "Leave Type", selector: (row) => `${row.leaveName} [${row.leaveCode}]`, sortable: true, width: "150px", wordBreak: "break-word" },
        { name: "From", selector: (row) => row.fromDate, sortable: true, width: "150px" },
        { name: "To", selector: (row) => row.toDate, sortable: true, width: "150px" },
        { name: "Leave Days", selector: (row) => row.noofDays, sortable: true, width: "150px" },
        { name: "Status", selector: (row) => row.status, sortable: true, width: "150px" },
        { name: "Request Date", selector: (row) => row.requestDate, sortable: true, width: "150px" },
        { name: "Reason", selector: (row) => row.reason, sortable: true, width: "150px" },
        {
            name: "Cancel Leave", selector: (row) => (
                <a
                    href="#"
                    onClick={(e) => {
                        e.preventDefault();
                        cancelLeaveRequest(row);
                    }}
                >
                    Cancel Leave
                </a>
            ), sortable: true, width: "150px"
        },
        {
            name: "View Actions", selector: (row) => (
                <a
                    href="#"
                    onClick={(e) => {
                        e.preventDefault();
                        openleavePopup(row);
                    }}
                >
                    View
                </a>
            ), sortable: true, width: "150px"
        },
        { name: "Attachment", selector: (row) => row.attachment, sortable: true, width: "150px" },
    ];

    const openleavePopup = (item) => {
        setLeaveSelectedItem(item);

        //const employeeID = selectedEmployeeCode;
        const actionuser = selectedEmployeeCode;
        const requestid = Number(item.requestId);
        const flowmasterid = 1;


        axios
            .get(`${config.apiBaseUrl}${config.endpoints.GetRequestStatus}/${requestid}/${flowmasterid}/${actionuser}`) // Replace with your API endpoint
            .then((response) => {
                setWorkData(response.data); // Store response data
                //setFilteredData(response.data); // Initially, filtered data = all data
                setHeaders(((response.data)[0]) ? Object.keys((response.data)[0]) : []);

                //console.log(response);
            })
            .catch((error) => {
                console.error("Error fetching data:", error);
                //setLoading(false);
            });





    };

    //OnDuty
    const [items, setItems] = useState([]);
    const [updateColumnsTrigger, setUpdateColumnsTrigger] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [columns, setColumns] = useState([]);
    const [tableData, setTableData] = useState([]);
    const [odType, setOdType] = useState("");
    const [statusType, setStatusType] = useState("");
    const [approvalStatus, setApprovalStatus] = useState([]);
    const [onDutyfromDate, setOnDutyFromDate] = useState("");
    const [onDutytoDate, setOnDutyToDate] = useState("");
    const [showModal, setShowModal] = useState(false);  // State to control modal visibility
    const [requestid, setRequestId] = useState(null);  // State to control content for modal
    const [flowId, setFlowId] = useState(null);
    const [cancelPopupRemarks, setCancelPopupRemarks] = useState("");
    const [alertMessage, setAlertMessage] = useState("");
    const [modalData, setModalData] = useState([]);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const navigate = useNavigate();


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
            const empID = selectedEmployeeCode;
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

    const convertDateFormat = (dateString) => {
        // Split the date by '-'
        const [day, month, year] = dateString.split('-');

        // Return the date in the desired format
        return `${day}/${month}/${year}`;
    };

    function formatDate(dateString) {
        const months = {
            Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
            Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12"
        };

        const [day, month, year] = dateString.split(" ");
        return `${day}/${months[month]}/${year}`;
    }

    // Filter table data based on search text
    const filteredData = tableData.filter((item) => {
        const date = item.date ? item.date : ""; // Ensure name is not undefined
        const odType = item.odType ? item.odType.toLowerCase() : ""; // Ensure role is not undefined

        return (
            date.includes(searchText.toLowerCase()) || odType.includes(searchText.toLowerCase())
        );
    });

    useEffect(() => {
        const fetchApprovalStatus = async () => {
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getSalutation}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }

                const data = await response.json();
                //console.log("API Response:", data); // Debugging

                // Since the response is an array, access the first item
                if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0].empapprstatus)) {
                    setApprovalStatus(data[0].empapprstatus);
                } else {
                    throw new Error("Invalid data format: 'empapprstatus' is missing or not an array");
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchApprovalStatus();
    }, []);


    // Handle dropdown selection change
    const handleAprrovalStatusChange = (event) => {
        setStatusType(event.target.value); // Update selected value
        //console.log("Selected Status:", event.target.value);
    };


    const handleSelect = (value) => {

        //console.log("Selected Value:", value); // Logs the selected value
        if (value === "On Duty") {
            // Redirect to the On Duty page
            navigate("/AttendanceOnduty");  // Redirect to the new path
        }
        else {
            navigate("/AttendanceCorrection");
        }
    };

    const handlesaveRequestCancellation = async (e) => {
        e.preventDefault();
        //console.log(requestid, flowId, cancelPopupRemarks)
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertCancelRequestByUser}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(
                    {
                        RequestID: requestid,
                        FlowID: flowId,
                        Remark: cancelPopupRemarks,
                        ActionUser: globalValue
                    }
                )
            });

            const data = await response.json(); // Properly awaiting the response
            //console.log(data);

            if (response.ok) {

                // Check if "results" exists and use it, otherwise show a default success message
                toast.success(data.results ? data.results : "Request submitted successfully.");
            } else {
                // If the request fails, show the correct error message
                toast.error("Error: " + (data.results ? data.results : "Failed to insert request"));
            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
        }

        setShowModal(false);


    }

    const handlePendingCancelRequest = async (requestid, flowid) => {
        const isConfirmed = window.confirm(`Are you sure you want to cancel OD Request.`);

        if (isConfirmed) {
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertCancelRequestByUser}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(
                        {
                            RequestID: requestid,
                            FlowID: flowid,
                            Remark: "",
                            ActionUser: globalValue
                        }
                    )
                });

                const data = await response.json(); // Properly awaiting the response
                //console.log(data);

                if (response.ok) {

                    // Check if "results" exists and use it, otherwise show a default success message
                    toast.success(data.results ? data.results : "Request submitted successfully.");
                } else {
                    // If the request fails, show the correct error message
                    toast.error("Error: " + (data.results ? data.results : "Failed to insert request"));
                }

            } catch (error) {
                toast.error("An error occurred while submitting the request.");
                console.error("Error:", error);
            }

        }
    }
    const handleClose = () => setShowHistoryModal(false);

    const modalColumns = [
        {
            name: "Level No.",
            selector: (row) => row.level_No,
        },
        {
            name: "Assign To",
            selector: (row) => row.assigneTo,
        },
        {
            name: "Approver Code",
            selector: (row) => row.approver_Code,
        },
        {
            name: "Approver Name",
            selector: (row) => row.approver_Name,
        },
        {
            name: "Request Status",
            selector: (row) => row.request_Status,
        },
        {
            name: "Approval Date",
            selector: (row) => row.approver_Date ? formatDate(row.approver_Date) : "",
        },
        {
            name: "Remarks",
            selector: (row) => row.remarks,
        }
    ];

    const handleHistory = async (requestid, flowmasterid) => {

        setShowHistoryModal(true);
        try {
            // Defining parameters
            const actionuser = selectedEmployeeCode;

            // Constructing the URL dynamically
            const url = `${config.apiBaseUrl}${config.endpoints.GetRequestStatus}/${requestid}/${flowmasterid}/${actionuser}`;

            // Making the GET request
            const response = await axios.get(url);

            // Updating state with response data
            setModalData(response.data);

        } catch (error) {
            console.error("Error fetching data:", error);

        }
        // Navigate or open a modal here
    };



    const handleOnDutyGo = async (e) => {
        const fromDate = onDutyfromDate;
        const toDate = onDutytoDate;
        e.preventDefault();
        setUpdateColumnsTrigger(prev => !prev); // Toggle state to trigger useEffect
        setSearchText("");
        // Build the URL dynamically
        const empCode = selectedEmployeeCode; // Hardcoded here; update as needed        
        const baseUrl = `${config.apiBaseUrl}${config.endpoints.GetAttendanceViewAll}`;
        const params = new URLSearchParams({
            empCode,
            odType,
            status: statusType,
            fromDate,
            toDate,
        });

        const url = `${baseUrl}?${params.toString()}`;
        //console.log("API URL:", url);

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const responseData = await response.json(); // Parse response
            //console.log("Fetched Data:", responseData);

            setTableData(responseData); // Update data state with the fetched data
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    useEffect(() => {
        const getColumns = () => {
            if (odType === "2") {
                return [
                    { name: "Date", selector: (row) => row.date, sortable: true },
                    { name: "Time From", selector: (row) => row.timeFrom, sortable: true },
                    { name: "Time To", selector: (row) => row.timeTo, sortable: true },
                    { name: "OD Type", selector: (row) => row.odType, sortable: true },
                    { name: "Status", selector: (row) => row.status, sortable: true },
                    { name: "Remarks", selector: (row) => row.remarks, sortable: true },
                    {
                        name: "Request",
                        selector: (row) => {
                            if (row.status === "Approved") {
                                return (
                                    <a href="#" onClick={() => openModal(row.requestId, "48")}>
                                        Cancel
                                    </a>
                                );
                            } else if (row.status === "Pending") {
                                return (
                                    <a href="#" onClick={() => handlePendingCancelRequest(row.requestId, "48")}>
                                        Cancel
                                    </a>
                                );
                            } else {

                            }
                        },
                        sortable: true
                    },
                    {
                        name: "History",
                        selector: (row) => (
                            <a href="#" onClick={() => handleHistory(row.requestId, 4)}>
                                Approval
                            </a>
                        ),
                        sortable: true
                    }
                ];
            } else {
                return [
                    { name: "Date", selector: (row) => row.date, sortable: true },
                    { name: "Reason", selector: (row) => row.reason, sortable: true },
                    { name: "Request In", selector: (row) => row.requestIn, sortable: true },
                    { name: "Request Out", selector: (row) => row.requestOut, sortable: true },
                    { name: "Status", selector: (row) => row.status, sortable: true },
                    { name: "Remarks", selector: (row) => row.remarks, sortable: true },
                    {
                        name: "Request",
                        selector: (row) => {
                            if (row.status === "Approved") {
                                return (
                                    <a href="#" onClick={() => openModal(row.requestId, "47")}>
                                        Cancel
                                    </a>
                                );
                            } else if (row.status === "Pending") {
                                return (
                                    <a href="#" onClick={() => handlePendingCancelRequest(row.requestId, "47")}>
                                        Cancel
                                    </a>
                                );
                            } else {

                            }
                        },
                        sortable: true
                    },
                    {
                        name: "History",
                        selector: (row) => (
                            <a href="#" onClick={() => handleHistory(row.requestId, 2)}>
                                Approval
                            </a>
                        ),
                        sortable: true
                    }
                ];
            }
        };

        // Set the columns based on odType
        setColumns(getColumns());
    }, [updateColumnsTrigger]);  // Re-run this effect when odType changes

    // Function to open the modal and set the content
    const openModal = (request, flowid) => {
        setFlowId(flowid);
        setRequestId(request);  // Set the content of the modal dynamically
        setShowModal(true);  // Show the modal
    };

    // Function to close the modal
    const closeModal = () => {
        setShowModal(false);
    };

    const [year, setYear] = useState([]);

    useEffect(() => {
        const fetchMonthYear = async () => {
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getSalutation}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }

                const data = await response.json();
                
                if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0].fltYear)) {
                    setYear(data[0].fltYear);
                } else {
                    throw new Error("Invalid data format: 'empapprstatus' is missing or not an array");
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchMonthYear();
    }, []);

    return (

        <>
            <div className="container-fluid-new topbar_margin">
                <Tabs
                    id="controlled-tab-example"
                    activeKey={key}
                    onSelect={(k) => setKey(k)}
                    className="mb-3 "
                >
                    <Tab eventKey="attendance_details" title={<span style={{ color: 'red' }}>Attendance Details</span>} >
                        <div className="container-fluid-new">
                            <div className="row">
                                <div className="col-md-2 col-sm-12"></div>
                                <div className="col-md-8 col-sm-12 text-center">
                                    <h5>Search</h5>
                                </div>
                            </div>
                            <div className="row mt-3">
                                <div className="col-md-3 col-sm-12">
                                    <select
                                        className="form-control"
                                        name="startMonth"
                                        value={formData.startMonth}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Month</option>
                                        <option value="1">January</option>
                                        <option value="2">February</option>
                                        <option value="3">March</option>
                                        <option value="4">April</option>
                                        <option value="5">May</option>
                                        <option value="6">June</option>
                                        <option value="7">July</option>
                                        <option value="8">August</option>
                                        <option value="9">September</option>
                                        <option value="10">October</option>
                                        <option value="11">November</option>
                                        <option value="12">December</option>
                                    </select>
                                </div>
                                <div className="col-md-4 col-sm-12 d-flex align-items-center">
                                    <select
                                        className="form-control"
                                        name="endYear"
                                        value={formData.endYear}
                                        onChange={handleChange}
                                    >
                                        {year.map((status) => (
                                        <option key={status.id} value={status.id}>
                                            {status.name}
                                        </option>
                                    ))}
                                    </select>

                                </div>
                                <div className="col-auto">
                                    <button type="button" className="btn btn-primary btn_color" onClick={fetchAttendanceData}>
                                        Search
                                    </button>
                                </div>
                            </div>

                            <div className="mt-4">
                                <div style={{ width: "100%", marginBottom: "20px" }}>
                                    <DataTable
                                        columns={modalcolumns1}
                                        data={attendanceData1}
                                        highlightOnHover
                                        striped
                                        customStyles={customTableStyles}
                                        paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                                        paginationComponentOptions={{
                                            rowsPerPageText: 'Rows per page:',
                                            rangeSeparatorText: 'of',
                                            selectAllRowsItem: true,
                                            selectAllRowsItemText: 'All',
                                        }}
                                    />
                                </div>

                                <div style={{ width: "100%" }}>
                                    <DataTable
                                        columns={modalcolumns2}
                                        data={attendanceData2}
                                        pagination
                                        highlightOnHover
                                        striped
                                        customStyles={customTableStyles}
                                        paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                                        paginationComponentOptions={{
                                            rowsPerPageText: 'Rows per page:',
                                            rangeSeparatorText: 'of',
                                            selectAllRowsItem: true,
                                            selectAllRowsItemText: 'All',
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </Tab>

                    <Tab eventKey="leave_details" title={<span style={{ color: 'red' }}>Leave</span>}>
                        <div className="container-fluid-new">
                            <Accordion>
                                <Accordion.Item eventKey="0">
                                    <Accordion.Header style={{ fontSize: "inherit" }}>Policy</Accordion.Header>
                                    <Accordion.Body>


                                        <DataTable
                                            columns={leavepolicycolumns}
                                            data={leavepolicyData}
                                            highlightOnHover
                                            striped
                                            responsive />
                                        <br />

                                        <DataTable
                                            columns={lapsedleavecolumns}
                                            data={lapsedleaveData}
                                            highlightOnHover
                                            striped
                                            responsive
                                        />



                                    </Accordion.Body>
                                </Accordion.Item>

                            </Accordion>
                            <br />
                            <div className="row">
                                <div className="col-md-2 col-sm-12"></div>
                                <div className="col-md-8 col-sm-12 text-center">
                                    <h5>Search</h5>
                                </div>
                                <div className="col-md-2 col-sm-12 text-center">
                                    <h5>Actions</h5>
                                </div>
                            </div>
                            <div className="row mt-3">
                                <div className="col-md-4 col-sm-12">
                                    <select
                                        className="form-select" name="status"
                                        value={filters.status} onChange={handleLeaveInputChange}

                                    >
                                        <option value="">Select Status</option>
                                        <option value="0">Pending</option>
                                        <option value="1">Approved</option>
                                        <option value="2">Cancelled</option>
                                        <option value="3">Rejected</option>
                                    </select>
                                </div>
                                <div className="col-md-6 col-sm-12 d-flex align-items-center">
                                    <input
                                        type="date"
                                        className="form-control me-2"
                                        name="fromDate"
                                        value={filters.fromDate}
                                        onChange={handleLeaveInputChange}
                                        placeholder="From Date"
                                    />
                                    <input
                                        type="date"
                                        className="form-control me-2"
                                        name="toDate"
                                        value={filters.toDate}
                                        onChange={handleLeaveInputChange}
                                        placeholder="To Date"
                                    />
                                    <Button className="btn btn-primary btn_color" variant="primary" onClick={handleGo}>Search</Button>
                                </div>
                                <div className="col-md-2 col-sm-12 text-center">
                                    <Dropdown>
                                        <Dropdown.Toggle className="btn_color" id="dropdown-basic">
                                            Apply New
                                        </Dropdown.Toggle>
                                        <Dropdown.Menu>
                                            <Dropdown.Item href="#">Attendance Correction</Dropdown.Item>
                                            <Dropdown.Item href="#">On Duty</Dropdown.Item>
                                        </Dropdown.Menu>
                                    </Dropdown>
                                </div>
                            </div>

                            <div className="mt-4">
                                <DataTable
                                    columns={leavecolumns}
                                    data={leavedata}
                                    // className="custom-bordered-table"
                                    pagination
                                    highlightOnHover
                                    striped
                                    customStyles={customTableStyles}
                                    paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                                    paginationComponentOptions={{
                                        rowsPerPageText: 'Rows per page:',
                                        rangeSeparatorText: 'of',
                                        selectAllRowsItem: true,
                                        selectAllRowsItemText: 'All',
                                    }}
                                />
                            </div>
                            {/* Popup */}
                            {leaveselectedItem && (
                                <div style={styles.overlay}>
                                    <div style={styles.popup}>

                                        <div class="modal-content">
                                            <div class="modal-header text-center">
                                                <h5 class="modal-title text-center w-100" id="tableModalLabel">Work Flow History</h5>
                                            </div>
                                            <div class="modal-body">

                                                {workdata && (
                                                    <table class="table table-striped">
                                                        <thead>
                                                            <tr>
                                                                {headers.map((header) => (
                                                                    <th key={header}>{toTitleCase(header)}</th>
                                                                ))}
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {workdata.map((row, index) => (
                                                                <tr key={index}>
                                                                    {headers.map((header) => (
                                                                        <td key={header}>{row[header]}</td>
                                                                    ))}
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>)}
                                            </div>
                                            <div class="modal-footer">

                                                <button className="btn btn-secondary btn_color" onClick={closePopup}>Close</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </Tab>

                    <Tab eventKey="attendance_1" title={<span style={{ color: 'red' }}>Attendance</span>}>
                        <div className="container-fluid-new">
                            <div className="row">
                                <div className="col-md-2 col-sm-12"></div>
                                <div className="col-md-8 col-sm-12 text-center">
                                    <h5>Search</h5>
                                </div>
                                <div className="col-md-2 col-sm-12 text-center">
                                    <h5>Actions</h5>
                                </div>
                            </div>
                            <div className="row mt-3">

                                <div className="col-md-4 col-sm-12">
                                    <Form className="row g-3">
                                        <div className="col-sm-6">
                                            <Form.Select value={odType} onChange={(e) => setOdType(e.target.value)}>
                                                <option value="1">Attendance Correction</option>
                                                <option value="2">On Duty</option>
                                            </Form.Select>
                                        </div>
                                        <div className="col-sm-6">
                                            <Form.Select value={statusType} onChange={(e) => setStatusType(e.target.value)}>
                                                <option value="">-- Select Status --</option>
                                                {approvalStatus.map((status) => (
                                                    <option key={status.sCode} value={status.sCode}>
                                                        {status.sname}
                                                    </option>
                                                ))}
                                            </Form.Select>
                                        </div>
                                    </Form>
                                </div>
                                <div className="col-md-6 col-sm-12 d-flex align-items-center">
                                    <Form.Control type="date" value={onDutyfromDate} onChange={(e) => setOnDutyFromDate(e.target.value)} />
                                    <Form.Control type="date" value={onDutytoDate} onChange={(e) => setOnDutyToDate(e.target.value)} />
                                    <Button variant="primary" className="btn btn-primary btn_color" onClick={handleOnDutyGo}>Search</Button>
                                </div>
                                <div className="col-md-2 col-sm-12 text-center">
                                    <Dropdown>
                                        <Dropdown.Toggle variant="primary" className="btn_color">Apply New</Dropdown.Toggle>
                                        <Dropdown.Menu className="btn_color">
                                            <Dropdown.Item className="btn_color" onClick={() => handleSelect("Attendance Correction")}>
                                                Attendance Correction
                                            </Dropdown.Item>
                                            <Dropdown.Item className="btn_color" onClick={() => handleSelect("On Duty")}>On Duty</Dropdown.Item>
                                        </Dropdown.Menu>
                                    </Dropdown>
                                </div>
                            </div>

                            <div className="mt-4">
                                <DataTable
                                    columns={columns}
                                    data={filteredData}
                                    // className="custom-bordered-table"
                                    pagination
                                    highlightOnHover
                                    striped
                                    customStyles={customTableStyles}
                                    paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                                    paginationComponentOptions={{
                                        rowsPerPageText: 'Rows per page:',
                                        rangeSeparatorText: 'of',
                                        selectAllRowsItem: true,
                                        selectAllRowsItemText: 'All',
                                    }} />
                            </div>

                            {/* Modal Section */}
                            {showModal && (
                                <div className="modal fade show" style={{ display: "block" }}>
                                    <div className="modal-dialog modal-lg">
                                        <div className="modal-content">
                                            <div className="modal-header">
                                                <h5 className="modal-title">Request Cancellation</h5>
                                                <button type="button" className="btn-close" onClick={closeModal}></button>
                                            </div>
                                            <div className="modal-body">
                                                <div className="timeline">
                                                    {items.slice(0, 4).map((item, index) => (
                                                        <div className="timeline-step completed" key={index}>
                                                            <div className="circle">{index + 1}</div>
                                                            <div className="label">{item.name}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="mb-3">
                                                    <label className="form-label">Remarks</label>
                                                    <input type="text" className="form-control" placeholder="Enter remarks" value={cancelPopupRemarks} onChange={(e) => setCancelPopupRemarks(e.target.value)} />
                                                </div>
                                            </div>
                                            <div className="modal-footer">
                                                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                                                    Close
                                                </button>
                                                <button type="button" className="btn btn-primary" onClick={handlesaveRequestCancellation}>Save changes</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <Modal show={showHistoryModal} onHide={handleClose} size="lg" >
                                <Modal.Header closeButton>
                                    <Modal.Title>Work Flow History</Modal.Title>
                                </Modal.Header>
                                <Modal.Body>
                                    <DataTable

                                        columns={modalColumns}
                                        data={modalData}
                                        customStyles={customTableStyles}
                                    />
                                </Modal.Body>
                                <Modal.Footer>
                                    <Button variant="secondary" onClick={handleClose}>
                                        Close
                                    </Button>
                                </Modal.Footer>
                            </Modal>
                        </div>
                    </Tab>
                </Tabs>
            </div>
            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>
        </>
    );
};
const styles = {
    overlay: {
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
    },
    popup: {
        background: "white",
        padding: "20px",
        borderRadius: "8px",
        textAlign: "center",
        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
        minWidth: "300px",
    },
};
export default TeamDetails;
