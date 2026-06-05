import React, { useState, useRef, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import "./style.css";
import { useAuth } from "./AuthContext";
import './Footer.css'; // Import the CSS file for styling
import "./general.css";
import "./Timeline.css";
import DataTable from "react-data-table-component";
import { Button, Modal } from "react-bootstrap";
import axios from "axios";
import Table from 'react-bootstrap/Table';
import { WrapText } from "lucide-react";

const ResignationApproval1 = () => {
    const [workFlowData, setWorkFlowData] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [noticePeriod, setnoticePeriod] = useState("");
    const [separationDate, setseparationDate] = useState(() =>
        new Date().toISOString().split('T')[0]
    );
    const [lwdDate, setlwdDate] = useState("");
    const [reasons, setReasons] = useState([]);
    const [reasonType, setReasonType] = useState("");
    const [proposedDate, setproposedDate] = useState("");
    const [resignationDetails, setresignationDetails] = useState([]);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [modalData, setModalData] = useState([]);
    const [refreshKey, setRefreshKey] = useState(0);

    const fetchWorkFlowData = async () => {
        const requestData = {
            flowid: 28,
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


            //console.log("API Results", results);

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

    const fetchEmployeeDetails = async () => {
        try {
            const actionUser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeUserprofile}/${actionUser}`);
            if (response.ok) {
                const data = await response.json();
                setnoticePeriod(data[0].NOTICE_PERIOD);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching notice period.");
        }


    };    

    const fetchEmployeeResignationDetails = async () => {
        try {
            const actionUser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeResignationDetailsForApproval}/${actionUser}`);
            if (response.ok) {
                const data = await response.json();
                setresignationDetails(data);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching notice period.");
        }


    };

    function formatDate(dateString) {
        const months = {
            Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
            Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12"
        };

        const [day, month, year] = dateString.split(" ");
        return `${day}/${months[month]}/${year}`;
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


    const handleViewAction = async (requestid, flowmasterid) => {

        setShowHistoryModal(true);
        try {
            // Defining parameters
            const actionuser = globalValue;

            // Constructing the URL dynamically
            const url = `${config.apiBaseUrl}${config.endpoints.GetRequestStatus}/${requestid}/${flowmasterid}/${actionuser}`;

            // Making the GET request
            const response = await axios.get(url);
            //console.log(response.data);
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


    useEffect(() => {
        fetchWorkFlowData();
        fetchEmployeeDetails();
        fetchEmployeeResignationDetails();
    }, [refreshKey]);

    useEffect(() => {
        if (separationDate && noticePeriod) {
            const date = new Date(separationDate);
            date.setDate(date.getDate() + parseInt(noticePeriod));

            // Convert to DD-MM-YYYY
            const day = String(date.getDate()).padStart(2, "0");
            const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
            const year = date.getFullYear();

            const formatted = `${day}-${month}-${year}`;
            setlwdDate(formatted);
        }
        if (separationDate && noticePeriod) {
            const date = new Date(separationDate);
            date.setDate(date.getDate() + parseInt(noticePeriod));

            // Format back to yyyy-mm-dd
            const formatted = date.toISOString().split("T")[0];
            setproposedDate(formatted);
        }
    }, [separationDate, noticePeriod]);

    const handleCancelRequest = async (reqid, remarks) => {

        const isConfirmed = window.confirm(`This separation request will be cancelled. Are you sure?`);
        if (isConfirmed) {
            try {
                const actionUser = globalValue;
                const requestid = reqid;

                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.CancelSeperationRequest}/${requestid}/${remarks}/${actionUser}`);

                if (response.ok) {

                    toast.success("Cancel request sent successfully.");
                    setRefreshKey((prev) => prev + 1);
                }

            } catch (error) {
                toast.error("An error occurred while cancel the request.");
                console.error("Error:", error);
            }

        }
    }

    const columns = [
        { name: "Code", selector: (row) => row.Code, sortable: true, width: "100px" },
        { name: "Name", selector: (row) => row.Name, sortable: true, width: "100px",wrap:"true" },
        { name: <div>      Separation<br />      Date    </div>, selector: (row) => row["Separation Date"], sortable: true, width: "100px", wordBreak: "break-word" },
        { name: <div>      Notice<br />      Period    </div>, selector: (row) => row["Notice Period"], sortable: true, width: "100px", wordBreak: "break-word" },
        { name: <div>      Last<br />      Working<br />      Date    </div>, selector: (row) => row["Last Working Date"], sortable: true,width: "100px", wrap: true },
        { name: <div>      Proposed<br />      Last<br />      Working<br />      Date    </div>, selector: (row) => row["Proposed Last Working Date"], sortable: true, width: "100px",wrap: true },
        { name: "Reason", selector: (row) => row.Reason, sortable: true, width: "100px",wrap:"true" },
        { name: "Remarks", selector: (row) => row.Remarks, sortable: true, width: "110px",wrap:"true" },
        { name: <div>      Request<br />      Type    </div>, selector: (row) => row["Request Type"], sortable: true, width: "100px" },
        { name: "Status", selector: (row) => row.Status, sortable: true, width: "100px" },
        { name: "History", sortable: true, width: "100px" },
        { name: <div>      View<br />      Action    </div>,width: "80px",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleViewAction(row.requestID, "28")}
                >
                    <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },
        { name: "Options",width: "120px",
            selector: (row) => {
            if (row.Status === "Pending" || row.Status === "Pullback") {
            return (
                <>
                    <a href="#" onClick={(e) => { e.preventDefault(); handleCancelRequest(row.requestID, "Approve"); }}>
                        Approve
                    </a>{" "}
                    <a href="#" onClick={(e) => { e.preventDefault(); handleCancelRequest(row.requestID, "Reject"); }}>
                        Reject
                    </a>
                </>
            );
        }
        return null; // fallback to render nothing for other statuses
    },
    sortable: false // Usually actions column is not sortable
}


    ];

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

            <div class="container form-container mt-2 topbar_margin">
                <DataTable
                    columns={columns}
                    data={resignationDetails}
                    className="custom-bordered-table"
                    pagination
                    highlightOnHover
                    striped
                    //customStyles={customStyles}
                    paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                    paginationComponentOptions={{
                        rowsPerPageText: 'Rows per page:',
                        rangeSeparatorText: 'of',
                        selectAllRowsItem: true,
                        selectAllRowsItemText: 'All',
                    }} />
            </div>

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

            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>
        </>
    );
};


export default ResignationApproval1;
