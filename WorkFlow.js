import React, { useState, useRef, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./LeaveRequest.css"; // Create a separate CSS file for custom styles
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
import "./SearchToggle.css";
import { SettingsRemoteOutlined, TroubleshootRounded } from "@mui/icons-material";
import Select, { components } from 'react-select';
import { Form, Button, Modal, Row, Col, Tab, Tabs, Accordion } from 'react-bootstrap';



const WorkFlow = () => {

    const [showCondFlow, setShowCondFlow] = useState(true);
    const [showAddCond, setShowAddCond] = useState(false);
    const [emplist, setemplist] = useState([]);
    const [deleterow,setDeletRow]=useState([]);

    const [orgSelectedLst,setOrgSelectedLst]=useState([]);

    const [selectedEmployees, setSelectedEmployees] = useState([]);
    const [inputValue, setInputValue] = useState("");
    const [selectedBranchs, setSelectedBranchs] = useState([]);
    const [isAllSelectedBranchs, setIsAllSelectedBranchs] = useState(false);

    const [selectedOrg, setSelectedOrg] = useState([]);
    const [isAllSelectedOrg, setIsAllSelectedOrg] = useState(false);

    const [showBranch, setShowbranch] = useState(false);
    const [showApplyNext, setShowApplyNext] = useState(true);
    const [branchData, setBranchData] = useState([]);
    const [branchType, setBranchType] = useState("");
    const [branchTypeData, setBranchTypeData] = useState([]);
    const [setPolicy, SetPolicy] = useState("N");
    const [applicabledrpdwn, setapplicabledrpdwn] = useState([]);
    const [orgName, setOrgName] = useState("");
    const [applicableid, setapplicableid] = useState("");
    const [applicableto, setapplicableto] = useState([]);
    const [ruleId, setRuleId] = useState("");
    const [editworkflowrule, seteditworkflowrule] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [empShow, setEmpShow] = useState(false);
    const [selectedFlows, setSelectedFlows] = useState([]);
    const [flowList, setflowList] = useState([]);
    const isAllSelected = flowList.length > 0 && selectedFlows.length === flowList.length;
    const [subscribedmodules, setsubscribedmodules] = useState([]);
    const [rulename, setRuleName] = useState("");
    const [ruledesc, setRuledesc] = useState("");
    const [viewwrkflow, setviewwrkflow] = useState([]);
    const [wrkflowRole, setwrkflowRole] = useState([]);
    const [workflowdata, setworkflowdata] = useState([]);
    const [workflowadd, setworkflowadd] = useState(false);
    const [workflowapply, setworkflowapply] = useState(false);
    const [workflowedit, setworkflowedit] = useState(false);
    const [workflowdelete, setworkflowdelete] = useState(false);
    const [workflowview, setworkflowview] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [rows, setRows] = useState([
        {
            level: 1,
            role: "1",
            intimationOnly: false,
            tat: "",
            empcode: ""
        },
    ]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const [conditionalFlowLst, setConditionalFlowLst] = useState([]);

    const GetWorkFlowData = async () => {
        setIsProcessing(true);
        try {


            const ruleid = 0;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetWorkFlowRule}/${ruleid}`);
            if (response.ok) {

                const data = await response.json();
                setworkflowdata(data);
                setIsProcessing(false);
            }

        } catch (error) {
            setIsProcessing(false);
            toast.error(error);
        }
    }

    const GetWorkFlowRole = async () => {
        try {


            const ruleid = 0;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetWrkFlowAuthorityRole}`);
            if (response.ok) {
                const data = await response.json();
                setwrkflowRole(data);

            }

        } catch (error) {
            toast.error(error);
        }
    }

    const GetViewWorkFlow = async (id) => {
        try {
            setviewwrkflow([]);
            const ruleid = parseInt(id);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetViewWorkFlow}/${ruleid}`);
            if (response.ok) {
                const data = await response.json();
                //console.log(data);
                setviewwrkflow(data);

            }

        } catch (error) {
            toast.error(error);
        }
    }

    const GetApplySelectedEmpData = async (id) => {
        try {
            setSelectedEmployees([]);

            const ruleid = parseInt(id);
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetApplySelectedEmpData}/${ruleid}/${actionuser}`);
            if (!response.ok) return;

            const data = await response.json();

            if (data?.[0]?.OULISTID && emplist.length) {
                const ids = data[0].OULISTID.split(',').map(id => id.trim());
                const branchids = data[0].BRANCHLIST.split(',').map(id => id.trim());
                //console.log("Fetched IDs:", ids);
                const orgid=data[0].ORGANIZATION_PRIORITY_ID;
                const brnid=data[0].BRANCH_PRIORITY_ID;
                
                if(orgid==="5")
                {
                const selected = emplist.filter(emp => ids.includes(String(emp.value).trim()));
                //console.log("Matched employees:", selected);

                setSelectedEmployees(selected);
                }
                else{
                    setOrgSelectedLst(ids);
                }
                if(brnid ==="1" || brnid==="2")
                {
                    setSelectedBranchs(branchids);
                }
            }
        } catch (error) {
            toast.error(error?.message || "Error loading selected employees");
        }
    };


    const GetSubscribedModules = async (id) => {
        try {
            setsubscribedmodules([]);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetSubscribedModules}`);
            if (response.ok) {
                const data = await response.json();
                //console.log(data);
                setsubscribedmodules(data);

            }

        } catch (error) {
            toast.error(error);
        }
    }

    const GetWrkFlowModuleWise = async (id) => {
        try {
            setflowList([]);
            const moduleid = parseInt(id);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetWorkFlowModulewise}/${moduleid}`);
            if (response.ok) {
                const data = await response.json();
                //console.log(data);
                setflowList(data);

            }

        } catch (error) {
            toast.error(error);
        }
    }

    const LoadApplicableTo = async () => {

        try {


            const flagid = 1;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadApplicableTo}/${flagid}`);
            if (response.ok) {
                const data = await response.json();
                //console.log(data);
                const sortedData = data.sort((a, b) =>
                    a.ORGANIZATION_KEY.localeCompare(b.ORGANIZATION_KEY)
                );

                setapplicableto(sortedData);

            }

        } catch (error) {
            toast.error(error);
        }
    }

    const LoadWorkFlowApplyDropDowns = async (id) => {

        try {


            const applicableid = parseInt(id);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadWorkFlowApplyDropDowns}/${applicableid}`);
            if (response.ok) {
                const data = await response.json();
                //console.log(data);
                const sortedData = data.sort((a, b) =>
                    a.name.localeCompare(b.name)
                );
                //console.log(sortedData);
                if (id === 21) {
                    setBranchData([]);
                    setBranchData(sortedData);
                } else if (id === 20 || id === 10) {
                    setBranchTypeData([]);
                    setBranchTypeData(sortedData);
                } else {
                    setapplicabledrpdwn([]);
                    setapplicabledrpdwn(sortedData);
                }


            }

        } catch (error) {
            toast.error(error);
        }
    }

    useEffect(() => {
        GetWorkFlowData();
        GetWorkFlowRole();
    }, [refreshKey])

    const parseFlowToJSX = (flowString) => {
        // Replace all <i ...>...</i> with a marker
        const clean = flowString.replace(/<i[^>]*>(.*?)<\/i>/g, '|');

        // Split by the marker
        const steps = clean.split('|').map((s) => s.trim()).filter(Boolean);

        // Return JSX with arrow icon between
        return steps.map((step, idx) => (
            <span key={idx}>
                {step}
                {idx < steps.length - 1 && <i className="fa fa-arrow-right mx-2" style={{ color: "#f55867" }}></i>}
            </span>
        ));
    };

    const handleViewWorkFlow = async (id) => {
        setworkflowview(true);
        GetViewWorkFlow(id);
    }

    const handleApplyWorkFlow = async (row) => {
        setSelectedOrg([]);
        setSelectedBranchs([]);
        setSelectedEmployees([]);
        setSelectedFlows([]);
        clearConditions();
        fetchEmployeelist();
        GetWrkFlowModuleWise("0");
        setworkflowapply(true);
        setRuleName(row.RULENAME);
        GetSubscribedModules();
        GetViewWorkFlow(row.RULEID);
        LoadApplicableTo();
        setShowCondFlow(true);
        setShowApplyNext(true);
        setShowbranch(false);
        setRuleId(row.RULEID);


    }

    const workflowcolumns = [
        {
            name: "Name",
            selector: (row) => row.RULENAME,
            sortable: true,
            wrap: true,
            left: true, // Center header and cell
            width: "210px",
        },
        {
            name: "Description",
            selector: (row) => row.RULEDESCRIPTION,
            sortable: true,
            wrap: true,
            left: true,
            width: "210px",
        },
        {
            name: "Flow",
            selector: (row) => parseFlowToJSX(row.FLOW),
            sortable: true,
            wrap: true,
            left: true,
            width: "300px",
            cell: (row) => <div>{parseFlowToJSX(row.FLOW)}</div>,
        },

        {
            name: "Apply",
            cell: (row) => (

                <button style={{ border: "none", background: "transparent" }} >
                    <i className="fas fa-check" style={{ fontSize: "14px", color: "#f55867" }} onClick={() => handleApplyWorkFlow(row)}></i>
                </button>

            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
            width: "100px",
        },

        {
            name: "View",
            cell: (row) => (

                <button style={{ border: "none", background: "transparent" }} >
                    <i className="fas fa-eye" style={{ fontSize: "14px", color: "#f55867" }} onClick={() => handleViewWorkFlow(row.RULEID)}></i>
                </button>

            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
            width: "100px",
        },
        {
            name: "Edit",
            cell: (row) => (
                <button style={{ border: "none", background: "transparent" }} >
                    <i className="fa fa-pencil" style={{ fontSize: "14px", color: "#f55867" }} onClick={() => handleEditWorkFlow(row)}></i>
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
                    onClick={() => {
                        setworkflowdelete(true);
                        setDeletRow([]);
                        setDeletRow(row);
                    }}
                    ></i>
                </button>

            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },


    ];

    const filteredData = workflowdata.filter((item) => {
        const name = item.RULENAME ? item.RULENAME.toLowerCase() : ""; // Ensure name is not undefined
        const desc = item.RULEDESCRIPTION ? item.RULEDESCRIPTION.toLowerCase() : ""; // Ensure role is not undefined
        //const allowdelete = item.ISDELETETABLESTR ? item.ISDELETETABLESTR.toLowerCase() : "";

        return (
            name.includes(searchText.toLowerCase()) || desc.includes(searchText.toLowerCase())
            //|| allowdelete.includes(searchText.toLowerCase())
        );
    });


    const addRow = () => {
        setRows((prevRows) => [
            ...prevRows,
            {
                level: prevRows.length + 1,
                role: "1",
                intimationOnly: false,
                tat: "",
                empcode: ""
            },
        ]);
        setEmpShow(false);
    };

    const removeRow = () => {
        setRows((prevRows) => {
            if (prevRows.length === 1) {
                alert("At least one row must remain.");
                return prevRows;
            }
            return prevRows.slice(0, -1);
        });
    };

    const handleRoleChange = (index, value) => {
        const newRows = [...rows];
        newRows[index].role = value;
        if (value === "4") { setEmpShow(true); }
        else { setEmpShow(false); }
        setRows(newRows);
    };

    const handleCheckboxChange = (index, checked) => {
        const newRows = [...rows];
        newRows[index].intimationOnly = checked;
        setRows(newRows);
    };

    const handleEmpChange = (index, value) => {
        const newRows = [...rows];
        newRows[index].empcode = value;
        setRows(newRows);
    };

    const handleModulesChange = async (id) => {
        GetWrkFlowModuleWise(id);
    }


    useEffect(() => {
        if (viewwrkflow?.[0]?.workflow && flowList.length > 0) {
            const workflowFlowNames = viewwrkflow[0].workflow.map(wf => wf.flowname);

            const matchingFlowIds = flowList
                .filter(flow => workflowFlowNames.includes(flow.FLOW_NAME))
                .map(flow => flow.PK_FLOW_ID);

            setSelectedFlows(matchingFlowIds);
        }
    }, [viewwrkflow, flowList]);

    useEffect(() => {
        if (applicableto.length && viewwrkflow?.[0]?.workflow?.[0]?.orgname) {
            setOrgName(viewwrkflow?.[0]?.workflow?.[0]?.orgname);
            const matched = applicableto.find(
                (app) => app.ORGANIZATION_KEY === viewwrkflow[0].workflow[0].orgname
            );
            if (matched) {
                setapplicableid(matched.PK_ORGID);
                LoadWorkFlowApplyDropDowns(matched.PK_ORGID);
                const branchType = viewwrkflow?.[0]?.workflow?.[0]?.branchname?.trim();
                const branchName = viewwrkflow?.[0]?.branch?.branchname?.trim();
                const branches = viewwrkflow?.[0]?.branch || [];
                const branchNames = branches.map(b => b.branchname);
                //console.log("Branch Names",branches);
                setSelectedBranchs(branchNames);
                const orgs = viewwrkflow?.[0]?.org || [];
                const orgNames = orgs.map(b => b.orgname);
                setSelectedOrg(orgNames);
                const policy = branchType ? "Y" : "N";



                SetPolicy(policy);
                setShowbranch(policy === "Y");
                if (policy === "Y") {
                    if (branchType === "Branch") {
                        setBranchType("1");
                        LoadWorkFlowApplyDropDowns(21);
                        LoadWorkFlowApplyDropDowns(10);
                    } else if (branchType === "Sub Branch") {
                        setBranchType("2");
                        LoadWorkFlowApplyDropDowns(21);
                        LoadWorkFlowApplyDropDowns(20);
                    } else { setBranchType("1"); }

                }


            }
        }
    }, [applicableto, viewwrkflow]);



    const handleSelectAll = () => {
        if (selectedFlows.length === flowList.length) {
            setSelectedFlows([]);
        } else {
            setSelectedFlows(flowList.map(flow => flow.PK_FLOW_ID));
        }
    };


    const handleWorkFlowCheckboxChange = (flowId) => {
        setSelectedFlows(prev =>
            prev.includes(flowId)
                ? prev.filter(id => id !== flowId) // Remove
                : [...prev, flowId] // Add
        );
    };

    const coverttoxml = (inputData) => {
        let strData = "<NewDataSet>";

        inputData.forEach((item) => {
            strData += "<Table1>";
            strData += `<RULELEVELNO>${item.level}</RULELEVELNO>`;
            strData += `<FK_AUTHORITY_ROLE_ID>${item.role}</FK_AUTHORITY_ROLE_ID>`;
            strData += `<EMPLOYEE_CODE>${item.empcode === "" ? "0" : item.empcode}</EMPLOYEE_CODE>`;
            strData += `<TAT>${item.tat === "" ? 0 : item.tat}</TAT>`;
            strData += `<INTIMATION>${item.intimationOnly ? 1 : 0}</INTIMATION>`;
            strData += "</Table1>";
        });

        strData += "</NewDataSet>";


        return strData;
    }

    const handleAddSave = async () => {
        //console.log(rows);
        if (rulename === "") { toast.info("Please enter rule name"); return; }
        rows.forEach((row, index) => {
            if (row.role === "4" && row.empcode === "") {
                toast.info(`Please enter employee code at level ${index + 1}`);
                return;
            }
        });

        try {
            const requestData = {
                ruleid: 0,
                rulename: rulename,
                ruledesc: ruledesc,
                levelupto: rows.length,
                authorityxml: coverttoxml(rows),
                actionuser: globalValue

            };
            //console.log(requestData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertWorkFlowRule}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                toast.success("Saved successfully");
                setworkflowadd(false);
                setRefreshKey((prev) => prev + 1);
            }

        } catch (error) {

            toast.error("An error occurred while submitting the request.");
        }

    }

    const handleEditSave = async () => {
        //console.log(rows);
        if (rulename === "") { toast.info("Please enter rule name"); return; }
        rows.forEach((row, index) => {
            if (row.role === "4" && row.empcode === "") {
                toast.info(`Please enter employee code at level ${index + 1}`);
                return;
            }
        });

        try {
            const requestData = {
                ruleid: parseInt(ruleId),
                rulename: rulename,
                ruledesc: ruledesc,
                levelupto: rows.length,
                authorityxml: coverttoxml(rows),
                actionuser: globalValue

            };
            //console.log(requestData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateWorkFlowRule}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                toast.success("Saved successfully");
                setworkflowedit(false);
                setRefreshKey((prev) => prev + 1);
            }

        } catch (error) {

            toast.error("An error occurred while submitting the request.");
        }

    }

    const handleAdd = () => {
        setworkflowadd(true);
        setEmpShow(false);
        setRuleName("");
        setRuledesc("");
        setRows([
            {
                level: 1,
                role: "1",
                intimationOnly: false,
                tat: "",
                empcode: ""
            },
        ]);
    }

    const handleApplicabletoChange = async (id,name) => {
        setapplicableid(id);
        if(id!=="5"){
        LoadWorkFlowApplyDropDowns(id);  
        setOrgName(name);      
        }else{setOrgName(name);}

    }

    const handleSetPolicyChange = (id) => {
        SetPolicy(id);
        if (id === "Y") {
            LoadWorkFlowApplyDropDowns(21);
            LoadWorkFlowApplyDropDowns(10);
            setShowbranch(true);
            setBranchType("1");
        } else { setShowbranch(false); }

    }

    const handleBranchTypeChange = async (id) => {
        setBranchType(id);

        if (id === "1") { LoadWorkFlowApplyDropDowns(10); } else { LoadWorkFlowApplyDropDowns(20); }
    }


    const handleEditWorkFlow = async (row) => {
        setworkflowedit(true);
        seteditworkflowrule([]);
        setRuleName(row.RULENAME);
        setRuledesc(row.RULEDESCRIPTION);
        setRuleId(row.RULEID);
        try {
            const requestData = {
                ruleid: parseInt(row.RULEID),
                action: "GetRoleByRuleId"

            };
            //console.log(requestData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.EditWorkFlowRule}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                //console.log(results);
                seteditworkflowrule(results)
                const transformedRows = results.map(item => ({
                    level: parseInt(item.RULELEVELNO),
                    role: item.AUTHORITY_ROLE_ID,
                    intimationOnly: item.INTIMATION === "1",
                    tat: parseInt(item.TAT),
                    empcode: item.EMPLOYEE_CODE
                }));
                //console.log(transformedRows);
                setRows(transformedRows);

            }

        } catch (error) {
            setworkflowedit(false);
            toast.error("An error occurred while submitting the request.");
        }
    }

    const handleDeleteWorkFlowRule =async()=>{
        try {


            const ruleid = parseInt(deleterow.RULEID);
            const actionuser=globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.DeleteWorkFlowRule}/${ruleid}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                const [message, code] = data[0].RESULT?.split(':') ?? ["", ""];

                if (code === "10") {
                    toast.info(message);
                    setworkflowdelete(false);
                    setDeletRow([]);
                } else {
                    toast.success(message);
                    setworkflowdelete(false);
                    setDeletRow([]);
                    GetWorkFlowData();
                }


            }

        } catch (error) {
            toast.error(error);
        }
    }

    const handleNext = () => {
        setShowApplyNext(false);
        GetApplySelectedEmpData(ruleId);
        //console.log("Selected :", selectedEmployees);

    }

    const handleSelectAllBranchs = (e) => {
        const checked = e.target.checked;
        setIsAllSelectedBranchs(checked);

        if (checked) {
            // Select all flow ids
            const allIds = branchTypeData.map(flow => flow.id);
            setSelectedBranchs(allIds);
        } else {
            // Unselect all
            setSelectedBranchs([]);
        }
    };

    const handleBranchSubCheckboxChange = (name) => {
        setSelectedBranchs((prevSelected) => {
            if (prevSelected.includes(name)) {
                // Remove unchecked branch
                return prevSelected.filter(n => n !== name);
            } else {
                // Add checked branch
                return [...prevSelected, name];
            }
        });
    };


    const handleSelectAllOrgs = (e) => {
        const checked = e.target.checked;
        setIsAllSelectedOrg(checked);

        if (checked) {
            // Select all flow ids
            const allIds = applicabledrpdwn.map(flow => flow.id);
            setSelectedOrg(allIds);
        } else {
            // Unselect all
            setSelectedOrg([]);
        }
    };

    const handleOrgCheckboxChange = (name) => {

        setSelectedOrg((prevSelected) => {

            if (prevSelected.includes(name)) {
                // Remove unchecked branch
                return prevSelected.filter(n => n !== name);
            } else {
                // Add checked branch
                return [...prevSelected, name];
            }
        });
    };

    const fetchEmployeelist = async () => {
        setemplist([]);
        try {
            const actionUser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetemployeeslistAssignRole}/${actionUser}`);

            if (response.ok) {
                const data = await response.json();

                const formattedOptions = data.map(opt => ({
                    value: opt.ID,
                    label: opt.EMPNAME
                }));
                //console.log("Employee :", formattedOptions);
                setemplist(formattedOptions);

            } else {
                setemplist([]);
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };

    const filteredOptions = inputValue
        ? emplist.filter((opt) =>
            opt.label?.toLowerCase().includes(inputValue.toLowerCase())
        )
        : []; // ← FIXED: show full list when no input



    const handleChangeEmployee = (selected) => {
        setSelectedEmployees(selected || []);
    };

    const CustomMultiValueLabel = (props) => {
        return (
            <components.MultiValueLabel {...props}>
                {props.data.value} {/* Show ID instead of name */}
            </components.MultiValueLabel>
        );
    };

    const handleApplySave = async () => {

        //console.log("aplic", applicableid);
        //console.log("Emp", selectedEmployees);


        const currentDateTime = new Date();
        const formattedDateTime = currentDateTime.toISOString().split('T')[0];
        try {

            const requestData = {
                ruleid: parseInt(ruleId),  // Convert ruleId to an integer
                workflowid: selectedFlows.length > 0 ? selectedFlows.join(',') : '',  // If selectedFlows has elements, join them with commas; otherwise, set it to an empty string
                actionuser: globalValue,  // Assuming globalValue is already defined
            };

            //console.log(requestData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertWorkFlowRuleMap}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                //console.log(results);

                const code = results[0].RESULT;


                if (code === "1") {

                    const requestDatas = {
                        ruleid: ruleId,
                        remarks: '',
                        orgprid: applicableid,
                        branchprid: setPolicy === "Y" ? branchType : "0",
                        wefdate: formattedDateTime,
                        oulstid: applicableid === "5"
                            ? (selectedEmployees.length > 0
                                ? selectedEmployees.map(employee => employee.value).join(',')
                                : (orgSelectedLst.length > 0 ? orgSelectedLst.join(',') : ''))
                            : (orgSelectedLst.length > 0 ? orgSelectedLst.join(',') : ''),
                        branchlst: selectedBranchs.filter(branch => branch !== '').length > 0
                            ? selectedBranchs.filter(branch => branch !== '').join(',')
                            : '',

                        actionuser: globalValue
                    };

                    //console.log(requestDatas);

                    const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertWorkFlowRuleMapWithOU}`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(requestDatas)
                    });
                    if (response.ok) {
                        const results = await response.json();
                        

                        const code = results[0].RESULT;

                        if (code === "1") {
                            toast.success("Request sent successfully");
                            setworkflowapply(false);

                        }
                        if(code==="6"){
                            toast.success("Duplicate Entry");
                            setworkflowapply(false);

                        }
                        
                    }
                }

            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");

        }
    };

    

    const [conditionID, setConditionID] = useState("");
    const [modulesId, setModulesId] = useState();
    const [conditionName, setConditionName] = useState("");
    const [modules, setModules] = useState([]);
    const [applicableon, setApplicableon] = useState([]);
    const [sequence, setSequence] = useState("1");
    const [conditions, setConditions] = useState([
        { id: Date.now(), applicable: "", type: "", addoperator: "", operator: "", value: "0.00", showOperator: true, types: [] },
    ]);

    const conditioncolumns = [
        {
            name: "Rule Name",
            selector: (row) => row["Rule Name"],
            sortable: true,
            wrap: true,
            left: true, // Center header and cell
            width: "210px",
        },
        {
            name: "Work Flow",
            selector: (row) => row["Work Flow"],
            sortable: true,
            wrap: true,
            left: true,
            width: "210px",
        },
        {
            name: "Condition",
            selector: (row) => row.Condition,
            sortable: true,
            wrap: true,
            left: true,
            width: "300px",

        },

        {
            name: "Sequence",
            selector: (row) => row.Sequence,
            sortable: true,
            wrap: true,
            left: true,
            width: "210px",
        },

        {
            name: "Flow",
            selector: (row) => row.FLOW || "",
            sortable: true,
            wrap: true,
            left: true,
            width: "300px",
            cell: (row) => (
                <div>{row.FLOW ? parseFlowToJSX(row.FLOW) : ""}</div>
            ),
        },

        {
            name: "Edit",
            cell: (row) => (
                <button style={{ border: "none", background: "transparent" }} >
                    <i className="fa fa-pencil" style={{ fontSize: "14px", color: "#f55867" }}
                        onClick={() => {
                            setShowAddCond(true);
                            clearConditions();
                            setModulesId("");
                            setConditionName("");
                            GetConditionalRuleForEdit(row.CONDITIONAL_ID);
                            GetFlowMappedWithRule();

                        }}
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
                        onClick={() => handleConditionalDelete(row.CONDITIONAL_ID)}
                    ></i>
                </button>

            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },


    ];

    const handleConditionalDelete = async (id) => {

        try {

            const condid = parseInt(id);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.DeleteConditionalFlow}/${condid}`);
            if (response.ok) {

                const data = await response.json();
                const [message, code] = data[0].RESULT?.split(':') ?? ["", ""];


                if (code === "10") {
                    toast.info(message);
                } else {
                    toast.success(message);
                    setShowAddCond(false);
                    GetConditionalFlowList();
                }
            }

        } catch (error) {
            toast.error(error);
        }

    }

    const GetConditionalFlowList = async () => {
        setConditionalFlowLst([]);
        setIsProcessing(true);
        try {


            const ruleid = ruleId;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetConditionalFlowList}/${ruleid}`);
            if (response.ok) {

                const data = await response.json();
                //console.log(data);
                setConditionalFlowLst(data);
                setIsProcessing(false);
            }

        } catch (error) {
            setIsProcessing(false);
            toast.error(error);
        }
    }

    const GetApplicableonForDDL = async (id) => {
        setApplicableon([]);
        try {


            const flowid = parseInt(id);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetApplicableonForDDL}/${flowid}`);
            if (response.ok) {

                const data = await response.json();
                setApplicableon(data);
            }

        } catch (error) {
            toast.error(error);
        }
    }

    const GetFlowMappedWithRule = async () => {
        setModules([]);
        try {


            const ruleid = parseInt(ruleId);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetFlowMappedWithRule}/${ruleid}`);
            if (response.ok) {

                const data = await response.json();
                setModules(data);
            }

        } catch (error) {
            toast.error(error);
        }
    }

    const GetLeaveCodeTypeDDL = async (id) => {
        try {
            const applicableid = parseInt(id);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetLeaveCodeTypeDDL}/${applicableid}`);

            if (response.ok) {
                const data = await response.json();
                return data;  // Return the data instead of setting global state
            } else {
                throw new Error('Failed to fetch types');
            }
        } catch (error) {
            toast.error(error.message);
            return []; // Return empty array in case of error
        }
    };


    const GetConditionalRuleForEdit = async (condid) => {
        setConditionID(condid);
        setRows([]);
        setIsProcessing(true);
        try {

            const conditionalid = parseInt(condid);
            const ruleid = parseInt(ruleId);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetConditionalRuleForEdit}/${conditionalid}/${ruleid}`);
            if (response.ok) {

                const data = await response.json();
                const flowList = data?.[2] || [];
                if (condid !== "0") {
                    const condMaster = data?.[0] || [];
                    const rulesettings = data?.[1] || [];
                    if (condMaster.length > 0) {
                        setConditionName(condMaster[0].CONDITIONAL_RULE_NAME);
                        setSequence(condMaster[0].SEQUENCE_NO);
                        setModulesId(condMaster[0].FK_FLOWID);
                        await GetApplicableonForDDL(condMaster[0].FK_FLOWID);
                    }
                    if (rulesettings.length > 0) {
                        const newConditions = await Promise.all(
                            rulesettings.map(async (row) => {
                                const typesForApplicable = await GetLeaveCodeTypeDDL(row.APPLICABLE_KEY);
                                return {
                                    id: Date.now(),
                                    applicable: row.APPLICABLE_KEY,
                                    type: row.APPLICABLE_VALUE,
                                    addoperator: row.ADD_OPERATOR,
                                    operator: row.OPERATOR,
                                    value: row.OPERATOR_VALUE,
                                    showOperator: row.SHOW_OPERATOR === "Y" ? true : false,
                                    types: typesForApplicable, // Add the resolved async data here
                                };
                            })
                        );

                        setConditions(newConditions);
                    }
                }
                if (flowList.length > 0) {
                    setRows(
                        flowList.map((row) => ({
                            level: parseInt(row.RULELEVELNO || 1),
                            role: row.FK_AUTHORITY_ROLE_ID?.toString() || "",
                            empcode: row.EMPLOYEE_CODE || "",
                            tat: row.TAT || "",
                            intimationOnly: row.INTIMATION === "1",
                        }))
                    );
                } else {
                    // Fallback when empty
                    setRows([
                        { level: 1, role: "", empcode: "", tat: "", intimationOnly: false },
                    ]);
                }
                setIsProcessing(false);
            }

        } catch (error) {
            setIsProcessing(false);
            toast.error(error);
        }
    }

    // ✅ Add a new condition row at the end
    const handleAddRow = () => {
        const newRow = {
            id: Date.now(),
            applicable: "",
            type: "",
            operator: "",
            addoperator: "",
            value: "",
            showOperator: true,
            types: []
        };
        setConditions([...conditions, newRow]);
    };

    // ✅ Remove a condition at given index
    const handleRemoveRow = (index) => {
        const updated = [...conditions];
        updated.splice(index, 1);
        setConditions(updated);
    };

    // ✅ Update field values
    const handleChange = (index, field, value) => {
        setConditions(prev =>
            prev.map((cond, i) =>
                i === index ? { ...cond, [field]: value } : cond // Update only the correct row
            )
        );
    };



    const handleModuleChange = async (id) => {
        setModulesId(id);
        GetApplicableonForDDL(id);
    }

    const handleApplicableOnChange = async (index, id) => {
        // Update the applicable field for the specific row
        handleChange(index, "applicable", id);

        // Fetch types specific to the selected applicable ID for this row
        const typesForApplicable = await GetLeaveCodeTypeDDL(id);

        // Update the row with fetched types and operator visibility
        setConditions(prev =>
            prev.map((row, i) =>
                i === index
                    ? { ...row, types: typesForApplicable, showOperator: id === "1" }
                    : row
            )
        );
    };

    const clearConditions = () => {
        setConditions([
            { id: Date.now(), applicable: "", type: "", addoperator: "", operator: "", value: "0.00", showOperator: true, types: [] },
        ]);
    };

    function escapeXML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }


    const rulesettingconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';

        let xml = `<NewDataSet>`;

        data.forEach((row) => {
            xml += `  <Table1>`;

            xml += `<ADD_OPERATOR>${row.addoperator}</ADD_OPERATOR>`;
            xml += `<APPLICABLE_KEY>${row.applicable}</APPLICABLE_KEY>`;
            xml += `<APPLICABLE_VALUE>${row.type}</APPLICABLE_VALUE>`;
            xml += `<OPERATOR>${escapeXML(row.operator)}</OPERATOR>`;
            xml += `<OPERATOR_VALUE>${row.value || '0.00'}</OPERATOR_VALUE>`;

            xml += `  </Table1>`;
        });

        xml += `</NewDataSet>`;
        return xml;
    };


    const authorityconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';

        let xml = `<NewDataSet>`;

        data.forEach((row) => {
            xml += `  <Table1>`;

            xml += `<RULELEVELNO>${row.level}</RULELEVELNO>`;
            xml += `<FK_AUTHORITY_ROLE_ID>${row.role}</FK_AUTHORITY_ROLE_ID>`;
            xml += `<EMPLOYEE_CODE>${row.empcode}</EMPLOYEE_CODE>`;
            xml += `<TAT>${row.tat}</TAT>`;
            xml += `<INTIMATION>${row.intimationOnly ? 1 : 0}</INTIMATION>`;
            xml += `  </Table1>`;
        });

        xml += `</NewDataSet>`;
        return xml;
    };



    const InsertUpdateConditionalFlow = async () => {

        try {
            let rulesettingxmlData = rulesettingconvertToXml(conditions);
            let authorityxmlData = authorityconvertToXml(rows);
            const requestData = {
                condid: parseInt(conditionID),
                ruleid: parseInt(ruleId),
                flowid: parseInt(modulesId),
                condname: conditionName,
                sequence: parseInt(sequence),
                rulesetting: rulesettingxmlData,
                levelupto: parseInt(rows.length),
                authorityxml: authorityxmlData,
                actionuser: globalValue,
                proctype: conditionID === "0" ? "Insert" : "Update"

            };
            //console.log(requestData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertUpdateConditionalFlow}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                //console.log(results);

                const [message, code] = results[0].RESULT?.split(':') ?? ["", ""];


                if (code === "10") {
                    toast.info(message);
                } else {
                    toast.success(message);
                    setShowAddCond(false);
                    GetConditionalFlowList();
                }

            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");

        }
    };


    const handleAdCondSave = async (actionType) => {
        InsertUpdateConditionalFlow(actionType);
    }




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

                    <div className="d-flex justify-content-end align-items-center position-relative">
                        <div className="search-container d-flex align-items-center">
                            <div className={`search-box ${showSearch ? "open" : ""}`}>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search..."
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}

                                />
                            </div>

                            <a
                                href="#"
                                className="fa fa-search text-danger ms-4"
                                onClick={(e) => {
                                    e.preventDefault();
                                    setShowSearch(prev => !prev);
                                    setSearchText("");
                                }}
                            ></a>
                        </div>

                        <a href="#" className="text-danger ms-3" onClick={handleAdd}>
                            Add
                        </a>
                    </div>

                    <DataTable
                        columns={workflowcolumns}
                        data={filteredData}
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

                {/* workflow applay Modal  */}
                <Modal size="xl" show={workflowapply} onHide={() => setworkflowapply(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title> Apply Workflow</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        {showCondFlow ? (
                            <>
                                {showApplyNext ? (
                                    <>
                                        <div class="row mb-3">
                                            <div class="col-md-6">
                                                <label for="ruleName" class="form-label fw-bold">Rule Name</label>
                                                <input type="text" id="ruleName" class="form-control" value={rulename} readonly style={{ fontSize: "inherit" }} />
                                            </div>
                                            <div class="col-md-6">
                                                <label for="module" class="form-label fw-bold">Module</label>
                                                <select
                                                    id="module"
                                                    className="form-select"
                                                    onChange={(e) => handleModulesChange(e.target.value)}
                                                >
                                                    <option value="0">Select all</option>
                                                    {subscribedmodules.map((module) => (
                                                        <option key={module.MODULEID} value={module.MODULEID}>
                                                            {module.MODULENAME}
                                                        </option>
                                                    ))}
                                                </select>

                                            </div>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label fw-bold">Work Flow</label>

                                            {/* Select All Checkbox */}
                                            <div className="form-check">
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    id="selectAll"
                                                    checked={isAllSelected}
                                                    onChange={handleSelectAll}
                                                />
                                                <label className="form-check-label" htmlFor="selectAll">
                                                    Select All
                                                </label>
                                            </div>

                                           
                                                    <div style={{ maxHeight: '250px', overflowY: 'auto', padding: '10px' }}>
                                                        {flowList.map((flow) => (
                                                            <div className="form-check" key={flow.PK_FLOW_ID}>
                                                                <input
                                                                    className="form-check-input"
                                                                    type="checkbox"
                                                                    id={`flow_${flow.PK_FLOW_ID}`}
                                                                    checked={selectedFlows.includes(flow.PK_FLOW_ID)}
                                                                    onChange={() => handleWorkFlowCheckboxChange(flow.PK_FLOW_ID)}
                                                                />

                                                                <label className="form-check-label" htmlFor={`flow_${flow.PK_FLOW_ID}`}>
                                                                    {flow.FLOW_NAME}
                                                                </label>
                                                            </div>
                                                        ))}
                                                    </div>
                                              
                                        </div>
                                        <div className="d-flex justify-content-end mt-3">
                                            <Button variant="secondary" className="btn_color me-2" onClick={() => setworkflowapply(false)}>
                                                Close
                                            </Button>
                                            <Button variant="secondary" className="btn_color" onClick={handleNext}>
                                                Next
                                            </Button>
                                        </div>

                                    </>
                                ) : (
                                    <>
                                        <div className="row align-items-center mb-3">
                                            <div className="col-auto">
                                                <label htmlFor="ruleName" className="form-label fw-bold mb-0">Name</label>
                                            </div>
                                            <div className="col">
                                                <input
                                                    type="text"
                                                    id="ruleName"
                                                    className="form-control"
                                                    value={rulename}
                                                    readOnly
                                                    style={{ fontSize: "inherit" }}
                                                />
                                            </div>
                                        </div>
                                        <div className="row align-items-center mb-3">
                                            <div className="col-auto">
                                                <label htmlFor="ruleName" className="form-label fw-bold mb-0">Applicable to</label>
                                            </div>
                                            <div className="col">
                                                <select
                                                    className="form-select"
                                                    value={applicableid}
                                                    onChange={(e) => handleApplicabletoChange(e.target.value,e.target.options[e.target.selectedIndex].text)}
                                                >
                                                    {applicableto.map((app) => (
                                                        <option key={app.PK_ORGID} value={app.PK_ORGID}>
                                                            {app.ORGANIZATION_KEY}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                        <div className="row align-items-start mb-3">
                                            {/* Fixed label on top */}
                                            <div className="col-auto">
                                                <label htmlFor="ruleName" className="form-label fw-bold mb-0">{orgName}</label>
                                            </div>
                                            {orgName === "Employee" ? (
                                                <div className="col-10">

                                                    <Select
                                                        isMulti
                                                        options={filteredOptions}
                                                        value={selectedEmployees}
                                                        onChange={handleChangeEmployee}
                                                        inputValue={inputValue}
                                                        onInputChange={(value) => setInputValue(value)}
                                                        classNamePrefix="select"
                                                        components={{ MultiValueLabel: CustomMultiValueLabel }}
                                                        styles={{
                                                            container: (base) => ({ ...base, width: "auto" }),
                                                            indicatorsContainer: (base) => ({ ...base, display: "none" }),
                                                        }}
                                                        noOptionsMessage={() => inputValue ? "No options" : "Type to search"}
                                                    />


                                                </div>

                                            ) : (
                                                <>
                                                    {/* Scrollable checkbox list without border */}
                                                    <div className="col-6">
                                                        <div style={{ maxHeight: '250px', overflowY: 'auto', padding: '10px' }}>
                                                            <div className="form-check mb-2">
                                                                <input
                                                                    className="form-check-input"
                                                                    type="checkbox"
                                                                    id="selectAll"
                                                                    checked={isAllSelectedOrg}
                                                                    onChange={handleSelectAllOrgs}
                                                                />
                                                                <label className="form-check-label" htmlFor="selectAll">
                                                                    Select All
                                                                </label>
                                                            </div>

                                                            {applicabledrpdwn.length > 0 && applicabledrpdwn.map((flow) => (
                                                                <div className="form-check" key={flow.name}>
                                                                    <input
                                                                        className="form-check-input"
                                                                        type="checkbox"
                                                                        id={`flow_${flow.id}`}
                                                                        checked={orgSelectedLst.includes(flow.id)}
                                                                        onChange={() => handleOrgCheckboxChange(flow.id)}
                                                                    />
                                                                    <label className="form-check-label" htmlFor={`flow_${flow.id}`}>
                                                                        {flow.name}
                                                                    </label>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        <div className="row align-items-center mb-3">
                                            <div className="col-auto">
                                                <label htmlFor="ruleName" className="form-label fw-bold mb-0">Do You Want to Set Policy at Branch or Sub Branch?</label>
                                            </div>
                                            <div className="col">
                                                <select
                                                    className="form-select"
                                                    value={setPolicy}
                                                    onChange={(e) => handleSetPolicyChange(e.target.value)}
                                                >                                                    
                                                    <option value="N">No</option>
                                                    <option value="Y">Yes</option>
                                                </select>
                                            </div>
                                        </div>
                                        {showBranch && (
                                            <>
                                                <div className="row align-items-center mb-3">
                                                    <div className="col-auto">
                                                        <label htmlFor="ruleName" className="form-label fw-bold mb-0">Branch</label>
                                                    </div>
                                                    <div className="col">
                                                        <select
                                                            className="form-select"
                                                            value={branchType}
                                                            onChange={(e) => handleBranchTypeChange(e.target.value)}
                                                        >
                                                            {branchData.map((app) => (
                                                                <option key={app.id} value={app.id}>
                                                                    {app.name}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>

                                                <div className="row align-items-start mb-3">
                                                    {/* Fixed label on top */}
                                                    <div className="col-auto">
                                                        <label htmlFor="ruleName" className="form-label fw-bold mb-0">{branchType === "1" ? "Branch" : "Sub Branch"}</label>
                                                    </div>

                                                    {/* Scrollable checkbox list without border */}
                                                    <div className="col-6">
                                                        <div style={{ maxHeight: '250px', overflowY: 'auto', padding: '10px' }}>
                                                            <div className="form-check mb-2">
                                                                <input
                                                                    className="form-check-input"
                                                                    type="checkbox"
                                                                    id="selectAll"
                                                                    checked={isAllSelectedBranchs}
                                                                    onChange={handleSelectAllBranchs}
                                                                />
                                                                <label className="form-check-label" htmlFor="selectAll">
                                                                    Select All
                                                                </label>
                                                            </div>

                                                            {branchTypeData.length > 0 && branchTypeData.map((flow) => (
                                                                <div className="form-check" key={flow.name}>
                                                                    <input
                                                                        className="form-check-input"
                                                                        type="checkbox"
                                                                        id={`flow_${flow.id}`}
                                                                        checked={selectedBranchs.includes(flow.id)}
                                                                        onChange={() => handleBranchSubCheckboxChange(flow.id)}
                                                                    />
                                                                    <label className="form-check-label" htmlFor={`flow_${flow.id}`}>
                                                                        {flow.name}
                                                                    </label>
                                                                </div>
                                                            ))}

                                                        </div>
                                                    </div>
                                                </div>

                                            </>
                                        )}
                                        <div className="d-flex justify-content-end mt-3">
                                            <Button
                                                variant="secondary"
                                                className="btn_color me-2"
                                                onClick={() => {
                                                    setworkflowapply(false);
                                                    setInputValue(""); // ✅ Clear select search
                                                    document.activeElement?.blur(); // ✅ Blur any active element
                                                }}
                                            >
                                                Close
                                            </Button>

                                            <Button variant="secondary" className="btn_color me-2" onClick={handleApplySave}>
                                                Apply
                                            </Button>
                                            <Button variant="secondary" className="btn_color"
                                                onClick={() => { setShowCondFlow(false); GetConditionalFlowList(); }}>
                                                Apply & Add Condition
                                            </Button>

                                        </div>
                                    </>
                                )}
                            </>
                        ) : (
                            <div><div className="row mt-4">

                                <div className="d-flex justify-content-end align-items-center position-relative">

                                    <a href="#" className="text-danger ms-3"
                                        onClick={() => {
                                            setShowAddCond(true);
                                            clearConditions();
                                            setModulesId("");
                                            setConditionName("");
                                            GetConditionalRuleForEdit("0");
                                            GetFlowMappedWithRule();

                                        }}>
                                        Add condition
                                    </a>
                                </div>
                                <div></div>

                                <DataTable
                                    columns={conditioncolumns}
                                    data={conditionalFlowLst}
                                    pagination
                                    highlightOnHover
                                    striped
                                    responsive
                                    paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                                    paginationComponentOptions={{
                                        rowsPerPageText: "Rows per page:",
                                        rangeSeparatorText: "of",
                                        selectAllRowsItem: true,
                                        selectAllRowsItemText: "All",
                                    }}
                                    noDataComponent={<div style={{ padding: "20px" }}>No data available</div>}
                                />

                            </div></div>)}
                    </Modal.Body>

                </Modal>



                {/* workflow add Modal  */}
                <Modal size="lg" show={workflowadd} onHide={() => setworkflowadd(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title> Workflow</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <form>
                            <div className="col-lg-7 d-flex align-items-center">
                                <label
                                    htmlFor="workflowName"
                                    className="form-label me-2 mb-0"
                                    style={{ minWidth: "120px" }} // fixed label width for alignment
                                >
                                    Name
                                </label>
                                <input
                                    className="form-control mandatory"
                                    id="workflowName"
                                    type="text"
                                    placeholder="Rule Name"
                                    value={rulename}
                                    onChange={(e) => setRuleName(e.target.value)}
                                    style={{ flexGrow: 1, minWidth: 0 }} // fill remaining space, prevent overflow
                                />
                            </div>


                            <div className="col-lg-7 d-flex align-items-center mt-3">
                                <label
                                    htmlFor="workflowDescription"
                                    className="form-label me-2 mb-0"
                                    style={{ minWidth: "120px" }}
                                >
                                    Description
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="workflowDescription"
                                    placeholder="Rule Description"
                                    value={ruledesc}
                                    onChange={(e) => setRuledesc(e.target.value)}
                                    style={{ flexGrow: 1, minWidth: 0 }}
                                />
                            </div>

                            <br />
                            <div className="mb-3 d-flex justify-content-end align-items-center">
                                <a
                                    href="#!"
                                    className="no-bg fa fa-plus me-3"
                                    style={{ color: "#e85151" }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        addRow();
                                    }}
                                    aria-label="Add Row"
                                    role="button"
                                ></a>

                                <a
                                    href="#!"
                                    className="no-bg fa fa-minus-square"
                                    style={{ color: "#e85151" }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        removeRow();
                                    }}
                                    aria-label="Remove Row"
                                    role="button"
                                ></a>
                            </div>

                            <table className="table align-middle">
                                <thead>
                                    <tr>
                                        <th scope="col">Level</th>
                                        <th scope="col">Select Role</th>
                                        <th scope="col">Intimation Only</th>
                                        <th scope="col">TAT (Calendar Days)</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map(({ level, role, intimationOnly, tat, empcode }, index) => (
                                        <tr key={level}>
                                            <td>{level}</td>
                                            <td>
                                                <select
                                                    className="form-select mandatory"
                                                    value={role}
                                                    onChange={(e) => handleRoleChange(index, e.target.value)}
                                                >
                                                    {wrkflowRole.map((role) => (
                                                        <option key={role.AUTHORITY_ROLE_ID} value={role.AUTHORITY_ROLE_ID}>
                                                            {role.AUTHORITY_ROLE_NAME}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    checked={intimationOnly}
                                                    onChange={(e) => handleCheckboxChange(index, e.target.checked)}
                                                />
                                            </td>
                                            <td>
                                                <div className="d-flex gap-2">
                                                    <input
                                                        type="text"
                                                        className="form-control tat-input"
                                                        readOnly
                                                        value={tat}
                                                        placeholder=""
                                                    />
                                                    {empShow && (
                                                        <input
                                                            type="text"
                                                            className="form-control mandatory"
                                                            value={empcode}
                                                            placeholder=""
                                                            onChange={(e) => handleEmpChange(index, e.target.value)}
                                                        />
                                                    )}


                                                </div>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>
                            </table>


                        </form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" className="btn_color" onClick={() => setworkflowadd(false)}>Cancel</Button>
                        <Button variant="secondary" className="btn_color" onClick={handleAddSave}>Save</Button>

                    </Modal.Footer>
                </Modal>


                {/* workflow Edit Modal  */}
                <Modal size="lg" show={workflowedit} onHide={() => setworkflowedit(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title> Edit</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <form>
                            <div className="col-lg-7 d-flex align-items-center">
                                <label
                                    htmlFor="workflowName"
                                    className="form-label me-2 mb-0"
                                    style={{ minWidth: "120px" }} // fixed label width for alignment
                                >
                                    Name
                                </label>
                                <input
                                    className="form-control mandatory"
                                    id="workflowName"
                                    type="text"
                                    placeholder="Rule Name"
                                    value={rulename}
                                    onChange={(e) => setRuleName(e.target.value)}
                                    style={{ flexGrow: 1, minWidth: 0 }} // fill remaining space, prevent overflow
                                />
                            </div>


                            <div className="col-lg-7 d-flex align-items-center mt-3">
                                <label
                                    htmlFor="workflowDescription"
                                    className="form-label me-2 mb-0"
                                    style={{ minWidth: "120px" }}
                                >
                                    Description
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    id="workflowDescription"
                                    placeholder="Rule Description"
                                    value={ruledesc}
                                    onChange={(e) => setRuledesc(e.target.value)}
                                    style={{ flexGrow: 1, minWidth: 0 }}
                                />
                            </div>

                            <br />
                            <div className="mb-3 d-flex justify-content-end align-items-center">
                                <a
                                    href="#!"
                                    className="no-bg fa fa-plus me-3"
                                    style={{ color: "#e85151" }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        addRow();
                                    }}
                                    aria-label="Add Row"
                                    role="button"
                                ></a>

                                <a
                                    href="#!"
                                    className="no-bg fa fa-minus-square"
                                    style={{ color: "#e85151" }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        removeRow();
                                    }}
                                    aria-label="Remove Row"
                                    role="button"
                                ></a>
                            </div>

                            <table className="table align-middle">
                                <thead>
                                    <tr>
                                        <th scope="col">Level</th>
                                        <th scope="col">Select Role</th>
                                        <th scope="col">Intimation Only</th>
                                        <th scope="col">TAT (Calendar Days)</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map(({ level, role, intimationOnly, tat, empcode }, index) => (
                                        <tr key={level}>
                                            <td>{level}</td>
                                            <td>
                                                <select
                                                    className="form-select mandatory"
                                                    value={role}
                                                    onChange={(e) => handleRoleChange(index, e.target.value)}
                                                >
                                                    {wrkflowRole.map((role) => (
                                                        <option key={role.AUTHORITY_ROLE_ID} value={role.AUTHORITY_ROLE_ID}>
                                                            {role.AUTHORITY_ROLE_NAME}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    checked={intimationOnly}
                                                    onChange={(e) => handleCheckboxChange(index, e.target.checked)}
                                                />
                                            </td>
                                            <td>
                                                <div className="d-flex gap-2">
                                                    <input
                                                        type="text"
                                                        className="form-control tat-input"
                                                        readOnly
                                                        value={tat}
                                                        placeholder=""
                                                    />
                                                    {(String(role) === "4") && (
                                                        <input
                                                            type="text"
                                                            className="form-control mandatory"
                                                            value={empcode}
                                                            placeholder=""
                                                            onChange={(e) => handleEmpChange(index, e.target.value)}
                                                        />
                                                    )}

                                                </div>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>
                            </table>


                        </form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" className="btn_color" onClick={() => setworkflowedit(false)}>Cancel</Button>
                        <Button variant="secondary" className="btn_color" onClick={handleEditSave}>Save</Button>

                    </Modal.Footer>
                </Modal>

                {/* workflow Delete Modal  */}
                <Modal size="sm" show={workflowdelete} onHide={() => setworkflowdelete(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title> Delete</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div className="col-sm-12">
                            <div class="bootbox-body">This record will be deleted. Are you sure?</div>
                        </div>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" className="btn_color" onClick={() => setworkflowdelete(false)}>Cancel</Button>
                        <Button variant="secondary" className="btn_color" onClick={()=>handleDeleteWorkFlowRule()}>Ok</Button>

                    </Modal.Footer>
                </Modal>

                {/* workflow view all Modal  */}
                <Modal size="lg" show={workflowview} onHide={() => setworkflowview(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title>View All</Modal.Title>
                    </Modal.Header>

                    <Modal.Body>
                        <div className="mb-2">
                            <span className="label-bold">Work Flow :  </span>
                            <span>
                                {viewwrkflow.length > 0 && viewwrkflow[0].rule.length > 0
                                    ? viewwrkflow[0].rule[0].flow
                                    : "No flow data available"}
                            </span>
                        </div>

                        <div class="workflow-table">


                            {viewwrkflow &&
                                viewwrkflow[0] &&
                                viewwrkflow[0].workflow &&
                                viewwrkflow[0].workflow.length > 0 && (
                                    <div className="row">
                                        <div className="col-4 label-bold">
                                            Work Flow
                                        </div>
                                        <div className="col-6 label-bold">
                                            {viewwrkflow[0].workflow[0].orgname}
                                        </div>
                                        <div className="col-2 label-bold">
                                            {viewwrkflow[0].workflow[0].branchname !== "" ? viewwrkflow[0].workflow[0].branchname : null}
                                        </div>
                                    </div>
                                )}
                            {/* Data Rows */}
                            {viewwrkflow?.[0] && (() => {
                                const workflows = viewwrkflow[0].workflow || [];
                                const orgs = viewwrkflow[0].org || [];
                                const branches = viewwrkflow[0].branch || [];

                                const maxLength = Math.max(workflows.length, orgs.length, branches.length);

                                return [...Array(maxLength)].map((_, index) => (
                                    <div className="row mb-1" key={index}>
                                        <div className="col-4">{workflows[index]?.flowname || ""}</div>
                                        <div className="col-6">{orgs[index]?.orgname || ""}</div>
                                        <div className="col-2">{branches[index]?.branchname || ""}</div>
                                    </div>
                                ));
                            })()}


                        </div>



                    </Modal.Body>

                    <Modal.Footer>
                        <Button variant="secondary" className="btn_color" onClick={() => setworkflowview(false)}>Close</Button>

                    </Modal.Footer>
                </Modal>

                <Modal size="xl" show={showAddCond} onHide={() => setShowAddCond(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title>Condition</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <form>
                            <div className="row">
                                <Form className="row g-3">


                                    <Form.Group as={Col} md={6} className="mb-2 d-flex align-items-center">
                                        <Form.Label column sm={6} className="fw-bold" style={{ color: "#605c5c" }}>
                                            Name
                                        </Form.Label>
                                        <Col sm={6}>
                                            <input
                                                className="form-control"
                                                id="workflowName"
                                                type="text"
                                                placeholder="Rule Name"
                                                value={rulename}
                                                //onChange={(e) => setRuleName(e.target.value)}
                                                style={{ flexGrow: 1, minWidth: 0 }} // fill remaining space, prevent overflow
                                                readonly
                                            />
                                        </Col>
                                    </Form.Group>

                                    {/* Policy Based on */}
                                    <Form.Group as={Col} md={6} className="mb-2 d-flex align-items-center">
                                        <Form.Label column sm={4} className="fw-bold" style={{ color: "#605c5c" }}>
                                            Module
                                        </Form.Label>
                                        <Col sm={8}>
                                            <select
                                                className="form-control mandatory"
                                                value={modulesId}
                                                onChange={(e) => handleModuleChange(e.target.value)}
                                            >
                                                <option value=""> Select </option>
                                                {modules.map((opt) =>
                                                    (<option value={opt.PK_FLOW_ID}> {opt.FLOW_NAME} </option>))}
                                            </select>
                                        </Col>
                                    </Form.Group>

                                </Form>
                            </div>

                            <div className="row">
                                <Form className="row g-3">


                                    <Form.Group as={Col} md={6} className="mb-2 d-flex align-items-center">
                                        <Form.Label column sm={6} className="fw-bold" style={{ color: "#605c5c" }}>
                                            Condition Name
                                        </Form.Label>
                                        <Col sm={6}>
                                            <input
                                                className="form-control mandatory"
                                                id="workflowName"
                                                type="text"
                                                placeholder="Rule Name"
                                                value={conditionName}
                                                onChange={(e) => setConditionName(e.target.value)}
                                                style={{ flexGrow: 1, minWidth: 0 }} // fill remaining space, prevent overflow
                                            />
                                        </Col>
                                    </Form.Group>

                                    {/* Policy Based on */}
                                    <Form.Group as={Col} md={6} className="mb-2 d-flex align-items-center">
                                        <Form.Label column sm={4} className="fw-bold" style={{ color: "#605c5c" }}>
                                            Sequence
                                        </Form.Label>
                                        <Col sm={6}>
                                            <select
                                                className="form-control"
                                                id="sequence"
                                                type="text"
                                                placeholder="sequence"
                                                value={sequence}
                                                onChange={(e) => setSequence(e.target.value)}

                                            >
                                                <option value="1">1</option>
                                                <option value="2">2</option>
                                                <option value="3">3</option>
                                                <option value="4">4</option>
                                                <option value="5">5</option>
                                                <option value="6">6</option>
                                                <option value="7">7</option>
                                                <option value="8">8</option>
                                                <option value="9">9</option>
                                                <option value="10">10</option>
                                            </select>
                                        </Col>
                                        <Col md={1} className="d-flex justify-content-center">

                                            <a
                                                href="#!"
                                                className="no-bg fa fa-plus me-3"
                                                style={{ color: "#e85151" }}
                                                onClick={() => handleAddRow()}
                                                aria-label="Add Row"
                                                role="button"
                                            ></a>
                                        </Col>
                                    </Form.Group>

                                </Form>
                            </div>

                            <div className="container mt-3">
                                {conditions.map((cond, index) => (
                                    <div key={cond.id}>
                                        <div className="row g-3">
                                            <Form className="row g-3 align-items-center">

                                                {/* Applicable On */}
                                                <Col md={3} className="mb-3 d-flex align-items-center">
                                                    <Form.Label className="fw-bold me-2" style={{ color: "#605c5c", minWidth: "150px" }}>
                                                        Applicable on
                                                    </Form.Label>
                                                    <select
                                                        className="form-control mandatory"
                                                        value={cond.applicable}
                                                        onChange={(e) => handleApplicableOnChange(index, e.target.value)}
                                                    >
                                                        <option value=""> Select </option>
                                                        {applicableon.map((opt) => (
                                                            <option key={opt.FK_APPLICABLE_ID} value={opt.FK_APPLICABLE_ID}>
                                                                {opt.APPLICABLE_ON}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </Col>

                                                {/* Type */}
                                                <Col md={3} className="mb-3 d-flex align-items-center">
                                                    <Form.Label className="fw-bold me-2" style={{ color: "#605c5c", minWidth: "60px" }}>
                                                        Type
                                                    </Form.Label>
                                                    <select
                                                        className="form-control mandatory"
                                                        value={cond.type}
                                                        onChange={(e) => handleChange(index, "type", e.target.value)}
                                                    >
                                                        <option value=""> Select </option>
                                                        {cond.types && cond.types.map((opt) => (
                                                            <option key={opt.ID} value={opt.ID}>
                                                                {opt.NAME}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </Col>

                                                {/* Operator + Value */}
                                                {cond.showOperator && (
                                                    <>
                                                        <Col md={3} className="mb-3 d-flex align-items-center">
                                                            <Form.Label className="fw-bold me-2" style={{ color: "#605c5c", minWidth: "60px" }}>
                                                                Operator
                                                            </Form.Label>
                                                            <select
                                                                className="form-control mandatory"
                                                                value={cond.operator}
                                                                onChange={(e) => handleChange(index, "operator", e.target.value)}
                                                            >
                                                                <option value="">Select</option>
                                                                <option value=">">Greater than</option>
                                                                <option value="<">Less than</option>
                                                            </select>
                                                        </Col>

                                                        <Col md={3} className="mb-3 d-flex align-items-center">
                                                            <Form.Label className="fw-bold me-2" style={{ color: "#605c5c", minWidth: "60px" }}>
                                                                Value
                                                            </Form.Label>
                                                            <input
                                                                className="form-control mandatory"
                                                                type="text"
                                                                value={cond.value}
                                                                onChange={(e) => handleChange(index, "value", e.target.value)}
                                                            />
                                                        </Col>
                                                    </>
                                                )}
                                            </Form>
                                        </div>

                                        {/* Row removal option */}
                                        {index < conditions.length - 1 && (
                                            <div className="row mb-3 align-items-center ps-4">
                                                <Col md={4}>
                                                    <select
                                                        className="form-control mandatory"
                                                        value={cond.addoperator}
                                                        onChange={(e) => handleChange(index, "addoperator", e.target.value)}
                                                    >
                                                        <option value="">Select</option>
                                                        <option value="AND">AND</option>
                                                        <option value="OR">OR</option>
                                                    </select>
                                                </Col>
                                                <Col md={1} className="d-flex justify-content-center">
                                                    <a
                                                        href="#!"
                                                        className="fa fa-minus-square no-bg"
                                                        style={{ color: "#e85151", fontSize: "12px" }}
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            handleRemoveRow(index);
                                                        }}
                                                    ></a>
                                                </Col>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>



                            <br />
                            <div className="mb-3 d-flex justify-content-end align-items-center">
                                <a
                                    href="#!"
                                    className="no-bg fa fa-plus me-3"
                                    style={{ color: "#e85151" }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        addRow();
                                    }}
                                    aria-label="Add Row"
                                    role="button"
                                ></a>

                                <a
                                    href="#!"
                                    className="no-bg fa fa-minus-square"
                                    style={{ color: "#e85151" }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        removeRow();
                                    }}
                                    aria-label="Remove Row"
                                    role="button"
                                ></a>
                            </div>

                            <table className="table align-middle">
                                <thead>
                                    <tr>
                                        <th scope="col">Level</th>
                                        <th scope="col">Select Role</th>
                                        <th scope="col">Intimation Only</th>
                                        <th scope="col">TAT (Calendar Days)</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map(({ level, role, intimationOnly, tat, empcode }, index) => (
                                        <tr key={level}>
                                            <td>{level}</td>
                                            <td>
                                                <select
                                                    className="form-select mandatory"
                                                    value={role}
                                                    onChange={(e) => handleRoleChange(index, e.target.value)}
                                                >
                                                    {wrkflowRole.map((role) => (
                                                        <option key={role.AUTHORITY_ROLE_ID} value={role.AUTHORITY_ROLE_ID}>
                                                            {role.AUTHORITY_ROLE_NAME}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    checked={intimationOnly}
                                                    onChange={(e) => handleCheckboxChange(index, e.target.checked)}
                                                />
                                            </td>
                                            <td>
                                                <div className="d-flex gap-2">
                                                    <input
                                                        type="text"
                                                        className="form-control tat-input"
                                                        readOnly
                                                        value={tat}
                                                        placeholder=""
                                                    />
                                                    {(String(role) === "4") && (
                                                        <input
                                                            type="text"
                                                            className="form-control mandatory"
                                                            value={empcode}
                                                            placeholder=""
                                                            onChange={(e) => handleEmpChange(index, e.target.value)}
                                                        />
                                                    )}

                                                </div>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>
                            </table>


                        </form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" className="btn_color" onClick={() => setShowAddCond(false)}>Cancel</Button>
                        <Button variant="secondary" className="btn_color" onClick={() => { handleAdCondSave("Insert") }}>Save</Button>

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


export default WorkFlow;
