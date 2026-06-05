import React, { useState, useRef, useEffect, useMemo } from "react";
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
import * as XLSX from "xlsx";
import Accordion from 'react-bootstrap/Accordion';
import DataTable from "react-data-table-component";
import { Button, Modal, Tabs, Tab, Spinner } from "react-bootstrap";
import axios from "axios";
import { Autocomplete, TextField, CircularProgress } from "@mui/material";
import Select from 'react-select';
import Choices from "choices.js";
import 'choices.js/public/assets/styles/choices.min.css';
import HRConfirmation from "./HRConfirmation";



const HRSeperation = () => {
    const [showSearch, setShowSearch] = useState(false);
    const [columnFilters, setColumnFilters] = useState({});
    const toggleSearch = () => {
        setShowSearch(prev => !prev);
    };
    const [showHistSearch, setShowHistSearch] = useState(false);
    const [histColumnFilters, setHistColumnFilters] = useState({});
    const toggleHistSearch = () => {
        setShowHistSearch(prev => !prev);
    };
    const [clearanceHistory, setClearanceHistory] = useState([]);
    const [clearanceList, setclearanceList] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [show, setShow] = useState(false);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [modalData, setModalData] = useState([]);
    const [showHistoryExitInterview, setshowHistoryExitInterview] = useState(false);
    const [historyExitInterviewDetails, setHistoryExitInterviewDetails] = useState([]);
    const [initiateClearance, setInitiateClearance] = useState([[], []]);
    const [showInitiateClearance, setShowInitiateClearance] = useState(false);
    const [optDepartment, setoptDepartment] = useState([]);
    const [optionsEmployee, setOptionsEmployee] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);

    const [initiateClearances, setInitiateClearances] = useState([[], []]);
    const [selectedEmployee, setSelectedEmployee] = useState("");
    const [initiateseparation, setinitiateseparation] = useState(false);
    const [inlineFromDate, setinlineFromDate] = useState("");
    const [inlineToDate, setinlineToDate] = useState("");
    const [filterOn, setfilterOn] = useState("S");
    const [filterType, setfilterType] = useState("A");

    const [noticePeriod, setnoticePeriod] = useState("");
    const [separationDate, setseparationDate] = useState(() =>
        new Date().toISOString().split('T')[0]
    );
    const [lastwdDate, setlastwdDate] = useState("");
    const [lwdDate, setlwdDate] = useState("");
    const [requestType, setRequestType] = useState("6");
    const [reasonType, setReasonType] = useState("");
    const [proposedDate, setproposedDate] = useState("");
    const [reasons, setReasons] = useState([]);
    const [remark, setremark] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [showHistoryCheckListModal, setshowHistoryCheckListModal] = useState(false);
    const [historyCheckList, setHistoryCheckList] = useState([]);
    const [showApproveClearanceModal, setshowApproveClearanceModal] = useState(false);
    const [resignationID, setResignationID] = useState("");

    const [showMapCheckListModal, setshowMapCheckListModal] = useState(false);
    const [mappingCheckList, setMappingCheckList] = useState([]);
    const [employeeCheckList, setEmployeeCheckList] = useState([]);
    const [mapDepartment, setMapDepartment] = useState("");
    const [questionIDs, setQuestionIDs] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [mapchklstID, setmapchklstID] = useState("");
    const [showQuestionEditModal, setshowQuestionEditModal] = useState(false);
    const [editedRowData, setEditedRowData] = useState([]);
    const [activeTab, setActiveTab] = useState('Confirmation');

    const fetchEmployeeChecklist = async (rowdata) => {
        setEmployeeCheckList([]);
        setQuestionIDs([]);
        const requestData = {
            action: "SELECT",
            id: String(rowdata.ID),
            questionid: "",
            deptcode: rowdata.FK_DEPTCODE,
            actionuser: rowdata.FK_EMP_CODE.split(" ~ ")[0],
            tempid: String(rowdata.TEMPLATEID)

        };

        setMapDepartment(rowdata.DEPT_DESC);

        //console.log("requestData", requestData);

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeMapChecklist}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const results = await response.json();
                //console.log(results);
                setEmployeeCheckList(results);
                const questionListIds = results[0].QUESTIONLIST.split(",").map(id => id.trim());
                setQuestionIDs(questionListIds);

            }
            else { setEmployeeCheckList([]); }
        } catch (error) {

            toast.error("An error occurred while getting the checklist.", error);
        }

    }

    const fetchMappingChecklist = async () => {
        setMappingCheckList([]);
        try {
            const questionid = "0";
            const actionuser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetMapChecklistDetails}/${questionid}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                //console.log(data);
                setMappingCheckList(data);
            }

        } catch (error) {

            toast.error("An error occurred while fetching checklist.", error);
        }


    }

    const SaveMapChecklistData = async () => {
        const selectedIdsString = questionIDs.join(",");

        const requestData = {
            action: "ADD",
            id: String(mapchklstID),
            questionid: selectedIdsString,
            deptcode: "",
            actionuser: globalValue,
            tempid: ""

        };


        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeMapChecklist}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const results = await response.json();
                //console.log(results);
                toast.success("Saved successfully.")
                setshowMapCheckListModal(false);
            }

        } catch (error) {

            toast.error("An error occurred while getting the checklist.", error);
        }
    }

    const UpdateClearanceQuestions = async () => {


        const requestData = {
            questid: String(editedRowData.ID),
            questname: String(editedRowData.QUESTION),
            isactive: String(editedRowData.ACTIVE),
            actionuser: globalValue

        };


        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateClearanceQuestions}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const results = await response.json();
                //console.log(results);
                toast.success("Saved successfully.")
                setshowQuestionEditModal(false);
                fetchMappingChecklist();
            }

        } catch (error) {

            toast.error("An error occurred while getting the checklist.", error);
        }
    }

    const handleMappingChecklist = async (row) => {
        setshowMapCheckListModal(true);
        setmapchklstID(row.ID);
        fetchEmployeeChecklist(row);
        fetchMappingChecklist();
    }

    const fetchClearanceListHistory = async () => {

        const requestData = {
            actionuser: globalValue,
            frmdate: fromDate,
            todate: toDate,

        };

        //console.log("requestData", requestData);

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetClearanceListHistory}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const results = await response.json();
                setClearanceHistory(results);
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }

    }

    const fetchClearanceList = async () => {
        setclearanceList([]);
        const requestData = {
            actionuser: globalValue,
            frmdate: inlineFromDate,
            todate: inlineToDate,
            status: filterOn,
            type: filterType

        };

        console.log("requestData", requestData);

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetClearanceList}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const results = await response.json();
                //console.log(results);
                setclearanceList(results);
            }
            else { setclearanceList([]); }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }

    }

    
    const convertToXML = (data) => {
        let xml = `<NewDataSet>`;
        data.forEach((item) => {
            xml += `<Table1>`;
            xml += `<ID>${item.ID}</ID>`;
            xml += `<REMARKS>${item.REMARKS || ''}</REMARKS>`;
            xml += `<STATUS>${item.STATUS === 'True' ? 1 : 0}</STATUS>`;
            xml += `<RECOVERY_AMOUNT>${item.RECOVERY_AMOUNT || 0}</RECOVERY_AMOUNT>`;
            xml += `</Table1>`;
        });
        xml += `</NewDataSet>`;
        return xml;
    };


    const handleHistoryCheckList = async (regid, type) => {
        setResignationID(regid);
        setHistoryCheckList([]);
        if (type === "checklist") { setshowHistoryCheckListModal(true); } else { setshowApproveClearanceModal(true); }


        try {
            const requestData = {
                regid: regid,
                action: "SELECT",
                xmldata: "",
                actionuser: globalValue

            };
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetHistoryCheckList}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                //console.log(results);
                setHistoryCheckList(results);
            }
            else { setHistoryCheckList([]); }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }

    }

    const handleSaveClearance = async () => {

        const xmlData = convertToXML(historyCheckList);

        try {
            const requestData = {
                regid: resignationID,
                action: "SAVE",
                xmldata: xmlData,
                actionuser: globalValue

            };
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetHistoryCheckList}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                toast.success("Record saved successfully");
                setHistoryCheckList([]);
                setshowApproveClearanceModal(false);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }

    }

    const handleApproveClearance = async () => {
        try {
            const requestData = {
                regid: resignationID,
                actionuser: globalValue

            };
            //console.log(requestData);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateClearanceApproval}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                toast.success("Clearance approved successfully");
                setshowApproveClearanceModal(false);
                setRefreshKey((prev) => prev + 1);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }
    }

    const convertToInitiateXML = (data) => {
        let xml = `<NewDataSet>`;
        data.forEach((item) => {
            xml += `<Table1>`;
            xml += `<ID>${item.ID}</ID>`;
            xml += `<FK_DEPTCODE>${item.FK_DEPTCODE}</FK_DEPTCODE>`;
            xml += `<EMPLOYEE_CODE>${item.FK_EMP_CODE.split(" ~ ")[0]}</EMPLOYEE_CODE>`;
            xml += `</Table1>`;
        });
        xml += `</NewDataSet>`;
        return xml;
    };

    const handleInitiateClearanceChecklist = async () => {

        const xmlData = convertToInitiateXML(initiateClearance[1]);
        try {
            const requestData = {
                regid: resignationID,
                tempid: `${initiateClearance[1][0].TEMPLATEID}`,
                xmldata: xmlData,
                actionuser: globalValue

            };
            //console.log(requestData);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InitiateClearanceChecklist}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                toast.success("Clearance Initiated successfully");
                setShowInitiateClearance(false);
                setRefreshKey((prev) => prev + 1);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }
    }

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

    const fetchEmployeeDetails = async (empcode) => {
        try {
            const actionUser = empcode;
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
        setshowHistoryExitInterview(false);
        setShowInitiateClearance(false);
        setinitiateseparation(false);
        setSelectedEmployee("");
        setRequestType("6");
        setseparationDate("");
        setReasonType("");
        setnoticePeriod("");
        setlwdDate("");
        setproposedDate("");
        setremark("");
        setOptionsEmployee([]);
        setSearch("");
        setshowHistoryCheckListModal(false);
        setshowApproveClearanceModal(false);
        setshowMapCheckListModal(false);

    };

    const handleMapClose = () => {

        setshowMapCheckListModal(false);

    };

    const handleQuestEditClose = () => {

        setshowQuestionEditModal(false);

    };




    const modalColumns = [
        {
            name: "Level No.",
            selector: (row) => row.level_No, wrap: true
        },
        {
            name: "Assign To",
            selector: (row) => row.assigneTo, wrap: true
        },
        {
            name: "Approver Code",
            selector: (row) => row.approver_Code, wrap: true
        },
        {
            name: "Approver Name",
            selector: (row) => row.approver_Name, wrap: true
        },
        {
            name: "Request Status",
            selector: (row) => row.request_Status, wrap: true
        },
        {
            name: "Approval Date",
            selector: (row) => row.approver_Date ? formatDate(row.approver_Date) : "", wrap: true
        },
        {
            name: "Remarks",
            selector: (row) => row.remarks, wrap: true
        }
    ];

    const handleExitInterview = async (employeecode) => {
        setshowHistoryExitInterview(true);
        LoadExitInterview(employeecode);
    }

    const LoadExitInterview = async (employeecode) => {

        try {
            const actionUser = employeecode;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETEMPEXITINTERVIEWQUESTION}/${actionUser}`);
            if (response.ok) {
                const data = await response.json();
                //console.log(data);
                setHistoryExitInterviewDetails(data);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching notice period.");
        }


    }

    const LoadInitiateClearance = async (regid) => {
        setResignationID(regid);
        setInitiateClearance([]);
        try {

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmpClearanceTemplate}/${regid}`);
            if (response.ok) {
                const data = await response.json();
                //console.log(data);
                setInitiateClearance(data);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching notice period.");
        }


    }

    const handleInitiateClearance = (regid) => {
        console.log("Regid :", regid);
        setShowInitiateClearance(true);
        LoadInitiateClearance(regid);

    }

    const fetchDepartmentsName = async () => {
        try {

            const empResponse = await fetch(`${config.apiBaseUrl}${config.endpoints.getEmpPosition}`);
            const empData = await empResponse.json();
            setoptDepartment(empData[0].empdept);



        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const handleAddRow = () => {
        const newRow = {
            ID: Date.now(), // temporary unique ID
            FK_DEPTCODE: "",
            FK_EMP_CODE: "",
            TEMPLATEID: 3,
        };

        const updatedList = [...initiateClearance[1], newRow];
        setInitiateClearance([initiateClearance[0], updatedList]);
    };

    const handleRemoveRow = () => {
        if (initiateClearance[1].length === 0) return;

        const updatedList = [...initiateClearance[1]];
        updatedList.pop();
        setInitiateClearance([initiateClearance[0], updatedList]);
    };


    const fetchEmployees = async (inputValue) => {
        if (inputValue.length < 2) return; // Avoid unnecessary API calls
        setLoading(true);
        setOptionsEmployee([]);
        const keyValue = inputValue;
        const actionUser = globalValue;
        const dirFlag = "D";

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeAutoCompleteLoc}/${keyValue}/${actionUser}/${dirFlag}`

            );
            const data = await response.json();

            if (Array.isArray(data)) {
                setOptionsEmployee(data); // Store full objects for better control
            } else {
                console.error("Unexpected response format:", data);
                setOptionsEmployee([]);
            }
        } catch (error) {
            console.error("Error fetching employees:", error);
            setOptionsEmployee([]);
        } finally {
            setLoading(false);
        }
    };

    const getOptions = () => {
        switch (filterOn) {
            case "S":
                return (
                    <>
                        <option value="A">Approved</option>
                        <option value="P">Pending</option>
                        <option value="R">Rejected</option>
                    </>
                );
            case "T":
                return (
                    <>
                        <option value="C">Completed</option>
                    </>
                );
            case "C":
                return (
                    <>
                        <option value="C">Completed</option>
                        <option value="P">Pending</option>
                        <option value="T">To be initiated</option>
                    </>
                );
            case "E":
                return (
                    <>
                        <option value="P">Pending</option>
                        <option value="C">Completed</option>
                    </>
                );

        }
    };

    const handleSeperationAprrove = async (e) => {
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
                ISREQUESTEDBYHR: "Y",
                EMPCODE: selectedEmployee,
                NEWSTATUS: requestType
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
                        ISREQUESTEDBYHR: "Y",
                        EMPCODE: selectedEmployee,
                        NEWSTATUS: requestType
                    }
                )
            });

            const data = await response.json(); // Properly awaiting the response
            //console.log(data);

            if (response.ok) {

                // Check if "results" exists and use it, otherwise show a default success message
                toast.success(data.results);
                setinitiateseparation(false);       // Hide form
                setSelectedEmployee("");            // Reset selected employee
                setRequestType("6");                // Reset to default if needed
                setseparationDate("");
                setReasonType("");
                setnoticePeriod("");
                setlwdDate("");
                setproposedDate("");
                setremark("");
                setOptionsEmployee([]);            // Optional: clear employee options
                setSearch("");                     // Clear search field
                setRefreshKey((prev) => prev + 1);

            } else {
                // If the request fails, show the correct error message
                toast.error("Error: " + (data.results ? data.results : "Failed to insert request"));
            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
        }
    };


    useEffect(() => {
        fetchClearanceListHistory();
        fetchClearanceList();
        fetchDepartmentsName();
        fetchReasons();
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


    const colClearHistory = [

        { id:"code",name: "Code", selector: (row) => row.Code, sortable: true, wrap: true },
        {  id:"name",name: "Name", selector: (row) => row.Name, sortable: true, wrap: true },
        {  id:"department",name: "Department", selector: (row) => row.Department, sortable: true, wrap: true },
        { id:"employeestatus", name: <div>Employee <br /> Status</div>, selector: (row) => row["Employee Status"], sortable: true, wrap: true },
        {  id:"separationdate",name: <div>Separation <br /> Date</div>, selector: (row) => row["Separation Date"], sortable: true, wrap: true },
        {  id:"lastworkingdate",name: <div>Last <br /> Working <br /> Date</div>, selector: (row) => row["Last Working Date"], sortable: true, wrap: true },
        {  id:"noticeperiod",name: <div>Notice <br /> Period</div>, selector: (row) => row["Notice Period"], sortable: true, wrap: true },
        {  id:"reason",name: "Reason", selector: (row) => row.Reason, sortable: true, wrap: true },
        { name: "Remarks", selector: (row) => row.Remarks, sortable: true, wrap: true, width: "150px" },
        { id:"status", name: "Status", selector: (row) => row.Status, sortable: true, wrap: true },
        {
            name: <div>View <br /> Checklist</div>,
            selector: (row) => {
                if (row["nosort-View Checklist"] !== "") {
                    return (
                        <a href="#"
                            onClick={() => handleHistoryCheckList(row.regid, "checklist")}
                        >
                            Checklist
                        </a>
                    );
                }
            },
            sortable: true
        },
        {
            name: <div>Exit <br /> Interview</div>, selector: (row) => {
                if (row["nosort-Exit Interview"] !== "") {
                    return (
                        <a href="#"
                            onClick={() => handleExitInterview(row.empcode)}
                        >
                            View Exit <br /> Interview
                        </a>
                    );
                }
            }, sortable: true, width: "100px"
        },


        {
            name: "View Action",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleViewAction(row.regid, "28")}
                >
                    <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },

    ];

    const colClearList = [
    { id: "code", name: "Code", selector: (row) => row.Code, sortable: true, wrap: true },
    { id: "name", name: "Name", selector: (row) => row.Name, sortable: true, wrap: true },
    { id: "department", name: "Department", selector: (row) => row.Department, sortable: true, wrap: true },
    { id: "separationdate", name: <div>Separation <br /> Date</div>, selector: (row) => row["Separation Date"], sortable: true, wrap: true },
    { id: "lastworkingdate", name: <div>Last <br /> Working <br /> Date</div>, selector: (row) => row["Last Working Date"], sortable: true, wrap: true },
    { id: "noticeperiod", name: <div>Notice <br /> Period</div>, selector: (row) => row["Notice Period"], sortable: true, wrap: true },
    { id: "reason", name: "Reason", selector: (row) => row.Reason, sortable: true, wrap: true },
    { name: "Remarks", selector: (row) => row.Remark, sortable: true, wrap: true, width: "150px" },
    { id: "status", name: "Status", selector: (row) => row.Status, sortable: true, wrap: true },
    // Adding a default column when filterType is neither "A", "P", nor "R"
];

let additionalColumns = [];

// Conditional columns based on filterType
if (filterType === "A") {
    additionalColumns = [
        {
            name: "Clearance",
            selector: (row) => {
                if (row["nosort-Clearance"] !== "") {
                    return (
                        <a href="#"
                            onClick={() => handleInitiateClearance(row.regid)}
                        >
                            Initiate <br /> Clearance
                        </a>
                    );
                }
            },
            sortable: true
        },
        {
            name: <div>Approve <br /> Clearance</div>,
            selector: (row) => {
                if (row["nosort-Approve Clearance"] !== "") {
                    return (
                        <a href="#"
                            onClick={() => handleHistoryCheckList(row.regid, "clearance")}
                        >
                            Approve <br /> Clearance
                        </a>
                    );
                }
            },
            sortable: true,
            width: "100px"
        },
        {
            name: <div>Exit <br /> Interview</div>,
            selector: (row) => {
                if (row["nosort-Exit Interview"] !== "") {
                    return (
                        <a href="#"
                            onClick={() => handleExitInterview(row.empcode)}
                        >
                            View Exit <br /> Interview
                        </a>
                    );
                }
            },
            sortable: true,
            width: "100px"
        },
    ];
} else if (filterType === "P") {
    additionalColumns = [
        {
            id: "status",
            name: "Pending With",
            selector: (row) => row["Pending With"],
            sortable: true,
            wrap: true
        }
    ];
} else if (filterType === "R") {
    additionalColumns = [
        {
            id: "status",
            name: "Rejected By",
            selector: (row) => row["Rejected By"],
            sortable: true,
            wrap: true
        }
    ];
}

// Merging all columns
const finalColumns = [...colClearList, ...additionalColumns];

// View Action Column (always added)
finalColumns.push({
    name: "View Action",
    cell: (row) => (
        <button
            className="btn btn-outline-secondary"
            style={{ border: "none", background: "transparent" }}
            onClick={() => handleViewAction(row.regid, "28")}
        >
            <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
        </button>
    ),
    ignoreRowClick: true,
    allowOverflow: true,
    button: true,
});




    const handleRowSelect = (id) => {
        setQuestionIDs((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };


    const handleQuestionEdit = (data) => {
        //console.log(data);
        setshowQuestionEditModal(true);
        setEditedRowData(data);
    }

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setEditedRowData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? (checked ? "True" : "False") : value
        }));
    };


    const colMapChecklist = [
        {
            name: "",
            cell: (row) => (
                <input
                    type="checkbox"
                    checked={questionIDs.includes(row.ID)}
                    onChange={() => handleRowSelect(row.ID)}
                />
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            width: "50px"
        },
        { name: "Questions", selector: (row) => row.QUESTION, sortable: true, wrap: true },
        {
            name: "Status",
            selector: (row) => (row.ACTIVE === "True" ? "Active" : "Inactive"),
            sortable: true,
            wrap: true
        },
        {
            name: "Action",
            cell: (row) => (
                <button
                    type="button"
                    className="fa fa-pencil"
                    style={{
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        color: "#007bff", // Optional: pencil icon color (Bootstrap blue)
                        fontSize: "16px"
                    }}
                    onClick={() => handleQuestionEdit(row)} // define this function to handle edits
                />
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            sortable: false,
            wrap: true
        }

    ];


    const handleRecoveryChange = (index, value) => {
        const updated = [...historyCheckList];
        updated[index].RECOVERY_AMOUNT = value;
        setHistoryCheckList(updated);
    };

    const handleRemarkChange = (index, value) => {
        const updated = [...historyCheckList];
        updated[index].REMARKS = value;
        setHistoryCheckList(updated);
    };

    const handleStatusChange = (index, checked) => {
        const updated = [...historyCheckList];
        updated[index].STATUS = checked ? 'True' : 'False'; // or 1/0 depending on your logic
        setHistoryCheckList(updated);
    };


    const colHisCheckList = [
        { name: "Approver Name", selector: (row) => row.APPROVER_NAME, sortable: true, wrap: true },
        { name: "Department", selector: (row) => row.DEPT_DESC, sortable: true, wrap: true },
        { name: "Question", selector: (row) => row.QUESTION, sortable: true, wrap: true },

        {
            name: "Recovery Amount",
            cell: (row, index) => (
                <input
                    type="number"
                    className="form-control"
                    value={row.RECOVERY_AMOUNT || ''}
                    onChange={(e) => handleRecoveryChange(index, e.target.value)}
                />
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            wrap: true,
        },
        {
            name: "Remarks",
            cell: (row, index) => (
                <input
                    type="text"
                    className="form-control mandatory"
                    value={row.REMARKS || ''}
                    onChange={(e) => handleRemarkChange(index, e.target.value)}
                />
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            wrap: true,
        },
        {
            name: "Status",
            cell: (row, index) => (
                <input
                    type="checkbox"
                    checked={row.STATUS === 'True'}
                    onChange={(e) => handleStatusChange(index, e.target.checked)}
                />
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            wrap: true,
        },
    ];


    const handleHistoryGo = async (e) => {
        e.preventDefault();
        fetchClearanceListHistory();
    }

    const handleHistFilterChange = (colId, value) => {
        
        setHistColumnFilters(prev => ({
            ...prev,
            [colId]: value
        }));
    };


    const handleFilterChange = (colId, value) => {
        setColumnFilters(prev => ({
            ...prev,
            [colId]: value
        }));

        
    };
    const extractTextFromJSX = (jsx) => {
        // If it's a JSX element, extract the text content
        if (typeof jsx === 'string') {
            return jsx;
        }
        if (React.isValidElement(jsx)) {
            // Extract text content using React.Children.toArray
            return React.Children.toArray(jsx.props.children)
                .filter(child => typeof child === 'string')
                .join(''); // Concatenate the text
        }
        return '';
    };

    const filteredData = useMemo(() => {
        return clearanceList.filter(row =>
            colClearList.every(col => {
                const filterValue = columnFilters[col.id];
                if (!filterValue) return true;
                const rowValue = col.selector ? col.selector(row) : '';
                return rowValue?.toString().toLowerCase().includes(filterValue.toLowerCase());
            })
        );
    }, [clearanceList, columnFilters, colClearList]);

    const filteredHistData = useMemo(() => {
        return clearanceHistory.filter(row =>
            colClearHistory.every(col => {
                const filterValue = histColumnFilters[col.id];
                if (!filterValue) return true;
                const rowValue = col.selector ? col.selector(row) : '';
                return rowValue?.toString().toLowerCase().includes(filterValue.toLowerCase());
            })
        );
    }, [clearanceHistory, histColumnFilters, colClearHistory]);



    const exportToCSV = () => {
        // Step 1: Define columns you want in the export
        const exportData = filteredData.map((item) => ({
            Code: item.Code || "",                  // Employee Code
            Name: item.Name || "",                  // Employee Name
            Department: item.Department || "",
            "Separation Date": item["Separation Date"] || "",
            "Last Working Date": item["Last Working Date"] || "",
            "Notice Period": item["Notice Period"] || "",
            Reason: item.Reason || "",
            Remark: item.Remark || "",
            Status: item.Status || "",
        }));

        // Step 2: Generate and export the file
        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Separation");
        XLSX.writeFile(wb, "Separation.xlsx");
    };


    return (
        <>
            <div className="container-fluid-new">


                <div className="row mt-4">


                    <div class="row">
                        <div class="col-md-9" style={{ borderRight: '1px solid #e7eaec' }}>
                            <h5 className="mb-4" style={{ marginLeft: '40%' }}>Search</h5>
                            <div class="row align-items-center">

                                <div class="col d-flex align-items-center">
                                    <label for="filterOn" class="me-2" style={{ width: '30%' }}>Filter On</label>
                                    <select id="filterOn" class="form-select" style={{ width: '70%' }} value={filterOn} onChange={(e) => setfilterOn(e.target.value)}>
                                        <option value="S" selected="selected">Separation</option>
                                        <option value="T">Termination</option>
                                        <option value="C">Clearance</option>
                                        <option value="E">Exit Interview</option>
                                    </select>
                                </div>


                                <div class="col d-flex align-items-center">
                                    <label for="filterType" class="me-2" style={{ width: '30%' }}>Filter Type</label>
                                    <select
                                        id="filterType"
                                        className="form-select"
                                        style={{ width: '70%' }}
                                        value={filterType}
                                        onChange={(e) => setfilterType(e.target.value)}
                                    >
                                        {getOptions()}
                                    </select>
                                </div>


                                <div class="col d-flex align-items-center">
                                    <button type="submit" class="btn btn-primary btn_color" onClick={fetchClearanceList}>Go</button>
                                </div>
                            </div>


                            <div class="row mt-3 ">
                                <div class="col-auto">
                                    <input type="date" class="form-control" id="inlineFormInput" placeholder="From Date" value={inlineFromDate} onChange={(e) => setinlineFromDate(e.target.value)} />
                                </div>
                                <div class="col-auto">
                                    <input type="date" class="form-control" id="inlineFormInput" placeholder="To Date" value={inlineToDate} onChange={(e) => setinlineToDate(e.target.value)} />
                                </div>

                            </div>


                        </div>

                        <div class="col-md-3">
                            <h5 className="mb-4" style={{ textAlign: 'center' }}>Actions</h5>
                            <div class="col-auto text-center">
                                <div class="dropdown">
                                    <button class="btn btn-primary btn_color" onClick={() => setinitiateseparation(true)} type="button">
                                        Initiate Separation
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="mt-4">
                        {clearanceList.length > 0 && (

                            <div className="row mb-3">
                                <div className="col-md-12 d-flex justify-content-end">
                                    <a
                                        href="#"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            exportToCSV();
                                        }}
                                        style={{
                                            color: "#f55867",
                                            textDecoration: "none",
                                            cursor: "pointer",
                                            fontWeight: "bold"
                                        }}
                                    >
                                        Export to Excel
                                    </a>

                                </div>
                            </div>
                        )}
                        <div className="row align-items-center">
                            <div className="col">
                                <div className="d-flex align-items-center justify-content-between">

                                    {/* Search Inputs Container */}
                                    <div className="flex-grow-1">
                                        {showSearch && (
                                            <div className="d-flex flex-wrap gap-2">
                                                {colClearList.map((col) => {
                                                    const isJSXElement = React.isValidElement(col.name);
                                                    const colName = isJSXElement ? extractTextFromJSX(col.name) : col.name;

                                                    if (colName !== "Remarks" && colName !== "Clearance" 
                                                        && colName !== "Approve  Clearance" && colName !== "Exit  Interview" 
                                                        && colName !== "View Action") {
                                                        return (
                                                            <input
                                                                key={col.id}
                                                                className="form-control"
                                                                placeholder={typeof col.name === "string" ? col.name : extractTextFromJSX(col.name) || ""}
                                                                value={columnFilters[col.id] || ''}
                                                                onChange={(e) => handleFilterChange(col.id, e.target.value)}
                                                                style={{
                                                                    fontSize: "12px",
                                                                    width: "120px",
                                                                    minWidth: "100px",
                                                                    padding: "2px 6px",
                                                                }}
                                                            />
                                                        );
                                                    }

                                                })}

                                            </div>
                                        )}
                                    </div>

                                    {/* Search Icon */}
                                    <div style={{ width: "40px", textAlign: "right" }}>
                                        <a
                                            href="#"
                                            className="fa fa-search text-danger ms-3"
                                            onClick={(e) => {
                                                e.preventDefault();

                                                // Toggle visibility
                                                setShowSearch((prev) => {
                                                    const nextState = !prev;
                                                    // If hiding, clear all filters
                                                    if (!nextState) {
                                                        setColumnFilters({});
                                                    }

                                                    return nextState;
                                                });
                                            }}
                                            style={{ fontSize: "16px", cursor: "pointer" }}
                                            title={showSearch ? "Hide search" : "Show search"}
                                        ></a>

                                    </div>

                                </div>
                            </div>
                        </div>
                        <DataTable
                            columns={finalColumns}
                            data={filteredData}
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
                </div>
                <div className="row mt-4">
                    <Accordion>
                        <Accordion.Item eventKey="0">
                            <Accordion.Header>History</Accordion.Header>
                            <Accordion.Body>
                                <form className="row gx-2 align-items-center" >

                                    <div className="col-auto">

                                        <input
                                            type="Date"
                                            className="form-control"
                                            id="frmDate"
                                            placeholder="FromDate"
                                            value={fromDate}
                                            onChange={(e) => setFromDate(e.target.value)}
                                        />
                                    </div>

                                    <div className="col-auto">

                                        <input
                                            type="Date"
                                            className="form-control"
                                            id="toDate"
                                            placeholder="To Date"
                                            value={toDate}
                                            onChange={(e) => setToDate(e.target.value)}
                                        />
                                    </div>

                                    <div className="col-auto">
                                        <button type="submit" className="btn btn-primary  btn_color" onClick={handleHistoryGo}>Go</button>
                                    </div>
                                </form>
                                <div className="row mt-4">
                                    <div className="row align-items-center">
                                        <div className="col">
                                            <div className="d-flex align-items-center justify-content-between">

                                                {/* Search Inputs Container */}
                                                <div className="flex-grow-1">
                                                    {showHistSearch && (
                                                        <div className="d-flex flex-wrap gap-2">
                                                            {colClearHistory.map((col) => {
                                                                const isJSXElement = React.isValidElement(col.name);
                                                                const colName = isJSXElement ? extractTextFromJSX(col.name) : col.name;

                                                                if (colName !== "View  Checklist" && colName !== "Exit  Interview"
                                                                    && colName !== "Remarks" && colName !== "View Action") {
                                                                    return (
                                                                        <input
                                                                            key={col.id}
                                                                            className="form-control"
                                                                            placeholder={typeof col.name === "string" ? col.name : extractTextFromJSX(col.name) || ""}
                                                                            value={histColumnFilters[col.id] || ''}
                                                                            onChange={(e) => handleHistFilterChange(col.id, e.target.value)}
                                                                            style={{
                                                                                fontSize: "12px",
                                                                                width: "120px",
                                                                                minWidth: "100px",
                                                                                padding: "2px 6px",
                                                                            }}
                                                                        />
                                                                    );
                                                                }

                                                            })}

                                                        </div>
                                                    )}
                                                </div>

                                                {/* Search Icon */}
                                                <div style={{ width: "40px", textAlign: "right" }}>
                                                    <a
                                                        href="#"
                                                        className="fa fa-search text-danger ms-3"
                                                        onClick={(e) => {
                                                            e.preventDefault();

                                                            // Toggle visibility
                                                            setShowHistSearch((prev) => {
                                                                const nextState = !prev;
                                                                // If hiding, clear all filters
                                                                if (!nextState) {
                                                                    setHistColumnFilters({});
                                                                }

                                                                return nextState;
                                                            });
                                                        }}
                                                        style={{ fontSize: "16px", cursor: "pointer" }}
                                                        title={showHistSearch ? "Hide search" : "Show search"}
                                                    ></a>

                                                </div>

                                            </div>
                                        </div>
                                    </div>
                                    <DataTable
                                        columns={colClearHistory}
                                        data={filteredHistData}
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


            </div>



            <ToastContainer />

            {/* Separation modals */}
            <Modal show={showHistoryModal} onHide={handleClose} size="lg" >
                <Modal.Header closeButton>
                    <Modal.Title>Work Flow History</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <DataTable

                        columns={modalColumns}
                        data={modalData}
                    //customStyles={customStyles}
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal size="lg" show={showHistoryExitInterview} onHide={handleClose}>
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
                                        <input type="text" className="form-control" placeholder="" value={historyExitInterviewDetails[3]?.[0]?.EmpName || ''} />
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Branch :</label>
                                    <div className="col-sm-5">
                                        <input type="text" className="form-control" placeholder="" value={historyExitInterviewDetails[3]?.[0]?.BranchName || ''} />
                                    </div>
                                </div>

                            </div>
                            <div className="col-sm-6">


                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Department :</label>
                                    <div className="col-sm-5">
                                        <input type="text" className="form-control" placeholder="" value={historyExitInterviewDetails[3]?.[0]?.DeptName || ''} />
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Reporting Manager :</label>
                                    <div className="col-sm-5">
                                        <input type="text" className="form-control" placeholder="" value={historyExitInterviewDetails[3]?.[0]?.ManagerName || ''} />
                                    </div>
                                </div>
                            </div>

                        </div>
                        <div className="row">
                            <div className="col-sm-12">


                                {historyExitInterviewDetails[0]?.map((questionObj, qIndex) => (
                                    <div key={`question-${qIndex}`} className="mb-4">
                                        <p>
                                            <strong>{qIndex + 1}. {questionObj.QUESTION}</strong>
                                        </p>

                                        {questionObj.QUESTIONTYPE === "O" && (
                                            historyExitInterviewDetails[1]
                                                ?.filter(opt => opt.PK_QUESTIONID === questionObj.PK_QUESTIONID)
                                                .map((opt, oIndex) => (
                                                    <div className="form-check" key={`option-${questionObj.PK_QUESTIONID}-${oIndex}`}>
                                                        <input
                                                            className="form-check-input"
                                                            type="radio"
                                                            name={`question-${questionObj.PK_QUESTIONID}`}
                                                            id={`option-${opt.PK_OPTIONID}`}
                                                            checked={String(opt.PK_OPTIONID) === String(questionObj.ANSWER)}
                                                            readOnly
                                                        />
                                                        <label
                                                            className="form-check-label"
                                                            htmlFor={`option-${opt.PK_OPTIONID}`}
                                                        >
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
                                                    value={questionObj.ANSWER || ""}

                                                />
                                                <div className="form-text">Max. Rating = 10</div>
                                            </>
                                        )}

                                        {questionObj.QUESTIONTYPE === "S" && (
                                            <textarea
                                                className="form-control"
                                                rows="2"
                                                name={`question-${questionObj.PK_QUESTIONID}`}
                                                value={questionObj.ANSWER || ""}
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

                </Modal.Footer>
            </Modal>

            <Modal size="lg" show={showInitiateClearance} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Clearance</Modal.Title>
                </Modal.Header>
                <Modal.Body style={{ height: "480px", overflowY: "scroll" }}>
                    <form>
                        <div className="row">
                            <div className="col-sm-6">

                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Employee Name :</label>
                                    <div className="col-sm-5">
                                        <input type="text" className="form-control" placeholder="" value={initiateClearance[0]?.[0]?.EmpName || ''} />
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Branch :</label>
                                    <div className="col-sm-5">
                                        <input type="text" className="form-control" placeholder="" value={initiateClearance[0]?.[0]?.BranchName || ''} />
                                    </div>
                                </div>

                            </div>
                            <div className="col-sm-6">


                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Department :</label>
                                    <div className="col-sm-5">
                                        <input type="text" className="form-control" placeholder="" value={initiateClearance[0]?.[0]?.DeptName || ''} />
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Reporting Manager :</label>
                                    <div className="col-sm-5">
                                        <input type="text" className="form-control" placeholder="" value={initiateClearance[0]?.[0]?.ManagerName || ''} />
                                    </div>
                                </div>
                            </div>

                        </div>
                        <div className="row">

                            {/* Table column */}
                            <div className="col-lg-11">
                                <div className="table-responsive">
                                    <table className="table table-border table-hover">
                                        <thead>
                                            <tr>
                                                <th className="col-lg-4">Department</th>
                                                <th className="col-lg-4">Employee</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {Array.isArray(initiateClearance[1]) &&
                                                initiateClearance[1].map((item, index) => (
                                                    <tr key={item.ID}>
                                                        <td>
                                                            <select
                                                                className="form-control required dropdown mdt_feild"
                                                                value={item.FK_DEPTCODE}
                                                                onChange={(e) => {
                                                                    const updatedList = [...initiateClearance[1]];
                                                                    updatedList[index].FK_DEPTCODE = e.target.value;
                                                                    setInitiateClearance([initiateClearance[0], updatedList]);
                                                                }}
                                                            >
                                                                <option value="">Select Department</option>
                                                                {optDepartment.map((opt, i) => (
                                                                    <option key={i} value={opt.dCode}>
                                                                        {opt.dname}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </td>
                                                        <td>
                                                            <Autocomplete
                                                                sx={{ width: 500 }}
                                                                options={optionsEmployee}
                                                                getOptionLabel={(option) => (typeof option === "string" ? option : option.name || "")}
                                                                loading={loading}
                                                                freeSolo // This allows manual typing and showing unmatched values
                                                                value={
                                                                    // Show matching option or fallback to the plain string
                                                                    optionsEmployee.find(opt => opt.name === item.FK_EMP_CODE) || item.FK_EMP_CODE || null
                                                                }
                                                                onChange={(event, value) => {
                                                                    const updatedRows = [...initiateClearance[1]];

                                                                    // If value is a string (free text), use it directly
                                                                    updatedRows[index].FK_EMP_CODE = typeof value === "string" ? value : value?.name || "";

                                                                    setInitiateClearance([initiateClearance[0], updatedRows]);
                                                                }}
                                                                onInputChange={(event, value) => {
                                                                    setSearch(value);
                                                                    fetchEmployees(value);
                                                                }}
                                                                renderInput={(params) => (
                                                                    <TextField
                                                                        {...params}
                                                                        placeholder="Select Employee"
                                                                        fullWidth
                                                                        InputProps={{
                                                                            ...params.InputProps,
                                                                            endAdornment: (
                                                                                <>
                                                                                    {loading ? (
                                                                                        <CircularProgress color="inherit" size={15} />
                                                                                    ) : null}
                                                                                    {params.InputProps.endAdornment}
                                                                                </>
                                                                            ),
                                                                        }}
                                                                    />
                                                                )}
                                                            />


                                                        </td>
                                                        {item.TakeClearanceStatus === 0 && (
                                                            <td>
                                                                <a href="#" style={{ color: "red" }} onClick={(e) => { handleMappingChecklist(item) }}>
                                                                    Map CheckList
                                                                </a>
                                                            </td>
                                                        )}
                                                        {item.TakeClearanceStatus === 1 && (
                                                            <td>
                                                                <a href="#" style={{ color: "red" }}>
                                                                    Clearance is completed
                                                                </a>
                                                            </td>
                                                        )}



                                                    </tr>
                                                ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            {/* Buttons column */}
                            <div className="col-lg-1 d-flex align-items-start flex-column">
                                <table className="table-condensed">
                                    <tbody>
                                        <tr>
                                            <td>
                                                <button
                                                    className="no-bg fa fa-plus"
                                                    id="AddClearance"
                                                    title="Add New Rule"
                                                    type="button"
                                                    onClick={handleAddRow}
                                                ></button>
                                            </td>
                                            <td>
                                                <button
                                                    className="no-bg fa fa-minus-square"
                                                    type="button"
                                                    id="RemoveClearance"
                                                    title="Remove the last row"
                                                    onClick={handleRemoveRow}
                                                ></button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>

                            </div>

                        </div>


                    </form>



                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" className="btn_color" onClick={handleClose}>
                        Close
                    </Button>


                    <Button variant="secondary" className="btn_color" onClick={handleInitiateClearanceChecklist}>
                        Initiate
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* initiateseparation Modal  */}
            <Modal size="lg" show={initiateseparation} onHide={() => setinitiateseparation(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Separation on behalf of employee</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="row">
                        <div className="row col-sm-8 mb-3" style={{ marginLeft: '4%' }}>
                            <Autocomplete
                                sx={{ width: 500 }}
                                options={optionsEmployee}  // Pass full objects
                                getOptionLabel={(option) => option.name || ""} // Extract `name`
                                loading={loading}
                                onChange={(event, value) => {
                                    if (value) {
                                        const employeeId = value.name.split(" ~ ")[0]; // Extract employee ID
                                        setSelectedEmployee(employeeId);
                                        fetchEmployeeDetails(employeeId);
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
                        {selectedEmployee && (
                            <>
                                <div className="col-sm-6">


                                    <div className="row mb-3">
                                        <label className="col-sm-5 col-form-label text-end">Request Type :</label>
                                        <div className="col-sm-5">
                                            <select
                                                className="form-select mandatory"
                                                id="reason" value={requestType}
                                                onChange={(e) => setRequestType(e.target.value)}>
                                                <option selected="selected" value="6">Separation</option>
                                                <option value="7">Termination</option>
                                            </select>

                                        </div>
                                    </div>
                                    <div className="row mb-3">
                                        <label className="col-sm-5 col-form-label text-end">Separation Date :</label>
                                        <div className="col-sm-5">
                                            <input type="date"
                                                className="form-control mandatory"
                                                placeholder=""
                                                value={separationDate}
                                                onChange={(e) => setseparationDate(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="row mb-3">
                                        <label className="col-sm-5 col-form-label text-end">Reason :</label>
                                        <div className="col-sm-5">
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
                                <div className="col-sm-6">


                                    <div className="row mb-3">
                                        <label className="col-sm-6 col-form-label text-end">Notice Period :</label>
                                        <div className="col-sm-5">
                                            <input type="text" className="form-control" value={noticePeriod}
                                                readOnly />
                                        </div>
                                    </div>
                                    <div className="row mb-3">
                                        <label className="col-sm-6 col-form-label text-end">Last Working Date :</label>
                                        <div className="col-sm-5">
                                            <input type="type" className="form-control " placeholder="" value={lwdDate} />

                                        </div>
                                    </div>
                                    <div className="row mb-3">
                                        <label className="col-sm-6 col-form-label text-end">Proposed LWD :</label>
                                        <div className="col-sm-5">
                                            <input type="date"
                                                className="form-control mandatory"
                                                placeholder=""
                                                value={proposedDate}
                                                onChange={(e) => setproposedDate(e.target.value)} />
                                        </div>
                                    </div>

                                </div>
                                <div className="col-sm-12" style={{ marginLeft: '4%' }}>
                                    <div className="row mb-3">
                                        <label className="col-sm-2 col-form-label text-end">Remarks :</label>
                                        <div className="col-sm-9">
                                            <textarea
                                                className="form-control mandatory"
                                                id="reason"
                                                rows="2"
                                                placeholder="Remark"
                                                onChange={(e) => setremark(e.target.value)}
                                            ></textarea>
                                        </div>
                                    </div>
                                </div>
                                <div class="text-end mt-3">
                                    <Button variant="secondary" className="btn btn-secondary btn_color ms-2" onClick={handleClose}>Close</Button>

                                    <Button variant="secondary" className="btn btn-secondary btn_color ms-2" onClick={handleSeperationAprrove}>Approve</Button>

                                </div>
                            </>
                        )}

                    </div>

                </Modal.Body>
                <Modal.Footer>

                </Modal.Footer>
            </Modal>

            {/*History checklist Modal */}
            <Modal size="lg" show={showHistoryCheckListModal} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Clearance Flow Status</Modal.Title>
                </Modal.Header>
                <Modal.Body style={{ height: "480px", overflowY: "scroll" }}>
                    <form>
                        <div className="row">
                            <div className="col-sm-6">

                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Employee Code :</label>
                                    <div className="col-sm-5">
                                        <label className="col-form-label text-start" placeholder="" >{historyCheckList[0]?.EmpCode || ''} </label>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Department :</label>
                                    <div className="col-sm-5">
                                        <label className="col-form-label text-start" placeholder="" >{historyCheckList[0]?.DEPT_DESC1 || ''} </label>
                                    </div>

                                </div>

                            </div>
                            <div className="col-sm-6">


                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Employee Name :</label>
                                    <div className="col-sm-5">
                                        <label className="col-form-label text-start" placeholder="" >{historyCheckList[0]?.EmpName || ''} </label>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Designation :</label>
                                    <div className="col-sm-5">
                                        <label className="col-form-label text-start" placeholder="" >{historyCheckList[0]?.DESIG_DESC || ''} </label>
                                    </div>
                                </div>
                            </div>

                        </div>
                        <div className="row">
                            <div className="col-sm-12">
                                <DataTable

                                    columns={colHisCheckList}
                                    data={historyCheckList}
                                //customStyles={customStyles}
                                />

                            </div>

                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" className="btn_color" onClick={handleClose}>
                        Close
                    </Button>

                </Modal.Footer>
            </Modal>

            {/*Map Checklist Modal */}
            <Modal size="lg" show={showMapCheckListModal} onHide={handleMapClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Map Checklist</Modal.Title>
                </Modal.Header>
                <Modal.Body style={{ height: "480px", overflowY: "scroll" }}>
                    <form>
                        <div className="row">
                            <div className="col-sm-12">

                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Department :</label>
                                    <div className="col-sm-5">
                                        <label className="col-form-label text-start" placeholder="" >{mapDepartment} </label>
                                    </div>
                                </div>


                            </div>

                        </div>
                        <div className="row">
                            <div className="col-sm-12">
                                <DataTable

                                    columns={colMapChecklist}
                                    data={mappingCheckList}
                                //customStyles={customStyles}
                                />

                            </div>

                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" className="btn_color" onClick={handleMapClose}>
                        Close
                    </Button>

                    <Button variant="secondary" className="btn_color" onClick={SaveMapChecklistData}>
                        Save
                    </Button>

                </Modal.Footer>
            </Modal>

            {/*Map Checklist Edit Modal */}
            <Modal size="s" show={showQuestionEditModal} onHide={handleQuestEditClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Clearance Questions</Modal.Title>
                </Modal.Header>
                <Modal.Body style={{ height: "100px", overflowY: "scroll" }}>
                    <form>
                        <table className="table">
                            <tbody>
                                <tr>
                                    <td className="col-md-3">Question</td>
                                    <td className="col-md-9">

                                        <input
                                            className="form-control mandatory"
                                            id="txtQuestion"
                                            name="QUESTION"                // ← MUST match the key in your state
                                            maxLength="800"
                                            type="text"
                                            value={editedRowData.QUESTION}
                                            onChange={handleChange}
                                        />
                                    </td>
                                </tr>
                                <tr>
                                    <td>Active</td>
                                    <td>
                                        <input
                                            type="checkbox"
                                            id="chkActive"
                                            name="ACTIVE"                  // ← MUST match the key in your state
                                            checked={editedRowData.ACTIVE === "True"}  // convert string to boolean
                                            onChange={handleChange}
                                        />
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" className="btn_color" onClick={handleQuestEditClose}>
                        Close
                    </Button>

                    <Button variant="secondary" className="btn_color" onClick={UpdateClearanceQuestions}>
                        Save
                    </Button>

                </Modal.Footer>
            </Modal>

            {/*Approve Clearance Modal */}
            <Modal size="lg" show={showApproveClearanceModal} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Clearance Flow Status</Modal.Title>
                </Modal.Header>
                <Modal.Body style={{ height: "480px", overflowY: "scroll" }}>
                    <form>
                        <div className="row">
                            <div className="col-sm-6">

                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Employee Code :</label>
                                    <div className="col-sm-5">
                                        <label className="col-form-label text-start" placeholder="" >{historyCheckList[0]?.EmpCode || ''} </label>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Department :</label>
                                    <div className="col-sm-5">
                                        <label className="col-form-label text-start" placeholder="" >{historyCheckList[0]?.DEPT_DESC1 || ''} </label>
                                    </div>

                                </div>

                            </div>
                            <div className="col-sm-6">


                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Employee Name :</label>
                                    <div className="col-sm-5">
                                        <label className="col-form-label text-start" placeholder="" >{historyCheckList[0]?.EmpName || ''} </label>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Designation :</label>
                                    <div className="col-sm-5">
                                        <label className="col-form-label text-start" placeholder="" >{historyCheckList[0]?.DESIG_DESC || ''} </label>
                                    </div>
                                </div>
                            </div>

                        </div>
                        <div className="row">
                            <div className="col-sm-12">
                                <DataTable

                                    columns={colHisCheckList}
                                    data={historyCheckList}
                                //customStyles={customStyles}
                                />

                            </div>

                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" className="btn_color" onClick={handleClose}>
                        Close
                    </Button>
                    <Button variant="secondary" className="btn_color" onClick={handleSaveClearance}>
                        Save
                    </Button>
                    <Button variant="secondary" className="btn_color" onClick={handleApproveClearance}>
                        Approve
                    </Button>


                </Modal.Footer>
            </Modal>
            {/* Separation modals end */}

            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>

        </>
    );
};



export default HRSeperation;
