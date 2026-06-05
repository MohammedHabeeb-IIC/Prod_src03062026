import React, { useState, useEffect } from "react";
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip, Modal, Dropdown } from "react-bootstrap";
import DataTable from "react-data-table-component";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./style.css";
import './Footer.css'; // Import the CSS file for styling
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import { ToastContainer, toast } from "react-toastify";
import "./Timeline.css";

const AttendanceAll = () => {
    const { globalValue, setGlobalValue } = useGlobal();
    const [items, setItems] = useState([]);
    const [updateColumnsTrigger, setUpdateColumnsTrigger] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [columns, setColumns] = useState([]);
    const [tableData, setTableData] = useState([]);
    const [odType, setOdType] = useState("");
    const [statusType, setStatusType] = useState("");
    const [approvalStatus, setApprovalStatus] = useState([]);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [showModal, setShowModal] = useState(false);  // State to control modal visibility
    const [requestid, setRequestId] = useState(null);  // State to control content for modal
    const [flowId, setFlowId] = useState(null);
    const [cancelPopupRemarks, setCancelPopupRemarks] = useState("");
    const [alertMessage, setAlertMessage] = useState("");
    const [modalData, setModalData] = useState([]);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [workFlowData, setWorkFlowData] = useState([]);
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
        // console.log("Selected Status:", event.target.value);
    };
    const handleSelect = (value) => {

        // console.log("Selected Value:", value); // Logs the selected value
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
            // console.log(data);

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
                // console.log(data);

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
            const actionuser = globalValue;

            // Constructing the URL dynamically
            const url = `${config.apiBaseUrl}${config.endpoints.GetRequestStatus}/${requestid}/${flowmasterid}/${actionuser}`;

            // Making the GET request
            const response = await axios.get(url);
            console.log(response.data);
            //Last row Update with HRTEAM
            if (
                response.data.length > 0 &&
                response.data[response.data.length - 1].assigneTo === "Manikyamba Devarakonda"
            ) {
                response.data[response.data.length - 1] = {
                    ...response.data[response.data.length - 1],
                    assigneTo: "HRTEAM",
                    approver_Code: "hrteam",
                    approver_Name: "HRTEAM"

                };
            }
            //Last-1 row Update with HRTEAM
            if (
                response.data.length > 0 &&
                response.data[response.data.length - 2].assigneTo === "Manikyamba Devarakonda"
            ) {
                response.data[response.data.length - 2] = {
                    ...response.data[response.data.length - 2],
                    assigneTo: "HRTEAM",
                    approver_Code: "hrteam",
                    approver_Name: "HRTEAM"
                };
            }
            // Updating state with response data
            setModalData(response.data);

        } catch (error) {
            console.error("Error fetching data:", error);

        }
        // Navigate or open a modal here
    };



    const handleGo = async (e) => {
        e.preventDefault();
        setUpdateColumnsTrigger(prev => !prev); // Toggle state to trigger useEffect
        setSearchText("");
        // Build the URL dynamically
        const empCode = globalValue; // Hardcoded here; update as needed        
        const baseUrl = `${config.apiBaseUrl}${config.endpoints.GetAttendanceViewAll}`;
        const params = new URLSearchParams({
            empCode,
            odType,
            status: statusType,
            fromDate,
            toDate,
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

    useEffect(() => {
        // Replace with your API endpoint
        const fetchWorkFlowData = async () => {
            setWorkFlowData([]);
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

                //Last row Update with HRTEAM
                if (
                    results.length > 0 &&
                    results[results.length - 1].IsFlowMissing === " Manikyamba Devarakonda"
                ) {
                    results[results.length - 1] = {
                        ...results[results.length - 1],
                        IsFlowMissing: "HRTEAM"
                    };
                }
                //Last-1 row Update with HRTEAM
                if (
                    results.length > 0 &&
                    results[results.length - 2].IsFlowMissing === " Manikyamba Devarakonda"
                ) {
                    results[results.length - 2] = {
                        ...results[results.length - 2],
                        IsFlowMissing: "HRTEAM"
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

    const customStyles = {
        headCells: {
            style: {
                fontWeight: "bold", // Bold font
                fontSize: "14px", // Readable header size
                color: "#333", // Darker text for contrast
                backgroundColor: "#f8f9fa", // Light background for headers
                textAlign: "left", // Align headers to the left
                padding: "10px", // Better spacing
                whiteSpace: "nowrap", // Prevent header wrapping
                wordBreak: "break-word",
            },
        },
        cells: {
            style: {
                fontSize: "13px",
                whiteSpace: "nowrap", // Prevents wrapping, ensures ellipsis works
                wordBreak: "break-word", // Handles long words properly
                overflow: "hidden",
                textOverflow: "ellipsis", // Show "..." when content is too long
                minWidth: "100px", // Ensures small text columns don't shrink too much
                padding: "8px", // Improved cell spacing
            },
        },
        rows: {
            style: {
                minHeight: "40px", // Ensures rows have enough height
                borderBottom: "1px solid #ddd", // Subtle row separation
            },
        },
    };

    return (
        <>

            {/* <div class="container">
                <div class="row">
                    <div class="col-md-12 col-sm-12">
                        <h3
                            className="text-primary"
                            style={{
                                textDecoration: "underline",
                                marginLeft: "53px",
                                marginBottom: "-22px",
                                marginTop: "5px",
                            }}
                        >
                            Attendance
                        </h3>
                    </div>
                </div>
            </div> */}
            <div class="container-fluid-new topbar_margin">
                <h4 class="text-primary mb-3 text_color" style={{ textDecoration: "underline", color: "red" }} >Attendance </h4>
                <div class="row">
                    <div class="col-md-2 col-sm-12">
                    </div>
                    <div class="col-md-8 col-sm-12">
                        <h5 style={{ textAlign: "center" }}>Search</h5>
                    </div>
                    <div class="col-md-2 col-sm-12">
                        <h5 style={{ textAlign: "center" }}>Actions</h5>
                    </div>
                </div>
                <div class="row mt-3">
                    <div class="col-md-4 col-sm-12">
                        <form class="row g-3">
                            <div class="col-sm-6">
                                <Form.Select value={odType} onChange={(e) => setOdType(e.target.value)}>
                                    <option value="1">Attendance Correction</option>
                                    <option value="2">On Duty</option>
                                </Form.Select>
                            </div>
                            <div class="col-sm-6">
                                <Form.Select value={statusType} onChange={(e) => setStatusType(e.target.value)}>
                                    <option value="">-- Select Status --</option>
                                    {approvalStatus.map((status) => (
                                        <option key={status.sCode} value={status.sCode}>
                                            {status.sname}
                                        </option>
                                    ))}
                                </Form.Select>
                            </div>
                        </form>
                    </div>
                    <div class="col-md-5 col-sm-12">
                        <form class="row g-3 justify-content-center align-items-center ">
                            <div class="col-auto">
                                <Form.Control type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                            </div>
                            <div class="col-auto">
                                <Form.Control type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
                            </div>
                            <div class="col-auto">
                                <Button variant="primary" className="btn btn-primary btn_color" onClick={handleGo}>Search</Button>
                            </div>
                        </form>
                    </div>
                    <div class="col-md-3 col-sm-12">
                        <div class="col-auto text-center" style={{ marginLeft: "38%" }}>
                            <div class="dropdown">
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
                    </div>
                </div>
            </div>


            {/* Data Table */}
            <div className="container-fluid-new mt-2">
                <div className="row mb-2">
                    <div className="col-md-4">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Search..."
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            style={{ width: "200px" }}
                        />
                    </div>
                </div>
                <DataTable
                    columns={columns}
                    data={filteredData}
                    // className="custom-bordered-table"
                    pagination
                    highlightOnHover
                    striped
                    customStyles={customStyles}
                    paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                    paginationComponentOptions={{
                        rowsPerPageText: 'Rows per page:',
                        rangeSeparatorText: 'of',
                        selectAllRowsItem: true,
                        selectAllRowsItemText: 'All',
                    }} />
            </div>

            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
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
                                    {workFlowData.map((item, index) => (
                                        item.IsFlowMissing && item.IsFlowMissing.trim() !== "" && (
                                            
                                            <div key={index} className="timeline-step text-center">
                                                <div className="timeline-dot"></div>
                                                <p>
                                                    {item.IsFlowMissing}
                                                </p>
                                            </div>
                                        )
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
                    <div class="footer_height">
                        <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                            &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                        </footer>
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
                        customStyles={customStyles}
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>
            <ToastContainer />
        </>


    );
};
export default AttendanceAll;
