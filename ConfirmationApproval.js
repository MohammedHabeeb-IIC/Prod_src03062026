import React, { useState, useRef, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./LeaveRequest.css"; // Create a separate CSS file for custom styles
import CustomAlert from "./CustomAlert";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import "./style.css";
import { useAuth } from "./AuthContext";
import './Footer.css'; // Import the CSS file for styling
import "./general.css";
import "./Timeline.css";
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import DataTable from "react-data-table-component";
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import Accordion from 'react-bootstrap/Accordion';
import Form from 'react-bootstrap/Form';
import axios from "axios";

const ConfirmationApproval = () => {
    const navigate = useNavigate();
    const [histEmpConfirmationData, sethistEmpConfirmationData] = useState([]);
    const [showHistEmpConfirmation, setshowHistEmpConfirmation] = useState(false);
    const [showConfirmationSearch, setShowConfirmationSearch] = useState(false);
    const [confirmationSearchText, setConfirmationSearchText] = useState("");
    const [confirmationData, setConfirmationData] = useState([]);

    const [workFlowData, setWorkFlowData] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [show, setShow] = useState(false);

    const [ActionQnsModal, showActionQnsModal] = useState(false);
    const [confirmData, setconfirmData] = useState([]);
    const [refreshKey, setRefreshKey] = useState(0);
    const [HistoryDetails, sethistoryDetails] = useState([]);
    const [approvalStatus, setApprovalStatus] = useState([]);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [status, setStatusType] = useState("1");
    const [confirmQuestionnaireData, setConfirmQuestionnaireData] = useState([]);
    const [workflowmodalData, setworkflowmodalData] = useState([]);
    const [showworkflowModalModal, setshowworkflowModalModal] = useState(false);
    const [remarks, setRemarks] = useState('');
    const [action, setAction] = useState('1'); // default to Confirm
    const [terminationDate, setTerminationDate] = useState('');
    const [extendedDate, setExtendedDate] = useState('');
    const [confirmationDate, setconfirmationDate] = useState(''); // assuming this is fixed
    const [fullname, setfullname] = useState('');
    const [userprofile, setuserprofile] = useState([]);
    const [selectedactionRow, setselectedactionRow] = useState([]);
    const [userRatings, setUserRatings] = useState({});

    const [qaConfirmationData, setQAConfirmationData] = useState([]);
    const [showHQAConfirmation, setshowQAConfirmation] = useState(false);
    const [rowData, setRowData] = useState([]);
    const [showTab, setShowTab] = useState(false);

    useEffect(() => {
        fetchuserprofile();
        fetchEmployeeConfirmDetails();
        fetchHistoryDetails();

    }, [refreshKey]);

    const fetchuserprofile = async () => {
        setuserprofile([]);
        try {
            const actionUser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeUserprofile}/${actionUser}`);

            if (response.ok) {
                const data = await response.json();
                setuserprofile(data);
                //setfullname("name",data.fullname);
                setfullname(data[0].fullname);
                //console.log("Profile data:", data);
                //console.log("Profile data-1:", data[0].fullname);
            } else {
                setuserprofile([]);
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };


    const handleActionChange = (e) => {
        setAction(e.target.value);
    };

    const fetchEmployeeConfirmDetails = async () => {
        setconfirmData([]);
        try {
            const actionUser = globalValue;
            const ststus = "0";

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETCONFIRMATIONFORAPPROVAL}/${actionUser}/${ststus}`);

            if (response.ok) {
                const data = await response.json();
                setconfirmData(data);
                setConfirmationData(data);
            }
            else { setconfirmData([]); }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };

    const fetchHistoryDetails = async () => {
        console.log(status, fromDate, toDate, globalValue);
        sethistoryDetails([]);
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetConfirmationHistoryData}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    actionuser: globalValue,
                    status: status,
                    frmdate: fromDate,
                    todate: toDate
                })
            });
            // console.log("json data:",body);
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                sethistoryDetails(data);
            }
            else { sethistoryDetails([]); }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching history details.");
        }
    };


    useEffect(() => {
        // Replace with your API endpoint
        const fetchWorkFlowData = async () => {
            const requestData = {
                flowid: 1,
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



    const LoadConfirmQuestionnaire = async () => {
        setConfirmQuestionnaireData([]);

        try {
            const templateid = "7";
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetQuestionareTemplate}/${templateid}`);
            if (response.ok) {
                const data = await response.json();
                //console.log(data);
                setConfirmQuestionnaireData(data);
                // console.log("quesns:",data)
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching notice period.");
        }


    }

    const handleEmpCodeClick = async (row) => {
        if (!row || !row.code) {
            console.error('Employee code is missing!');
            return;
        }


        try {
            console.log(row.code);
            // Navigate to the EmployeeData page, passing the employee code in state
            navigate('/EmployeeData', { state: { employeeCode: row.code, editMode: true } });
        } catch (error) {
            console.error('Navigation failed:', error);
        }
    }
    //columns for approval table
    const columns = [
        {
            name: "Name", selector: (row) => row.Name,
            cell: row => {
                const name = row.Name;
                return (
                    <button
                        onClick={() => handleEmpCodeClick(row)}
                        style={{
                            background: "none",
                            border: "none",
                            color: "red",
                            textDecoration: "underline",
                            cursor: "pointer"
                        }}
                    >
                        {name}
                    </button>
                );
            }, sortable: true
        },
        { name: "Confirmation Date", selector: (row) => row["Confirmation Date"], sortable: true, wrap: "true" },
        { name: "Status", selector: (row) => row.Status, sortable: true },
        {
            name: "View Actions",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleViewAction(row.requestID, "7")}
                >
                    <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },
        {
            name: "Action",
            selector: (row) => row.Code,
            selector: (row) => {
                if (row.Status === "Pending") {
                    return (
                        <>
                            <button
                                className="btn p-0"
                                style={{
                                    color: '#f0575e',
                                    textDecoration: 'none',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer'
                                }}
                                onClick={() => handleActionClick(row)}
                            >
                                Action
                            </button>
                        </>
                    );
                }
                return null; // fallback to render nothing for other statuses
            },
            sortable: true,
            wrap: true,
            ignoreRowClick: true,
            allowOverflow: true,
            button: true
        },

        // {
        //     name: "History",
        //     cell: (row) => (
        //         <button className="btn btn-outline-secondary" style={{ border: "none", background: "transparent" }}
        //         // onClick={() => handleViewHistoryData1(row.requestID)}
        //         >
        //             <i className="fa fa-calendar" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
        //         </button>
        //     ),
        //     ignoreRowClick: true,
        //     allowOverflow: true,
        //     button: true,
        // },

    ];

    const GetConfirmationQuestionAnswer = async (row) => {

        setRowData(row);
        setQAConfirmationData([]);

        try {

            //const requestid = row.reqid;
            //const empcode = row.empcode;
            //const flowlevel = row.flowid;
            //const actionuser = globalValue;

            const requestid = row.requestID;
            const empcode = row.code;
            const flowlevel = row.LEVEL_NO;
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetConfirmationQuestionAnswer}/${requestid}/${empcode}/${flowlevel}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                setQAConfirmationData(data);
                let confirmationDate = qaConfirmationData[6][0].DOC;
                setconfirmationDate(confirmationDate);

            }

        } catch (error) {
            toast.error(error);
        }
    }
    // History table 
    const handleActionClick = async (row) => {
        LoadConfirmQuestionnaire();
        setshowQAConfirmation(true);
        setShowTab(false);
        GetConfirmationQuestionAnswer(row);
    }

    const handleViewAction = async (requestid, flowmasterid) => {
        setworkflowmodalData([]);
        setshowworkflowModalModal(true);
        try {
            // Defining parameters
            const actionuser = globalValue;

            // Constructing the URL dynamically
            const url = `${config.apiBaseUrl}${config.endpoints.GetRequestStatus}/${requestid}/${flowmasterid}/${actionuser}`;

            // Making the GET request
            const response = await axios.get(url);

            // Updating state with response data
            setworkflowmodalData(response.data);

        } catch (error) {
            console.error("Error fetching data:", error);

        }
        // Navigate or open a modal here
    };

    const handleTabClick = async (flowid, empcode) => {
        setUserRatings([]);
        setQAConfirmationData([]);
        setconfirmationDate("");

        try {

            const requestid = rowData.requestID;
            const empcode = rowData.code;
            const flowlevel = flowid;
            const actionuser = empcode;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetConfirmationQuestionAnswer}/${requestid}/${empcode}/${flowlevel}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                setQAConfirmationData(data);
                let confirmationDate = qaConfirmationData[6][0].DOC;
                setconfirmationDate(confirmationDate);
                setShowTab(true);

            }

        } catch (error) {
            toast.error(error);
        }
    }

    const historycolumns = [
        {
            name: "Name", selector: (row) => row.Name,
            cell: row => {
                const name = row.Name;
                return (
                    <button
                        onClick={() => handleHistoryEmpCodeClick(row)}
                        style={{
                            background: "none",
                            border: "none",
                            color: "red",
                            textDecoration: "underline",
                            cursor: "pointer"
                        }}
                    >
                        {name}
                    </button>
                );
            }, sortable: true
        },
        { name: "Confirmation Date", selector: (row) => row.ConfirmationDate, sortable: true, wrap: "true" },
        { name: "Status", selector: (row) => row.Status, sortable: true },
        {
            name: "View Actions",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleViewAction(row.RequestID, "7")}
                >
                    <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        }

    ];
    const handleClose = () => { setshowworkflowModalModal(false); setshowQAConfirmation(false); console.log(userRatings); setshowHistEmpConfirmation(false); }


    //Work flow history data columns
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
            // name: "Approver Code",
            name: (
                <>
                    Approver <br /> Code
                </>
            ),
            selector: (row) => row.approver_Code,
        },
        {
            // name: "Approver Name",
            name: (
                <>
                    Approver <br /> Name
                </>
            ),
            selector: (row) => row.approver_Name,
        },
        {
            name: (
                <>
                    Request <br /> Status
                </>
            ),
            selector: (row) => row.request_Status,
        },
        {
            // name: "Approval Date",
            name: (
                <>
                    Approval <br /> Date
                </>
            ),
            selector: (row) => row.approver_Date ? formatDate(row.approver_Date) : "",
        },
        {
            name: "Remarks",
            selector: (row) => row.remarks,
        }
    ];
    function formatDate(dateString) {
        const months = {
            Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
            Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12"
        };

        const [day, month, year] = dateString.split(" ");
        return `${day}/${months[month]}/${year}`;
    }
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
    // data saving for confirmation
    const convertToXML = (data) => {
        console.log("qns save list:", data);

        // Flatten the array
        const flatData = data.flat();

        if (!Array.isArray(flatData)) {
            console.error("convertToXML expected an array but got:", typeof flatData, flatData);
            return '';
        }

        let xml = `<NewDataSet>`;
        flatData.forEach((item) => {
            xml += `<Table1>`;
            xml += `<QUESTIONID>${item.PK_TRAININGQUESTIONID}</QUESTIONID>`;
            xml += `<OPTIONRATING>${userRatings[item.PK_TRAININGQUESTIONID] || ''}</OPTIONRATING>`;
            // xml += `<OPTIONSUBJECT>""</OPTIONSUBJECT>`;
            // xml += `<OPTIONCHOISE>""</OPTIONCHOISE>`;
            xml += `</Table1>`;
        });
        xml += `</NewDataSet>`;

        return xml;
    };

    const convertToXMLEMP = (item) => {
        console.log("emplist:", item);

        // Convert Confirmation Date to YYYY-MM-DD
        let rawDate = item["Confirmation Date"];
        let formattedDate = "";

        if (rawDate) {
            const parts = rawDate.split("/");
            if (parts.length === 3) {
                const [day, month, year] = parts;
                const dateObj = new Date(`${year}-${month}-${day}`); // now in 'YYYY-MM-DD'

                if (!isNaN(dateObj)) {
                    formattedDate = dateObj.toISOString().split("T")[0]; // '2025-01-27'
                }
            }
        }
        let xml = `<NewDataSet>`;
        xml += `<Table1>`;
        xml += `<REQUESTID>${item.requestID}</REQUESTID>`;
        xml += `<EMPLOYEECODE>${item.code}</EMPLOYEECODE>`;
        xml += `<DOC>${formattedDate}</DOC>`;
        xml += `<REMARKS>${item.remarks || ''}</REMARKS>`;
        xml += `</Table1>`;
        xml += `</NewDataSet>`;

        return xml;
    };


    const handleSaveConfirmAnslist = async (savedata) => {
        // console.log("Save Data:",savedata);
        const xmlData = convertToXML(savedata);
        const xmlDataemp = convertToXMLEMP(rowData);

        try {
            const requestData = {
                actionuser: globalValue,
                actiontype: 'SAVE',
                requestid: rowData.requestID,
                empcode: rowData.code,
                emplistxml: xmlDataemp,
                anslistxmldata: xmlData,
                confmsts: action,
                remarks: remarks,
                exdate: extendedDate,
                flowlevel: rowData.LEVEL_NO,
                requestmastid: rowData.requestmasterid,
                requeststs: ''
            };
            console.log("Saved data:", requestData);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SAVEConfirmAnswerList}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const results = await response.json();
                toast.success("Confirmation Approved successfully");
                setUserRatings({});
                setconfirmationDate('');
                showActionQnsModal(false);
                fetchEmployeeConfirmDetails();
                fetchHistoryDetails();

            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }
    }

    const handleHistoryEmpCodeClick = async (row) => {
        setRowData(row);
        sethistEmpConfirmationData([]);
        try {

            const requestid = row.RequestID;
            const empcode = row.EmployeeCode;
            const flowlevel = row.LevelNumber;
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetConfirmationQuestionAnswer}/${requestid}/${empcode}/${flowlevel}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                sethistEmpConfirmationData(data);

                setshowHistEmpConfirmation(true);

            }

        } catch (error) {
            toast.error(error);
        }
    }

    const handleHistTabClick = async (flowid) => {
        sethistEmpConfirmationData([]);

        try {

            const requestid = rowData.RequestID;
            const empcode = rowData.EmployeeCode;
            const flowlevel = flowid;
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetConfirmationQuestionAnswer}/${requestid}/${empcode}/${flowlevel}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                sethistEmpConfirmationData(data);
                setShowTab(true);

            }

        } catch (error) {
            toast.error(error);
        }
    }

    const handleSearch = (e) => {
        const searchText = e.target.value;
        setConfirmationSearchText(searchText);
        const filtered = confirmationData.filter(item =>
            Object.values(item).some(value =>
                String(value).toLowerCase().includes(searchText.toLowerCase())
            )
        );
        setconfirmData(filtered);
    };


    return (
        <>
            <div className="container-fluid-new topbar_margin">
                <h4 className="text-primary mb-2 text_color" style={{ textDecoration: "underline", color: "red" }} >Confirmation </h4>
                <div className="row mt-4">
                    <div className="d-flex justify-content-end align-items-center position-relative ">
                        <div className={`search-box ${showConfirmationSearch ? "open" : ""}`}>
                            <input
                                type="text"
                                className="form-control"
                                style={{ marginBottom: '14px' }}
                                placeholder="Search..."
                                value={confirmationSearchText}
                                onChange={handleSearch}

                            />
                        </div>

                        {/* Search Icon */}
                        {!showConfirmationSearch && (
                            <a
                                href="#"
                                className="fa fa-search text-danger ms-4"
                                style={{ marginBottom: '24px' }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    setShowConfirmationSearch(true);
                                    setConfirmationSearchText("");
                                }}
                            ></a>
                        )}

                        {/* Close Icon (X) */}
                        {showConfirmationSearch && (
                            <a
                                href="#"
                                className="fa fa-times text-danger ms-4"
                                style={{ marginBottom: '24px' }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    setShowConfirmationSearch(false);
                                    setConfirmationSearchText("");
                                    fetchEmployeeConfirmDetails();
                                }}
                            ></a>
                        )}
                    </div>
                    <DataTable
                        columns={columns}
                        data={confirmData}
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
                        }}

                    />
                    
                    <div className="row mt-4">
                        <Accordion>
                            <Accordion.Item eventKey="0">
                                <Accordion.Header>History</Accordion.Header>
                                <Accordion.Body>
                                    <form className="row gx-2 align-items-center" >
                                        <div className="col-auto" style={{ width: '230px' }}>
                                            <Form.Select value={status} onChange={(e) => setStatusType(e.target.value)}>
                                                <option value="">Select Status</option>
                                                <option value="0">Pending</option>
                                                <option value="1">Confirmed</option>
                                                <option value="2">Extended</option>
                                                <option value="3">Terminated</option>

                                            </Form.Select>
                                        </div>

                                        <div className="col-auto">
                                            <Form.Control type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                                        </div>

                                        <div className="col-auto">
                                            <Form.Control type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
                                        </div>

                                        <div className="col-auto">
                                            <button type="button" onClick={fetchHistoryDetails} className="btn btn-primary  btn_color">Go</button>
                                        </div>
                                    </form>
                                    <div className="row mt-4">
                                        <DataTable
                                            columns={historycolumns}
                                            data={HistoryDetails}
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

                </div>



                {/* Work flow Modal 3 */}
                <Modal style={{ width: "120%", marginLeft: "-2%" }} show={showworkflowModalModal} onHide={handleClose} size="lg" >
                    <Modal.Header closeButton>
                        <Modal.Title>Work Flow History</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <DataTable
                            columns={modalColumns}
                            data={workflowmodalData}
                            customStyles={customStyles}
                        />
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleClose}>
                            Close
                        </Button>
                    </Modal.Footer>
                </Modal>

                <Modal show={showHQAConfirmation} onHide={handleClose} size="lg">
                    <Modal.Header closeButton>
                        <Modal.Title>Confirmation</Modal.Title>
                    </Modal.Header>

                    <Modal.Body>
                        {Array.isArray(qaConfirmationData) &&
                            qaConfirmationData.length > 0 &&
                            Array.isArray(qaConfirmationData[0]) &&
                            qaConfirmationData[0].length > 0 && (
                                <ul className="nav nav-tabs" role="tablist">
                                    {qaConfirmationData[7].map((tab) =>
                                        tab.LEVEL_NO > 1 ? (
                                            <li className="nav-item" role="presentation" key={tab.LEVEL_NO}>
                                                <button
                                                    className="nav-link"
                                                    type="button"
                                                    role="tab"
                                                    onClick={() => handleTabClick(tab.LEVEL_NO, tab.EMPCODE)}
                                                >
                                                    {tab.EMPNAME}
                                                </button>
                                            </li>
                                        ) : null
                                    )}
                                </ul>
                            )}

                        {showTab && (
                            <>
                                {/* Question List */}
                                {qaConfirmationData[3]?.length > 0 &&
                                    qaConfirmationData[3].map((item, index) => {
                                        const matched = qaConfirmationData[2]?.find(
                                            (q) =>
                                                String(q.FK_QUESTIONID) === String(item.PK_TRAININGQUESTIONID)
                                        );
                                        const maxRating = matched?.MAXRATING || 0;

                                        return (
                                            <div
                                                className="border-bottom pb-3 mb-4"
                                                key={item.PK_TRAININGQUESTIONID}
                                            >
                                                <h6 className="text-uppercase">{item.SectionName}</h6>

                                                <div className="row mb-3">
                                                    <div className="col-md-3 fw-bold">
                                                        {item.MANDATORY === 1 && (
                                                            <label style={{ color: "red" }}>*</label>
                                                        )}
                                                        <label>Question {index + 1}:</label>
                                                    </div>
                                                    <div className="col-md-9">
                                                        <p style={{ marginLeft: "-58px" }}>{item.QUESTION}</p>
                                                    </div>
                                                </div>

                                                <div className="row mb-3">
                                                    <div className="col-md-3 fw-bold">Answer:</div>
                                                    <div className="col-md-9">
                                                        <div
                                                            className="d-flex align-items-center"
                                                            style={{ marginLeft: "-56px" }}
                                                        >
                                                            <input
                                                                type="number"
                                                                className="form-control me-2"
                                                                style={{ maxWidth: "100px" }}
                                                                placeholder="Rating"
                                                                value={userRatings[item.PK_TRAININGQUESTIONID] || maxRating}
                                                                onChange={(e) =>
                                                                    setUserRatings({
                                                                        ...userRatings,
                                                                        [item.PK_TRAININGQUESTIONID]: e.target.value,
                                                                    })
                                                                }
                                                                //value={maxRating}
                                                                readOnly={maxRating !== 0}
                                                            />

                                                            <small className="text-danger">
                                                                Max. Rating = {item.MAXRATING}
                                                            </small>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}

                                {/* Remarks + Status */}
                                {qaConfirmationData[1]?.length > 0 ? (
                                    <div className="border-bottom pb-3 mb-4">
                                        <div className="row align-items-center">
                                            <div className="col-md-2 text-muted">Remarks:</div>
                                            <div className="col-md-4 fw-semibold">
                                                {qaConfirmationData[1][0]?.REMARKS || "-"}
                                            </div>
                                            <div className="col-md-2 text-muted">Status:</div>
                                            <div className="col-md-4 fw-semibold text-success">
                                                {qaConfirmationData[1][0]?.STATUS || "-"}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="form-group row">
                                        {/* Overall Remarks */}
                                        <div className="col-md-7">
                                            <label>Overall Remarks</label>
                                            <textarea
                                                className="form-control mdt_feild mandatory"
                                                id="txtremarks"
                                                placeholder="Overall Remarks (max 250 characters)"
                                                maxLength={250}
                                                value={remarks}
                                                onChange={(e) => setRemarks(e.target.value)}
                                            />
                                        </div>

                                        {/* Action Dropdown */}
                                        <div className="col-md-2">
                                            <label>Action</label>
                                            <select
                                                className="dropdown form-control"
                                                id="ddlConfirmationStatus"
                                                value={action}
                                                onChange={(e) => setAction(e.target.value)}
                                            >
                                                <option value="1">Confirm</option>
                                                <option value="2">Extend</option>
                                                <option value="3">Terminate</option>
                                            </select>
                                        </div>

                                        {/* Termination Date */}
                                        {action === '3' && (
                                            <div className="col-md-3" id="divTerminationDate">
                                                <label>Date of Termination</label>
                                                <div className="input-group date defaultDate">
                                                    <input
                                                        className="form-control dateGb dependDate"
                                                        id="txtTerminatDate"
                                                        placeholder="Termination Date"
                                                        type="text"
                                                        value={terminationDate}
                                                        onChange={(e) => setTerminationDate(e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {/* Extend Date */}
                                        {action === '2' && (
                                            <div className="col-md-3" id="DivExtendDate">
                                                <label>Extend Date</label>
                                                <div className="input-group date defaultDate">
                                                    <input
                                                        className="form-control dateGb dependDate mdt_feild"
                                                        id="txtExtendedDate"
                                                        placeholder="Extend Date"
                                                        type="text"
                                                        value={extendedDate}
                                                        onChange={(e) => setExtendedDate(e.target.value)}
                                                    />
                                                    <span className="input-group-addon">
                                                        <span className="glyphicon glyphicon-calendar" />
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Confirmation Date (Always visible) */}
                                        <div className="col-md-3" id="DivConfirmationDate">
                                            <label>Date of confirmation</label>
                                            <div className="input-group date defaultDate">
                                                <input
                                                    className="form-control dateGb dependDate"
                                                    id="txtConfirmationDate"
                                                    name="ConfirmationDate"
                                                    placeholder="Confirmation Date"
                                                    type="text"
                                                    value={confirmationDate}
                                                    disabled
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </Modal.Body>

                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleClose}>
                            Close
                        </Button>
                        <Button variant="secondary" onClick={() => handleSaveConfirmAnslist(confirmQuestionnaireData)} className="btn_color" >Submit</Button>
                    </Modal.Footer>
                </Modal>

                {/* History */}
                <Modal show={showHistEmpConfirmation} onHide={handleClose} size="lg">
                    <Modal.Header closeButton>
                        <Modal.Title>Confirmation</Modal.Title>
                    </Modal.Header>

                    <Modal.Body>
                        {Array.isArray(histEmpConfirmationData) &&
                            histEmpConfirmationData.length > 0 &&
                            Array.isArray(histEmpConfirmationData[0]) &&
                            histEmpConfirmationData[0].length > 0 && (
                                <ul className="nav nav-tabs" role="tablist">
                                    {histEmpConfirmationData[0].map((tab) =>
                                        tab.LEVEL_NO > 1 ? (
                                            <li className="nav-item" role="presentation" key={tab.LEVEL_NO}>
                                                <button
                                                    className="nav-link"
                                                    type="button"
                                                    role="tab"
                                                    onClick={() => handleHistTabClick(tab.LEVEL_NO)}
                                                >
                                                    {tab.EMPNAME}
                                                </button>
                                            </li>
                                        ) : null
                                    )}
                                </ul>
                            )}

                        {showTab && (
                            <>
                                {/* Question List */}
                                {histEmpConfirmationData[3]?.length > 0 &&
                                    histEmpConfirmationData[3].map((item, index) => {
                                        const matched = histEmpConfirmationData[2]?.find(
                                            (q) =>
                                                String(q.FK_QUESTIONID) === String(item.PK_TRAININGQUESTIONID)
                                        );
                                        const maxRating = matched?.MAXRATING || 0;

                                        return (
                                            <div
                                                className="border-bottom pb-3 mb-4"
                                                key={item.PK_TRAININGQUESTIONID}
                                            >
                                                <h6 className="text-uppercase">{item.SectionName}</h6>

                                                <div className="row mb-3">
                                                    <div className="col-md-3 fw-bold">
                                                        {item.MANDATORY === 1 && (
                                                            <label style={{ color: "red" }}>*</label>
                                                        )}
                                                        <label>Question {index + 1}:</label>
                                                    </div>
                                                    <div className="col-md-9">
                                                        <p style={{ marginLeft: "-58px" }}>{item.QUESTION}</p>
                                                    </div>
                                                </div>

                                                <div className="row mb-3">
                                                    <div className="col-md-3 fw-bold">Answer:</div>
                                                    <div className="col-md-9">
                                                        <div
                                                            className="d-flex align-items-center"
                                                            style={{ marginLeft: "-56px" }}
                                                        >
                                                            <input
                                                                type="number"
                                                                className="form-control me-2"
                                                                style={{ maxWidth: "100px" }}
                                                                placeholder="Rating"
                                                                value={maxRating}
                                                                readOnly
                                                            />
                                                            <small className="text-danger">
                                                                Max. Rating = {item.MAXRATING}
                                                            </small>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}

                                {/* Remarks + Status */}
                                {histEmpConfirmationData[1]?.length > 0 && (
                                    <div className="border-bottom pb-3 mb-4">
                                        <div className="row align-items-center">
                                            <div className="col-md-2 text-muted">Remarks:</div>
                                            <div className="col-md-4 fw-semibold">
                                                {histEmpConfirmationData[1][0]?.REMARKS || "-"}
                                            </div>
                                            <div className="col-md-2 text-muted">Status:</div>
                                            <div className="col-md-4 fw-semibold text-success">
                                                {histEmpConfirmationData[1][0]?.STATUS || "-"}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </Modal.Body>

                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleClose}>
                            Close
                        </Button>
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


export default ConfirmationApproval;
