
import "./LeaveRequest.css"; // Create a separate CSS file for custom styles
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip, Modal, Dropdown } from "react-bootstrap";
import CustomAlert from "./CustomAlert";
import { useGlobal } from "./GlobalContext";
import Accordion from 'react-bootstrap/Accordion';
import React, { useState, useRef, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import config from "./config";
import "./style.css";
import { useAuth } from "./AuthContext";
import './Footer.css'; // Import the CSS file for styling
import "./general.css";
import "./Timeline.css";
import DataTable from "react-data-table-component";
import axios from "axios";
import Table from 'react-bootstrap/Table';
import { WrapText } from "lucide-react";

const SeparationApproval = () => {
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
    const [HistoryresignationDetails, sethistoryresignationDetails] = useState([]);
    const [showhistory2, setshowhistory2] = useState(false);
    const [showhistory1, setshowhistory1] = useState(false);

    const [showaction1, setshowaction1] = useState(false);
    const [showaction2, setshowaction2] = useState(false);

    const [refreshKey, setRefreshKey] = useState(0);

    const navigate = useNavigate();
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [PLWDate, setPLWDate] = useState("");
    const [approvalStatus, setApprovalStatus] = useState([]);
    const [status, setStatusType] = useState("1");

    const [modalData, setModalData] = useState([]);
    const [historymodalData, setHistoryModalData] = useState([]);

    const [showModalApprove, setShowModalApprove] = useState(false);
    const [showModalReject, setShowModalReject] = useState(false);


    const [selectedRow, setSelectedRow] = useState(null);
    const [remarks, setRemarks] = useState("");

    const [clearancemodalData, setClearanceModalData] = useState([]);
    const [clearanceDetails, setclearanceDetails] = useState([]);
    const [clearanceDetailsHistory, setclearanceDetailsHistory] = useState([]);
    const [showClearanceChecklist, setClearanceChecklist] = useState(false);
    const [rowid, setRowid] = useState("");


    const handleRowClick = (row) => {
        //console.log(row.requestID);
        setSelectedRow(row);
        setShowModalApprove(true);
        handleViewHistory(row.requestID);
    };
    const handleRejRowClick = (row) => {
        //console.log(row);
        setSelectedRow(row);
        setShowModalReject(true);
        handleViewHistory(row.requestID);
    };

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
                (
                    results[results.length - 1].IsFlowMissing?.includes("Manikyamba Devarakonda") ||
                    results[results.length - 1].IsFlowMissing?.includes("Savithri Narendra Bhatia") ||
                    results[results.length - 1].IsFlowMissing?.includes("Krishnaveni Minchula") ||
                    results[results.length - 1].IsFlowMissing?.includes("Satish Kumar Golla")
                )

                // results[results.length - 1].IsFlowMissing === " Manikyamba Devarakonda"
            ) {
                results[results.length - 1] = {
                    ...results[results.length - 1],
                    IsFlowMissing: "HRTEAM"
                };
            }
            //Last-1 row Update with HRTEAM
            if (
                results.length > 0 &&
                (results[results.length - 2].IsFlowMissing?.includes("Manikyamba Devarakonda") ||
                    results[results.length - 2].IsFlowMissing?.includes("Savithri Narendra Bhatia") ||
                    results[results.length - 2].IsFlowMissing?.includes("Krishnaveni Minchula") ||
                    results[results.length - 2].IsFlowMissing?.includes("Satish Kumar Golla"))
                //results[results.length - 2].IsFlowMissing === " Manikyamba Devarakonda"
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

    const fetchApprovalStatus = async () => {
        try {
            const type = 'LOAN_REQUEST';

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SPMasterStatus}/${type}`);

            const data = await response.json();
            //console.log(data);
            setApprovalStatus(data);

        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const fetchEmployeeResignationDetailsHistory = async () => {
        // sethistoryresignationDetails([]);
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeResignationDetailsHistory}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    Actuser: globalValue,
                    status: status,
                    frmdate: fromDate,
                    todate: toDate
                })
            });

            if (response.ok) {
                const data = await response.json();
                //console.log(data);
                sethistoryresignationDetails(data);
            }
            else { sethistoryresignationDetails([]); }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching resignation history.");
        }
    };

    const removeDuplicates = (data) => {
        const seen = new Set();
        return data.filter(item => {
            const key = `${item.requestID}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
    };

    const fetchEmployeeResignationDetails = async () => {
        try {
            const actionUser = globalValue;
            const ststus = "0";

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeResignationDetailsForApproval}/${actionUser}/${ststus}`);

            if (response.ok) {
                const data = await response.json();
                setresignationDetails(removeDuplicates(data));
            }
            else { setresignationDetails([]); }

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

    const handleCloseHistory1 = () => setshowhistory1(false);
    const handleCloseHistory2 = () => setshowhistory2(false);
    const handleCloseAction1 = () => setshowaction1(false);
    const handleCloseAction2 = () => setshowaction2(false);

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

    const HistorymodalColumns = [
        {
            name: "Approver Name.",
            selector: (row) => row["Approver Name"],
        },
        {
            name: "Last Working Date",
            selector: (row) => row["Last Working Date"],
        },
        {
            name: "Proposed LWD",
            selector: (row) => row["Proposed LWD"],
        },
        {
            name: "Reason",
            selector: (row) => row.Reason,
        },

        {
            name: "Remarks",
            selector: (row) => row.Remarks,
        },
        {
            name: "Status",
            selector: (row) => row.Status,
        }
    ];

    //ViewHistory data
    const handleViewHistoryData1 = async (requestid) => {

        setshowhistory1(true);
        handleViewHistory(requestid);

    };
    const handleViewHistoryData2 = async (requestid) => {

        setshowhistory2(true);
        handleViewHistory(requestid);

    };
    const handleViewHistory = async (requestid) => {
        setHistoryModalData([]);
        try {
            // Defining parameters
            const actionuser = globalValue;
            //console.log("request id:",requestid);
            // Constructing the URL dynamically
            const url = `${config.apiBaseUrl}${config.endpoints.GetRESIGNATIONPROCESSHISTORY}/${requestid}`;

            // Making the GET request
            const response = await axios.get(url);
            //console.log("view Hstory1:",response.data);
           // Last row Update with HRTEAM
            if (
                //response.data.length > 0 &&
                //response.data[response.data.length - 1]["Approver Name"] === "Manikyamba Devarakonda"

                Array.isArray(response.data) && response.data.length > 0 &&
                (response.data[response.data.length - 1]?.["Approver Name"].includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 1]?.["Approver Name"].includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 1]?.["Approver Name"].includes("Krishnaveni Minchula") ||
                    response.data[response.data.length - 1]?.["Approver Name"].includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 1]?.["Approver Name"].includes("Satish Kumar Golla"))
            ) {
                response.data[response.data.length - 1] = {
                    ...response.data[response.data.length - 1],
                    ["Approver Name"]: "HRTEAM",
                    //approver_Code: "hrteam",
                    //approver_Name: "HRTEAM"

                };
            }
            //Last-1 row Update with HRTEAM
            if (
                Array.isArray(response.data) && response.data.length > 0 &&
                (response.data[response.data.length - 2]?.["Approver Name"].includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 2]?.["Approver Name"].includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 2]?.["Approver Name"].includes("Krishnaveni Minchula") ||
                    response.data[response.data.length - 2]?.["Approver Name"].includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 2]?.["Approver Name"].includes("Satish Kumar Golla"))
            ) {
                response.data[response.data.length - 2] = {
                    ...response.data[response.data.length - 2],
                     ["Approver Name"]: "HRTEAM"
                };
            }
            //Last-2 row Update with HRTEAM
            if (
                Array.isArray(response.data) && response.data.length > 0 &&
                (response.data[response.data.length - 3]?.["Approver Name"].includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 3]?.["Approver Name"].includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 3]?.["Approver Name"].includes("Krishnaveni Minchula") ||
                    response.data[response.data.length - 3]?.["Approver Name"].includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 3]?.["Approver Name"].includes("Satish Kumar Golla"))
            ) {
                response.data[response.data.length - 3] = {
                    ...response.data[response.data.length - 3],
                     ["Approver Name"]: "HRTEAM"
                };
            }
            //Last-3 row Update with HRTEAM
            if (
                Array.isArray(response.data) && response.data.length > 0 &&
                (response.data[response.data.length - 4]?.["Approver Name"].includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 4]?.["Approver Name"].includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 4]?.["Approver Name"].includes("Krishnaveni Minchula") ||
                    response.data[response.data.length - 4]?.["Approver Name"].includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 4]?.["Approver Name"].includes("Satish Kumar Golla"))
            ) {
                response.data[response.data.length - 4] = {
                    ...response.data[response.data.length - 4],
                     ["Approver Name"]: "HRTEAM"
                };
            }
            //Last-4 row Update with HRTEAM
            if (
                Array.isArray(response.data) && response.data.length > 0 &&
                (response.data[response.data.length - 5]?.["Approver Name"].includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 5]?.["Approver Name"].includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 5]?.["Approver Name"].includes("Krishnaveni Minchula") ||
                    response.data[response.data.length - 5]?.["Approver Name"].includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 5]?.["Approver Name"].includes("Satish Kumar Golla"))
            ) {
                response.data[response.data.length - 5] = {
                    ...response.data[response.data.length - 5],
                     ["Approver Name"]: "HRTEAM"
                };
            }
            // Updating state with response data

            setHistoryModalData(response.data);
            //console.log("separation hrstory:", response.data)

        } catch (error) {
            console.error("Error fetching data:", error);

        }
        // Navigate or open a modal here
    };


    const handleViewAction1 = async (requestid, flowmasterid) => {

        setModalData([]);
        setshowaction1(true);
        try {
            // Defining parameters
            const actionuser = globalValue;

            // Constructing the URL dynamically
            const url = `${config.apiBaseUrl}${config.endpoints.GetRequestStatus}/${requestid}/${flowmasterid}/${actionuser}`;

            // Making the GET request
            const response = await axios.get(url);
            //console.log("viewaction:", response.data);
            //Last row Update with HRTEAM
            if (
                Array.isArray(response.data) && response.data.length > 0 &&
                (response.data[response.data.length - 1]?.assigneTo.includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 1]?.assigneTo.includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 1]?.assigneTo.includes("Krishnaveni Minchula") ||
                    response.data[response.data.length - 1]?.assigneTo.includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 1]?.assigneTo.includes("Satish Kumar Golla"))

                //response.data[response.data.length - 1]?.assigneTo === "Manikyamba Devarakonda"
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
                Array.isArray(response.data) &&                response.data.length > 0 &&
                  (response.data[response.data.length - 2]?.assigneTo.includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 2]?.assigneTo.includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 2]?.assigneTo.includes("Krishnaveni Minchula") ||
                        response.data[response.data.length - 2]?.assigneTo.includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 2]?.assigneTo.includes("Satish Kumar Golla"))
                //response.data[response.data.length - 2]?.assigneTo === "Manikyamba Devarakonda"
                //  (
                //     response.data[response.data.length - 2].assigneTo===("Manikyamba Devarakonda") ||
                //     response.data[response.data.length - 2].assigneTo===("Savithri Narendra Bhatia") ||
                //     response.data[response.data.length - 2].assigneTo===("Krishnaveni Minchula") ||
                //     response.data[response.data.length - 2].assigneTo===("Satish Kumar Golla"))
            ) {
                response.data[response.data.length - 2] = {
                    ...response.data[response.data.length - 2],
                    assigneTo: "HRTEAM",
                    approver_Code: "hrteam",
                    approver_Name: "HRTEAM"
                };
            }
            //Last-2 row Update with HRTEAM
            if (
                Array.isArray(response.data) &&                response.data.length > 0 &&
                 (response.data[response.data.length - 3]?.assigneTo.includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 3]?.assigneTo.includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 3]?.assigneTo.includes("Krishnaveni Minchula") ||
                    response.data[response.data.length - 3]?.assigneTo.includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 3]?.assigneTo.includes("Satish Kumar Golla"))
                // response.data[response.data.length - 3]?.assigneTo === "Manikyamba Devarakonda"
                //  (
                //     response.data[response.data.length - 3].assigneTo===("Manikyamba Devarakonda") ||
                //     response.data[response.data.length - 3].assigneTo===("Savithri Narendra Bhatia") ||
                //     response.data[response.data.length - 3].assigneTo===("Krishnaveni Minchula") ||
                //     response.data[response.data.length - 3].assigneTo===("Satish Kumar Golla"))
            ) {
                response.data[response.data.length - 3] = {
                    ...response.data[response.data.length - 3],
                    assigneTo: "HRTEAM",
                    approver_Code: "hrteam",
                    approver_Name: "HRTEAM"
                };
            }
            //Last-3 row Update with HRTEAM
            if (
                Array.isArray(response.data) &&                 response.data.length > 0 &&
                //response.data[response.data.length - 4]?.assigneTo === "Manikyamba Devarakonda"
                (response.data[response.data.length - 4]?.assigneTo.includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 4]?.assigneTo.includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 4]?.assigneTo.includes("Krishnaveni Minchula") ||
                     response.data[response.data.length - 4]?.assigneTo.includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 4]?.assigneTo.includes("Satish Kumar Golla"))
            ) {
                response.data[response.data.length - 4] = {
                    ...response.data[response.data.length - 4],
                    assigneTo: "HRTEAM",
                    approver_Code: "hrteam",
                    approver_Name: "HRTEAM"
                };
            }
            //Last-4 row Update with HRTEAM
            if (
                Array.isArray(response.data) &&                response.data.length > 0 &&
                //response.data[response.data.length - 4]?.assigneTo === "Manikyamba Devarakonda"
                (response.data[response.data.length - 5]?.assigneTo.includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 5]?.assigneTo.includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 5]?.assigneTo.includes("Krishnaveni Minchula") ||
                     response.data[response.data.length - 5]?.assigneTo.includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 5]?.assigneTo.includes("Satish Kumar Golla"))
            ) {
                response.data[response.data.length - 5] = {
                    ...response.data[response.data.length - 5],
                    assigneTo: "HRTEAM",
                    approver_Code: "hrteam",
                    approver_Name: "HRTEAM"
                };
            }

            setModalData(response.data);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
        // Navigate or open a modal here
    };

    const handleViewAction2 = async (requestid, flowmasterid) => {
        setModalData([]);
        setshowaction2(true);
        try {
            // Defining parameters
            const actionuser = globalValue;

            // Constructing the URL dynamically
            const url = `${config.apiBaseUrl}${config.endpoints.GetRequestStatus}/${requestid}/${flowmasterid}/${actionuser}`;

            // Making the GET request
            const response = await axios.get(url);
            //console.log("Action2:",response.data);
            //Last row Update with HRTEAM
            if (
                Array.isArray(response.data) &&                response.data.length > 0 &&
  (response.data[response.data.length - 1]?.assigneTo.includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 1]?.assigneTo.includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 1]?.assigneTo.includes("Krishnaveni Minchula") ||
                     response.data[response.data.length - 1]?.assigneTo.includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 1]?.assigneTo.includes("Satish Kumar Golla"))

                //response.data[response.data.length - 1]?.assigneTo === "Manikyamba Devarakonda"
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
                Array.isArray(response.data) &&                response.data.length > 0 &&
                  (response.data[response.data.length - 2]?.assigneTo.includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 2]?.assigneTo.includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 2]?.assigneTo.includes("Krishnaveni Minchula") ||
                      response.data[response.data.length - 2]?.assigneTo.includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 2]?.assigneTo.includes("Satish Kumar Golla"))
                //response.data[response.data.length - 2]?.assigneTo === "Manikyamba Devarakonda"
                //  (
                //     response.data[response.data.length - 2].assigneTo===("Manikyamba Devarakonda") ||
                //     response.data[response.data.length - 2].assigneTo===("Savithri Narendra Bhatia") ||
                //     response.data[response.data.length - 2].assigneTo===("Krishnaveni Minchula") ||
                //     response.data[response.data.length - 2].assigneTo===("Satish Kumar Golla"))
            ) {
                response.data[response.data.length - 2] = {
                    ...response.data[response.data.length - 2],
                    assigneTo: "HRTEAM",
                    approver_Code: "hrteam",
                    approver_Name: "HRTEAM"
                };
            }
            //Last-2 row Update with HRTEAM
            if (
                Array.isArray(response.data) &&                 response.data.length > 0 &&
                 (response.data[response.data.length - 3]?.assigneTo.includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 3]?.assigneTo.includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 3]?.assigneTo.includes("Krishnaveni Minchula") ||
                    response.data[response.data.length - 3]?.assigneTo.includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 3]?.assigneTo.includes("Satish Kumar Golla"))
                // response.data[response.data.length - 3]?.assigneTo === "Manikyamba Devarakonda"
                //  (
                //     response.data[response.data.length - 3].assigneTo===("Manikyamba Devarakonda") ||
                //     response.data[response.data.length - 3].assigneTo===("Savithri Narendra Bhatia") ||
                //     response.data[response.data.length - 3].assigneTo===("Krishnaveni Minchula") ||
                //     response.data[response.data.length - 3].assigneTo===("Satish Kumar Golla"))
            ) {
                response.data[response.data.length - 3] = {
                    ...response.data[response.data.length - 3],
                    assigneTo: "HRTEAM",
                    approver_Code: "hrteam",
                    approver_Name: "HRTEAM"
                };
            }
            //Last-3 row Update with HRTEAM
            if (
                Array.isArray(response.data) &&                response.data.length > 0 &&
                //response.data[response.data.length - 4]?.assigneTo === "Manikyamba Devarakonda"
                (response.data[response.data.length - 4]?.assigneTo.includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 4]?.assigneTo.includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 4]?.assigneTo.includes("Krishnaveni Minchula") ||
                    response.data[response.data.length - 4]?.assigneTo.includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 4]?.assigneTo.includes("Satish Kumar Golla"))
            ) {
                response.data[response.data.length - 4] = {
                    ...response.data[response.data.length - 4],
                    assigneTo: "HRTEAM",
                    approver_Code: "hrteam",
                    approver_Name: "HRTEAM"
                };
            }
            //Last-4 row Update with HRTEAM
            if (
                Array.isArray(response.data) &&                response.data.length > 0 &&
                //response.data[response.data.length - 4]?.assigneTo === "Manikyamba Devarakonda"
                (response.data[response.data.length - 5]?.assigneTo.includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 5]?.assigneTo.includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 5]?.assigneTo.includes("Krishnaveni Minchula") ||
                    response.data[response.data.length - 5]?.assigneTo.includes("Venkata Ramana Reddy Ade") ||
                    response.data[response.data.length - 5]?.assigneTo.includes("Satish Kumar Golla"))
            ) {
                response.data[response.data.length - 5] = {
                    ...response.data[response.data.length - 5],
                    assigneTo: "HRTEAM",
                    approver_Code: "hrteam",
                    approver_Name: "HRTEAM"
                };
            }
            setModalData(response.data);

        } catch (error) {
            console.error("Error fetching data:", error);

        }
        // Navigate or open a modal here
    };


    useEffect(() => {
        if (selectedRow?.["Last Working Date"]) {
            // Convert "DD/MM/YYYY" to "YYYY-MM-DD" format for input[type="date"]
            const [day, month, year] = selectedRow["Last Working Date"].split("/");
            const formattedDate = `${year}-${month}-${day}`;
            setPLWDate(formattedDate);
        }
    }, [selectedRow]);

    useEffect(() => {
        //fetchWorkFlowData();
        fetchEmployeeDetails();
        fetchEmployeeResignationDetails();
        fetchApprovalStatus()
        fetchEmployeeResignationDetailsHistory();
        fetchEmployeeClearanceDetails();
        fetchEmployeeClearanceDetailsHistory();
        handleViewHistory();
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


    const columns = [
        { name: "Code", selector: (row) => row.Code, sortable: true, width: "100px" },
        { name: "Name", selector: (row) => row.Name, sortable: true, width: "100px", wrap: "true" },
        { name: <div>      Separation<br />      Date    </div>, selector: (row) => row["Separation Date"], sortable: true, width: "100px", wordBreak: "break-word" },
        { name: <div>      Notice<br />      Period    </div>, selector: (row) => row["Notice Period"], sortable: true, width: "100px", wordBreak: "break-word" },
        { name: <div>      Last<br />      Working<br />      Date    </div>, selector: (row) => row["Last Working Date"], sortable: true, width: "100px", wrap: true },
        { name: <div>      Proposed<br />      Last<br />      Working<br />      Date    </div>, selector: (row) => row["Proposed Last Working Date"], sortable: true, width: "100px", wrap: true },
        { name: "Reason", selector: (row) => row.Reason, sortable: true, width: "100px", wrap: "true" },
        { name: "Remarks", selector: (row) => row.Remarks, sortable: true, width: "110px", wrap: "true" },
        { name: <div>      Request<br />      Type    </div>, selector: (row) => row["Request Type"], sortable: true, width: "100px" },
        { name: "Status", selector: (row) => row.Status, sortable: true, width: "100px" },
        {
            name: "History", width: "80px",
            cell: (row) => (
                <button className="btn btn-outline-secondary" style={{ border: "none", background: "transparent" }}
                    onClick={() => handleViewHistoryData1(row.requestID)}
                >
                    <i className="fa fa-calendar" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },
        {
            name: <div>      View<br />      Action    </div>, width: "80px",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleViewAction1(row.requestID, "28")}
                >
                    <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },
        {
            name: "Options", width: "120px",
            selector: (row) => row.Code,
            selector: (row) => {
                if (row.Status === "Pending" || row.Status === "Pullback") {
                    return (
                        <>
                            <a href="#" onClick={(e) => { handleRowClick(row); }}>
                                Approve
                            </a>{"  "}
                            <a href="#" onClick={(e) => { handleRejRowClick(row); }}>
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
    //History data
    const Historycolumns = [
        { name: "Code", selector: (row) => row.Code, sortable: true, width: "100px" },
        { name: "Name", selector: (row) => row.Name, sortable: true, width: "100px", wrap: "true" },
        { name: <div>      Separation<br />      Date    </div>, selector: (row) => row["Separation Date"], sortable: true, width: "100px", wordBreak: "break-word" },
        { name: <div>      Notice<br />      Period    </div>, selector: (row) => row["Notice Period"], sortable: true, width: "100px", wordBreak: "break-word" },
        { name: <div>      Last<br />      Working<br />      Date    </div>, selector: (row) => row["Last Working Date"], sortable: true, width: "100px", wrap: true },
        { name: <div>      Proposed<br />      Last<br />      Working<br />      Date    </div>, selector: (row) => row["Proposed Last Working Date"], sortable: true, width: "100px", wrap: true },
        { name: "Reason", selector: (row) => row.Reason, sortable: true, width: "100px", wrap: "true" },
        { name: "Remarks", selector: (row) => row.Remarks, sortable: true, width: "110px", wrap: "true" },
        { name: <div>      Request<br />      Type    </div>, selector: (row) => row["Request Type"], sortable: true, width: "100px" },
        { name: "Status", selector: (row) => row.Status, sortable: true, width: "100px" },
        // { name: "History", sortable: true, width: "100px" },
        {
            name: "History", width: "80px",
            cell: (row) => (
                <button className="btn btn-outline-secondary" style={{ border: "none", background: "transparent" }}
                    onClick={() => handleViewHistoryData2(row.requestID)}
                >
                    <i className="fa fa-calendar" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}> </i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },
        {
            name: <div>      View<br />      Action    </div>, width: "80px",
            cell: (row) => (
                <button className="btn btn-outline-secondary" style={{ border: "none", background: "transparent" }}
                    onClick={() => handleViewAction2(row.requestID, "28")}
                >
                    <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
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

    const handleAprrovalStatusChange = (event) => {
        setStatusType(event.target.value); // Update selected value
        //console.log("Selected Status:", event.target.value);
    };
    const formatDateToDDMMYYYY = (dateString) => {
        if (!dateString) return "";
        const [year, month, day] = dateString.split("-");
        return `${year}-${month}-${day}`;
    };

    const funApproveData = async () => {

        const lwd = selectedRow?.["Last Working Date"] ?? "";
        const [day, month, year] = lwd.split("/");
        const formattedDate = `${year}-${month}-${day}`;
        //console.log(lwd);
        try {
            const dat = {
                EMPCODE: selectedRow?.Code || "",
                LASTWORKINGDATEGETDATE: formattedDate,
                REASON: selectedRow?.resonid,
                PROPOSED_LWD: formatDateToDDMMYYYY(PLWDate), // from state
                STATUS: "1",
                FLOW_LAVEL: selectedRow?.levelno, // or use dynamic value if needed
                RES_REQUEST_ID: selectedRow?.requestID,
                REMARK: remarks || "",
                ACTIONUSER: globalValue || "", // from context if available
                REQUSETMASTERID: selectedRow?.resrqstmstrid,
                REQUESTTYPE: "A"
            };
            //console.log(dat);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateEmpResignationApprovalStatus}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(dat),
            });

            const result = await response.json();

            if (!response.ok) {
                //console.error("Server responded with error:", result);
                //toast.error(result.message || "Something went wrong");
                return;
            }

            toast.success(result.message);
            setRefreshKey((prev) => prev + 1);
            setShowModalApprove(false);


        } catch (error) {
            console.error("Submission error:", error);
        }
    };

    const funRejectData = async () => {

        const lwd = selectedRow?.["Last Working Date"] ?? "";
        const [day, month, year] = lwd.split("/");
        const formattedDate = `${year}-${month}-${day}`;

        const plwd = selectedRow?.["Proposed Last Working Date"] ?? "";
        const [pday, pmonth, pyear] = plwd.split("/");
        const pformattedDate = `${pyear}-${pmonth}-${pday}`;
        //console.log(lwd);
        try {
            const dat = {
                EMPCODE: selectedRow?.Code || "",
                LASTWORKINGDATEGETDATE: formattedDate,
                REASON: selectedRow?.resonid,
                PROPOSED_LWD: selectedRow?.["Proposed Last Working Date"], // from state
                STATUS: "2",
                FLOW_LAVEL: selectedRow?.levelno, // or use dynamic value if needed
                RES_REQUEST_ID: selectedRow?.requestID,
                REMARK: remarks || "",
                ACTIONUSER: globalValue || "", // from context if available
                REQUSETMASTERID: selectedRow?.resrqstmstrid,
                REQUESTTYPE: "R"
            };
            //console.log(dat);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateEmpResignationApprovalStatus}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(dat),
            });

            const result = await response.json();

            if (!response.ok) {
                //console.error("Server responded with error:", result);
                //toast.error(result.message || "Something went wrong");
                return;
            }

            toast.success(result.message);
            setRefreshKey((prev) => prev + 1);
            setShowModalReject(false);

        } catch (error) {
            console.error("Submission error:", error);
        }
    };


    //clearance module
    const fetchEmployeeClearanceDetails = async () => {
        setclearanceDetails([]);
        try {
            const actionUser = globalValue;
            const ststus = "0";

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetCLEARANCEAPPROVALLIST}/${actionUser}/${ststus}`);

            if (response.ok) {
                const data = await response.json();
                setclearanceDetails(data);
            }
            else { setclearanceDetails([]); }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };
    const fetchEmployeeClearanceDetailsHistory = async () => {
        setclearanceDetailsHistory([]);
        try {
            const actionUser = globalValue;
            const ststus = "1";

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetCLEARANCEAPPROVALLIST}/${actionUser}/${ststus}`);

            if (response.ok) {
                const data = await response.json();
                setclearanceDetailsHistory(data);
            }
            else { setclearanceDetailsHistory([]); }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };
    const Clearancecolumns = [

        { name: "Code", selector: (row) => row.Code, sortable: true, width: "100px" },
        { name: "Name", selector: (row) => row.Name, sortable: true, width: "150px" },
        { name: "Department", selector: (row) => row.Department, sortable: true, width: "130px" },
        { name: "Designation", selector: (row) => row.Designation, sortable: true, width: "150px", wrap: "true" },
        { name: "Branch", selector: (row) => row.Branch, sortable: true, width: "150px" },
        { name: "Last Working Date", selector: (row) => row["Last Working Date"], sortable: true, width: "150px" },
        { name: "Clearance Department", selector: (row) => row["Clearance Department"], sortable: true, width: "150px" },
        {
            name: "View Action", width: "80px",
            cell: (row) => (
                <button onClick={() => handleClerancechecklist(row.ID)} className="btn btn-outline-secondary" style={{ border: "none", background: "transparent" }} >
                    <i aria-hidden="true" style={{ fontSize: "10px", color: "Red" }}>CheckList </i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        }//onClick={() => handleClerancechecklist(row)}
    ];


    const [clerancehistorymodalData, setclearanceHistorymodalData] = useState([]);

    const ClearanceChecklistcolumns = [
        { name: "Questions", selector: (row) => row.QUESTION, sortable: true, width: "300px" },
        { name: "Department", selector: (row) => row.DEPT_DESC, sortable: true, width: "120px" },
        {
            name: "Remarks", width: "200px",
            cell: (row, index) => (
                <input
                    type="text"
                    className="form-control"
                    value={row.REMARKS}
                    //onChange={(e) => handleRemarkChange(index, e.target.value)}
                    onChange={(e) => {
                        const newData = [...clearancemodalData];
                        newData[index] = { ...newData[index], REMARKS: e.target.value };
                        setClearanceModalData(newData);
                    }}
                />
            ),
        },
        {
            name: <div>      Recovery<br />      Amount    </div>,
            width: "120px",
            cell: (row, index) => (
                <input
                    type="text"
                    className="form-control"
                    value={row.RECOVERY_AMOUNT}
                    onChange={(e) => {
                        const newData = [...clearancemodalData];
                        newData[index] = { ...newData[index], RECOVERY_AMOUNT: e.target.value };
                        setClearanceModalData(newData);
                    }}
                />
            )
        },
        {
            name: "Status",
            width: "80px",
            cell: (row, index) => (
                <input
                    type="checkbox"
                    //value={row.STATUS} 
                    checked={row.STATUS === 1 || row.STATUS === "True"}
                    onChange={(e) => {
                        const newData = [...clearancemodalData];
                        newData[index] = { ...newData[index], STATUS: e.target.checked ? 1 : 0 };
                        setClearanceModalData(newData);
                    }}


                />
            )
        }
    ];

    const handleClerancechecklist = async (requestid) => {
        setRowid(requestid);
        setClearanceModalData([]);
        try {
            // Defining parameters
            const actionuser = globalValue;
            const requestData = {
                action: 'SELECT',
                rid: requestid,
                xmldata: "",
                actionuser: globalValue
            };
            // Constructing the URL dynamically
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetUSPCLEARANCEAPPROVALQnslist}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const data = await response.json();
                setClearanceModalData(data);
                //console.log("checklist:", data);
                setClearanceChecklist(true);
            }

        } catch (error) {
            console.error("Error fetching data:", error);
        }
        // Navigate or open a modal here
    };

    //save clearance checklist
    const convertToXML = (data) => {
        //console.log(data);
        let xml = `<NewDataSet>`;
        data.forEach((item) => {
            xml += `<Table1>`;
            xml += `<ID>${item.ID}</ID>`;
            xml += `<REMARKS>${item.REMARKS || ''}</REMARKS>`;
            xml += `<STATUS>${item.STATUS === 1 ? 1 : 0}</STATUS>`;
            xml += `<RECOVERY_AMOUNT>${item.RECOVERY_AMOUNT || 0}</RECOVERY_AMOUNT>`;
            xml += `</Table1>`;
        });
        xml += `</NewDataSet>`;
        return xml;
    };

    const handleSaveClearancechecklist = async (savedata) => {
        // console.log("Save Data:",savedata);
        const xmlData = convertToXML(savedata);

        try {
            const requestData = {
                action: 'SAVE',
                rid: rowid,
                xmldata: xmlData,
                actionuser: globalValue
            };
            //console.log(requestData);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetUSPCLEARANCEAPPROVALQnslist}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const results = await response.json();
                toast.success("Clearance updated successfully");
                fetchEmployeeClearanceDetails();
                fetchEmployeeClearanceDetailsHistory();
                setClearanceChecklist(false);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }
    }


    return (
        <>
            <div className="container-fluid-new topbar_margin">

                <h4 className="text-primary mb-2 text_color" style={{ textDecoration: "underline", color: "red" }} >Workforce </h4>
                <div className="row mt-4">
                    <Tabs defaultActiveKey="transfer" id="uncontrolled-tab-example" className="mb-3" >
                        <Tab eventKey="transfer" title="Transfer">
                            Tab content for Home
                        </Tab>
                        <Tab eventKey="separation" title="Separation">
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
                            <div className="row mt-4">
                                <Accordion>
                                    <Accordion.Item eventKey="0">
                                        <Accordion.Header>History</Accordion.Header>
                                        <Accordion.Body>
                                            <form className="row gx-2 align-items-center" >
                                                <div className="col-auto" style={{ width: '230px' }}>
                                                    <Form.Select value={status} onChange={(e) => setStatusType(e.target.value)}>
                                                        <option>Select Status</option>
                                                        {approvalStatus.map((status) => (
                                                            <option key={status.STATUSCODE} value={status.STATUSCODE}>
                                                                {status.STATUSNAME}
                                                            </option>
                                                        ))}
                                                    </Form.Select>
                                                </div>

                                                <div className="col-auto">
                                                    <Form.Control type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                                                </div>

                                                <div className="col-auto">
                                                    <Form.Control type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
                                                </div>

                                                <div className="col-auto">
                                                    <button type="button" onClick={fetchEmployeeResignationDetailsHistory} className="btn btn-primary  btn_color">Go</button>
                                                </div>
                                            </form>
                                            <div className="row mt-4">
                                                <DataTable
                                                    columns={Historycolumns}
                                                    data={HistoryresignationDetails}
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

                                        </Accordion.Body>
                                    </Accordion.Item>
                                </Accordion>
                            </div>
                        </Tab>
                        <Tab eventKey="clearance" title="Clearance">
                            <DataTable
                                columns={Clearancecolumns}
                                data={clearanceDetails}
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
                            <Accordion className="mt-4">
                                <Accordion.Item eventKey="0">
                                    <Accordion.Header>History</Accordion.Header>
                                    <Accordion.Body>
                                        <DataTable
                                            columns={Clearancecolumns}
                                            data={clearanceDetailsHistory}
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

                                    </Accordion.Body>
                                </Accordion.Item>
                            </Accordion>
                        </Tab>
                    </Tabs>
                </div>

                {/* History 1 */}
                <Modal size="lg" show={showhistory1} onHide={handleCloseHistory1}>
                    <Modal.Header closeButton>
                        <Modal.Title>History</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <DataTable
                            columns={modalColumns}
                            data={historymodalData}
                            customStyles={customStyles}
                        />
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" className="btn_color" onClick={handleCloseHistory1}>Close</Button>
                    </Modal.Footer>
                </Modal>

                {/* Action 1 */}
                <Modal show={showaction1} onHide={handleCloseAction1} size="lg" >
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
                        <Button variant="secondary" onClick={handleCloseAction1}>
                            Close
                        </Button>
                    </Modal.Footer>
                </Modal>

                {/* History 2 */}
                <Modal size="lg" show={showhistory2} onHide={handleCloseHistory2}>
                    <Modal.Header closeButton>
                        <Modal.Title>History</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <DataTable
                            columns={HistorymodalColumns}
                            data={historymodalData}
                            customStyles={customStyles}
                        />
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" className="btn_color" onClick={handleCloseHistory2}>Close</Button>
                    </Modal.Footer>
                </Modal>
                {/* Action 2 */}
                <Modal show={showaction2} onHide={handleCloseAction2} size="lg" >
                    <Modal.Header closeButton>
                        <Modal.Title>Work Flow History 2</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <DataTable

                            columns={modalColumns}
                            data={modalData}
                            customStyles={customStyles}
                        />
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleCloseAction2}>
                            Close
                        </Button>
                    </Modal.Footer>
                </Modal>

                {/* Modal 3 */}
                <Modal size="lg" show={showModalApprove} onHide={() => setShowModalApprove(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title>Approve Separation</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div className="row">
                            <div className="col-sm-6">
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Name :</label>
                                    <div className="col-sm-5">
                                        {/* <Form.Control type="text" className="form-control" value={selectedRow?.Name || ""} /> */}
                                        <div className="form-control-plaintext">
                                            {selectedRow?.Name || "--"}
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Notice Period :</label>
                                    <div className="col-sm-5">
                                        {/* <Form.Control type="text"  value={selectedRow?.["Notice Period"] || ""} className="form-control"/> */}

                                        <div className="form-control-plaintext">
                                            {selectedRow?.["Notice Period"] || "--"}
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Reason :</label>
                                    <div className="col-sm-5">
                                        {/* <Form.Control type="text"  value={selectedRow?.Reason || ""} className="form-control"/> */}

                                        <div className="form-control-plaintext">
                                            {selectedRow?.Reason || "--"}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-sm-6">
                                <div className="row mb-3">
                                    <label className="col-sm-6 col-form-label text-end">Date Of Separation :</label>
                                    <div className="col-sm-5">
                                        {/* <Form.Control type="text"  value={selectedRow?.["Separation Date"] || ""} className="form-control"/> */}

                                        <div className="form-control-plaintext">
                                            {selectedRow?.["Separation Date"] || "--"}
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-6 col-form-label text-end">Last Working Date :</label>
                                    <div className="col-sm-5">
                                        {/* <Form.Control type="text"  value={selectedRow?.["Last Working Date"] || ""} className="form-control"/> */}
                                        <div className="form-control-plaintext">
                                            {selectedRow?.["Last Working Date"] ? selectedRow["Last Working Date"] : "--"}
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-6 col-form-label text-end">Proposed Last Working Date :</label>
                                    <div className="col-sm-5">
                                        <Form.Control
                                            type="date"
                                            value={PLWDate || ""}
                                            onChange={(e) => setPLWDate(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="col-sm-12" style={{ marginLeft: '4%' }}>
                                <div className="row mb-3">
                                    <label className="col-sm-2 col-form-label text-end">Remarks :</label>
                                    <div className="col-sm-9">
                                        <Form.Control type="text" rows="2" onChange={(e) => setRemarks(e.target.value)}
                                            className="form-control" />
                                    </div>
                                </div>
                            </div>
                            <input type="hidden" name="levelno" value={selectedRow?.levelno || ""} />
                            <input type="hidden" name="resonid" value={selectedRow?.resonid || ""} />
                            <input type="hidden" name="requestmasterID" value={selectedRow?.resrqstmstrid || ""} />
                            <div class="text-end mt-3">
                                <button type="button" onClick={() => setShowModalApprove(false)} className="btn btn-secondary btn_color ms-2">Cancel</button>
                                <button type="button" className="btn btn-secondary btn_color ms-2" onClick={() => funApproveData()}>Approve</button>
                            </div>

                        </div>
                        <Accordion className="mt-4">
                            <Accordion.Item eventKey="0">
                                <Accordion.Header>History</Accordion.Header>
                                <Accordion.Body>
                                    <div className="row mt-4">
                                        <DataTable
                                            columns={HistorymodalColumns}
                                            data={historymodalData}
                                            customStyles={customStyles}
                                        />
                                    </div>

                                </Accordion.Body>
                            </Accordion.Item>

                        </Accordion>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" className="btn_color" onClick={() => setShowModalApprove(false)}>Close</Button>
                    </Modal.Footer>
                </Modal>

                {/* Modal 4*/}
                <Modal size="lg" show={showModalReject} onHide={() => setShowModalReject(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title>Reject Separation</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div className="row">
                            <div className="col-sm-6">
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Name :</label>
                                    <div className="col-sm-5">
                                        {/* <Form.Control type="text" className="form-control" value={selectedRow?.Name || ""} /> */}
                                        <div className="form-control-plaintext">
                                            {selectedRow?.Name || "--"}
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Notice Period :</label>
                                    <div className="col-sm-5">
                                        {/* <Form.Control type="text"  value={selectedRow?.["Notice Period"] || ""} className="form-control"/> */}

                                        <div className="form-control-plaintext">
                                            {selectedRow?.["Notice Period"] || "--"}
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Reason :</label>
                                    <div className="col-sm-5">
                                        {/* <Form.Control type="text"  value={selectedRow?.Reason || ""} className="form-control"/> */}

                                        <div className="form-control-plaintext">
                                            {selectedRow?.Reason || "--"}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-sm-6">
                                <div className="row mb-3">
                                    <label className="col-sm-6 col-form-label text-end">Date Of Separation :</label>
                                    <div className="col-sm-5">
                                        {/* <Form.Control type="text"  value={selectedRow?.["Separation Date"] || ""} className="form-control"/> */}

                                        <div className="form-control-plaintext">
                                            {selectedRow?.["Separation Date"] || "--"}
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-6 col-form-label text-end">Last Working Date :</label>
                                    <div className="col-sm-5">
                                        {/* <Form.Control type="text"  value={selectedRow?.["Last Working Date"] || ""} className="form-control"/> */}
                                        <div className="form-control-plaintext">
                                            {selectedRow?.["Last Working Date"] ? selectedRow["Last Working Date"] : "--"}
                                        </div>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                </div>
                            </div>
                            <div className="col-sm-12" style={{ marginLeft: '4%' }}>
                                <div className="row mb-3">
                                    <label className="col-sm-2 col-form-label text-end">Remarks :</label>
                                    <div className="col-sm-9">
                                        <Form.Control type="text" rows="2" onChange={(e) => setRemarks(e.target.value)}
                                            className="form-control" />
                                    </div>
                                </div>
                            </div>
                            <input type="hidden" name="levelno" value={selectedRow?.levelno || ""} />
                            <input type="hidden" name="resonid" value={selectedRow?.resonid || ""} />
                            <input type="hidden" name="requestmasterID" value={selectedRow?.resrqstmstrid || ""} />
                            <div class="text-end mt-3">
                                <button type="submit" onClick={() => setShowModalReject(false)} className="btn btn-secondary btn_color ms-2">Cancel</button>
                                <button type="button" className="btn btn-secondary btn_color ms-2" onClick={funRejectData}>Reject</button>
                            </div>

                        </div>
                        <Accordion className="mt-4">
                            <Accordion.Item eventKey="0">
                                <Accordion.Header>History</Accordion.Header>
                                <Accordion.Body>

                                    <div className="row mt-4">
                                        <DataTable
                                            columns={HistorymodalColumns}
                                            data={historymodalData}
                                            customStyles={customStyles}
                                        />
                                    </div>
                                </Accordion.Body>
                            </Accordion.Item>
                        </Accordion>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" className="btn_color" onClick={() => setShowModalReject(false)}>Close</Button>
                    </Modal.Footer>
                </Modal>
                {/* Checklist 5*/}
                <Modal size="lg" show={showClearanceChecklist} onHide={() => setClearanceChecklist(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title>Checklist</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div class="row mt-2">
                            <DataTable
                                columns={ClearanceChecklistcolumns}
                                data={clearancemodalData}
                                customStyles={customStyles}
                            />
                        </div>

                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => setClearanceChecklist(false)}>Close</Button>
                        <button type="button" onClick={() => handleSaveClearancechecklist(clearancemodalData)} className="btn btn_color ms-2">Save</button>
                    </Modal.Footer>
                </Modal>
            </div>
            <ToastContainer />
            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>
        </>
    );
};


export default SeparationApproval;
