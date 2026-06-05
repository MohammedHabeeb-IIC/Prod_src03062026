import React, { useEffect, useState } from "react";
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip, Modal } from "react-bootstrap";
import axios from "axios";
import DataTable from "react-data-table-component";
import config from "./config";
import "font-awesome/css/font-awesome.min.css";
import { ToastContainer, toast } from "react-toastify";
import { useGlobal } from "./GlobalContext";
import "./style.css";
import { logData } from "./logdata";
import { useLocation } from 'react-router-dom';

const AttendanceApproveViewAll = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]); // Stores API data  
    const [error, setError] = useState(null);
    const [selectedRowIds, setSelectedRowIds] = useState(new Set());
    const [remarks, setRemarks] = useState({});
    const [requestType, setRequestType] = useState("3");
    const [showModal, setShowModal] = useState(false);
    const [selectedRow, setSelectedRow] = useState(null);
    const [modalData, setModalData] = useState([]);
    const [alertMessage, setAlertMessage] = useState("");
    const [searchText, setSearchText] = useState("");
    const [refreshKey, setRefreshKey] = useState(0); // State to force re-fetch
    const { globalValue, setGlobalValue } = useGlobal();
    const [isProcessing, setIsProcessing] = useState(false);
    const [toggleCleared, setToggleCleared] = useState(false);

    function formatDate(dateString) {
        const months = {
            Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
            Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12"
        };

        const [day, month, year] = dateString.split(" ");
        return `${day}/${months[month]}/${year}`;
    }

    const removeDuplicates = (data) => {
        const seen = new Set();
        return data.filter(item => {
            const key = `${item.requestId}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
    };

    const fetchData = async () => {
        try {
            //console.log(requestType);
            // Defining parameters
            const empCode = globalValue;
            const status = "0";  // Ensure API expects string
            const requestId = 0;  // Ensure API expects integer
            const type = parseInt(requestType, 10);       // Number type

            // Constructing the URL dynamically
            const url = `${config.apiBaseUrl}${config.endpoints.AttendanceApproveViewAll}/${empCode}/${status}/${requestId}/${type}`;

            // Making the GET request
            const response = await axios.get(url);
            if (response.data && response.data.length === 0) {
                setData([]); // Set empty array to trigger "No Data Found"
            } else {
                setData(removeDuplicates(response.data));
            }


            setLoading(false);
        } catch (error) {
            console.error("Error fetching data:", error);
            setLoading(false);
        }
    };

    useEffect(() => {

        fetchData(); // Call the async function inside useEffect
    }, [requestType, refreshKey]); // Empty dependency array to run only on component mount
    // Empty dependency array means this runs once when component mounts handleReject
 const location = useLocation();
    const handleapprove = async (e, statusval) => {

        const startTime = Date.now();
        const strdate = new Date(startTime);
        strdate.setHours(strdate.getHours() + 5);  // Add 5 hours
        strdate.setMinutes(strdate.getMinutes() + 30);  // Add 30 minutes
        const startdate = strdate.toISOString().slice(0, 19).replace('T', ' ');        
       let logactionstatus="";let logremarks="";

        e.preventDefault(); // Prevent default action
        setIsProcessing(true);
        const xmlData = `<NewDataSet>${Array.from(selectedRowIds)
            .map(reqId => `<Table1><RsReqId>${reqId}</RsReqId><Remarks>${remarks[reqId] || ""}</Remarks></Table1>`)
            .join('')}</NewDataSet>`;

        //console.log("XML Data:", xmlData);

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.ApproveRegularizationdata}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    "xmldata": xmlData,
                    "coments": "",
                    "type":parseInt(requestType),
                    "status": statusval,
                    "user": globalValue
                })
            });

            const data = await response.json(); // Parse JSON response
            // console.log("Response:", data);
        
            if (response.ok) {
                logremarks="Approved successfully";
                logactionstatus="Success";
                toast.success(data.results || "Approved successfully");
                fetchData();
                setSearchText("");
                setToggleCleared(!toggleCleared);
                setRefreshKey((prev) => prev + 1); // 👈 Triggers useEffect to reload data
                setIsProcessing(false);
            } else {
                setIsProcessing(false);
                toast.error("Error: " + (data.message || "Failed to approve data"));
                logremarks="Failed to approve data";
               logactionstatus="Failed";
            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
            logremarks="An error occurred while submitting the request";
               logactionstatus="Failed";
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
                    created_by: globalValue,
                    //ipaddress:"",
                };
        
                console.log(requestData);
                logData(requestData);
            //logs tracking end

    };

    const handleReject = async (e, stsval) => {

        const startTime = Date.now();
        const strdate = new Date(startTime);
        strdate.setHours(strdate.getHours() + 5);  // Add 5 hours
        strdate.setMinutes(strdate.getMinutes() + 30);  // Add 30 minutes
        const startdate = strdate.toISOString().slice(0, 19).replace('T', ' ');        
       let logactionstatus="";let logremarks="";

        e.preventDefault(); // Prevent default action
        setIsProcessing(true);
        const xmlData = `<NewDataSet>${Array.from(selectedRowIds)
            .map(reqId => `<Table1><RsReqId>${reqId}</RsReqId><Remarks>${remarks[reqId] || ""}</Remarks></Table1>`)
            .join('')}</NewDataSet>`;

        console.log("XML Data:", xmlData);
        console.log("stsval:", stsval);

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.ApproveRegularizationdata}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    "xmldata": xmlData,
                    "coments": "",
                    "type": parseInt(requestType),
                    "status": stsval,
                    "user": globalValue
                })
            });

            const data = await response.json(); // Parse JSON response
            // console.log("Response:", data);

            if (response.ok) {
                logremarks="Rejected successfully";
               logactionstatus="Success";
                toast.success(data.results || "Rejected successfully");
                fetchData();
                setSearchText("");
               setToggleCleared(!toggleCleared);
                setRefreshKey((prev) => prev + 1); // 👈 Triggers useEffect to reload data
                setIsProcessing(false);
            } else {
                setIsProcessing(false);
                toast.error("Error: " + (data.message || "Failed to Rejected data"));
                 logremarks="Failed to Reject data";
                logactionstatus="Failed";
            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
               logremarks="Execption,Failed to approve data";
            logactionstatus="Failed";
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
                    created_by: globalValue,
                    //ipaddress:"",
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

    const handleViewAction = async (requestid, flowmasterid) => {
        //console.log(requestid);
        setShowModal(true);
        try {
            // Defining parameters
            const actionuser = globalValue;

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

    const handleClose = () => setShowModal(false);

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

    const columns = [
        {
            name: "Name",
            selector: (row) => row.name ? `${row.name} [${row.employeeCode}]` : "",
            sortable: true,
            
            wrap: true
        },
        {
            name: "Request Date",
            selector: (row) => row.requestDate || "",
            sortable: true,            
            wrap: true
        },
        {
            name: "Check-in/out",
            selector: (row) => row.checkIn || "",
            sortable: true,
            
            wrap: true
        },
        {
            name: "Req-in/out",
            selector: (row) => row.checkOut || "",
            sortable: true,
            
            wrap: true
        },
        {
            name: "Status",
            selector: (row) => row.status || "",
            sortable: true,
            
            wrap: true
        },
        {
            name: "Request Type",
            selector: (row) => row.requestType || "",
            sortable: true,
            
            wrap: true
        },
        {
            name: "Request Mode",
            selector: (row) => row.requestMode || "",
            sortable: true,
            
            wrap: true
        },
        {
            name: "Reason",
            selector: (row) => row.reason || "",
            sortable: true,
            
            wrap: true
        },
        {
            name: "View Action",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleViewAction(row.requestId, row.flowId)}
                >
                    <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            wrap: true
        },
        {
            name: "Remark",
            selector: (row) => selectedRowIds.has(row.reqId) ? remarks[row.reqId] || "" : "-",
            cell: (row) => {
                const text = remarks[row.reqId] || "";
                return selectedRowIds.has(row.reqId) ? (
                    <input
                        type="text"
                        className="form-control"
                        value={text}
                        onChange={(e) => handleRemarkChange(row.reqId, e.target.value)}
                    />
                ) : (
                    <div
                        style={{
                            //minWidth: "200px",
                            //width: `${Math.min(400, Math.max(200, (text?.length || 0) * 8))}px`,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                        }}
                        title={text}
                    >
                        {text}
                    </div>
                );
            },
            wrap: true
        },
    ];

    const handleRemarkChange = (id, value) => {
        setRemarks((prev) => ({
            ...prev,
            [id]: value
        }));
    };

    // Handle selection change
    const handleRowSelect = ({ selectedRows }) => {
        const selectedIds = new Set(selectedRows.map(row => row.reqId));
        setSelectedRowIds(selectedIds); // Store selected row IDs
    };

    const customStyles = {
        headCells: {
            style: {
                fontWeight: "bold", // Bold font
                fontSize: "13px", // Readable header size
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
                fontSize: "12px",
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



    const filteredData = data.filter((item) => {

        const name = `${item.name || ""} [${item.employeeCode || ""}]`.toLowerCase();
        const requestDate = item.requestDate ? item.requestDate.toLowerCase() : ""; // Ensure role is not undefined
        const requestType = item.requestType ? item.requestType.toLowerCase() : "";
        const requestMode = item.requestMode ? item.requestMode.toLowerCase() : "";
        const reason = item.reason ? item.reason.toLowerCase() : "";
        return (
            name.includes(searchText.toLowerCase())
            || requestDate.includes(searchText.toLowerCase())
            || requestType.includes(searchText.toLowerCase())
            || requestMode.includes(searchText.toLowerCase())
            || reason.includes(searchText.toLowerCase())

        );
    });




    return (
        <>
            {isProcessing && (
                <div className="page-overlay">
                    <div className="processing-box">
                        Processing...
                    </div>
                </div>
            )}
            <Container className="container-fluid-new topbar_margin">
                {/* <h3 class="text-primary mb-3" style={{ textDecoration: "underline" }}>Attendance </h3> */}
                <h4 class="text-primary mb-3 text_color" style={{ textDecoration: "underline", color: "red" }} >Attendance </h4>
                <div className="">
                    {/* Top Bar: Request Type (Left) & Search (Right) */}
                    <div className="d-flex justify-content-between align-items-center mb-3" style={{ width: "100%" }}>
                        {/* Left Side: Request Type Dropdown */}
                        <div className="d-flex align-items-center">
                            <label className="me-2">Request Type :  </label>
                            <Form.Select
                                value={requestType}
                                onChange={(e) => setRequestType(e.target.value)}
                                style={{ width: "200px" }}
                            >
                                <option value="3">All</option>
                                <option value="1">Attendance Correction</option>
                                <option value="2">On Duty</option>
                            </Form.Select>
                        </div>

                        {/* Right Side: Search Box */}
                        <div>
                            <Form.Control
                                type="text"
                                placeholder="Search..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                style={{ width: "200px" }}
                            />
                        </div>
                    </div>


                    {/* Show Loading Spinner */}
                    {loading ? (
                        <div className="text-center">
                            <Spinner animation="border" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </Spinner>
                        </div>
                    ) : (

                        <DataTable
                            columns={columns}
                            data={filteredData}
                            //className="custom-bordered-table"
                            pagination
                            highlightOnHover
                            striped
                            responsive
                            selectableRows
                            onSelectedRowsChange={handleRowSelect}
                            clearSelectedRows={toggleCleared}
                            fixedHeader
                            fixedHeaderScrollHeight=""
                            customStyles={customStyles}
                            paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                            paginationComponentOptions={{
                                rowsPerPageText: 'Rows per page:',
                                rangeSeparatorText: 'of',
                                selectAllRowsItem: true,
                                selectAllRowsItemText: 'All',
                            }}
                        />
                    )}
                    
                        <div className="form-footer mt-4 text-end">
                          
                            <Button type="button" className="btn btn-primary me-2 btn_color" onClick={(e) => {
                            const isConfirmed = window.confirm('Are you sure you want to approve the selected records?');
                            if (isConfirmed) {
                                handleapprove(e, 1)
                            }
                        }}>Approve</Button>

                            <Button type="button" className="btn btn-secondary btn_color"  onClick={(e) => {
                            const isRej = window.confirm('Are you sure you want to reject the selected records?');
                            if (isRej) {
                                handleReject(e, 2)
                            }
                        }}>Reject</Button>
                            
                        </div>
                    
                </div>

                <div class="footer_height">
                    <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                        &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                    </footer>
                </div>

                <Modal show={showModal} onHide={handleClose} size="lg" >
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
            </Container>

        </>

    );

};
const customStyles = {
    headRow: {
        style: {
            backgroundColor: '#f0f0f0', // your desired color
            color: '#000', // text color
        },
    },
};


export default AttendanceApproveViewAll;
