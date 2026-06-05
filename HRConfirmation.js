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



const HRConfirmation = () => {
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

    const [rowData, setRowData] = useState([]);
    const [showTab, setShowTab] = useState(false);
    const [histEmpConfirmationData, sethistEmpConfirmationData] = useState([]);
    const [showHistEmpConfirmation, setshowHistEmpConfirmation] = useState(false);
    const [workFlowData, setWorkFlowData] = useState([]);
    const [showConfirmRequestFlow, setShowConfirmRequestFlow] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [modalData, setModalData] = useState([]);
    const [loading, setLoading] = useState(false);
    const { globalValue, setGlobalValue } = useGlobal();
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [historyConfirmationData, setHistoryConfirmationData] = useState([]);
    const [confirmationData, setConfirmationData] = useState([]);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [historyfromDate, setHistoryFromDate] = useState("");
    const [historytoDate, setHistoryToDate] = useState("");
    const [confirShow, setconfirShow] = useState(true);
    const [confirmQuestionnaireData, setConfirmQuestionnaireData] = useState([]);
    const [confirmSelectedRowData, setConfirmSelectedRowData] = useState([]);
    const options = [
        { value: 'New', label: 'New' },
        { value: 'Extended', label: 'Extended' }

    ];

    const historyStatus = [
        { value: '0', label: 'Pending' },
        { value: '1', label: 'Confirmed' },
        { value: '2', label: 'Extended' },
        { value: '3', label: 'Terminated' },
        { value: '4', label: 'User Cancel' }

    ];



    const [selectedStatus, setSelectedStatus] = useState("New,Extended");
    const [selectedhistoryStatus, setSelectedhistoryStatus] = useState("");

    const selectedValues = selectedStatus
        .split(',')
        .filter(Boolean)
        .map((val) => options.find((opt) => opt.value === val))
        .filter(Boolean);



    const handleChangeStatus = (selected) => {
        const valuesString = selected.map((opt) => opt.value).join(',');
        setSelectedStatus(valuesString);
    };

    const handleChangehistoryStatus = (selected) => {
        const valuesString = selected.map((opt) => opt.value).join(',');
        setSelectedhistoryStatus(valuesString);
    };

    const selectedhistoryValues = selectedhistoryStatus
        .split(',')
        .filter(Boolean)
        .map((val) => historyStatus.find((opt) => opt.value === val))
        .filter(Boolean);



    const [showPopup, setShowPopup] = useState(false);
    const [popupStyle, setPopupStyle] = useState({});
    const buttonRef = useRef(null);
    const popupRef = useRef(null);
    const subcmpchoicesRef = useRef(null);
    const departchoicesRef = useRef(null);
    const subdepartchoicesRef = useRef(null);
    const desigchoicesRef = useRef(null);
    const gradchoicesRef = useRef(null);
    const levelchoicesRef = useRef(null);
    const branchchoicesRef = useRef(null);
    const subbranchchoicesRef = useRef(null);
    const typechoicesRef = useRef(null);
    const statuschoicesRef = useRef(null);
    const subcmpInstance = useRef(null);
    const departInstance = useRef(null);
    const subdepartInstance = useRef(null);
    const desigInstance = useRef(null);
    const gradInstance = useRef(null);
    const levelInstance = useRef(null);
    const branchInstance = useRef(null);
    const subbranchInstance = useRef(null);
    const typeInstance = useRef(null);
    const statusInstance = useRef(null);

    const [inputText, setInputText] = useState('');

    const [employeeSearch, setEmployeeSearch] = useState("");
    const [empSuggestions, setEmpSuggestions] = useState([]);
    const [showEmpSuggestions, setShowEmpSuggestions] = useState(false);
    const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(0);

    const [optempType, setoptempType] = useState([]);
    const [optempStatus, setoptempStatus] = useState([]);
    const [optSubCompany, setoptSubCompany] = useState([]);
    const [optDesignation, setoptDesignation] = useState([]);
    const [optGrade, setoptGrade] = useState([]);
    const [optDepartment, setoptDepartment] = useState([]);
    const [optBranch, setoptBranch] = useState([]);
    const [optSubDepartment, setoptSubDepartment] = useState([]);
    const [optSubBranch, setoptSubBranch] = useState([]);
    const [optLevel, setoptLevel] = useState([]);

    const [subCompanyCode, setsubCompanyCode] = useState("");
    const [desigCode, setdesigCode] = useState("");
    const [departmentCode, setdepartmentCode] = useState("");
    const [subdepartmentCode, setsubdepartmentCode] = useState("");
    const [gradeCode, setgradeCode] = useState("");
    const [levelCode, setlevelCode] = useState("");
    const [branchCode, setbranchCode] = useState("");
    const [subbranchCode, setsubbranchCode] = useState("");
    const [empstatusCode, setempstatusCode] = useState("1,2,3,6");
    const [emptypeCode, setemptypeCode] = useState("");

    //Multiple search
    const handleSearch = async () => {
        const selectedFilters = {
            subCompanyCode: subcmpInstance.current.getValue().map(item => item.value).join(","),
            designationCode: desigInstance.current.getValue().map(item => item.value).join(","),
            departmentCode: departInstance.current.getValue().map(item => item.value).join(","),
            subDepartmentCode: subdepartInstance.current?.getValue()?.map(item => item.value).join(",") || "",
            gradeCode: gradInstance.current.getValue().map(item => item.value).join(","),
            levelCode: levelInstance.current.getValue().map(item => item.value).join(","),
            branchCode: branchInstance.current.getValue().map(item => item.value).join(","),
            subBranchCode: subbranchInstance.current?.getValue()?.map(item => item.value).join(",") || "",
            empStatus: statusInstance.current.getValue().map(item => item.value).join(","),
            empType: typeInstance.current.getValue().map(item => item.value).join(","),
        };

        // Optionally update state variables if needed elsewhere
        setsubCompanyCode(selectedFilters.subCompanyCode);
        setdesigCode(selectedFilters.designationCode);
        setdepartmentCode(selectedFilters.departmentCode);
        setsubdepartmentCode(selectedFilters.subDepartmentCode);
        setgradeCode(selectedFilters.gradeCode);
        setlevelCode(selectedFilters.levelCode);
        setbranchCode(selectedFilters.branchCode);
        setsubbranchCode(selectedFilters.subBranchCode);
        setempstatusCode(selectedFilters.empStatus);
        setemptypeCode(selectedFilters.empType);
        //fetchapproverequestalldata(selectedFilters);

    };



    const normalizeInput = (value) => {
        return value
            .split(",")
            .map(v => v.trim())
            .filter(v => v) // remove empty entries
            .join(", ") + ", ";
    };

    const handleSuggestionSelect = (suggestion) => {
        const empCode = suggestion.name.split(" ~ ")[0].trim();

        const value = employeeSearch || "";
        const endsWithComma = value.trim().endsWith(",");
        let values = value.split(",").map(v => v.trim()).filter(Boolean);

        if (endsWithComma || values.length === 0) {
            values.push(empCode);
        } else {
            values[values.length - 1] = empCode;
        }

        const uniqueList = [...new Set(values)];

        const updatedText = uniqueList.join(", ") + ", ";

        setEmployeeSearch(updatedText);
        setShowEmpSuggestions(false);
        setActiveSuggestionIndex(0);
    };





    const getLastTypedValue = (text) => {
        const parts = text.split(",");
        return parts[parts.length - 1].trim();
    };

    const handleEmployeeSearchChange = async (e) => {
        const value = e.target.value;

        setEmployeeSearch(value);

        const lastTerm = getLastTypedValue(value);
        if (lastTerm.length >= 2) {
            const results = await fetchEmployees(lastTerm);
            setEmpSuggestions(results);
            setShowEmpSuggestions(true);
        } else {
            setEmpSuggestions([]);
            setShowEmpSuggestions(false);
        }
    };


    const fetchEmployees = async (inputValue) => {
        if (inputValue.length < 2) return [];
        const keyValue = inputValue;
        const actionUser = globalValue;
        const dirFlag = "D";

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeAutoComplete}/${keyValue}/${actionUser}/${dirFlag}`);
            const data = await response.json();
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Error fetching employees:", error);
            return [];
        }
    };

    const handleDepartmentChange = async () => {
        if (!departInstance.current) return;

        const selected = departInstance.current.getValue();
        const departmentCodes = selected.map(item => item.value); // e.g. ["D001", "D002"]

        // If no selection, clear subdepartments
        if (departmentCodes.length === 0) {
            setoptSubDepartment([]);
            return;
        }

        // Fetch sub-departments for each selected department
        let allSubDepartments = [];

        for (const code of departmentCodes) {
            try {
                const subDepts = await fetchsubDepartment(code);
                //console.log("subDepts", subDepts);
                allSubDepartments = [...allSubDepartments, ...subDepts];
            } catch (err) {
                console.error(`Error fetching subdepartments for ${code}:`, err);
            }
        }


        setoptSubDepartment(allSubDepartments);
    };

    const fetchsubDepartment = async (deptID) => {
        try {

            const subRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getSubdepartments}/${deptID}`);

            const data = await subRes.json();
            //console.log("Fetched SubDept:", data);
            return data; // Return the data to use in state
        } catch (error) {
            console.error("Error fetching SubDept:", error);
            return [];
        }
    };

    const handleSubBranchChange = async () => {
        if (!branchInstance.current) return;

        const selected = branchInstance.current.getValue();
        const branchCodes = selected.map(item => item.value); // e.g. ["D001", "D002"]

        // If no selection, clear subdepartments
        if (branchCodes.length === 0) {
            setoptSubBranch([]);
            return;
        }

        // Fetch sub-departments for each selected department
        let allSubBranch = [];

        for (const code of branchCodes) {
            try {
                const subDepts = await fetchsubBranch(code);
                //console.log("subbranch", subDepts);
                allSubBranch = [...allSubBranch, ...subDepts];
            } catch (err) {
                console.error(`Error fetching subdepartments for ${code}:`, err);
            }
        }
        //console.log(allSubBranch);

        setoptSubBranch(allSubBranch);
    };

    const fetchsubBranch = async (branchID) => {
        try {

            const subBranchRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getSubBranchData}/${branchID}`);

            const data = await subBranchRes.json();
            //console.log("Fetched SubBranch:", data);
            return data; // Return the data to use in state
        } catch (error) {
            console.error("Error fetching SubBranch:", error);
            return [];
        }
    };

    useEffect(() => {
        // Replace with your API endpoint
        const fetchData = async () => {
            try {

                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getSalutation}`);
                const data = await response.json();

                setoptempType(data[0].emptype);
                setoptempStatus(data[0].empwrkStatus);

                const empResponse = await fetch(`${config.apiBaseUrl}${config.endpoints.getEmpPosition}`);
                const empData = await empResponse.json();

                setoptSubCompany(empData[0].empsubcompany);
                setoptDesignation(empData[0].empdesig);
                setoptDepartment(empData[0].empdept);
                setoptBranch(empData[0].empbranch);
                setoptLevel(empData[0].emplevel);
                setoptGrade(empData[0].empgrade);



            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();

    }, []);



    const handleClose = () => {
        setShowHistoryModal(false);
        setShowConfirmRequestFlow(false);
        setshowHistEmpConfirmation(false);
    };

    const togglePopup = () => {
        const button = buttonRef.current;
        const rect = button.getBoundingClientRect();
        setPopupStyle({
            position: "absolute",
            top: `${rect.bottom + window.scrollY + 10}px`,
            left: `${rect.left + window.scrollX}px`,
            display: "block",
            zIndex: 1055
        });
        setShowPopup((prev) => !prev);
    };

    useEffect(() => {
        if (
            showPopup &&
            subcmpchoicesRef.current &&
            departchoicesRef.current &&
            subdepartchoicesRef.current &&
            desigchoicesRef.current &&
            gradchoicesRef.current &&
            levelchoicesRef.current &&
            branchchoicesRef.current &&
            subbranchchoicesRef.current &&
            typechoicesRef.current &&
            statuschoicesRef.current
        ) {
            // Initialize all dropdowns
            subcmpInstance.current = new Choices(subcmpchoicesRef.current, {
                placeholder: true,
                removeItemButton: true,
                placeholderValue: "Select Sub Company"
            });

            departInstance.current = new Choices(departchoicesRef.current, {
                placeholder: true,
                removeItemButton: true,
                placeholderValue: "Select Department"
            });

            subdepartInstance.current = new Choices(subdepartchoicesRef.current, {
                placeholder: true,
                removeItemButton: true,
                placeholderValue: "Select Sub Department"
            });

            desigInstance.current = new Choices(desigchoicesRef.current, {
                placeholder: true,
                removeItemButton: true,
                placeholderValue: "Select Designation"
            });

            gradInstance.current = new Choices(gradchoicesRef.current, {
                placeholder: true,
                removeItemButton: true,
                placeholderValue: "Select Grade"
            });

            levelInstance.current = new Choices(levelchoicesRef.current, {
                placeholder: true,
                removeItemButton: true,
                placeholderValue: "Select Level"
            });

            branchInstance.current = new Choices(branchchoicesRef.current, {
                placeholder: true,
                removeItemButton: true,
                placeholderValue: "Select Branch"
            });

            subbranchInstance.current = new Choices(subbranchchoicesRef.current, {
                placeholder: true,
                removeItemButton: true,
                placeholderValue: "Select Sub Branch"
            });

            typeInstance.current = new Choices(typechoicesRef.current, {
                placeholder: true,
                removeItemButton: true,
                placeholderValue: "Select Employee Type"
            });

            statusInstance.current = new Choices(statuschoicesRef.current, {
                placeholder: true,
                removeItemButton: true,
                placeholderValue: "Select Employee Status"
            });

            // Handler to hide dropdown if only 1 item selected
            const handleSelection = (instanceRef) => () => {
                if (!instanceRef.current) return;
                const selected = instanceRef.current.getValue();
                if (Array.isArray(selected) && selected.length === 1) {
                    instanceRef.current.hideDropdown();
                }
            };

            // Map refs, instances, and any custom handlers
            const dropdownMappings = [
                [departchoicesRef, departInstance, handleDepartmentChange],
                [subcmpchoicesRef, subcmpInstance],
                [subdepartchoicesRef, subdepartInstance],
                [desigchoicesRef, desigInstance],
                [gradchoicesRef, gradInstance],
                [levelchoicesRef, levelInstance],
                [branchchoicesRef, branchInstance, handleSubBranchChange],
                [subbranchchoicesRef, subbranchInstance],
                [typechoicesRef, typeInstance],
                [statuschoicesRef, statusInstance]
            ];

            dropdownMappings.forEach(([ref, instance, extraHandler]) => {
                const selectionHandler = handleSelection(instance);
                ref.current?.addEventListener("change", selectionHandler);
                if (extraHandler) {
                    ref.current?.addEventListener("change", extraHandler);
                }

                // Store for cleanup
                instance.current._selectionHandler = selectionHandler;
                if (extraHandler) {
                    instance.current._extraHandler = extraHandler;
                }
            });

            // Cleanup
            return () => {
                dropdownMappings.forEach(([ref, instance]) => {
                    if (ref.current && instance.current) {
                        ref.current.removeEventListener("change", instance.current._selectionHandler);
                        if (instance.current._extraHandler) {
                            ref.current.removeEventListener("change", instance.current._extraHandler);
                        }
                        if (instance.current.destroy) {
                            instance.current.destroy();
                            instance.current = null;
                        }
                    }
                });
            };
        }
    }, [showPopup]);


    const getSelectedSubCompanies = () => {
        const selected = subcmpInstance.current.getValue();
        const selectedValues = selected.map(item => item.value); // ["SC001", "SC002"]
        const selectedString = selectedValues.join(","); // "SC001,SC002"               
        setsubCompanyCode(selectedString);
    };

    const getSelectedDegisnation = () => {
        const selected = desigInstance.current.getValue();
        const selectedValues = selected.map(item => item.value); // ["SC001", "SC002"]
        const selectedString = selectedValues.join(","); // "SC001,SC002"               
        setdesigCode(selectedString);
    };

    const getSelectedDepartment = () => {
        const selected = departInstance.current.getValue();
        const selectedValues = selected.map(item => item.value); // ["SC001", "SC002"]
        const selectedString = selectedValues.join(","); // "SC001,SC002"               
        setdepartmentCode(selectedString);
    };

    const getSelectedsubDepartment = () => {
        const selected = subdepartInstance.current.getValue();
        const selectedValues = selected.map(item => item.value); // ["SC001", "SC002"]
        const selectedString = selectedValues.join(","); // "SC001,SC002"               
        setsubdepartmentCode(selectedString);
    };

    const getSelectedGrade = () => {
        const selected = gradInstance.current.getValue();
        const selectedValues = selected.map(item => item.value); // ["SC001", "SC002"]
        const selectedString = selectedValues.join(","); // "SC001,SC002"               
        setgradeCode(selectedString);
    };

    const getSelectedLevel = () => {
        const selected = levelInstance.current.getValue();
        const selectedValues = selected.map(item => item.value); // ["SC001", "SC002"]
        const selectedString = selectedValues.join(","); // "SC001,SC002"               
        setlevelCode(selectedString);
    };

    const getSelectedBranch = () => {
        const selected = branchInstance.current.getValue();
        const selectedValues = selected.map(item => item.value); // ["SC001", "SC002"]
        const selectedString = selectedValues.join(","); // "SC001,SC002"               
        setbranchCode(selectedString);
    };
    const getSelectedSubBranch = () => {
        const selected = subbranchInstance.current.getValue();
        const selectedValues = selected.map(item => item.value); // ["SC001", "SC002"]
        const selectedString = selectedValues.join(","); // "SC001,SC002"               
        setsubbranchCode(selectedString);
    };

    const getSelectedEmpStatus = () => {
        const selected = statusInstance.current.getValue();
        const selectedValues = selected.map(item => item.value); // ["SC001", "SC002"]
        const selectedString = selectedValues.join(","); // "SC001,SC002"               
        setempstatusCode(selectedString);
    };

    const getSelectedEmpType = () => {
        const selected = typeInstance.current.getValue();
        const selectedValues = selected.map(item => item.value); // ["SC001", "SC002"]
        const selectedString = selectedValues.join(","); // "SC001,SC002"               
        setemptypeCode(selectedString);
    };

    useEffect(() => {
        if (subdepartInstance.current && optSubDepartment.length > 0) {
            subdepartInstance.current.clearChoices(); // Clear existing

            subdepartInstance.current.setChoices(
                optSubDepartment.map(sub => ({
                    value: sub.deptid,
                    label: sub.deptName,
                    selected: false,
                    disabled: false
                })),
                'value',
                'label',
                true // Reset choices
            );
        }

        // Update Sub Branch dropdown
        if (subbranchInstance.current && optSubBranch.length > 0) {
            subbranchInstance.current.clearChoices();

            subbranchInstance.current.setChoices(
                optSubBranch.map(branch => ({
                    value: branch.bid,
                    label: branch.bName,
                    selected: false,
                    disabled: false
                })),
                'value',
                'label',
                true
            );
        }
    }, [optSubDepartment, optSubBranch]);

    const fetchhistoryconfirmationdata = async (filters = {}) => {
        setLoading(true);
        const cleanedEmployeeCodes = filters.employeeCode !== undefined
            ? filters.employeeCode
            : employeeSearch
                .split(",")
                .map(code => code.trim())
                .filter(Boolean)
                .join(",");
        const actionUser = globalValue;
        const moduleID = 2;


        const baseUrl = `${config.apiBaseUrl}${config.endpoints.GetConfirmationEmployeeProcessData}`;
        const params = new URLSearchParams({
            ...filters,
            employeeCode: cleanedEmployeeCodes,
            fromdate: historyfromDate,
            toDate: historytoDate,
            status: selectedhistoryStatus,
            actionuser: actionUser,
            datatype: "H"


        });


        const url = `${baseUrl}?${params.toString()}`;
        console.log("API URL:", url);

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const responseData = await response.json();
            if (!Array.isArray(responseData)) {
                console.warn("Invalid data format received");
                setHistoryConfirmationData([]);

                return;
            }
            //console.log(responseData);
            setHistoryConfirmationData(responseData); // ✅ Set data

            setLoading(false);

        } catch (error) {
            console.error("Error fetching data:", error);
            setLoading(false);
            setHistoryConfirmationData([]);
        }
    };

    const fetchconfirmationdata = async (filters = {}) => {
        console.log(selectedStatus);
        const cleanedEmployeeCodes = filters.employeeCode !== undefined
            ? filters.employeeCode
            : employeeSearch
                .split(",")
                .map(code => code.trim())
                .filter(Boolean)
                .join(",");
        const actionUser = globalValue;

        const baseUrl = `${config.apiBaseUrl}${config.endpoints.GetConfirmationEmployeeProcessData}`;
        const params = new URLSearchParams({
            ...filters,
            employeeCode: cleanedEmployeeCodes,
            fromdate: fromDate,
            toDate: toDate,
            status: selectedStatus,
            actionuser: actionUser,
            datatype: "R"

        });


        const url = `${baseUrl}?${params.toString()}`;
        console.log("API URL:", url);

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const responseData = await response.json();
            if (!Array.isArray(responseData)) {
                toast.warn("Invalid data format received");
                setConfirmationData([]);

                return;
            }
            console.log("Confirm data:", responseData);
            setConfirmationData(responseData); // ✅ Set data

            setLoading(false);

        } catch (error) {
            console.error("Error fetching data:", error);
            setLoading(false);
            setConfirmationData([]);
        }
    };

    useEffect(() => {
        fetchhistoryconfirmationdata();
        fetchconfirmationdata();
    }, [refreshKey]);

    const handleGo = () => {
        fetchconfirmationdata();
    }

    const handleHistoryGo = () => {
        fetchhistoryconfirmationdata();
    }

    const clearFilters = () => {
        subcmpInstance.current.removeActiveItems();
        desigInstance.current.removeActiveItems();
        departInstance.current.removeActiveItems();
        subdepartInstance.current?.removeActiveItems();
        gradInstance.current.removeActiveItems();
        levelInstance.current.removeActiveItems();
        branchInstance.current.removeActiveItems();
        subbranchInstance.current?.removeActiveItems();
        statusInstance.current.removeActiveItems();
        typeInstance.current.removeActiveItems();

        // Also reset state (optional)
        setsubCompanyCode("");
        setdesigCode("");
        setdepartmentCode("");
        setsubdepartmentCode("");
        setgradeCode("");
        setlevelCode("");
        setbranchCode("");
        setsubbranchCode("");
        setempstatusCode("");
        setemptypeCode("");
        const clearedEmpSearch = "";
        setEmployeeSearch(clearedEmpSearch);

        // Pass the cleared value directly
        //fetchapproverequestalldata({ employeeCode: clearedEmpSearch });
    };

    const handleViewAction = async (requestid, flowmasterid) => {
        setModalData([]);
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

    const handleRequestFlow = async (empcode, flowmasterid) => {
        setWorkFlowData([]);
        setShowConfirmRequestFlow(true);

        try {
            const RuleId = 7;
            const empCode = empcode;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetWorkFlow}/${RuleId}/${empCode}`);

            const results = await response.json();

            if (results.length > 0 && results[results.length - 1].Flow === " Manikyamba Devarakonda") {
                results[results.length - 1] = {
                    ...results[results.length - 1],
                    Flow: "HRTEAM"
                };
            }
            if (results.length > 0 && results[results.length - 2].Flow === " Manikyamba Devarakonda") {
                results[results.length - 2] = {
                    ...results[results.length - 2],
                    Flow: "HRTEAM"
                };
            }

            if (response.ok) {
                setWorkFlowData(results);
            } else {
                setWorkFlowData([]);
            }
        } catch (error) {
            setWorkFlowData([]);
        }

    };



    const handleQuestionnaireClick = (row) => {
        LoadConfirmQuestionnaire();
        setconfirShow(false);
    }

    const LoadConfirmQuestionnaire = async () => {
        setConfirmQuestionnaireData([]);
        try {
            const templateid = "7";
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetQuestionareTemplate}/${templateid}`);
            if (response.ok) {
                const data = await response.json();
                //console.log(data);
                setConfirmQuestionnaireData(data);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching notice period.");
        }


    }

    const handleRowSelectConfirm = ({ selectedRows }) => {

        setConfirmSelectedRowData(selectedRows);
    };

    const convertToXML = (data) => {
        let xml = `<NewDataSet>`;
        data.forEach((item) => {
            xml += `<Table1>`;
            xml += `<EMPLOYEECODE>${item["Employee Code"]}</EMPLOYEECODE>`;
            xml += `</Table1>`;
        });
        xml += `</NewDataSet>`;
        return xml;
    };

    const handleInitiate = async () => {
        if (confirmSelectedRowData.length === 0) {
            alert("Please select at least one row.");
            return;
        }
        const xmlData = convertToXML(confirmSelectedRowData);
        console.log(xmlData);
        try {
            const requestData = {
                employeecodelst: xmlData,
                actionuser: globalValue

            };
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InitiateConfirmationData}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                toast.success("Request sent successfully");
                setConfirmSelectedRowData([]);
                setRefreshKey((prev) => prev + 1);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }
    }

    const handleTabClick = async (flowid) => {
        sethistEmpConfirmationData([]);
        console.log("Flowid: ", flowid);
        console.log(rowData);
        console.log(rowData.reqid);
        try {

            const requestid = rowData.reqid;
            const empcode = rowData.empcode;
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

    const handleEmpCodeClick = async (row) => {
        setRowData(row);
        sethistEmpConfirmationData([]);
        try {

            const requestid = row.reqid;
            const empcode = row.empcode;
            const flowlevel = row.flowid;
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

    const handleHistoryCancel = async (row) => {
        setRefreshKey(0);
        try {
            const actiontype = "CANCEL";
            const requestid = row.reqid;
            const empcode = row.empcode;
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.CancelConfirmation}/${actiontype}/${requestid}/${empcode}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                toast.success("Request Cancel successfully");
                setRefreshKey((prev) => prev + 1);

            }

        } catch (error) {
            toast.error(error);
        }
    }

    const historycolumns = [

        {
            id: "employeecode",
            name: <div>Employee <br /> Code</div>,
            selector: (row) => row.empcode,
            cell: row => {
                const name = row.empcode;
                return (
                    <button
                        onClick={() => handleEmpCodeClick(row)}
                        style={{
                            background: "none",
                            border: "none",
                            color: "blue",
                            textDecoration: "underline",
                            cursor: "pointer"
                        }}
                    >
                        {name}
                    </button>
                );
            }, sortable: true, wrap: true
        },
        { id: "employeename", name: <div>Employee <br /> Name</div>, selector: (row) => row["Employee Name"], sortable: true, wrap: true },
        { id: "subcompany", name: <div>Sub <br />Company </div>, selector: (row) => row["Sub Company"], sortable: true, wrap: true },
        { id: "department", name: "Department", selector: (row) => row.Department, sortable: true, wrap: true },
        { id: "designation", name: "Designation", selector: (row) => row.Designation, sortable: true, wrap: true },
        { id: "joiningdate", name: <div>Joining <br />Date</div>, selector: (row) => row["Joining Date"], sortable: true, wrap: true },
        { id: "confirmationdate", name: <div>Confirmation <br /> Date</div>, selector: (row) => row.confirDate, sortable: true, wrap: true },
        { id: "status", name: "Status", selector: (row) => row.Status, sortable: true, wrap: true },
        { id: "pendingwith", name: <div>Pending <br /> with</div>, selector: (row) => row["Pending with"], sortable: true, wrap: true },
        { name: "Questionnaire", selector: (row) => row.Questionnaire, sortable: true, wrap: true },

        {
            name: "View Action",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleViewAction(row.reqid, "7")}
                >
                    <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },
        { name: <div>Extended/Terminated  <br />Date</div>, selector: (row) => row["Extended/Terminated Date"], sortable: true, wrap: true },
        {
            name: "Cancel",
            cell: (row) => {
                if (row.Cancel !== "") {
                    return (
                        <button
                            className="btn btn-link p-0"
                            onClick={() => handleHistoryCancel(row)}
                        >
                            Cancel
                        </button>
                    );
                } else {
                    return "";
                }
            },
            sortable: true,
            wrap: true,
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },

    ];

    const confirmcolumns = [

        { id: "employeeCode", name: <div>Employee <br />code</div>, selector: (row) => row["Employee Code"], sortable: true, wrap: true },
        { id: "name", name: <div>Employee <br /> Name</div>, selector: (row) => row["Employee Name"], sortable: true, wrap: true },
        { id: "Sub Company", name: <div>Sub <br />Company </div>, selector: (row) => row["Sub Company"], sortable: true, wrap: true },
        { id: "department", name: "Department", selector: (row) => row.Department, sortable: true, wrap: true },
        { id: "designation", name: "Designation", selector: (row) => row.Designation, sortable: true, wrap: true },
        { id: "joining date", name: <div>Joining <br />Date</div>, selector: (row) => row["Joining Date"], sortable: true, wrap: true },
        { id: "confirmation date", name: <div>Confirmation <br /> Date</div>, selector: (row) => row["Confirmation Date"], sortable: true, wrap: true },
        { id: "status", name: "Status", selector: (row) => row.Status, sortable: true, wrap: true },
        { id: "type", name: "Type", selector: (row) => row.Type, sortable: true, wrap: true },
        {
            name: <div>Questionnaire <br /> Template</div>,
            cell: (row) => (
                <button
                    className="btn btn-link p-0"
                    onClick={() => handleQuestionnaireClick(row)}
                >
                    {row.QUESTIONNAIRE}
                </button>
            ),
            sortable: true,
            wrap: true,
            ignoreRowClick: true,
            allowOverflow: true,
            button: true
        },

        {
            name: "Request Flow",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleRequestFlow(row["Employee Code"], row.tempid)}
                >
                    <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },

    ];

    function formatDate(dateString) {
        const months = {
            Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
            Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12"
        };

        const [day, month, year] = dateString.split(" ");
        return `${day}/${months[month]}/${year}`;
    }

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

    // Export to CSV function
    const exportToCSV = () => {
        const exportData = confirmationData;

        //  List of columns to remove
        const columnsToRemove = ["All", "Questionnaire Template", "tempid", "Request Flow"];

        // ✅ Filter out unwanted keys
        const filteredData = exportData.map((item) => {
            const filteredItem = {};
            Object.keys(item).forEach((key) => {
                if (!columnsToRemove.includes(key)) {
                    filteredItem[key] = item[key];
                }
            });
            return filteredItem;
        });

        // ✅ Create worksheet and export
        const ws = XLSX.utils.json_to_sheet(filteredData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Confirmation");
        XLSX.writeFile(wb, "Confirmation.xlsx");
    };

    const handleFilterChange = (colId, value) => {
        setColumnFilters(prev => ({
            ...prev,
            [colId]: value
        }));


    };

    const handleHistFilterChange = (colId, value) => {

        setHistColumnFilters(prev => ({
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


    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);
    const [selectedRows, setSelectedRows] = useState([]);

    const filteredData = useMemo(() => {
        return confirmationData.filter(row =>
            confirmcolumns.every(col => {
                const filterValue = columnFilters[col.id];
                if (!filterValue) return true;
                const rowValue = col.selector ? col.selector(row) : '';
                return rowValue?.toString().toLowerCase().includes(filterValue.toLowerCase());
            })
        );
    }, [confirmationData, columnFilters, confirmcolumns]);

    const filteredHistData = useMemo(() => {
        return historyConfirmationData.filter(row =>
            historycolumns.every(col => {
                const filterValue = histColumnFilters[col.id];
                if (!filterValue) return true;
                const rowValue = col.selector ? col.selector(row) : '';
                return rowValue?.toString().toLowerCase().includes(filterValue.toLowerCase());
            })
        );
    }, [historyConfirmationData, histColumnFilters, historycolumns]);

    useEffect(() => {
        // Update the total rows when filtered data changes
        setTotalRows(filteredData.length);
    }, [filteredData]);

    const handleRowSelect = (state) => {
        const selectedRows = state.selectedRows;
        setSelectedRows(selectedRows);
    };

    const handleChangePage = (page) => {
        setCurrentPage(page);
    };

    const handleChangeRowsPerPage = (newPerPage) => {
        setRowsPerPage(newPerPage);
        setCurrentPage(1); // Reset to page 1 when rows per page is changed
    };

    // Slice the filteredData for pagination
    const currentPageData = filteredData.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );



    return (
        <>
            {confirShow ? (
                <div className="container-fluid-new">

                    <div class="row mb-2">
                        <div class="d-flex justify-content-between w-100">

                            <div>
                                <h4 class="text-primary text_color mb-3" style={{ textDecoration: "underline" }}></h4>
                            </div>

                            <div>
                                <a ref={buttonRef} className="btn-red" style={styles.btnRed} onClick={togglePopup}>
                                    <i className="bi bi-list-task"></i>
                                </a>
                            </div>


                        </div>
                    </div>

                    <div class="row">
                        <div class="col-md-9" style={{ borderRight: '1px solid #e7eaec' }}>
                            <h5 className="mb-4" style={{ marginLeft: '40%' }}>Search</h5>
                            <div class="row align-items-center">

                                <div className="col d-flex align-items-center" style={{ position: "relative" }}>

                                    <Select
                                        isMulti
                                        options={options}
                                        value={selectedValues}
                                        onChange={handleChangeStatus}
                                        placeholder="Select status"
                                        classNamePrefix="select"
                                        styles={{
                                            container: (base) => ({
                                                ...base,
                                                width: '200px',
                                            }),
                                            indicatorsContainer: (base) => ({
                                                ...base,
                                                display: 'none',  // 👈 Hides dropdown indicator
                                            }),
                                        }}
                                    />


                                </div>



                                <div class="col d-flex align-items-center">
                                    <div class="col-auto">
                                        <input type="date" class="form-control" id="inlineFormInput" placeholder="From Date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                                    </div>
                                    <div class="col-auto">
                                        <input type="date" class="form-control" id="inlineFormInput" placeholder="To Date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
                                    </div>
                                </div>


                                <div class="col d-flex align-items-center">
                                    <button type="submit" class="btn btn-primary btn_color" onClick={handleGo}>Go</button>
                                </div>
                            </div>
                        </div>

                        <div class="col-md-3">
                            <h5 className="mb-4" style={{ textAlign: 'center' }}>Actions</h5>
                            <div class="col-auto text-center">
                                <div class="dropdown">
                                    <button class="btn btn-primary btn_color" type="button" onClick={handleInitiate}>
                                        Initiate
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Data Table */}
                        <div className="mt-4">
                            {confirmationData.length > 0 && (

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
                            {/* Show Loading Spinner */}
                            {loading ? (
                                <div className="text-center">
                                    <Spinner animation="border" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </Spinner>
                                </div>
                            ) : (

                                <>
                                    <div className="row align-items-center">
                                        <div className="col">
                                            <div className="d-flex align-items-center justify-content-between">

                                                {/* Search Inputs Container */}
                                                <div className="flex-grow-1">
                                                    {showSearch && (
                                                        <div className="d-flex flex-wrap gap-2">
                                                            {confirmcolumns.map((col) => {
                                                                const isJSXElement = React.isValidElement(col.name);
                                                                const colName = isJSXElement ? extractTextFromJSX(col.name) : col.name;

                                                                if (colName !== "Questionnaire  Template" && colName !== "Request Flow") {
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
                                        columns={confirmcolumns}
                                        data={currentPageData}
                                        pagination
                                        highlightOnHover
                                        striped
                                        responsive
                                        paginationTotalRows={totalRows}
                                        onChangePage={handleChangePage}
                                        onChangeRowsPerPage={handleChangeRowsPerPage}
                                        selectableRows
                                        onSelectedRowsChange={handleRowSelectConfirm}
                                        paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                                        paginationComponentOptions={{
                                            rowsPerPageText: 'Rows per page:',
                                            rangeSeparatorText: 'of',
                                            selectAllRowsItem: true,
                                            selectAllRowsItemText: 'All',
                                        }}
                                    />
                                </>
                            )}

                        </div>
                    </div>

                    <div className="row mt-4">
                        <Accordion>
                            <Accordion.Item eventKey="0">
                                <Accordion.Header>History</Accordion.Header>
                                <Accordion.Body>
                                    <div class="row align-items-center">

                                        <div className="col d-flex align-items-center" style={{ position: "relative" }}>

                                            <Select
                                                isMulti
                                                options={historyStatus}
                                                value={selectedhistoryValues}
                                                onChange={handleChangehistoryStatus}
                                                placeholder="Select status"
                                                classNamePrefix="select"
                                                styles={{
                                                    container: (base) => ({
                                                        ...base,
                                                        width: '350px',
                                                    }),
                                                    indicatorsContainer: (base) => ({
                                                        ...base,
                                                        display: 'none',  // 👈 Hides dropdown indicator
                                                    }),
                                                }}
                                            />
                                        </div>

                                        <div class="col d-flex align-items-center">
                                            <div class="col-auto">
                                                <input type="date" class="form-control" id="inlineFormInput" placeholder="From Date" value={historyfromDate} onChange={(e) => setHistoryFromDate(e.target.value)} />
                                            </div>
                                            <div class="col-auto">
                                                <input type="date" class="form-control" id="inlineFormInput" placeholder="To Date" value={historytoDate} onChange={(e) => setHistoryToDate(e.target.value)} />
                                            </div>
                                        </div>


                                        <div class="col d-flex align-items-center">
                                            <button type="submit" class="btn btn-primary btn_color" onClick={handleHistoryGo}>Go</button>
                                        </div>
                                    </div><br />
                                    {loading ? (
                                        <div className="text-center">
                                            <Spinner animation="border" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </Spinner>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="row align-items-center">
                                                <div className="col">
                                                    <div className="d-flex align-items-center justify-content-between">

                                                        {/* Search Inputs Container */}
                                                        <div className="flex-grow-1">
                                                            {showHistSearch && (
                                                                <div className="d-flex flex-wrap gap-2">
                                                                    {historycolumns.map((col) => {
                                                                        const isJSXElement = React.isValidElement(col.name);
                                                                        const colName = isJSXElement ? extractTextFromJSX(col.name) : col.name;

                                                                        if (colName !== "Questionnaire" && colName !== "View Action"
                                                                            && colName !== "Extended/Terminated  Date" && colName !== "Cancel") {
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
                                                                            setColumnFilters({});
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
                                                columns={historycolumns}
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
                                        </>
                                    )}
                                </Accordion.Body>
                            </Accordion.Item>

                        </Accordion>
                    </div>
                </div>
            ) : (
                <div className="form-container_tab_inner">
                    <div class="container mt-5">

                        {confirmQuestionnaireData[0]?.length > 0 && (
                            confirmQuestionnaireData[0].map((item, index) => (

                                <div class="border-bottom pb-3 mb-4">
                                    <h6 class="text-uppercase">{item.SECTIONNAME}</h6>
                                    <div class="row mb-3">
                                        <div class="col-md-3 fw-bold">
                                            {item.MANDATORY === 1 && (
                                                <label style={{ color: "red" }}>*</label>
                                            )}
                                            <label>Question {index + 1}:</label>
                                        </div>
                                        <div class="col-md-9">
                                            <p>
                                                {item.QUESTION}
                                            </p>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <div class="col-md-3 fw-bold">
                                            Answer:
                                        </div>
                                        <div class="col-md-9">
                                            <div class="d-flex align-items-center">
                                                <input type="number" class="form-control me-2" style={{ maxWidth: "100px" }} placeholder="Rating" />
                                                <small class="text-danger">Max. Rating = {item.MAXRATING}</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <button
                        type="button"
                        className="btn_color"
                        onClick={() => setconfirShow(true)}
                    >
                        Close
                    </button>
                </div>
            )
            }


            {
                showPopup && (
                    <div className="custom-popup" ref={popupRef} style={{ ...styles.popup, ...popupStyle }}>
                        <div className="row">
                            <div className="col-sm-12 mb-2">
                                <button className="btn me-2 btn_color" style={styles.btnColor} onClick={handleSearch}>Search</button>
                                <button className="btn btn_color" style={styles.btnColor} onClick={clearFilters}  >Clear Filter</button>
                            </div>
                            <div className="col-sm-12 mb-3">

                                <div style={{ position: "relative" }}>
                                    <textarea
                                        className="form-control"
                                        rows="4"
                                        placeholder="Employee Code (Separated by comma)"
                                        value={employeeSearch}
                                        onChange={handleEmployeeSearchChange}
                                        onKeyDown={(e) => {
                                            if (!showEmpSuggestions) return;

                                            if (e.key === "ArrowDown") {
                                                e.preventDefault();
                                                setActiveSuggestionIndex((prev) => (prev + 1) % empSuggestions.length);
                                            } else if (e.key === "ArrowUp") {
                                                e.preventDefault();
                                                setActiveSuggestionIndex((prev) => (prev === 0 ? empSuggestions.length - 1 : prev - 1));
                                            } else if (e.key === "Enter") {
                                                e.preventDefault();
                                                handleSuggestionSelect(empSuggestions[activeSuggestionIndex]);
                                            }
                                        }}
                                    />
                                    {showEmpSuggestions && empSuggestions.length > 0 && (
                                        <ul
                                            className="list-group"
                                            style={{
                                                position: "absolute",
                                                zIndex: 999,
                                                width: "100%",
                                                maxHeight: "150px",
                                                overflowY: "auto",
                                                top: "100%",
                                            }}
                                        >
                                            {empSuggestions.map((emp, index) => (
                                                <li
                                                    key={index}
                                                    className={`list-group-item list-group-item-action ${index === activeSuggestionIndex ? "active" : ""}`}
                                                    onClick={() => handleSuggestionSelect(emp)}
                                                    style={{ cursor: "pointer" }}
                                                >
                                                    {emp.name}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                            </div>
                            <div className="col-sm-12">
                                <select ref={subcmpchoicesRef} multiple>
                                    {optSubCompany.map((subcmp) => (
                                        <option key={subcmp.scCode} value={subcmp.scCode}>
                                            {subcmp.scname}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-sm-12">
                                <select ref={desigchoicesRef} multiple>
                                    {optDesignation.map((desig) => (
                                        <option key={desig.dCode} value={desig.dCode}>
                                            {desig.dname}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-sm-12">
                                <select ref={departchoicesRef} multiple>
                                    {optDepartment.map((depart) => (
                                        <option key={depart.dCode} value={depart.dCode}>
                                            {depart.dname}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-sm-12">
                                <select ref={subdepartchoicesRef} multiple>

                                </select>
                            </div>
                            <div className="col-sm-12">
                                <select ref={gradchoicesRef} multiple>
                                    {optGrade.map((grade) => (
                                        <option key={grade.lCode} value={grade.lCode}>
                                            {grade.lname}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-sm-12">
                                <select ref={levelchoicesRef} multiple>
                                    {optLevel.map((level) => (
                                        <option key={level.lCode} value={level.lCode}>
                                            {level.lname}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-sm-12">
                                <select ref={branchchoicesRef} multiple>
                                    {optBranch.map((branch) => (
                                        <option key={branch.bCode} value={branch.bCode}>
                                            {branch.bname}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-sm-12">
                                <select ref={subbranchchoicesRef} multiple>

                                </select>
                            </div>
                            <div className="col-sm-12">
                                <select ref={statuschoicesRef} multiple>
                                    {optempStatus.map((status) => (
                                        <option key={status.wsCode} value={status.wsCode}>
                                            {status.wSname}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-sm-12">
                                <select ref={typechoicesRef} multiple>
                                    {optempType.map((type) => (
                                        <option key={type.tCode} value={type.tCode}>
                                            {type.tname}
                                        </option>
                                    ))}
                                </select>
                            </div>

                        </div>
                    </div>
                )
            }

            <ToastContainer />

            {/* History */}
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

            {/* RequestFlow */}
            <Modal show={showConfirmRequestFlow} onHide={handleClose} size="lg" >
                <Modal.Header closeButton>
                    <Modal.Title>Confirmation Flow</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="timeline d-flex">
                        {workFlowData.map((item, index) => (
                            <div key={index} className="timeline-step text-center">
                                <div className="timeline-dot"></div>
                                <p>
                                    {item.Flow}
                                </p>
                            </div>
                        ))}
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* RequestFlow */}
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
                                                onClick={() => handleTabClick(tab.LEVEL_NO)}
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

        </>
    );
};

const styles = {
    formContainer: {
        maxWidth: "1200px",
        background: "#ffffff",
        padding: "30px",
        borderRadius: "10px",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
    },
    btnRed: {
        backgroundColor: "#f16667",
        borderRadius: "50%",
        padding: "10px 14px",
        color: "#fff",
        fontSize: "18px",
        height: "40px",
        border: "none"
    },
    btnColor: {
        backgroundColor: "#e85151",
        borderColor: "#e85151",
        color: "#fff"
    },
    popup: {
        background: "white",
        border: "1px solid #ccc",
        borderRadius: "0.375rem",
        boxShadow: "0 0.5rem 1rem rgba(0,0,0,.15)",
        padding: "1rem",
        width: "300px"
    }
};

export default HRConfirmation;