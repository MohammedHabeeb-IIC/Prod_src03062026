import React, { useState, useEffect, useCallback } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./LeaveRequest.css";
import { useLocation } from "react-router-dom";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import "./style.css";
import "./Footer.css";
import "./general.css";
import "./Timeline.css";
import { Form, Button, Modal, Row, Col, Tab, Tabs, Accordion } from 'react-bootstrap';
import { ToastContainer, toast } from "react-toastify";
import DataTable from "react-data-table-component";
import Select, { components } from 'react-select';
import { Autocomplete, TextField, CircularProgress } from "@mui/material";
import 'font-awesome/css/font-awesome.min.css';
import MapAttendanceRule from "./MapAttendanceRule";


const EmployeePolicy = () => {
    const [isProcessing, setIsProcessing] = useState(false);
    {/*COnfirmation policy */ }
    const location = useLocation();
    const [policyapplicableonData, setpolicyapplicableonData] = useState([]);
    const [policyBasedon, setpolicyBasedon] = useState("0");
    const [policyapplicableon, setpolicyapplicableon] = useState("1");
    const { globalValue, setGlobalValue } = useGlobal();
    const [policyousettingData, setpolicyousettingData] = useState([]);
    const [confirbasedonChangeText, setConfirBasedonChangeText] = useState("Days");

    // Tab title to eventKey mapping
    const tabMap = {
        "Confirmation": "confirmation",
        "Separation": "separation",
        "Setting": "setting",
        "Documents": "documents",
    };

    const [activeTab, setActiveTab] = useState("confirmation");

    // Update active tab from navigation state
    useEffect(() => {
        if (location.state?.activeTab && tabMap[location.state.activeTab]) {
            setActiveTab(tabMap[location.state.activeTab]);
        }
    }, [location.state]);

    const LoadApplicableTo = async () => {

        try {


            const flagid = 0;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadApplicableTo}/${flagid}`);
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                const sortedData = data.sort((a, b) =>
                    a.ORGANIZATION_KEY.localeCompare(b.ORGANIZATION_KEY)
                );

                setpolicyapplicableonData(sortedData);


            }

        } catch (error) {
            toast.error(error);
        }
    }

    const GetConfirmationOUSettings = async (id) => {
        setpolicyousettingData([]);
        try {


            const ouid = parseInt(id);
            const actionuser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetConfirmationOUSettings}/${ouid}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                setpolicyousettingData(data);
            }

        } catch (error) {
            toast.error(error);
        }
    }

    const handlePolicyBasedonChange = (id) => {
        setpolicyBasedon(id);
        if (id === "0") { setConfirBasedonChangeText("Days"); } else { setConfirBasedonChangeText("Months"); }
    }

    const handlePolicyApplicableonChange = (id) => {
        const confirmed = window.confirm("Are you sure to change the policy ?");
        if (!confirmed) return;
        setpolicyapplicableon(id);
        GetConfirmationOUSettings(id);
    }

    useEffect(() => {
        LoadApplicableTo();
        GetConfirmationOUSettings(policyapplicableon);

    }, [activeTab])

    const handleInputChange = (keyCode, field, value) => {
        setpolicyousettingData((prev) =>
            prev.map((item) =>
                item.KEY_CODE === keyCode ? { ...item, [field]: value } : item
            )
        );
    };

    const confirmationcolumns = [
        {
            name: "Name",
            selector: (row) => row.NAME,
            sortable: true,
            wrap: true,
        },
        {
            name: `Probation period (${confirbasedonChangeText})`,
            selector: (row) => row.CONFIRMATION_DAYS,
            cell: (row) => (
                <input
                    type="text"
                    className="form-control mandatory"
                    value={row.CONFIRMATION_DAYS}
                    onChange={(e) =>
                        handleInputChange(row.KEY_CODE, "CONFIRMATION_DAYS", e.target.value)
                    }
                />
            ),
            sortable: true,
            wrap: true,
        },
        {
            name: `Probation extension upto(${confirbasedonChangeText})`,
            selector: (row) => row.EXTENSION_DAYS,
            cell: (row) => (
                <input
                    type="text"
                    className="form-control"
                    value={row.EXTENSION_DAYS}
                    onChange={(e) =>
                        handleInputChange(row.KEY_CODE, "EXTENSION_DAYS", e.target.value)
                    }
                />
            ),
            sortable: true,
            wrap: true,
        },
        {
            name: "No. of times extension allowed",
            selector: (row) => row.EXTENSION_PERIOD,
            cell: (row) => (
                <input
                    type="text"
                    className="form-control"
                    value={row.EXTENSION_PERIOD}
                    onChange={(e) =>
                        handleInputChange(row.KEY_CODE, "EXTENSION_PERIOD", e.target.value)
                    }
                />
            ),
            sortable: true,
            wrap: true,
        },
    ];

    const confirmationconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';

        let xml = `<NEWDATASET>`;

        data.forEach((row) => {
            xml += `  <TABLE1>`;

            xml += `<CODE>${row["KEY_CODE"]}</CODE>`;
            xml += `<DAYS>${row["CONFIRMATION_DAYS"]}</DAYS>`;
            xml += `<EXTDAYS>${row["EXTENSION_DAYS"]}</EXTDAYS>`;
            xml += `<EXTPERIOD>${row["EXTENSION_PERIOD"]}</EXTPERIOD>`;

            xml += `  </TABLE1>`;
        });

        xml += `</NEWDATASET>`;
        return xml;
    };

    const handleConfirmationSave = async () => {

        let xmlData = confirmationconvertToXml(policyousettingData);
        if (policyapplicableon === "") { toast.info("Please select confirmation policy applicable on."); return; }

        try {
            const requestData = {
                cnfmperiodxml: xmlData,
                orgid: parseInt(policyapplicableon),
                basedontype: policyBasedon,
                actionuser: globalValue,
                autoinitiate: ""

            };
            console.log(requestData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsConfirmationOUSetting}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                toast.success("Saved successfully");

            }

        } catch (error) {

            toast.error("An error occurred while submitting the request.");
        }
    }

    {/*Separation policy */ }
    const [seppolicyousettingData, setseppolicyousettingData] = useState([]);
    const [seppolicyBasedon, setseppolicyBasedon] = useState("0");
    const [seppolicyapplicableon, setseppolicyapplicableon] = useState("2");
    const [proposedDLWD, setProposedDLWD] = useState("");
    const [resigBasedDay, setResigBasedDay] = useState("");
    const [resigDays, setResigDays] = useState("");
    const [separationData, setSeparationData] = useState([]);
    const [showBackDate, setShowBackDate] = useState(true);
    const [basedonChangeText, setBasedonChangeText] = useState("No of days");

    const handleSepPolicyBasedonChange = (id) => {
        console.log(id);
        setseppolicyBasedon(id);
        if (id === "1") { setBasedonChangeText("No of months"); } else { setBasedonChangeText("No of days"); }
    }

    const handleResigBasedDayChange = (id) => {
        if (id === "Y") { setShowBackDate(true); } else { setShowBackDate(false); setResigDays(""); }
        setResigBasedDay(id);
    }

    const handleSepPolicyApplicableonChange = (id) => {
        const confirmed = window.confirm("Are you sure to change the policy ?");
        if (!confirmed) return;
        setseppolicyapplicableon(id);
        GetSeparationOUSetting(id);
    }

    const GetSeparationOUSetting = async (id) => {
        setseppolicyousettingData([]);
        try {


            const ouid = parseInt(id);
            const actionuser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetSeparationOUSetting}/${ouid}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                setseppolicyousettingData(data);

            }

        } catch (error) {
            toast.error(error);
        }
    }

    const GetSeparationPolicyDetails = async () => {
        setSeparationData([]);
        try {

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetSeparationPolicyDetails}`);
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                setSeparationData(data);
                setProposedDLWD(data[0].PROPOSEDLWD);
                setResigBasedDay(data[0].RESIGNATIONBASEDONDAYS);
                setResigDays(data[0].RESIGNATIONDAYS);
                if (data[0].RESIGNATIONBASEDONDAYS === "Y") { setShowBackDate(true); } else { setShowBackDate(false); }
            }

        } catch (error) {
            toast.error(error);
        }
    }

    useEffect(() => {
        GetSeparationOUSetting(seppolicyapplicableon);
        GetSeparationPolicyDetails();

    }, [activeTab])

    const separationcolumns = [
        {
            name: "Name",
            selector: (row) => row.NAME,
            sortable: true,
            wrap: true,
        },
        {
            name: `${basedonChangeText} (Probation)`,
            selector: (row) => row.NOTICE_PERIOD,
            cell: (row) => (
                <input
                    type="text"
                    className="form-control mandatory"
                    value={row.NOTICE_PERIOD}
                    onChange={(e) =>
                        handleSepInputChange(row.KEY_CODE, "NOTICE_PERIOD", e.target.value)
                    }
                />
            ),
            sortable: true,
            wrap: true,
        },
        {
            name: `${basedonChangeText} (Confirmation)`,
            selector: (row) => row.NOTICE_DAYS_CONFIRMATION,
            cell: (row) => (
                <input
                    type="text"
                    className="form-control mandatory"
                    value={row.NOTICE_DAYS_CONFIRMATION}
                    onChange={(e) =>
                        handleSepInputChange(row.KEY_CODE, "NOTICE_DAYS_CONFIRMATION", e.target.value)
                    }
                />
            ),
            sortable: true,
            wrap: true,
        },

    ];

    const handleSepInputChange = (keyCode, field, value) => {
        setseppolicyousettingData((prev) =>
            prev.map((item) =>
                item.KEY_CODE === keyCode ? { ...item, [field]: value } : item
            )
        );
    };

    const separationconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';

        let xml = `<NEWDATASET>`;

        data.forEach((row) => {
            xml += `  <TABLE1>`;

            xml += `<CODE>${row["KEY_CODE"]}</CODE>`;
            xml += `<DAYS>${row["NOTICE_PERIOD"]}</DAYS>`;
            xml += `<DAYSCONFIRMATION>${row["NOTICE_DAYS_CONFIRMATION"]}</DAYSCONFIRMATION>`;

            xml += `  </TABLE1>`;
        });

        xml += `</NEWDATASET>`;
        return xml;
    };

    const handleSeparationSave = async () => {
        console.log(seppolicyousettingData);
        let xmlData = separationconvertToXml(seppolicyousettingData);
        if (resigBasedDay === "Y") {
            if (resigDays == null || resigDays == "" || resigDays == '' || resigDays == 'undefined') {
                toast.info("Please enter backdate separation days");
                return;
            }
        }

        if (policyapplicableon === "") { toast.info("Please select Separation policy applicable on."); return; }

        try {
            const requestData = {
                noticeperiodxml: xmlData,
                orgid: parseInt(seppolicyapplicableon),
                basedontype: policyBasedon,
                actionuser: globalValue,
                proposedlwd: proposedDLWD,
                resigbsddays: resigBasedDay,
                resigdays: parseInt(resigDays)

            };
            console.log(requestData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsSeparationOUSetting}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                toast.success("Saved successfully");

            }

        } catch (error) {

            toast.error("An error occurred while submitting the request.");
        }
    }

    {/*Retirement policy */ }
    const [retirementAge, setRetirementAge] = useState("");

    const GetRetirementAge = async () => {
        setSeparationData([]);
        try {

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetSepRetirementAge}`);
            if (response.ok) {
                const data = await response.json();
                setRetirementAge(data[0].RetireAge);

            }

        } catch (error) {
            toast.error(error);
        }
    }

    const handleInsertRetirementAge = async () => {

        try {
            const retirementage = retirementAge;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertSepRetirementAge}/${retirementage}`);
            if (response.ok) {
                const data = await response.json();
                toast.success("Saved successfully");

            }

        } catch (error) {
            toast.error(error);
        }
    }

    useEffect(() => {
        GetRetirementAge();

    }, [activeTab])

    {/*Resignation Reason */ }
    const [showSepResignationSearch, setShowSepResignationSearch] = useState(false);
    const [sepResignationSearchText, setSepResignationSearchText] = useState("");
    const [sepResignationReasonData, setSepResignationReasonData] = useState([]);
    const [showSepResigReasonDelete, setShowSepResigReasonDelete] = useState(false);
    const [showSepResigReasonEdit, setShowSepResigReasonEdit] = useState(false);
    const [showSepResigReasonAdd, setShowSepResigReasonAdd] = useState(false);
    const [sepResigReason, setSepResigReason] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [reasonID, setReasonID] = useState("");
    const [reasonRowData, setReasonRowData] = useState([]);

    const GetSepResignationReason = async () => {
        setSepResignationReasonData([]);
        try {

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetSepResignationReason}`);
            if (response.ok) {
                const data = await response.json();
                setSepResignationReasonData(data);

            }

        } catch (error) {
            toast.error(error);
        }
    }

    const DeleteSepResignationReason = async () => {
        try {
            const reasonid = parseInt(reasonID);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.DeleteSepResignationReason}/${reasonid}`);
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                toast.success("Deleted Successfully!");
                setShowSepResigReasonDelete(false);
                setRefreshKey(prev => prev + 1);
            }

        } catch (error) {
            toast.error(error);
        }
    }

    const UpdateSepResignationReason = async () => {
        try {
            const reasonid = parseInt(reasonRowData.PK_REASON_ID);
            const reasondesc = sepResigReason;
            const active = parseInt(reasonRowData.ACTIVE);
            const actionuser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateSepResignationReason}/${reasonid}/${reasondesc}/${active}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                toast.success("Updated Successfully!");
                setShowSepResigReasonEdit(false);
                setRefreshKey(prev => prev + 1);
                setReasonRowData([]);
            }

        } catch (error) {
            toast.error(error);
        }
    }

    const InsertSepResignationReason = async () => {
        try {

            const reasondesc = sepResigReason;
            const active = 1;
            const actionuser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertSepResignationReason}/${reasondesc}/${active}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                toast.success("Inserted Successfully!");
                setShowSepResigReasonAdd(false);
                setRefreshKey(prev => prev + 1);
                setSepResigReason("");
            }

        } catch (error) {
            toast.error(error);
        }
    }

    const filtersepResignationReasonData = sepResignationReasonData.filter((item) => {
        const name = item.REASON_DES ? item.REASON_DES.toLowerCase() : "";
        return (
            name.includes(sepResignationSearchText.toLowerCase())

        );
    });

    const handleSepResignationReasonAdd = () => {
        setSepResigReason("");
        setShowSepResigReasonAdd(true);
        setSepResignationSearchText("");
        setShowSepResignationSearch(false);

    }

    const handleSepResignationReasonDelete = async (row) => {
        setShowSepResigReasonDelete(true);
        setReasonID(row.PK_REASON_ID);
        setSepResignationSearchText("");
        setShowSepResignationSearch(false);

    }
    const handlSepResigReasonDelete = async () => {
        DeleteSepResignationReason();
        setSepResignationSearchText("");
        setShowSepResignationSearch(false);

    }

    const handleSepResignationReasonEditChange = async (row) => {
        setShowSepResigReasonEdit(true);
        setSepResigReason(row.REASON_DES);
        setReasonRowData(row);
        setSepResignationSearchText("");
        setShowSepResignationSearch(false);
    }

    const handleSepResignationReasonEditSave = async () => {
        UpdateSepResignationReason();
        setSepResignationSearchText("");
        setShowSepResignationSearch(false);

    }

    const handleSepResignationReasonAddSave = async () => {
        InsertSepResignationReason();
        setSepResignationSearchText("");
        setShowSepResignationSearch(false);
    }


    useEffect(() => {
        GetSepResignationReason();
        setSepResignationSearchText("");
        setShowSepResignationSearch(false);

    }, [activeTab, refreshKey])

    const sepResigReasoncolumns = [
        {
            name: "Reason",
            selector: (row) => row.REASON_DES,
            sortable: true,
            wrap: true,
            left: true,
        },

        {
            name: "Edit",
            cell: (row) => (
                <button style={{ border: "none", background: "transparent" }} >
                    <i className="fa fa-pencil" style={{ fontSize: "14px", color: "#f55867" }} onClick={() => handleSepResignationReasonEditChange(row)}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },

        {
            name: "Delete",
            cell: (row) => (

                <button style={{ border: "none", background: "transparent" }} >
                    <i className="fa fa-trash" style={{ fontSize: "14px", color: "#f55867" }} onClick={() => handleSepResignationReasonDelete(row)}></i>
                </button>

            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },


    ];

    {/*Exit Questionnaire */ }
    const [designationlst, setDesignationlst] = useState([]);
    const [selectedDesignations, setSelectedDesignations] = useState([]);
    const [inputValue, setInputValue] = useState("");
    const [exitQuestionnaireData, setExitQuestionnaireData] = useState([]);
    const [exitTemplateName, setExitTemplateName] = useState("");
    const [exitTemplateID, setExitTemplateID] = useState("");
    const [showExitTemplateAdd, setShowExitTemplateAdd] = useState(false);
    const [showExitTemplateEdit, setShowExitTemplateEdit] = useState(false);
    const [showExitTemplateDelete, setShowExitTemplateDelete] = useState(false);
    const [exitTemplateData, setExitTemplateData] = useState([]);
    const [showExitTemplateMap, setShowExitTemplateMap] = useState(true);
    const [questionsData, setQuestionsData] = useState([]);
    const [toggleCleared, setToggleCleared] = useState(false);
    const [selectedRowData, setSelectedRowData] = useState([]);
    const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);
    const [showAddQuestion, setShowAddQuestion] = useState(true);
    const [questionText, setQuestionText] = useState("");
    const [questionCategory, setQuestionCategory] = useState([]);
    const [questionCategoryID, setQuestionCategoryID] = useState("");
    const [viewQuestionCategory, setViewQuestionCategory] = useState([]);
    const [showAddNewQuestionCategory, setShowAddNewQuestionCategory] = useState(false);
    const [questionCategoryName, setQuestionCategoryName] = useState("");
    const [questionTypeID, setQuestionTypeID] = useState("");
    const [questionCatgryEditDelID, setquestionCatgryEditDelID] = useState("");
    const [showAddNewQuestionCategoryDelete, setShowAddNewQuestionCategoryDelete] = useState(false);
    const [maxRating, setMaxRating] = useState("0");
    const defaultOptions = [{ id: 1, value: "" }];
    const [questionOptionsList, setQuestionOptionsList] = useState(defaultOptions);
    const [exitInterviewQuestionData, setExitInterviewQuestionData] = useState([]);
    const [showExitInterviewQuestionDelete, setShowExitInterviewQuestionDelete] = useState(false);
    const [questionid, setQuestionID] = useState("");
    const [isReadonly, setIsReadonly] = useState(false);

    const GetExitQuestionnaire = async () => {
        setIsProcessing(true);
        setExitQuestionnaireData([]);
        try {
            const templateid = 0;
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.ManageExitInterviewData}/${templateid}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                setExitQuestionnaireData(data);
                setIsProcessing(false);
            }

        } catch (error) {
            toast.error(error);
        }
    }

    const InsertExitInterviewTemplate = async () => {

        try {
            const exittemplateid = 1;
            const templatename = exitTemplateName;
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertExitInterviewTemplate}/${exittemplateid}/${templatename}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                toast.success("Saved Successfully");
                setExitTemplateName("");
                setShowExitTemplateAdd(false);
                setRefreshKey(prev => prev + 1);
            }

        } catch (error) {
            toast.error(error);
        }
    }

    const UpdateExitInterviewTemplate = async () => {

        try {
            const exittemplateid = parseInt(exitTemplateData.PK_EXIT_TEMPLATEID);
            const templatename = exitTemplateName;
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateExitInterviewTemplate}/${exittemplateid}/${templatename}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                toast.success("Updated Successfully");
                setExitTemplateName("");
                setShowExitTemplateEdit(false);
                setRefreshKey(prev => prev + 1);
            }

        } catch (error) {
            toast.error(error);
        }
    }

    const DeleteExitInterviewTemplate = async () => {

        try {
            const exittemplateid = parseInt(exitTemplateData.PK_EXIT_TEMPLATEID);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.DeleteExitInterviewTemplate}/${exittemplateid}`);
            if (response.ok) {
                const data = await response.json();
                toast.success("Deleted Successfully");
                setShowExitTemplateDelete(false);
                setRefreshKey(prev => prev + 1);
            }

        } catch (error) {
            toast.error(error);
        }
    }

    const handleExitTemplateEditSave = async (row) => {
        UpdateExitInterviewTemplate();
    }

    const MappingExitInterviewData1 = async (row, designationdata) => {
        setExitTemplateData([]);
        setSelectedDesignations([]);
        setSelectedQuestionIds([]);

        try {
            const templateid = parseInt(row.PK_EXIT_TEMPLATEID);
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.MappingExitInterviewData}/${templateid}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                setExitTemplateData(data);
                setExitTemplateName(data[0].EXIT_TEMPLATE_NAME);

                if (data?.[0]?.OULIST && designationdata.length > 0) {
                    const ids = data[0].OULIST.split(',').map(id => id.trim());
                    const selected = designationdata.filter(opt => ids.includes(String(opt.value).trim()));
                    setSelectedDesignations(selected);
                }

                // ✅ Only update once, and only if there's a value
                {/*const questionList = data?.[0]?.QUESTIONLIST;

                if (questionList) {
                    const questionIdsArray = Array.isArray(questionList)
                        ? questionList
                        : questionList.split(',').map(id => id.trim()).filter(Boolean);

                    if (questionIdsArray.length > 0) {
                        setSelectedQuestionIds(questionIdsArray);
                        return questionIdsArray;
                    }
                }*/}

                if (data?.[0]?.QUESTIONLIST) {
                    setSelectedQuestionIds([]);
                    const questionIds = data[0].QUESTIONLIST.split(',').map(id => id.trim());
                    setSelectedQuestionIds(questionIds);
                    return questionIds;
                }

            }
        } catch (error) {
            toast.error(error);
        }
    };

    const MappingExitInterviewData = async (row, designationdata) => {
        setExitTemplateData([]);
        setSelectedDesignations([]);
        setSelectedQuestionIds([]); // clear old ones immediately

        try {
            const templateid = parseInt(row.PK_EXIT_TEMPLATEID);
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.MappingExitInterviewData}/${templateid}/${actionuser}`);

            if (response.ok) {
                const data = await response.json();

                setExitTemplateData(data); // set complete template
                setExitTemplateName(data[0].EXIT_TEMPLATE_NAME);

                // Set selected employees based on OULIST
                if (data?.[0]?.OULIST && designationdata.length > 0) {
                    const ids = data[0].OULIST.split(',').map(id => id.trim());
                    const selected = designationdata.filter(opt => ids.includes(String(opt.value).trim()));
                    setSelectedDesignations(selected);
                }

                // ✅ Set question IDs here directly from fetched `data`
                if (data?.[0]?.QUESTIONLIST) {
                    const questionIds = data[0].QUESTIONLIST.split(',').map(id => id.trim());
                    setSelectedQuestionIds(questionIds);
                }

                return data; // optional
            }
        } catch (error) {
            toast.error(error);
        }
    };


    // Tell DataTable if a row is selected based on selectedQuestionIds
    const isRowSelected = useCallback(
        (row) => selectedQuestionIds.includes(String(row.PK_QUESTIONID)),
        [selectedQuestionIds]
    );

    const sortedQuestionsData = [...questionsData].sort((a, b) => {
        const aSelected = isRowSelected(a);
        const bSelected = isRowSelected(b);

        // Place selected rows first
        if (aSelected === bSelected) return 0;
        return aSelected ? -1 : 1;
    });


    const handlExitTemplateDeleteChange = (row) => {
        setExitTemplateData([]);
        setShowExitTemplateDelete(true);
        setExitTemplateData(row);
        setSepResignationSearchText("");
    }

    const handlExitTemplateDelete = async (row) => {

        DeleteExitInterviewTemplate();
    }

    const handleExitTemplateAddSave = async () => {
        InsertExitInterviewTemplate();
    }

    const handleExitTemplateEditChange = (row) => {
        setExitTemplateData([]);
        setShowExitTemplateEdit(true);
        setExitTemplateName(row.EXIT_TEMPLATE_NAME);
        setExitTemplateData(row);
        setSepResignationSearchText("");
    }

    const handleMapClick = async (row) => {
        setExitTemplateID(row.PK_EXIT_TEMPLATEID);
        setIsProcessing(true);
        setShowExitTemplateMap(false);
        setShowAddQuestion(true);
        GetExitInterviewQuestions("0", "Add");
        const fetchedDesignations = await fetchDesignationlist();
        MappingExitInterviewData(row, fetchedDesignations);
        setIsProcessing(false);

    };


    useEffect(() => {
        GetExitQuestionnaire();
        GetExitInterviewQuestions("0", "Load");
    }, [refreshKey])


    const exitQuestionnairecolumns = [
        {
            name: "Name",
            selector: (row) => row.EXIT_TEMPLATE_NAME,
            sortable: true,
            wrap: true,
            left: true,
        },
        {
            name: "Map Question",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleMapClick(row)}
                >
                    <i aria-hidden="true" style={{ fontSize: "14px", color: "#f55867" }}>Map</i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },

        {
            name: "Edit",
            cell: (row) => (
                <button style={{ border: "none", background: "transparent" }} >
                    <i className="fa fa-pencil" style={{ fontSize: "14px", color: "#f55867" }}
                        onClick={() => handleExitTemplateEditChange(row)}
                    ></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },

        {
            name: "Delete",
            cell: (row) => (

                <button style={{ border: "none", background: "transparent" }} >
                    <i className="fa fa-trash" style={{ fontSize: "14px", color: "#f55867" }}
                        onClick={() => handlExitTemplateDeleteChange(row)}
                    ></i>
                </button>

            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },


    ];

    const filterExitTemplateData = exitQuestionnaireData.filter((item) => {
        const name = item.EXIT_TEMPLATE_NAME ? item.EXIT_TEMPLATE_NAME.toLowerCase() : "";
        return (
            name.includes(sepResignationSearchText.toLowerCase())

        );
    });



    const fetchDesignationlist = async () => {
        setDesignationlst([]);

        try {


            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetMstDesignation}`);

            if (response.ok) {
                const data = await response.json();
                const formattedOptions = data.map(opt => ({
                    value: opt.PK_DESIG,
                    label: opt.DESIG_DESC
                }));
                setDesignationlst(formattedOptions);
                return formattedOptions;     // ✅ return fetched list
            } else {
                setDesignationlst([]);
                return [];
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
            return [];
        }
    };

    const GetExitInterviewQuestions = async (id, eventname) => {
        setQuestionsData([]);
        setIsReadonly(false);
        try {
            const questionid = parseInt(id) || 0;
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetExitInterviewQuestions}/${questionid}/${actionuser}`);

            if (response.ok) {
                const data = await response.json();
                setQuestionsData(data);
                if (eventname === "Edit" && data.length > 0) {
                    setIsReadonly(true);
                    setQuestionID(data[0].PK_QUESTIONID);
                    setQuestionCategoryID(data[0].FK_QUESTIONCATEGORYID);
                    setQuestionTypeID(data[0].QUESTIONTYPE);
                    setQuestionText(data[0].QUESTION);
                    setMaxRating(data[0].MAXRATING);
                    const questionOptionsString = data[0].QUESTIONOPTION_LIST;

                    if (questionOptionsString && questionOptionsString.trim() !== "") {
                        setQuestionOptionsList(defaultOptions);
                        // Convert the string into an array of options if it's not empty
                        const questionOptionsArray = questionOptionsString.split(',').map(option => {
                            const [id, value] = option.split('~');
                            return { id, value };  // Create an object with id and value
                        });

                        // Set the state with the formatted options
                        setQuestionOptionsList(questionOptionsArray);
                    }
                }

            } else {
                setQuestionsData([]);
                return [];
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
            return [];
        }
    };



    const filteredOptions = inputValue
        ? designationlst.filter((opt) =>
            opt.label?.toLowerCase().includes(inputValue.toLowerCase())
        )
        : [];



    const handleChangeEmployee = (selected) => {
        setSelectedDesignations(selected || []);
    };

    const CustomMultiValueLabel = (props) => {
        return (
            <components.MultiValueLabel {...props}>
                {props.data.label} {/* Show ID instead of name */}
            </components.MultiValueLabel>
        );
    };

    const handleQuestionEditChange = async (row) => {
        setShowExitTemplateMap(false);
        setShowAddQuestion(false);
        setQuestionCategoryID("");
        setQuestionCategoryName("");
        setQuestionText("");
        setQuestionTypeID("");
        GetQuestionCategory();
        GetViewQuestionCategory();
        GetExitInterviewQuestions(row.PK_QUESTIONID, "Edit");
    }

    const handlQuestionDeleteChange = async (row) => {
        console.log(row.PK_QUESTIONID);
        setExitInterviewQuestionData([]);
        setShowExitInterviewQuestionDelete(true);
        setQuestionID(row.PK_QUESTIONID);
    }

    const handlExitInterviewQuestionDelete = async () => {
        SaveExitInterviewQuestion("DELETE")
        setShowExitInterviewQuestionDelete(false);
    }

    const handleRowSelect = useCallback(
        ({ selectedRows }) => {
            const selectedIds = selectedRows.map(row => String(row.PK_QUESTIONID));

            // Prevent update if selection hasn't changed
            const isSame = selectedIds.length === selectedQuestionIds.length &&
                selectedIds.every(id => selectedQuestionIds.includes(id));

            if (!isSame) {
                setSelectedQuestionIds(selectedIds);
                setSelectedRowData(selectedRows); // optional: keep selected row objects
            }
        },
        [selectedQuestionIds]
    );


    const questioncolumns = [
        {
            name: "Category Name",
            selector: (row) => row.CategoryName,
            sortable: true,
            wrap: true,
            left: true,
            width: "150px"
        },
        {
            name: "Question Type",
            selector: (row) => {
                const typeMap = {
                    S: "Subjective",
                    O: "Objective",
                    R: "Rating"
                };

                return typeMap[row.QuestionType] || row.QuestionType; // fallback in case unknown type
            },
            sortable: true,
            wrap: true,
            left: true,
            width: "150px"
        },

        {
            name: "Question",
            selector: (row) => row.Question,
            sortable: true,
            wrap: true,
            left: true,
        },

        {
            name: "Edit",
            cell: (row) => (
                <button style={{ border: "none", background: "transparent" }} >
                    <i className="fa fa-pencil" style={{ fontSize: "14px", color: "#f55867" }}
                        onClick={() => handleQuestionEditChange(row)}
                    ></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },

        {
            name: "Delete",
            cell: (row) => (

                <button style={{ border: "none", background: "transparent" }} >
                    <i className="fa fa-trash" style={{ fontSize: "14px", color: "#f55867" }}
                        onClick={() => handlQuestionDeleteChange(row)}
                    ></i>
                </button>

            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },


    ];

    const handleAddQuestionClick = async () => {
        setShowExitTemplateMap(false);
        setShowAddQuestion(false);
        setQuestionCategoryID("");
        setQuestionCategoryName("");
        setQuestionText("");
        setQuestionTypeID("");
        GetQuestionCategory();
        GetViewQuestionCategory();

    }

    const handleAddQuestionClose = () => {
        setShowExitTemplateMap(true);

    };

    const GetQuestionCategory = async () => {
        setQuestionCategory([]);

        try {

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetQuestionCategory}`);

            if (response.ok) {
                const data = await response.json();
                setQuestionCategory(data);

            } else {
                setQuestionCategory([]);
                return [];
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
            return [];
        }
    }

    const GetViewQuestionCategory = async () => {
        setViewQuestionCategory([]);

        try {
            const qustcatgid = 0;
            const catgryname = '0';
            const actiontype = "GET";
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetViewQuestionCategory}/${qustcatgid}/${catgryname}/${actiontype}/${actionuser}`);

            if (response.ok) {
                const data = await response.json();
                setViewQuestionCategory(data);

            } else {
                setViewQuestionCategory([]);
                return [];
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
            return [];
        }
    }

    const InsertDelUpdateQuestionCategory = async (type) => {
        if (questionCategoryName === "" && type === "SAVE") { toast.info("Please enter question category"); return; }

        try {

            const qustcatgid = parseInt(questionCatgryEditDelID) || 0;
            const catgryname = type === "SAVE" ? questionCategoryName : "0";
            const actiontype = type;
            const actionuser = globalValue;


            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetViewQuestionCategory}/${qustcatgid}/${catgryname}/${actiontype}/${actionuser}`);

            if (response.ok) {
                const data = await response.json();
                if (data[0].RESULT === "1") { toast.success("Record Saved Successfully"); setShowAddNewQuestionCategory(false); }
                else if (data[0].RESULT === "2") { toast.success("Record Update Successfully"); setShowAddNewQuestionCategory(false); }
                else if (data[0].RESULT === "3") { toast.success("Record Delete Successfully"); setShowAddNewQuestionCategoryDelete(false); }
                else {
                    const message = data[0].RESULT.split(':')[0];
                    toast.info(message);
                }
                GetQuestionCategory();
                GetViewQuestionCategory();

            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
            return [];
        }
    }

    const handleQuestionCategoryChange = (id) => {
        setQuestionCategoryID(id);
    }

    const handleAddNewQuestionCategoryClick = () => {
        setShowAddNewQuestionCategory(true);
        setQuestionCategoryName("");
        setquestionCatgryEditDelID("");
        GetQuestionCategory();
        GetViewQuestionCategory();

    }

    const handleQuestionCategoryEditChange = (row) => {
        if (!row || !row.CATEGORYNAME) return;

        setQuestionCategoryName(row.CATEGORYNAME);
        setquestionCatgryEditDelID(row.PK_QUESTIONCATEGORYID);

    };

    const handlAddNewQuestionCategoryDelete = (row) => {
        setShowAddNewQuestionCategoryDelete(true);
        setquestionCatgryEditDelID("");
        setquestionCatgryEditDelID(row.PK_QUESTIONCATEGORYID);
    }

    const handleAddNewSave = async () => {
        InsertDelUpdateQuestionCategory("SAVE");
        setQuestionCategoryName("");
    }

    const handlAddNewDelete = () => {
        InsertDelUpdateQuestionCategory("DELETE");

    }

    const questionCategoryColumns = [
        {
            name: "Question Category",
            selector: (row) => row["Question Category"],
            sortable: true,
            wrap: true,
            left: true

        },

        {
            name: "Edit",
            cell: (row) => (
                <button
                    type="button" // ✅ Add this line
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleQuestionCategoryEditChange(row)} // ✅ Move handler to button, not icon
                >
                    <i className="fa fa-pencil" style={{ fontSize: "14px", color: "#f55867" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },
        {
            name: "Delete",
            cell: (row) => (
                <button
                    type="button" // ✅ Add this line
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handlAddNewQuestionCategoryDelete(row)} // ⬅️ Optional fix
                >
                    <i className="fa fa-trash" style={{ fontSize: "14px", color: "#f55867" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },



    ];

    const handleOptionChange = (index, newValue) => {
        const updatedOptions = [...questionOptionsList];
        updatedOptions[index].value = newValue;
        setQuestionOptionsList(updatedOptions);
    };

    const handleAddOption = () => {
        const nextId = questionOptionsList.length > 0
            ? Math.max(...questionOptionsList.map(opt => opt.id)) + 1
            : 1;

        setQuestionOptionsList([...questionOptionsList, { id: nextId, value: "" }]);
    };


    const handleDeleteOption = (index) => {
        const updatedOptions = questionOptionsList.filter((_, i) => i !== index);
        setQuestionOptionsList(updatedOptions);
    };

    const validateAndGenerateXml = () => {
        let isBlank = false;
        let isDuplicate = false;


        // Get trimmed values only
        const values = questionOptionsList.map(opt => opt.value.trim());

        // Check for blanks
        isBlank = values.some(val => val === "");

        // Check for duplicates (case-insensitive)
        const uniqueValues = new Set(values.map(v => v.toLowerCase()));
        isDuplicate = uniqueValues.size !== values.length;

        // Check for minimum options (non-empty only)
        const optionsCount = values.filter(val => val !== "").length;

        if (isBlank) {
            toast.info('Please enter question option');
            return;
        } else if (isDuplicate) {
            toast.info("Please don't enter duplicate question option");
            return;
        } else if (optionsCount < 2) {
            toast.info('Please enter at least two question options');
            return;
        }

        let xml = `<NewDataSet>`;
        questionOptionsList.forEach((row) => {
            xml += `<Table1>`;
            xml += `<QUESTIONOPTIONID>${row.id}</QUESTIONOPTIONID>`;
            xml += `<OPTIONTEXT>${row.value.trim()}</OPTIONTEXT>`;
            xml += `</Table1>`;
        });
        xml += `</NewDataSet>`;

        return xml;
    };


    const SaveExitInterviewQuestion = async (type) => {
        if (type === "SAVE") {
            if (questionCategoryID === "") {
                toast.info('Please select question category');
                return;
            }

            if (questionTypeID === "") {
                toast.info('Please select question type');
                return;
            }

            if (questionText === "") {
                toast.info('Please enter question');
                return;
            }
        }

        let xmlData = "";
        if (questionTypeID === "O") { xmlData = validateAndGenerateXml(); }

        if (questionTypeID === "R") {
            if (maxRating === "0") {
                toast.info('Please enter max rating value');
                return;
            }
            xmlData = `<NewDataSet><Table1><QUESTIONOPTIONID></QUESTIONOPTIONID><OPTIONTEXT></OPTIONTEXT></Table1></NewDataSet>`;

        }
        if (questionTypeID === "S") {
            xmlData = `<NewDataSet><Table1><QUESTIONOPTIONID></QUESTIONOPTIONID><OPTIONTEXT></OPTIONTEXT></Table1></NewDataSet>`;

        }

        try {
            const requestData = {
                questionid: parseInt(questionid) || 0,
                question: questionText,
                questiontype: questionTypeID,
                questioncategoryid: parseInt(questionCategoryID) || 0,
                maxrating: parseInt(maxRating) || 0,
                questionoptions: xmlData,
                actionuser: globalValue,
                actiontype: type

            };
            console.log(requestData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SaveExitInterviewQuestion}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const data = await response.json();
                console.log(data[0].RESULT);
                if (data[0].RESULT === "1") { toast.success("Record Saved Successfully"); }
                else if (data[0].RESULT === "2") { toast.success("Record Update Successfully"); }
                else if (data[0].RESULT === "3") { toast.success("Record Delete Successfully"); }
                else {
                    const message = data[0].RESULT.split(':')[0];
                    toast.info(message);
                }
                setShowExitTemplateMap(true);
                setShowAddQuestion(false);


            }

        } catch (error) {

            //toast.error("An error occurred while submitting the request.");
        }
    }

    const handleExitInterviewQuestionSave = async (type) => {
        SaveExitInterviewQuestion("SAVE");

    }

    const handleQuestionTypeChange = (id) => {
        setQuestionTypeID(id);
        if (id === "O") {
            setQuestionOptionsList(defaultOptions);
        }
    }

    const handleExitInterviewTemplateMappingSave = async () => {
        // Check if selectedDesignations is empty
        if (selectedDesignations.length === 0) {
            toast.info("Please select at least one designation");
            return; // Prevent API call if the validation fails
        }

        // Check if selectedQuestionIds is empty
        if (selectedQuestionIds.length === 0) {
            toast.info("Please select at least one question for map");
            return; // Prevent API call if the validation fails
        }

        try {
            // Prepare the request data
            const requestData = {
                templateid: parseInt(exitTemplateID),
                oukey: 2,
                ouvalues: selectedDesignations.map(item => item.value).join(','),
                questionids: selectedQuestionIds.join(','),
                actionuser: globalValue
            };
            console.log(requestData);

            // Make the API call
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SaveExitInterviewTemplateMapping}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const data = await response.json();
                console.log(data[0].RESULT);

                if (data[0].RESULT === "1") {
                    toast.success("Record Saved Successfully");
                }

                // Update UI state as needed
                setShowExitTemplateMap(true);
                setShowAddQuestion(false);
                setExitTemplateID("");
                setSelectedDesignations([]);
                setSelectedQuestionIds([]);
            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
        }
    };

    {/*Clearance Check List */ }
    const [clearanceTemplate, setClearanceTemplate] = useState([]);
    const [clearanceTemplateSearchText, setclearanceTemplateSearchText] = useState("");
    const [showClearanceTemplateAdd, setShowClearanceTemplateAdd] = useState(true);
    const [showClearanceTemplateMap, setShowClearanceTemplateMap] = useState(false);
    const [clrtemplateDescription, setClrTemplateDescription] = useState("");
    const [clrtemplatename, setClrTemplateName] = useState("");
    const [optDepartment, setoptDepartment] = useState([]);
    const [optionsEmployee, setOptionsEmployee] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [rows, setRows] = useState([
        { id: '', department: '', employee: '' }
    ]);

    const [actionType, setActionType] = useState("");
    const [clearanceTemplateID, setClearanceTemplateID] = useState("");
    const [showClearanceTemplateDelete, setShowClearanceTemplateDelete] = useState(false);
    const [clrTemplateID,setClrTemplateID]=useState();
    const [clrTemplateMapData,setClrTemplateMapData]=useState();
    const [clearanceMapData,setClearanceMapData] = useState();

    const GetClearanceTemplate = async (id) => {
        setClearanceTemplate([]);

        try {
            const templateid = parseInt(id);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetClearanceTemplate}/${templateid}`);

            if (response.ok) {
                const data = await response.json();
                if (id === "0") {
                    setClearanceTemplate(data[0] || []);
                }
                else {
                    setClearanceTemplate(data || []);
                    setClrTemplateName(data[0][0].TemplateName);
                    setClrTemplateDescription(data[0][0].Description);
                    if (Array.isArray(data[1])) {
                        const formattedRows = data[1].map((row, index) => ({
                            id: row.ID,
                            department: row.FK_DEPTCODE || "",
                            employee: { name: row.FK_EMP_CODE || "" } // Keep the same structure as your Autocomplete
                        }));

                        setRows(formattedRows);
                    }
                }

            } else {
                setClearanceTemplate([]);
                return [];
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
            return [];
        }
    }

    const clearanceTemplateColumns = [
        {
            name: "Template Name",
            selector: (row) => row.TemplateName,
            sortable: true,
            wrap: true,
            left: true

        },
        {
            name: "Description",
            selector: (row) => row.Description,
            sortable: true,
            wrap: true,
            left: true

        },
        {
            name: "Organization",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleClearanceTemplateMap(row)}
                >
                    <i aria-hidden="true" style={{ fontSize: "14px", color: "#f55867" }}>Map</i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },

        {
            name: "Edit",
            cell: (row) => (
                <button
                    type="button" // ✅ Add this line
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleClearanceTemplateEdit(row)} // ✅ Move handler to button, not icon
                >
                    <i className="fa fa-pencil" style={{ fontSize: "14px", color: "#f55867" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },
        {
            name: "Delete",
            cell: (row) => (
                <button
                    type="button" // ✅ Add this line
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleClearanceTemplateDelete(row)} // ⬅️ Optional fix
                >
                    <i className="fa fa-trash" style={{ fontSize: "14px", color: "#f55867" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },



    ];

    useEffect(() => {
        GetClearanceTemplate("0");
        fetchDepartmentsName();
    }, [refreshKey])

    const filterclearanceTemplateData = clearanceTemplate.filter(item => {
        const name = item.TemplateName?.toLowerCase() || "";
        const desc = item.Description?.toLowerCase() || "";
        return (
            name.includes(clearanceTemplateSearchText.toLowerCase()) ||
            desc.includes(clearanceTemplateSearchText.toLowerCase())
        );
    });


    const fetchDepartmentsName = async () => {
        try {

            const empResponse = await fetch(`${config.apiBaseUrl}${config.endpoints.getEmpPosition}`);
            const empData = await empResponse.json();
            setoptDepartment(empData[0].empdept);



        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const fetchEmployees = async (inputValue) => {
        if (inputValue.length < 2) return; // Avoid unnecessary API calls
        setLoading(true);
        setOptionsEmployee([]);
        const keyValue = encodeURIComponent(inputValue);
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

    const handleAddRow = () => {
        setRows([...rows, { id: '', department: '', employee: '' }]);
    };

    // Remove the last row from the rows state
    const handleRemoveRow = () => {
        if (rows.length > 1) {
            setRows(rows.slice(0, rows.length - 1));
        }
    };

    // Handle department change
    const handleDepartmentChange = (index, value) => {
        const updatedRows = [...rows];
        updatedRows[index].department = value;
        updatedRows[index].id = index;
        setRows(updatedRows);
    };

    // Handle employee change
    const handleEmployeeChange = (index, value) => {
        const updatedRows = [...rows];
        updatedRows[index].employee = value;
        updatedRows[index].id = index;
        setRows(updatedRows);
    };

    const validateClearanceTemplateAndGenerateXml = (clearanceTemplatelst) => {
        let xml = `<NewDataSet>`;

        clearanceTemplatelst.forEach((row, index) => {
            const department = row.department?.trim(); // Safe access and trim
            const employeeCode = row.employee?.name?.split(' ~')[0]?.trim(); // Safe chaining
            const id = parseInt(row.id);
            // Skip rows where department or employeeCode is missing/empty
            if (!department || !employeeCode) {
                toast.warn(`Skipping row ${index + 1}: Missing department or employee code`);
                return; // Skip this iteration
            }

            xml += `<Table1>`;
            xml += `<RULELEVELNO>${id}</RULELEVELNO>`;
            xml += `<FK_AUTHORITY_ROLE_ID>${department}</FK_AUTHORITY_ROLE_ID>`;
            xml += `<EMPLOYEE_CODE>${employeeCode}</EMPLOYEE_CODE>`;
            xml += `</Table1>`;
        });

        xml += `</NewDataSet>`;

        console.log(xml);


        return xml;
    };

    const handleClearanceTemplateSave = async () => {
        if (clrtemplatename === "") { toast.info('Please enter template name'); return; }
        //if (clrtemplateDescription === "") { toast.info('Please enter template name'); return; }
        let xml = validateClearanceTemplateAndGenerateXml(rows);
        console.log(xml);
        try {
            const requestData = {
                id: parseInt(clearanceTemplateID),
                templatename: clrtemplatename,
                description: clrtemplateDescription,
                xmldata: xml,
                actionuser: globalValue,
                actiontype: actionType


            };
            console.log(requestData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertUpdateClearanceTemplateName}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const data = await response.json();
                console.log(data[0].RESULT);
                if (data[0].RESULT === "6") { toast.info("Template name already exists"); }
                else if (data[0].RESULT === "1") { toast.success("Record Saved Successfully"); }
                setRows([{ id: '', department: '', employee: '' }]);
                setClrTemplateName("");
                setClrTemplateDescription("");
                GetClearanceTemplate("0");
                setClearanceTemplate([]);                
                setShowClearanceTemplateAdd(true);
                setClearanceTemplateID("");


            }

        } catch (error) {

            //toast.error("An error occurred while submitting the request.");
        }

    }

    const handleClearanceTemplateEdit = async (row) => {
        setActionType("Edit");
        setShowClearanceTemplateAdd(false);
        setShowClearanceTemplateMap(false);                
        setclearanceTemplateSearchText("");
        setRows([{ id: '', department: '', employee: '' }]);
        setClrTemplateName("");
        setClrTemplateDescription("");
        GetClearanceTemplate(row.ID);
        setClearanceTemplateID(row.ID);
    }

    const handleClearanceTemplateDelete = async (row) => {
        setShowClearanceTemplateDelete(true);
        setClearanceTemplateID(row.ID);
    }

    const handlclrTempDelete = async () => {
        try {
            const templateid = parseInt(clearanceTemplateID);
            const actionuser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.DeleteClearanceTemplateName}/${templateid}/${actionuser}`);

            if (response.ok) {
                const data = await response.json();
                if (data[0].RESULT === "7") { toast.info("Reference Exists"); }
                if (data[0].RESULT === "3") { toast.success("Record Deleted Successfully"); }
                GetClearanceTemplate("0");
                setShowClearanceTemplateDelete(false);
                setClearanceTemplateID("");
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");

        }
    }

    const handleClearanceTemplateMap = async(row) => {
        setShowClearanceTemplateMap(true);      
               
        setClearanceMapData([]);

        try {
            const policyid = parseInt(row.ID);
            const actionuser=globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetClearanceMapData}/${policyid}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();                
                setClearanceMapData(data);
                setClrTemplateID({policyId: data[0].POLICYID,policyName:data[0].POLICYNAME}); 
            } else {
                console.log(response);
                setClearanceMapData([]);
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
            return [];
        }
    }

    const handleClickCloseMapModel =()=>{
        setShowClearanceTemplateMap(false);
    }

    {/*Documents */ }
    const [joiningDocList, setJoiningDocList] = useState([]);

    const GetJoiningDocList = async () => {

        setJoiningDocList([]);

        try {

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetJoiningDocList}`);

            if (response.ok) {
                const data = await response.json();
                setJoiningDocList(data);

            } else {
                setJoiningDocList([]);
                return [];
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
            return [];
        }
    }

    const joiningDocColumn = [
        {
            name: "Document Name",
            selector: (row) => row.DocName,
            cell: (row) => (
                <input
                    type="text"
                    className="form-control mandatory"
                    value={row.DocName}
                    style={{ fontSize: "inherit" }}
                    onChange={(e) => handleDocumentsChange(row.DocName, "DocName", e.target.value)}
                />
            ),
            sortable: true,
            wrap: true,
            width: "30%",
        },
        {
            name: "Consultant",
            selector: (row) => row.Consultant,
            cell: (row) => (
                <input
                    type="checkbox"
                    className="form-check-input checkbox-bordered"
                    value={row.Consultant}
                    checked={row.Consultant === "True"}
                    onChange={(e) =>
                        handleDocumentsChange(
                            row.DocName,
                            "Consultant",  // Correct field name
                            e.target.checked ? "True" : "False"
                        )
                    }
                />
            ),
            sortable: true,
            wrap: true,
            left: true,
        },
        {
            name: "Candidate",
            selector: (row) => row.Candidate,
            cell: (row) => (
                <input
                    type="checkbox"
                    className="form-check-input checkbox-bordered"
                    value={row.Candidate}
                    checked={row.Candidate === "True"}
                    onChange={(e) =>
                        handleDocumentsChange(
                            row.DocName,
                            "Candidate",  // Correct field name
                            e.target.checked ? "True" : "False"
                        )
                    }
                />
            ),
            sortable: true,
            wrap: true,
            left: true,
        },
        {
            name: "Edit by Employee",
            selector: (row) => row.Employee,
            cell: (row) => (
                <input
                    type="checkbox"
                    className="form-check-input checkbox-bordered"
                    value={row.Employee}
                    checked={row.Employee === "True"}
                    onChange={(e) =>
                        handleDocumentsChange(
                            row.DocName,
                            "Employee",  // Correct field name
                            e.target.checked ? "True" : "False"
                        )
                    }
                />
            ),
            sortable: true,
            wrap: true,
            left: true,
        },
        {
            name: "View by Employee",
            selector: (row) => row.EmployeeForView,
            cell: (row) => (
                <input
                    type="checkbox"
                    className="form-check-input checkbox-bordered"
                    value={row.EmployeeForView}
                    checked={row.EmployeeForView === "True"}
                    onChange={(e) =>
                        handleDocumentsChange(
                            row.DocName,
                            "EmployeeForView",  // Correct field name
                            e.target.checked ? "True" : "False"
                        )
                    }
                />
            ),
            sortable: true,
            wrap: true,
            left: true,
        },

        {
            name: "",  // Empty name for the column (since it's just an icon)

            cell: (row) => (
                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    style={{
                        border: "none",
                        background: "transparent",
                        fontSize: "16px",
                        color: "#007bff"  // Button color (blue)
                    }}
                    onClick={() => handleDeleteRow(row)} // Function to delete a row when the button is clicked
                >
                    <i className="fa fa-minus"></i> {/* Minus icon */}
                </button>
            ),
            ignoreRowClick: true, // Ignore row click events
            allowOverflow: true,  // Allow button to overflow if necessary
            button: true,         // Make the button clickable
            left: true,           // Align the button to the left
        },
    ];

    const handleDocumentsChange = (keyCode, field, value) => {
        // Update the row with the given KEY_CODE and field
        setJoiningDocList(prev =>
            prev.map(item =>
                item.DocName === keyCode
                    ? { ...item, [field]: value }  // Update the specific field
                    : item                        // Keep other rows unchanged
            )
        );
    };


    const handleAddNewRow = () => {

        // Create the new row with an auto-incremented ID (like ChildCount)
        const newRow = {
            DocName: "",
            Consultant: "False",
            Candidate: "False",
            EmployeeForView: "False",
            Employee: "False",
            id: "0", // Just like ChildCount
            flag: "0",
        };

        // Add the new row to the list
        setJoiningDocList((prevRows) => [...prevRows, newRow]);
    };

    const DeleteJoiningDocument = async (id) => {

        try {
            const docid = parseInt(id);
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.DeleteJoiningDocument}/${docid}/${actionuser}`);

            if (response.ok) {
                const data = await response.json();
                if (data[0].MSGID === "12") { toast.warn("Document exists for this,you can not delete."); }
                if (data[0].MSGID === "3") { setRefreshKey(prev => prev + 1); }

            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while deleting data.");
            return [];
        }
    };

    const handleDeleteRow = (row) => {
        if (joiningDocList.length > 0) {
            if (row.id === "0" || row.id === "undefined") {
                setJoiningDocList(prevRows => prevRows.filter(r => r.DocName !== row.DocName));
            } else {

                DeleteJoiningDocument(row.id);
            }
        } else {
            toast.warn("This is default row you can not delete.");
        }
    };

    const validateDocs = () => {
        let msg = "";
        const docNames = [];

        if (joiningDocList.length > 0) {
            for (let i = 0; i < joiningDocList.length; i++) {
                const doc = joiningDocList[i];
                const docName = (doc.DocName || "").trim();

                // Check empty document name
                if (docName === "") {
                    msg = `Please enter a valid Document name on level ${i + 1}`;
                    break; // Stop validation immediately
                }

                // Check for duplicate document name
                if (docNames.includes(docName)) {
                    msg = `Duplicate Document name on level ${i + 1}`;
                    break;
                }

                // Add to list for duplicate check
                docNames.push(docName);
            }
        }

        return msg; // return empty string if all good
    };

    const joiningDocGenerateXml = () => {


        let xml = `<NewDataSet>`;
        joiningDocList.forEach((row) => {
            xml += `<JoiningDocument>`;
            xml += `<id>${row.id}</id>`;
            xml += `<DocName>${row.DocName}</DocName>`;
            xml += `<Consultant>${row.Consultant}</Consultant>`;
            xml += `<Candidate>${row.Candidate}</Candidate>`;
            xml += `<Employee>${row.Employee}</Employee>`;
            xml += `<EmployeeForView>${row.EmployeeForView}</EmployeeForView>`;
            xml += `</JoiningDocument>`;
        });
        xml += `</NewDataSet>`;

        return xml;
    };


    const handleDocumentsSave = async () => {
        const validationMessage = validateDocs();

        if (validationMessage) {
            toast.error(validationMessage);
            return;
        }
        let xml = joiningDocGenerateXml();
        try {
            const requestData = {

                xmldata: xml,
                actionuser: globalValue,


            };

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertJoiningDocument}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const data = await response.json();
                toast.success("Record saved successfully");
                setJoiningDocList([]);
                setRefreshKey(prev => prev + 1);

            }

        } catch (error) {

            //toast.error("An error occurred while submitting the request.");
        }

    };

    useEffect(() => {
        GetJoiningDocList();
    }, [refreshKey])


    return (
        <>
            {isProcessing && (
                <div className="page-overlay">
                    <div className="processing-box">
                        Processing...
                    </div>
                </div>
            )}
            <div className="container-fluid-new topbar_margin">

                <div className="row mt-4">
                    <Tabs
                        id="roles-permission-tabs"
                        activeKey={activeTab}
                        onSelect={(k) => setActiveTab(k)}
                        className="mb-3"
                    >
                        <Tab eventKey="confirmation" title="Confirmation">
                            <Accordion>
                                <Accordion.Item eventKey="0">
                                    <Accordion.Header style={{ fontSize: "inherit" }}>Policy</Accordion.Header>
                                    <Accordion.Body>
                                        <div className="container">
                                            <div className="row">
                                                <Form className="row g-3">

                                                    {/* Confirmation Policy Applicable on */}
                                                    <Form.Group as={Col} md={6} className="mb-2 d-flex align-items-center">
                                                        <Form.Label column sm={6} className="fw-bold" style={{ color: "#605c5c" }}>
                                                            Confirmation Policy Applicable on
                                                        </Form.Label>
                                                        <Col sm={6}>
                                                            <Form.Select
                                                                value={policyapplicableon}
                                                                onChange={(e) => handlePolicyApplicableonChange(e.target.value)}
                                                            >
                                                                <option value="">Select</option>
                                                                {policyapplicableonData.map((app) => (
                                                                    <option key={app.PK_ORGID} value={app.PK_ORGID}>
                                                                        {app.ORGANIZATION_KEY}
                                                                    </option>
                                                                ))}
                                                            </Form.Select>
                                                        </Col>
                                                    </Form.Group>

                                                    {/* Policy Based on */}
                                                    <Form.Group as={Col} md={6} className="mb-2 d-flex align-items-center">
                                                        <Form.Label column sm={4} className="fw-bold" style={{ color: "#605c5c" }}>
                                                            Policy Based on
                                                        </Form.Label>
                                                        <Col sm={8}>
                                                            <Form.Select
                                                                value={policyBasedon}
                                                                onChange={(e) => handlePolicyBasedonChange(e.target.value)}
                                                            >
                                                                <option value="0">Days</option>
                                                                <option value="1">Months</option>
                                                            </Form.Select>
                                                        </Col>
                                                    </Form.Group>

                                                </Form>
                                            </div>

                                            <br />

                                            <DataTable
                                                columns={confirmationcolumns}
                                                data={policyousettingData}
                                                highlightOnHover
                                                striped
                                                responsive
                                            />

                                            <br />

                                            {/* Align button to right */}
                                            <div className="text-end">
                                                <Button variant="primary" className="btn btn_color" onClick={handleConfirmationSave}>Save</Button>
                                            </div>
                                        </div>


                                    </Accordion.Body>
                                </Accordion.Item>

                            </Accordion>
                        </Tab>
                        <Tab eventKey="separation" title="Separation">
                            <Accordion>
                                <Accordion.Item eventKey="0" className="mb-2">
                                    <Accordion.Header style={{ fontSize: "inherit" }}>Separation Policy</Accordion.Header>
                                    <Accordion.Body>
                                        <div className="container">
                                            <div className="row">
                                                <Form>
                                                    <Row className="align-items-center">
                                                        <Col md={4} className="mb-3 d-flex align-items-center">
                                                            <Form.Label className="fw-bold me-2" style={{ color: "#605c5c", minWidth: '180px' }}>
                                                                Allow employee to suggest last working day
                                                            </Form.Label>
                                                            <Form.Select
                                                                value={proposedDLWD}
                                                                onChange={(e) => setProposedDLWD(e.target.value)}
                                                                style={{ maxWidth: '120px' }}
                                                            >
                                                                <option value="Y">Yes</option>
                                                                <option value="N">No</option>
                                                            </Form.Select>
                                                        </Col>

                                                        <Col md={4} className="mb-3 d-flex align-items-center">
                                                            <Form.Label className="fw-bold me-2" style={{ color: "#605c5c", minWidth: '130px' }}>
                                                                Allow backdate separation
                                                            </Form.Label>
                                                            <Form.Select
                                                                value={resigBasedDay}
                                                                onChange={(e) => handleResigBasedDayChange(e.target.value)}
                                                                style={{ maxWidth: '120px' }}
                                                            >
                                                                <option value="Y">Yes</option>
                                                                <option value="N">No</option>
                                                            </Form.Select>
                                                        </Col>
                                                        {showBackDate && (
                                                            <>
                                                                <Col md={4} className="mb-3 d-flex align-items-center">
                                                                    <Form.Label className="fw-bold me-2" style={{ color: "#605c5c", minWidth: '150px' }}>
                                                                        Backdate separation days
                                                                    </Form.Label>
                                                                    <Form.Control
                                                                        type="text"
                                                                        value={resigDays}   // Use different state variable here
                                                                        className="mandatory"
                                                                        onChange={(e) => setResigDays(e.target.value)}
                                                                        style={{ maxWidth: '120px' }}
                                                                    />
                                                                </Col>
                                                            </>
                                                        )}
                                                    </Row>
                                                </Form>
                                            </div>
                                            <div className="row">
                                                <Form className="row g-3">


                                                    <Form.Group as={Col} md={6} className="mb-2 d-flex align-items-center">
                                                        <Form.Label column sm={6} className="fw-bold" style={{ color: "#605c5c" }}>
                                                            Separation policy applicable on
                                                        </Form.Label>
                                                        <Col sm={6}>
                                                            <Form.Select
                                                                value={seppolicyapplicableon}
                                                                onChange={(e) => handleSepPolicyApplicableonChange(e.target.value)}
                                                            >
                                                                <option value="">Select</option>
                                                                {policyapplicableonData.map((app) => (
                                                                    <option key={app.PK_ORGID} value={app.PK_ORGID}>
                                                                        {app.ORGANIZATION_KEY}
                                                                    </option>
                                                                ))}
                                                            </Form.Select>
                                                        </Col>
                                                    </Form.Group>

                                                    {/* Policy Based on */}
                                                    <Form.Group as={Col} md={6} className="mb-2 d-flex align-items-center">
                                                        <Form.Label column sm={4} className="fw-bold" style={{ color: "#605c5c" }}>
                                                            Policy based on
                                                        </Form.Label>
                                                        <Col sm={8}>
                                                            <Form.Select
                                                                value={seppolicyBasedon}
                                                                onChange={(e) => handleSepPolicyBasedonChange(e.target.value)}
                                                            >
                                                                <option value="0">Days</option>
                                                                <option value="1">Months</option>
                                                            </Form.Select>
                                                        </Col>
                                                    </Form.Group>

                                                </Form>
                                            </div>

                                            <br />

                                            <DataTable
                                                columns={separationcolumns}
                                                data={seppolicyousettingData}
                                                highlightOnHover
                                                striped
                                                responsive
                                            />

                                            <br />

                                            {/* Align button to right */}
                                            <div className="text-end">
                                                <Button variant="primary" className="btn btn_color" onClick={handleSeparationSave}>Save</Button>
                                            </div>
                                        </div>


                                    </Accordion.Body>
                                </Accordion.Item>

                            </Accordion>

                            <Accordion>
                                <Accordion.Item eventKey="0" className="mb-2">
                                    <Accordion.Header style={{ fontSize: "inherit" }}>Resignation Reason</Accordion.Header>
                                    <Accordion.Body>
                                        <div className="container">
                                            <div className="row mt-4">

                                                <div className="d-flex justify-content-end align-items-center position-relative">
                                                    <div className="search-container d-flex align-items-center">
                                                        <div className={`search-box ${showSepResignationSearch ? "open" : ""}`}>
                                                            <input
                                                                type="text"
                                                                className="form-control"
                                                                placeholder="Search..."
                                                                value={sepResignationSearchText}
                                                                onChange={(e) => setSepResignationSearchText(e.target.value)}

                                                            />
                                                        </div>

                                                        <a
                                                            href="#"
                                                            className="fa fa-search text-danger ms-4"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                setShowSepResignationSearch(prev => !prev);
                                                                setSepResignationSearchText("");
                                                            }}
                                                        ></a>
                                                    </div>

                                                    <a href="#" className="text-danger ms-3" onClick={handleSepResignationReasonAdd}>
                                                        Add
                                                    </a>
                                                </div>

                                                <DataTable
                                                    columns={sepResigReasoncolumns}
                                                    data={filtersepResignationReasonData}
                                                    highlightOnHover
                                                    striped
                                                    responsive

                                                />
                                            </div>

                                        </div>

                                        <Modal size="sm" show={showSepResigReasonDelete} onHide={() => setShowSepResigReasonDelete(false)}>
                                            <Modal.Header closeButton>
                                                <Modal.Title> Delete</Modal.Title>
                                            </Modal.Header>
                                            <Modal.Body>
                                                <div className="col-sm-12">
                                                    <div class="bootbox-body">This record will be deleted. Are you sure?</div>
                                                </div>
                                            </Modal.Body>
                                            <Modal.Footer>
                                                <Button variant="secondary" className="btn_color" onClick={() => setShowSepResigReasonDelete(false)}>Cancel</Button>
                                                <Button variant="secondary" className="btn_color" onClick={handlSepResigReasonDelete}>Ok</Button>

                                            </Modal.Footer>
                                        </Modal>

                                        <Modal size="lg" show={showSepResigReasonEdit} onHide={() => setShowSepResigReasonEdit(false)}>
                                            <Modal.Header closeButton>
                                                <Modal.Title> Edit</Modal.Title>
                                            </Modal.Header>
                                            <Modal.Body>
                                                <form>
                                                    <div className="col-lg-7 d-flex align-items-center">
                                                        <label
                                                            htmlFor="sepreason"
                                                            className="form-label me-2 mb-0"
                                                            style={{ minWidth: "120px", fontWeight: "bold" }} // fixed label width for alignment
                                                        >
                                                            Reason
                                                        </label>
                                                        <input
                                                            className="form-control"
                                                            id="sepreason"
                                                            type="text"
                                                            value={sepResigReason}
                                                            onChange={(e) => setSepResigReason(e.target.value)}
                                                            style={{ flexGrow: 1, minWidth: 0 }} // fill remaining space, prevent overflow
                                                        />
                                                    </div>


                                                </form>
                                            </Modal.Body>
                                            <Modal.Footer>
                                                <Button variant="secondary" className="btn_color" onClick={() => setShowSepResigReasonEdit(false)}>Cancel</Button>
                                                <Button variant="secondary" className="btn_color" onClick={handleSepResignationReasonEditSave}>Save</Button>

                                            </Modal.Footer>
                                        </Modal>

                                        <Modal size="lg" show={showSepResigReasonAdd} onHide={() => setShowSepResigReasonAdd(false)}>
                                            <Modal.Header closeButton>
                                                <Modal.Title> Add</Modal.Title>
                                            </Modal.Header>
                                            <Modal.Body>
                                                <form>
                                                    <div className="col-lg-7 d-flex align-items-center">
                                                        <label
                                                            htmlFor="sepreason"
                                                            className="form-label me-2 mb-0"
                                                            style={{ minWidth: "120px", fontWeight: "bold" }} // fixed label width for alignment
                                                        >
                                                            Reason
                                                        </label>
                                                        <input
                                                            className="form-control mandatory"
                                                            id="sepreason"
                                                            type="text"
                                                            value={sepResigReason}
                                                            onChange={(e) => setSepResigReason(e.target.value)}
                                                            style={{ flexGrow: 1, minWidth: 0 }} // fill remaining space, prevent overflow
                                                        />
                                                    </div>


                                                </form>
                                            </Modal.Body>
                                            <Modal.Footer>
                                                <Button variant="secondary" className="btn_color" onClick={() => setShowSepResigReasonAdd(false)}>Cancel</Button>
                                                <Button variant="secondary" className="btn_color" onClick={handleSepResignationReasonAddSave}>Save</Button>

                                            </Modal.Footer>
                                        </Modal>

                                    </Accordion.Body>
                                </Accordion.Item>

                            </Accordion>

                            <Accordion>
                                <Accordion.Item eventKey="0" className="mb-2">
                                    <Accordion.Header style={{ fontSize: "inherit" }}>Retirement Policy</Accordion.Header>
                                    <Accordion.Body>
                                        <div className="container">
                                            <div className="row">
                                                <Form>
                                                    <Row className="align-items-center">

                                                        <Col md={6} className="mb-3 d-flex align-items-center">
                                                            <Form.Label className="fw-bold me-2" style={{ color: "#605c5c", minWidth: '150px' }}>
                                                                Retirement Age
                                                            </Form.Label>
                                                            <Form.Control
                                                                type="text"
                                                                value={retirementAge}   // Use different state variable here
                                                                className="mandatory"
                                                                onChange={(e) => setRetirementAge(e.target.value)}
                                                                style={{ maxWidth: '120px' }}
                                                            />
                                                        </Col>

                                                    </Row>
                                                </Form>
                                            </div>


                                            <br />

                                            {/* Align button to right */}
                                            <div className="text-end">
                                                <Button variant="primary" className="btn btn_color" onClick={handleInsertRetirementAge}>Save</Button>
                                            </div>
                                        </div>


                                    </Accordion.Body>
                                </Accordion.Item>

                            </Accordion>

                            <Accordion>
                                <Accordion.Item eventKey="0" className="mb-2">
                                    <Accordion.Header style={{ fontSize: "inherit" }}>Exit Questionnaire</Accordion.Header>
                                    <Accordion.Body>
                                        <div className="container">
                                            {showExitTemplateMap ? (
                                                <>
                                                    <div className="row mt-4">

                                                        <div className="d-flex justify-content-end align-items-center position-relative">
                                                            <div className="search-container d-flex align-items-center">
                                                                <div className={`search-box ${showSepResignationSearch ? "open" : ""}`}>
                                                                    <input
                                                                        type="text"
                                                                        className="form-control"
                                                                        placeholder="Search..."
                                                                        value={sepResignationSearchText}
                                                                        onChange={(e) => setSepResignationSearchText(e.target.value)}

                                                                    />
                                                                </div>

                                                                <a
                                                                    href="#"
                                                                    className="fa fa-search text-danger ms-4"
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        setShowSepResignationSearch(prev => !prev);
                                                                        setSepResignationSearchText("");
                                                                    }}
                                                                ></a>
                                                            </div>

                                                            <a href="#" className="text-danger ms-3"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    setShowExitTemplateAdd(true);
                                                                    setExitTemplateName("");
                                                                    setSepResignationSearchText("");
                                                                }}>
                                                                Add
                                                            </a>
                                                        </div>

                                                        <DataTable
                                                            columns={exitQuestionnairecolumns}
                                                            data={filterExitTemplateData}
                                                            highlightOnHover
                                                            striped
                                                            responsive

                                                        />
                                                    </div>
                                                </>
                                            ) : showAddQuestion ? (
                                                <>
                                                    <div className="row mt-4">
                                                        <Form>
                                                            <Row className="align-items-start"> {/* Changed from center to start */}
                                                                <Col md={4} className="mb-3 d-flex flex-column">
                                                                    <Form.Label className="fw-bold mb-2" style={{ color: "#605c5c", minWidth: '100px' }}>
                                                                        Template Name
                                                                    </Form.Label>
                                                                    <Form.Control
                                                                        type="text"
                                                                        value={exitTemplateName}
                                                                        readOnly
                                                                        style={{ fontSize: "inherit" }}
                                                                    />
                                                                </Col>

                                                                <Col md={6} className="mb-3 d-flex flex-column">
                                                                    <Form.Label className="fw-bold mb-2" style={{ color: "#605c5c", minWidth: '100px' }}>
                                                                        Designation
                                                                    </Form.Label>
                                                                    <Select
                                                                        isMulti
                                                                        options={filteredOptions}
                                                                        value={selectedDesignations}
                                                                        onChange={handleChangeEmployee}
                                                                        inputValue={inputValue}
                                                                        onInputChange={(value) => setInputValue(value)}
                                                                        classNamePrefix="select"
                                                                        components={{ MultiValueLabel: CustomMultiValueLabel }}
                                                                        styles={{
                                                                            container: (base) => ({
                                                                                ...base,
                                                                                width: '100%',
                                                                            }),
                                                                            indicatorsContainer: (base) => ({
                                                                                ...base,
                                                                                display: 'none',
                                                                            }),
                                                                        }}
                                                                        noOptionsMessage={() => inputValue ? "No options" : "Type to search"}
                                                                    />
                                                                </Col>

                                                                <Col md={2} className="mb-3 d-flex align-items-start">
                                                                    <Button
                                                                        variant="link"
                                                                        className="p-0 fw-bold mt-4"
                                                                        style={{ color: "#f55867", textDecoration: 'underline', fontSize: "inherit" }}
                                                                        onClick={handleAddQuestionClick}
                                                                    >
                                                                        Add Question
                                                                    </Button>
                                                                </Col>
                                                            </Row>
                                                        </Form>
                                                        <br />
                                                        <DataTable
                                                            columns={questioncolumns}
                                                            data={sortedQuestionsData}
                                                            keyField="PK_QUESTIONID"
                                                            highlightOnHover
                                                            striped
                                                            responsive
                                                            selectableRows
                                                            onSelectedRowsChange={handleRowSelect}
                                                            selectableRowSelected={isRowSelected}  // important to control checkbox state
                                                        //clearSelectedRows={toggleCleared}
                                                        />

                                                        <di></di>
                                                        <div className="text-end">
                                                            <Button variant="primary" className="btn btn_color me-2" onClick={() => setShowExitTemplateMap(true)}>Close</Button>
                                                            <Button variant="primary" className="btn btn_color" onClick={() => handleExitInterviewTemplateMappingSave()}>Save</Button>
                                                        </div>
                                                    </div></>
                                            ) : (
                                                <>
                                                    <Row className="g-3 align-items-center">

                                                        {/* Question Category with Add New button */}
                                                        <Col md={6}>
                                                            <Form.Group as={Row} controlId="questionCategory">
                                                                <Form.Label column sm={4} className="fw-bold" style={{ color: "#605c5c" }}>
                                                                    Question Category
                                                                </Form.Label>
                                                                <Col sm={8}>
                                                                    <div className="d-flex align-items-center gap-2">
                                                                        <Form.Select
                                                                            value={questionCategoryID}
                                                                            onChange={(e) => handleQuestionCategoryChange(e.target.value)}
                                                                            style={{ flex: "1 1 auto" }}
                                                                            className="mandatory"
                                                                        >
                                                                            <option value="">Select Question Category</option>
                                                                            {questionCategory.map((app) => (
                                                                                <option key={app.PK_QUESTIONCATEGORYID} value={app.PK_QUESTIONCATEGORYID}>
                                                                                    {app.CATEGORYNAME}
                                                                                </option>
                                                                            ))}
                                                                        </Form.Select>
                                                                        <Button
                                                                            variant="link"
                                                                            className="p-0 fw-bold"
                                                                            style={{
                                                                                color: "#f55867",
                                                                                textDecoration: 'underline',
                                                                                whiteSpace: "nowrap", fontSize: "inherit" // ⬅ prevents "Add" and "New" from splitting
                                                                            }}
                                                                            onClick={handleAddNewQuestionCategoryClick}
                                                                        >
                                                                            Add New
                                                                        </Button>
                                                                    </div>
                                                                </Col>
                                                            </Form.Group>
                                                        </Col>

                                                        {/* Question Type */}
                                                        <Col md={6}>
                                                            <Form.Group as={Row} controlId="questionType">
                                                                <Form.Label column sm={4} className="fw-bold" style={{ color: "#605c5c" }}>
                                                                    Question Type
                                                                </Form.Label>
                                                                <Col sm={8}>
                                                                    <Form.Select
                                                                        value={questionTypeID}
                                                                        onChange={(e) => { handleQuestionTypeChange(e.target.value); }}
                                                                        className="mandatory"
                                                                        disabled={isReadonly}  // Disable the select if isReadonly is true
                                                                    >
                                                                        <option value="">Select Question Type</option>
                                                                        <option value="O">Objective</option>
                                                                        <option value="S">Subjective</option>
                                                                        <option value="R">Rating</option>
                                                                    </Form.Select>
                                                                </Col>
                                                            </Form.Group>
                                                        </Col>
                                                    </Row>


                                                    {/* Question Text */}
                                                    <Row className="g-3 align-items-center mt-2">
                                                        <Col md={12}>
                                                            <Form.Group as={Row} controlId="questionText">
                                                                <Form.Label column sm={2} className="fw-bold" style={{ color: "#605c5c" }}>
                                                                    Question
                                                                </Form.Label>
                                                                <Col sm={10}>
                                                                    <Form.Control
                                                                        type="text"
                                                                        placeholder="Question"
                                                                        value={questionText}
                                                                        onChange={(e) => setQuestionText(e.target.value)}
                                                                        className="mandatory"
                                                                    />
                                                                </Col>
                                                            </Form.Group>
                                                        </Col>
                                                    </Row>

                                                    {questionTypeID === "R" && (
                                                        <Row className="g-3 align-items-center mt-2">
                                                            <Col md={6}>
                                                                <Form.Group as={Row} controlId="maxRating">
                                                                    <Form.Label column sm={4} className="fw-bold" style={{ color: "#605c5c" }}>
                                                                        Max Rating
                                                                    </Form.Label>
                                                                    <Col sm={2}>
                                                                        <Form.Control
                                                                            type="text"
                                                                            value={maxRating}
                                                                            onChange={(e) => setMaxRating(e.target.value)}
                                                                            className="mandatory"
                                                                        />
                                                                    </Col>
                                                                </Form.Group>
                                                            </Col>
                                                        </Row>
                                                    )}

                                                    {questionTypeID === "O" && (
                                                        <Row className="g-3 align-items-center mt-2">
                                                            <Col md={12}>
                                                                <Form.Group as={Row}>
                                                                    <Form.Label column sm={2} className="fw-bold" style={{ color: "#605c5c" }}>
                                                                        Question Options
                                                                    </Form.Label>
                                                                    <Col sm={8}>
                                                                        {questionOptionsList.map((opt, index) => (
                                                                            <div className="d-flex align-items-center mb-2" key={opt.id}>
                                                                                <Form.Control
                                                                                    type="text"
                                                                                    value={opt.value}
                                                                                    onChange={(e) => handleOptionChange(index, e.target.value)}
                                                                                    placeholder="Question Option"
                                                                                    className="me-2"
                                                                                />
                                                                                {index === 0 ? (
                                                                                    <Button variant="light" onClick={handleAddOption}>
                                                                                        <i className="fa fa-plus" style={{ color: "#e85151" }}></i>
                                                                                    </Button>
                                                                                ) : (
                                                                                    <Button
                                                                                        variant="light"
                                                                                        onClick={() => handleDeleteOption(index)}
                                                                                    >
                                                                                        <i className="fa fa-minus" style={{ color: "#e85151" }}></i>
                                                                                    </Button>
                                                                                )}
                                                                            </div>
                                                                        ))}
                                                                    </Col>
                                                                </Form.Group>
                                                            </Col>
                                                        </Row>
                                                    )}




                                                    <br />

                                                    <div className="text-end">
                                                        <Button
                                                            variant="primary"
                                                            className="btn btn_color me-2"
                                                            onClick={handleAddQuestionClose}
                                                        >
                                                            Close
                                                        </Button>

                                                        <Button
                                                            variant="primary"
                                                            className="btn btn_color"
                                                            onClick={(e) => { handleExitInterviewQuestionSave("Save") }}
                                                        >
                                                            Save
                                                        </Button>

                                                    </div>
                                                </>

                                            )}

                                            <Modal size="lg" show={showAddNewQuestionCategory} onHide={() => setShowAddNewQuestionCategory(false)}>
                                                <Modal.Header closeButton>
                                                    <Modal.Title> Question Category</Modal.Title>
                                                </Modal.Header>
                                                <Modal.Body>
                                                    <form>
                                                        <div className="col-lg-7 d-flex align-items-center">
                                                            <label
                                                                htmlFor="sepreason"
                                                                className="form-label me-2 mb-0"
                                                                style={{ minWidth: "120px", fontWeight: "bold" }} // fixed label width for alignment
                                                            >
                                                                Question Category
                                                            </label>
                                                            <input
                                                                className="form-control mandatory me-2"
                                                                id="sepreason"
                                                                type="text"
                                                                value={questionCategoryName}
                                                                onChange={(e) => setQuestionCategoryName(e.target.value)}
                                                                style={{ flexGrow: 1, minWidth: 0 }}
                                                                placeholder="Question Category"
                                                            />
                                                            <Button variant="secondary" className="btn_color" onClick={handleAddNewSave} >Save</Button>

                                                        </div>
                                                        <br />
                                                        <DataTable
                                                            columns={questionCategoryColumns}
                                                            data={viewQuestionCategory}
                                                            pagination
                                                            highlightOnHover
                                                            striped
                                                            responsive
                                                            paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                                                            paginationComponentOptions={{
                                                                rowsPerPageText: 'Rows per page:',
                                                                rangeSeparatorText: 'of',
                                                                selectAllRowsItem: true,
                                                                selectAllRowsItemText: 'All',
                                                            }}
                                                        />

                                                    </form>
                                                </Modal.Body>
                                                <Modal.Footer>
                                                    <Button variant="secondary" className="btn_color" onClick={() => setShowAddNewQuestionCategory(false)}>Cancel</Button>
                                                </Modal.Footer>
                                            </Modal>

                                            <Modal size="sm" show={showAddNewQuestionCategoryDelete} onHide={() => setShowAddNewQuestionCategoryDelete(false)}>
                                                <Modal.Header closeButton>
                                                    <Modal.Title> Question Category</Modal.Title>
                                                </Modal.Header>
                                                <Modal.Body>
                                                    <div className="col-sm-12">
                                                        <div class="bootbox-body">This record will be deleted. Are you sure?</div>
                                                    </div>
                                                </Modal.Body>
                                                <Modal.Footer>
                                                    <Button variant="secondary" className="btn_color" onClick={() => setShowAddNewQuestionCategoryDelete(false)}>Cancel</Button>
                                                    <Button variant="secondary" className="btn_color" onClick={handlAddNewDelete}>Ok</Button>

                                                </Modal.Footer>
                                            </Modal>

                                            <Modal size="sm" show={showExitInterviewQuestionDelete} onHide={() => setShowExitInterviewQuestionDelete(false)}>
                                                <Modal.Header closeButton>
                                                    <Modal.Title style={{ fontSize: "inherit" }}> Exit Interview Question</Modal.Title>
                                                </Modal.Header>
                                                <Modal.Body>
                                                    <div className="col-sm-12">
                                                        <div class="bootbox-body">This record will be deleted. Are you sure?</div>
                                                    </div>
                                                </Modal.Body>
                                                <Modal.Footer>
                                                    <Button variant="secondary" className="btn_color" onClick={() => setShowExitInterviewQuestionDelete(false)}>Cancel</Button>
                                                    <Button variant="secondary" className="btn_color" onClick={handlExitInterviewQuestionDelete}>Ok</Button>

                                                </Modal.Footer>
                                            </Modal>

                                            <Modal size="sm" show={showExitTemplateDelete} onHide={() => setShowExitTemplateDelete(false)}>
                                                <Modal.Header closeButton>
                                                    <Modal.Title> Delete</Modal.Title>
                                                </Modal.Header>
                                                <Modal.Body>
                                                    <div className="col-sm-12">
                                                        <div class="bootbox-body">This record will be deleted. Are you sure?</div>
                                                    </div>
                                                </Modal.Body>
                                                <Modal.Footer>
                                                    <Button variant="secondary" className="btn_color" onClick={() => setShowExitTemplateDelete(false)}>Cancel</Button>
                                                    <Button variant="secondary" className="btn_color" onClick={handlExitTemplateDelete}>Ok</Button>

                                                </Modal.Footer>
                                            </Modal>

                                            <Modal size="lg" show={showExitTemplateEdit} onHide={() => setShowExitTemplateEdit(false)}>
                                                <Modal.Header closeButton>
                                                    <Modal.Title> Edit</Modal.Title>
                                                </Modal.Header>
                                                <Modal.Body>
                                                    <form>
                                                        <div className="col-lg-7 d-flex align-items-center">
                                                            <label
                                                                htmlFor="sepreason"
                                                                className="form-label me-2 mb-0"
                                                                style={{ minWidth: "120px", fontWeight: "bold" }} // fixed label width for alignment
                                                            >
                                                                Name
                                                            </label>
                                                            <input
                                                                className="form-control"
                                                                id="sepreason"
                                                                type="text"
                                                                value={exitTemplateName}
                                                                onChange={(e) => setExitTemplateName(e.target.value)}
                                                                style={{ flexGrow: 1, minWidth: 0 }} // fill remaining space, prevent overflow
                                                            />
                                                        </div>


                                                    </form>
                                                </Modal.Body>
                                                <Modal.Footer>
                                                    <Button variant="secondary" className="btn_color" onClick={() => setShowExitTemplateEdit(false)}>Cancel</Button>
                                                    <Button variant="secondary" className="btn_color" onClick={handleExitTemplateEditSave}>Save</Button>

                                                </Modal.Footer>
                                            </Modal>

                                            <Modal size="lg" show={showExitTemplateAdd} onHide={() => setShowExitTemplateAdd(false)}>
                                                <Modal.Header closeButton>
                                                    <Modal.Title> Add</Modal.Title>
                                                </Modal.Header>
                                                <Modal.Body>
                                                    <form>
                                                        <div className="col-lg-7 d-flex align-items-center">
                                                            <label
                                                                htmlFor="sepreason"
                                                                className="form-label me-2 mb-0"
                                                                style={{ minWidth: "120px", fontWeight: "bold" }} // fixed label width for alignment
                                                            >
                                                                Name
                                                            </label>
                                                            <input
                                                                className="form-control mandatory"
                                                                id="sepreason"
                                                                type="text"
                                                                value={exitTemplateName}
                                                                onChange={(e) => setExitTemplateName(e.target.value)}
                                                                style={{ flexGrow: 1, minWidth: 0 }}
                                                            />
                                                        </div>


                                                    </form>
                                                </Modal.Body>
                                                <Modal.Footer>
                                                    <Button variant="secondary" className="btn_color" onClick={() => setShowExitTemplateAdd(false)}>Cancel</Button>
                                                    <Button variant="secondary" className="btn_color" onClick={handleExitTemplateAddSave}>Save</Button>

                                                </Modal.Footer>
                                            </Modal>

                                        </div>

                                    </Accordion.Body>
                                </Accordion.Item>

                            </Accordion>

                            <Accordion>
                                <Accordion.Item eventKey="0" className="mb-2">
                                    <Accordion.Header style={{ fontSize: "inherit" }}>Clearance Check List</Accordion.Header>
                                    <Accordion.Body>
                                        <div className="container">


                                            {showClearanceTemplateAdd ? (
                                                <div className="row mt-4">

                                                    <div className="d-flex justify-content-end align-items-center position-relative">
                                                        <div className="search-container d-flex align-items-center">
                                                            <div className={`search-box ${showSepResignationSearch ? "open" : ""}`}>
                                                                <input
                                                                    type="text"
                                                                    className="form-control"
                                                                    placeholder="Search..."
                                                                    value={clearanceTemplateSearchText}
                                                                    onChange={(e) => setclearanceTemplateSearchText(e.target.value)}

                                                                />
                                                            </div>

                                                            <a
                                                                href="#"
                                                                className="fa fa-search text-danger ms-4"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    setShowSepResignationSearch(prev => !prev);
                                                                    setclearanceTemplateSearchText("");
                                                                }}
                                                            ></a>
                                                        </div>

                                                        <a href="#" className="text-danger ms-3"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                setShowClearanceTemplateAdd(false);
                                                                setShowClearanceTemplateMap(false);
                                                                setclearanceTemplateSearchText("");
                                                                setRows([{ id: '', department: '', employee: '' }]);
                                                                setClrTemplateName("");
                                                                setClrTemplateDescription("");
                                                                setActionType("Save");
                                                                setClearanceTemplateID("0");
                                                            }}>
                                                            Add
                                                        </a>
                                                    </div>

                                                    <DataTable
                                                        columns={clearanceTemplateColumns}
                                                        data={filterclearanceTemplateData}
                                                        pagination
                                                        highlightOnHover
                                                        striped
                                                        responsive
                                                        paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                                                        paginationComponentOptions={{
                                                            rowsPerPageText: 'Rows per page:',
                                                            rangeSeparatorText: 'of',
                                                            selectAllRowsItem: true,
                                                            selectAllRowsItemText: 'All',
                                                        }}

                                                    />
                                                </div>

                                            ) :  (

                                                <>
                                                    <div className="mt-4">
                                                        <Form>
                                                            <Row className="g-3 align-items-center mt-2">
                                                                <Col md={12}>
                                                                    <Form.Group as={Row} controlId="TemplateName">
                                                                        <Form.Label column sm={2} className="fw-bold" style={{ color: "#605c5c" }}>
                                                                            Template Name
                                                                        </Form.Label>
                                                                        <Col sm={10}>
                                                                            <Form.Control
                                                                                type="text"
                                                                                placeholder="Template Name"
                                                                                value={clrtemplatename}
                                                                                onChange={(e) => setClrTemplateName(e.target.value)}
                                                                                className="mandatory"
                                                                            />
                                                                        </Col>
                                                                    </Form.Group>
                                                                </Col>
                                                            </Row>

                                                            <Row className="g-3 align-items-center mt-2">
                                                                <Col md={12}>
                                                                    <Form.Group as={Row} controlId="Description">
                                                                        <Form.Label column sm={2} className="fw-bold" style={{ color: "#605c5c" }}>
                                                                            Description
                                                                        </Form.Label>
                                                                        <Col sm={10}>
                                                                            <Form.Control
                                                                                type="text"
                                                                                placeholder="Description"
                                                                                value={clrtemplateDescription}
                                                                                onChange={(e) => setClrTemplateDescription(e.target.value)}
                                                                            />
                                                                        </Col>
                                                                    </Form.Group>
                                                                </Col>
                                                            </Row>

                                                            {/* Update this section with Row and Col components */}


                                                            {/* Loop through the rows and render each one */}

                                                            <Row style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start' }} className="mt-3">
                                                                {/* Table column for department */}
                                                                <Col lg={11}>
                                                                    <div className="table-responsive">
                                                                        <table className="table table-border table-hover">
                                                                            <thead>
                                                                                <tr>
                                                                                    <th className="col-lg-4">
                                                                                        Department
                                                                                    </th>
                                                                                    <th className="col-lg-4">Employee</th>
                                                                                    <th><button
                                                                                        className="no-bg fa fa-plus ms-2"
                                                                                        id="AddClearance"
                                                                                        title="Add New Row"
                                                                                        type="button"
                                                                                        onClick={handleAddRow}
                                                                                    ></button>
                                                                                        <button
                                                                                            className="no-bg fa fa-minus-square ms-2"
                                                                                            type="button"
                                                                                            id="RemoveClearance"
                                                                                            title="Remove the last row"
                                                                                            onClick={handleRemoveRow}
                                                                                        ></button></th>
                                                                                </tr>
                                                                            </thead>
                                                                            <tbody>
                                                                                {/* Loop through the rows and render each one */}
                                                                                {rows.map((row, index) => (
                                                                                    <tr key={index}>
                                                                                        {/* Department Column */}
                                                                                        <td>
                                                                                            <select
                                                                                                className="form-control mandatory"
                                                                                                value={row.department}
                                                                                                onChange={(e) => handleDepartmentChange(index, e.target.value)}
                                                                                            >
                                                                                                <option value="">Select Department</option>
                                                                                                {optDepartment.map((opt, i) =>
                                                                                                    (<option key={i} value={opt.dCode}> {opt.dname} </option>))}
                                                                                            </select>
                                                                                        </td>

                                                                                        {/* Employee Column */}
                                                                                        <td>


                                                                                            <Autocomplete
                                                                                                sx={{
                                                                                                    width: "inherit", // You can adjust the width here
                                                                                                    '& .MuiInputBase-root': {
                                                                                                        height: '35px', // Adjust the height here (or any value you need)
                                                                                                        fontSize: '14px', // Optionally, adjust font size
                                                                                                    },
                                                                                                }}
                                                                                                options={optionsEmployee} // Pass full objects
                                                                                                getOptionLabel={(option) => option.name || ""} // Extract `name`
                                                                                                value={row.employee} // Bind employee value
                                                                                                onChange={(event, newValue) => handleEmployeeChange(index, newValue)}
                                                                                                loading={loading}
                                                                                                onInputChange={(event, value) => {
                                                                                                    // Simulate fetching employees based on search input                                                                                                    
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
                                                                                        </td>
                                                                                    </tr>
                                                                                ))}
                                                                            </tbody>
                                                                        </table>
                                                                    </div>

                                                                </Col>
                                                            </Row>



                                                            <div style={{ height: '16px' }}></div>
                                                            <div className="text-end">
                                                                <Button variant="primary" className="btn btn_color me-2" onClick={() => { setShowClearanceTemplateAdd(true); GetClearanceTemplate("0"); }}>Close</Button>
                                                                <Button variant="primary" className="btn btn_color" onClick={() => handleClearanceTemplateSave()}>Save</Button>
                                                            </div>
                                                        </Form>
                                                    </div>
                                                </>
                                            
                                            )}

                                            <Modal size="sm" show={showClearanceTemplateDelete} onHide={() => setShowClearanceTemplateDelete(false)}>
                                                <Modal.Header closeButton>
                                                    <Modal.Title> Clearance Template</Modal.Title>
                                                </Modal.Header>
                                                <Modal.Body>
                                                    <div className="col-sm-12">
                                                        <div class="bootbox-body">This record will be deleted. Are you sure?</div>
                                                    </div>
                                                </Modal.Body>
                                                <Modal.Footer>
                                                    <Button variant="secondary" className="btn_color" onClick={() => setShowClearanceTemplateDelete(false)}>Cancel</Button>
                                                    <Button variant="secondary" className="btn_color" onClick={handlclrTempDelete}>Delete</Button>

                                                </Modal.Footer>
                                            </Modal>

                                            {showClearanceTemplateMap && (
                <MapAttendanceRule
                    showMapModal={showClearanceTemplateMap}
                    onClickCloseMapModel={handleClickCloseMapModel}
                    selectedPolicyId={clrTemplateID}
                    existingApplicableData={clearanceMapData}
                    formname="Clearance"
                />
            )}
                                        </div>

                                    </Accordion.Body>
                                </Accordion.Item>

                            </Accordion>

                        </Tab>
                        <Tab eventKey="setting" title="Setting">

                        </Tab>
                        <Tab eventKey="documents" title="Documents">
                            <div className="row">
                                <div className="d-flex justify-content-end align-items-center position-relative">
                                    <a href="#" class="text-danger ms-3" onClick={handleAddNewRow}>Add</a>
                                </div>
                                <DataTable
                                    columns={joiningDocColumn}
                                    data={joiningDocList}
                                    highlightOnHover
                                    striped
                                    responsive
                                />
                                <div style={{ height: '16px' }}></div>
                                <div className="text-end">
                                    <Button variant="primary" className="btn btn_color" onClick={() => handleDocumentsSave()}>Save</Button>
                                </div>

                            </div>
                        </Tab>
                    </Tabs>
                </div>
            </div>

            <ToastContainer />

            <div className="footer_height">
                <footer className="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by{" "}
                    <a href="http://www.iictechnologies.com/" className="acolor" target="_blank" rel="noopener noreferrer">
                        IIC Technologies.
                    </a>{" "}
                    All Rights Reserved.
                </footer>
            </div>
        </>
    );
};

export default EmployeePolicy;
