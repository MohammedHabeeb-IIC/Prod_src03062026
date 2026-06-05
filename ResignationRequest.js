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
import { logData } from "./logdata";
import { useLocation } from 'react-router-dom';

const ResignationRequest = () => {
    const [workFlowData, setWorkFlowData] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [noticePeriod, setnoticePeriod] = useState("");
    const [separationDate, setseparationDate] = useState(() =>
        new Date().toISOString().split('T')[0]
    );
    const [lastwdDate, setlastwdDate] = useState("");
    const [lwdDate, setlwdDate] = useState("");
    const [reasons, setReasons] = useState([]);
    const [reasonType, setReasonType] = useState("");
    const [proposedDate, setproposedDate] = useState("");
    const [resignationDetails, setresignationDetails] = useState([]);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [showExitInterview, setshowExitInterview] = useState(false);
    const [ExitInterviewDetails, setExitInterviewDetails] = useState([]);
    const [modalData, setModalData] = useState([]);
    const [refreshKey, setRefreshKey] = useState(0);
    const [remark, setremark] = useState("");

    const [responses, setResponses] = useState({});
    const location = useLocation();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!separationDate) {
            toast.warning("Please select separation date");
            return;
        }

        if (!proposedDate) {
            toast.warning("Please select last working date");
            return;
        }

        if (!reasonType) {
            toast.warning("Please select reason");
            return;
        }

        if (!remark.trim()) {
            toast.warning("Please enter remarks");
            return;
        }

        try {

            const resignationPayload = {
                RESIGNATIONDATE: separationDate,
                LASTWORKINGDATEGETDATE: lastwdDate,
                NOTICPERIOD: noticePeriod,
                REASON: reasonType,
                REMARK: remark,
                ACTIONUSER: globalValue,
                ISREQUESTEDBYHR: "N",
                EMPCODE: globalValue,
                NEWSTATUS: "6"
            };

            //console.log(resignationPayload);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertEmpResignation}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(
                    {
                        RESIGNATIONDATE: separationDate,
                        LASTWORKINGDATEGETDATE: lastwdDate,
                        NOTICPERIOD: noticePeriod,
                        REASON: reasonType,
                        REMARK: remark,
                        ACTIONUSER: globalValue,
                        ISREQUESTEDBYHR: null,
                        EMPCODE: globalValue,
                        NEWSTATUS: "6"
                    }
                )
            });

            const data = await response.json(); // Properly awaiting the response
            //console.log(data);

            if (response.ok) {

                // Check if "results" exists and use it, otherwise show a default success message
                toast.success("Request submitted successfully.");
                setRefreshKey((prev) => prev + 1);
                setremark("");
                setReasonType("");
            } else {
                // If the request fails, show the correct error message
                toast.error("Error: " + (data.results ? data.results : "Failed to insert request"));
            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
        }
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
            //console.log("flow: ",results);
            //Last row Update with HRTEAM
            if (
  results.length > 0 &&
  (
    results[results.length - 1].IsFlowMissing?.includes("Manikyamba Devarakonda") ||
    results[results.length - 1].IsFlowMissing?.includes("Savithri Narendra Bhatia")||
    results[results.length - 1].IsFlowMissing?.includes("Krishnaveni Minchula") ||
    results[results.length - 1].IsFlowMissing?.includes("Satish Kumar Golla")
    // results[results.length - 1].IsFlowMissing === "Manikyamba Devarakonda" ||
    // results[results.length - 1].IsFlowMissing === "Savithri Narendra Bhatia"||
    // results[results.length - 1].IsFlowMissing === "Krishnaveni Minchula"||
    // results[results.length - 1].IsFlowMissing === "Satish Kumar Golla"
  )
)  {
                results[results.length - 1] = {
                    ...results[results.length - 1],
                    IsFlowMissing: "HRTEAM"
                };
            }
            //Last-1 row Update with HRTEAM
            if (
                results.length > 0 &&
                (
    results[results.length - 2].IsFlowMissing?.includes("Manikyamba Devarakonda") ||
    results[results.length - 2].IsFlowMissing?.includes("Savithri Narendra Bhatia")||
    results[results.length - 2].IsFlowMissing?.includes("Krishnaveni Minchula") ||
    results[results.length - 2].IsFlowMissing?.includes("Satish Kumar Golla")
  )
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


    const fetchReasons = async () => {
        try {
            const actionUser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetResignationReason}`);
            if (response.ok) {
                const data = await response.json();
                setReasons(data);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching notice period.");
        }
    };

    const fetchEmployeeResignationDetails = async () => {
        try {
            const actionUser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeResignationDetails}/${actionUser}`);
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

    const handleClose = () => {
        setShowHistoryModal(false);
        setshowExitInterview(false);
    };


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
                (
                    response.data[response.data.length - 1].assigneTo?.includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 1].assigneTo?.includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 1].assigneTo?.includes("Krishnaveni Minchula") ||
                    response.data[response.data.length - 1].assigneTo?.includes("Satish Kumar Golla")
                )
                //response.data[response.data.length - 1].assigneTo === "Manikyamba Devarakonda"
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
                (
                    response.data[response.data.length - 2].assigneTo?.includes("Manikyamba Devarakonda") ||
                    response.data[response.data.length - 2].assigneTo?.includes("Savithri Narendra Bhatia") ||
                    response.data[response.data.length - 2].assigneTo?.includes("Krishnaveni Minchula") ||
                    response.data[response.data.length - 2].assigneTo?.includes("Satish Kumar Golla")
                )
                //response.data[response.data.length - 2].assigneTo === "Manikyamba Devarakonda"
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
        fetchReasons();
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
            setlastwdDate(formatted);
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

    const handleChange = (questionId, value) => {
        setResponses(prev => ({
            ...prev,
            [questionId]: value
        }));
    };


    const handleExitInterview = async () => {
        setshowExitInterview(true);
        LoadExitInterview();
    }

    const buildXML = (data, templateId = 1) => {
        let xml = `<NewDataSet>`;
        Object.entries(data).forEach(([questionId, answerValue]) => {
          xml += `
        <Table1>
          <ANSWER_ID>0</ANSWER_ID>
          <EXIT_TEMPLATEID>${templateId}</EXIT_TEMPLATEID>
          <QUESTION_ID>${questionId}</QUESTION_ID>
          <ANSWER>${String(answerValue).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</ANSWER>
        </Table1>`;
        });
        xml += `\n</NewDataSet>`;
        return xml;
      };

    const host = window.location.hostname;
    const handleSaveExitInterviewDetails = async () => {
        if (Object.keys(responses).length > 0) {
            const xmlString = buildXML(responses);
            //console.log(xmlString);

        const startTime = Date.now();
        const strdate = new Date(startTime);
        strdate.setHours(strdate.getHours() + 5);  // Add 5 hours
        strdate.setMinutes(strdate.getMinutes() + 30);  // Add 30 minutes
        const startdate = strdate.toISOString().slice(0, 19).replace('T', ' ');        
        let logactionstatus="";let logremarks="";

            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SAVEEMPEXITINTERVIEWANSWER}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        xmldata: xmlString,
                        shareExitInterw: "1",
                        user: globalValue
                    })
                });

                const result = await response.json();

                if (response.ok) {
                    toast.success("Saved successfully.");
                    setshowExitInterview(false);
                    logremarks="Resignation Saved successfully.";
            logactionstatus="Success";
                }
            } catch (error) {
                toast.error("An error occurred while submitting the request.");
                console.error("Error:", error);
                logremarks="An error occurred.";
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
            action_method: "SAVEEMPEXITINTERVIEWANSWER",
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

        }

    }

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

    const LoadExitInterview = async () => {

        try {
            const actionUser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETEMPEXITINTERVIEWQUESTION}/${actionUser}`);
            if (response.ok) {
                const data = await response.json();
                //console.log(data);
                setExitInterviewDetails(data);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching notice period.");
        }


    }

    const columns = [

        { name: "Separation Date", selector: (row) => row["Separation Date"], sortable: true, width: "150px", wordBreak: "break-word" },
        { name: "Notice Period", selector: (row) => row["Notice Period"], sortable: true, width: "150px", wordBreak: "break-word" },
        { name: "Last Working Date", selector: (row) => row["Last Working Date"], sortable: true, wrap: true },
        { name: "Proposed Last Working Date", selector: (row) => row["Proposed Last Working Date"], sortable: true, wrap: true },
        { name: "Reason", selector: (row) => row.Reason, sortable: true, width: "150px" },
        { name: "Remarks", selector: (row) => row.Remarks, sortable: true, width: "150px" },
        { name: "Request Type", selector: (row) => row["Request Type"], sortable: true, width: "150px" },
        { name: "Status", selector: (row) => row.Status, sortable: true, width: "150px" },
        {
            name: "Exit Interview", selector: (row) => {
                if (row["nosort-Exit Interview"] !== "") {
                    return (
                        <a href="#" onClick={() => handleExitInterview()}>
                            Exit Interview
                        </a>
                    );
                }
            }, sortable: true, width: "150px"
        },
        {
            name: "Request",
            selector: (row) => {
                if (row.Status === "Pending") {
                    return (
                        <a href="#" onClick={() => handleCancelRequest(row.requestID, "User rollback")}>
                            Cancel
                        </a>
                    );
                }
            },
            sortable: true
        },

        {
            name: "View Action",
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
            <div className="container-fluid-new topbar_margin">

                <h4 className="text-primary mb-2 text_color" style={{ textDecoration: "underline", color: "red" }} >Separation</h4>
                {/* Timeline */}
                <div className="row">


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

                <form>
                    {/* Leave Type 1 */}
                    <div className="row">
                        <div className="col-sm-4">

                            <div className="row mb-3">
                                <label className="col-sm-6 col-form-label text-end">Separation Date :</label>
                                <div className="col-sm-6">
                                    <input type="date"
                                        className="form-control mandatory"
                                        placeholder=""
                                        value={separationDate}
                                        onChange={(e) => setseparationDate(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="row mb-3">
                                <label className="col-sm-6 col-form-label text-end">Reason :</label>
                                <div className="col-sm-6">
                                    <select
                                        className="form-select mandatory"
                                        id="reason" value={reasonType}
                                        onChange={(e) => setReasonType(e.target.value)}>
                                        <option value="">Select Reason</option>
                                        {reasons.map((option) => (
                                            <option key={option.PK_REASON_ID} value={option.PK_REASON_ID}>
                                                {option.REASON_DES}
                                            </option>

                                        ))}
                                    </select>

                                </div>
                            </div>

                        </div>
                        <div className="col-sm-4">


                            <div className="row mb-3">
                                <label className="col-sm-6 col-form-label text-end">Notice Period :</label>
                                <div className="col-sm-6">
                                    <input type="text" className="form-control" value={noticePeriod}
                                        readOnly />
                                </div>
                            </div>
                            <div className="row mb-3">
                                <label className="col-sm-6 col-form-label text-end">Proposed LWD :</label>
                                <div className="col-sm-6">
                                    <input type="date"
                                        className="form-control mandatory"
                                        placeholder=""
                                        value={proposedDate}
                                        onChange={(e) => setproposedDate(e.target.value)} />
                                </div>
                            </div>
                        </div>
                        <div className="col-sm-4">

                            <div className="row mb-3">
                                <label className="col-sm-6 col-form-label text-end">Last Working Date (LWD) :</label>
                                <div className="col-sm-6">
                                    <input type="type" className="form-control " placeholder="" value={lwdDate} />
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Reason */}
                    <div className="row">
                        <div className="col-sm-12">
                            <div className="row">
                                <label className="col-sm-2 col-form-label text-end">Remark :</label>
                                <div className="col-sm-10">
                                    <textarea
                                        className="form-control mandatory"
                                        id="reason"
                                        rows="2"
                                        placeholder="Enter the reason for your leave"
                                        onChange={(e) => setremark(e.target.value)}
                                    ></textarea>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="text-end mt-3">

                        {
                            resignationDetails.length > 0 && resignationDetails[0].Status === "Pending" ? (
                                <button type="submit" className="btn btn-secondary disabled btn_color" >
                                    You have already raised separation request
                                </button>
                            ) : (
                                <button type="submit" className="btn btn-secondary btn_color" onClick={handleSubmit}>
                                    Submit
                                </button>
                            )
                        }

                    </div>
                </form>
            </div >

            <div class="container-fluid-new mt-2">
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
            <Modal size="lg" show={showExitInterview} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Exit Interview</Modal.Title>
                </Modal.Header>
                <Modal.Body style={{ height: "480px", overflowY: "scroll" }}>
                    <form>
                        <div className="row">
                            <div className="col-sm-6">

                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Employee Name :</label>
                                    <div className="col-sm-5">
                                        <input type="text" className="form-control" placeholder="" value={ExitInterviewDetails[3]?.[0]?.EmpName || ''} />
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Branch :</label>
                                    <div className="col-sm-5">
                                        <input type="text" className="form-control" placeholder="" value={ExitInterviewDetails[3]?.[0]?.BranchName || ''} />
                                    </div>
                                </div>

                            </div>
                            <div className="col-sm-6">


                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Department :</label>
                                    <div className="col-sm-5">
                                        <input type="text" className="form-control" placeholder="" value={ExitInterviewDetails[3]?.[0]?.DeptName || ''} />
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Reporting Manager :</label>
                                    <div className="col-sm-5">
                                        <input type="text" className="form-control" placeholder="" value={ExitInterviewDetails[3]?.[0]?.ManagerName || ''} />
                                    </div>
                                </div>
                            </div>

                        </div>
                        <div className="row">
                            <div className="col-sm-12">
                               

                                {ExitInterviewDetails[0]?.map((questionObj, qIndex) => (
                                    <div key={`question-${qIndex}`} className="mb-4">
                                        <p>
                                            <strong>{qIndex + 1}. {questionObj.QUESTION}</strong>
                                        </p>

                                        {questionObj.QUESTIONTYPE === "O" && (
                                            ExitInterviewDetails[1]
                                                ?.filter(opt => opt.PK_QUESTIONID === questionObj.PK_QUESTIONID)
                                                .map((opt, oIndex) => (
                                                    <div className="form-check" key={`option-${qIndex}-${oIndex}`}>
                                                        <input
                                                            className="form-check-input"
                                                            type="radio"
                                                            name={`question-${questionObj.PK_QUESTIONID}`}
                                                            id={`option-${opt.PK_OPTIONID}`}
                                                            value={opt.PK_OPTIONID}
                                                            checked={responses[questionObj.PK_QUESTIONID] === opt.PK_OPTIONID}
                                                            onChange={(e) => handleChange(questionObj.PK_QUESTIONID, opt.PK_OPTIONID)}
                                                        />
                                                        <label className="form-check-label" htmlFor={`option-${opt.PK_OPTIONID}`}>
                                                            {opt.OPTION_TEXT}
                                                        </label>
                                                    </div>
                                                ))
                                        )}

                                        {questionObj.QUESTIONTYPE === "R" && (
                                            <>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name={`question-${questionObj.PK_QUESTIONID}`}
                                                    value={responses[questionObj.PK_QUESTIONID] || ""}
                                                    onChange={(e) => handleChange(questionObj.PK_QUESTIONID, e.target.value)}
                                                />
                                                <div className="form-text">Max. Rating = 10</div>
                                            </>
                                        )}

                                        {questionObj.QUESTIONTYPE === "S" && (
                                            <textarea
                                                className="form-control"
                                                rows="2"
                                                name={`question-${questionObj.PK_QUESTIONID}`}
                                                value={responses[questionObj.PK_QUESTIONID] || ""}
                                                onChange={(e) => handleChange(questionObj.PK_QUESTIONID, e.target.value)}
                                            ></textarea>
                                        )}
                                    </div>
                                ))}

                            </div>

                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" className="btn_color" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="primary" className="btn_color" onClick={handleSaveExitInterviewDetails}>
                        Save & Share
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


export default ResignationRequest;
