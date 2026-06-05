import React, { useState, useEffect, useRef, useMemo } from "react";
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip, Modal, Dropdown } from "react-bootstrap";
import DataTable from "react-data-table-component";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
//import "./RequestAll.css";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import * as XLSX from "xlsx";
import { ToastContainer, toast } from "react-toastify";
import { Autocomplete, TextField, CircularProgress } from "@mui/material";
import Choices from "choices.js";
import 'choices.js/public/assets/styles/choices.min.css';
import "./SearchToggle.css";
import { logData } from "./logdata";
import { useLocation } from 'react-router-dom';
import FilterMenu from "./FilterMenu";
import Select from 'react-select';

const RequestAll = () => {
    const [showSearch, setShowSearch] = useState(false);
    const [columnFilters, setColumnFilters] = useState({});
    const [toggleCleared, setToggleCleared] = useState(false);

    const toggleSearch = () => {
        setShowSearch(prev => !prev);
    };

    const [loading, setLoading] = useState(true);
    const { globalValue, setGlobalValue } = useGlobal();
    const [approvalStatus, setApprovalStatus] = useState([]);
    const [status, setStatusType] = useState("0");
    const [lstRequestType, setlstRequestType] = useState([]);
    const [flowID, setRequestType] = useState("1");
    const [requestTypeText, setRequestTypeText] = useState("");
    const [dataType, setDataType] = useState("");
    const [selectedRows, setSelectedRows] = useState([]);
    const [approverequestalldata, setapproverequestalldata] = useState([]);
    const [remarks, setRemarks] = useState({});
    const [refreshKey, setRefreshKey] = useState(0); // State to force re-fetch
    const [items, setItems] = useState([]);
    const [updateColumnsTrigger, setUpdateColumnsTrigger] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [columns, setColumns] = useState([]);
    const [tableData, setTableData] = useState([]);
    const [odType, setOdType] = useState("");
    const [selectedNames, setSelectedNames] = useState([]);

    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [showModal, setShowModal] = useState(false);  // State to control modal visibility
    const [requestid, setRequestId] = useState(null);  // State to control content for modal
    const [flowId, setFlowId] = useState(null);
    const [cancelPopupRemarks, setCancelPopupRemarks] = useState("");
    const [alertMessage, setAlertMessage] = useState("");
    const [modalData, setModalData] = useState([]);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const navigate = useNavigate();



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

    const [options, setOptions] = useState([]);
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
        fetchapproverequestalldata(selectedFilters);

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
    };

    const togglePopup = () => {
        const button = buttonRef.current;
        const rect = button.getBoundingClientRect();
        setPopupStyle({
            position: "absolute",
            top: `${rect.bottom + window.scrollY + 10}px`,
            left: `${rect.left + window.scrollX}px`,
            display: "block",
            zIndex: 900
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

    const fetchapproverequestalldata = async (filters = {}) => {

        const cleanedEmployeeCodes = filters.employeeCode !== undefined
            ? filters.employeeCode
            : employeeSearch
                .split(",")
                .map(code => code.trim())
                .filter(Boolean)
                .join(",");
        const actionUser = globalValue;
        const moduleID = 2;


        const baseUrl = `${config.apiBaseUrl}${config.endpoints.GetDataForBulkApproval}`;
        const params = new URLSearchParams({
            ...filters,
            employeeCode: cleanedEmployeeCodes,
            empName: '',
            actionUser: actionUser,
            status: status,
            frmdate: fromDate,
            toDate: toDate,
            moduleID: moduleID,
            flowId: flowID,
            datatype: dataType,
            flag: ''


        });


        const url = `${baseUrl}?${params.toString()}`;
        // console.log("API URL:", url);

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const responseData = await response.json();
            if (!Array.isArray(responseData)) {
                console.warn("Invalid data format received");
                setTableData([]);

                return;
            }
            //console.log(responseData);
            const sortedData = [...responseData].sort((a, b) => {
                const extractDate = (value) => {
                    const datePart = value?.split(' ')[0]; // Gets "06/09/2025" from "06/09/2025 [Second Half]"
                    return new Date(datePart);
                };

                const dateA = extractDate(a["Request Date"]);
                const dateB = extractDate(b["Request Date"]);

                return dateB - dateA; // Descending
            });


            setTableData(sortedData); // ✅ Set data

            setLoading(false);

        } catch (error) {
            console.error("Error fetching data:", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchapproverequestalldata();
    }, [refreshKey]);


    const handleFiltersState = async (list, emplist) => {
        //console.log(list);
        //console.log(emplist);
        const subComp = list.subCompany.flatMap(desig => desig.scCode).join(',');
        const desig = list.designation.flatMap(desig => desig.dCode).join(',');
        const dep = list.department.flatMap(desig => desig.dCode).join(',');
        const subDep = list.subDepartment.flatMap(desig => desig.deptid).join(',');
        const grd = list.grade.flatMap(desig => desig.lCode).join(',');
        const lvl = list.level.flatMap(desig => desig.lCode).join(',');
        const brch = list.branch.flatMap(desig => desig.bCode).join(',');
        const subBrch = list.subBranch.flatMap(desig => desig.bid).join(',');
        const empSts = list.employestatus.flatMap(desig => desig.wsCode).join(',');
        const empTyp = list.employetype.flatMap(desig => desig.tCode).join(',');




        const baseUrl = `${config.apiBaseUrl}${config.endpoints.GetDataForBulkApproval}`;
        const params = new URLSearchParams({
            subCompanyCode: subComp,
            designationCode: desig,
            departmentCode: dep,
            subDepartmentCode: subDep,
            gradeCode: grd,
            levelCode: lvl,
            branchCode: brch,
            subBranchCode: subBrch,
            empStatus: empSts,
            empType: empTyp,
            employeeCode: emplist,
            empName: '',
            actionUser: globalValue,
            status: status,
            frmdate: fromDate,
            toDate: toDate,
            moduleID: "2",
            flowId: flowID,
            datatype: dataType,
            flag: ''


        });


        const url = `${baseUrl}?${params.toString()}`;
        // console.log("API URL:", url);

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const responseData = await response.json();
            if (!Array.isArray(responseData)) {
                console.warn("Invalid data format received");
                setTableData([]);

                return;
            }
            //console.log(responseData);
            const sortedData = [...responseData].sort((a, b) => {
                const extractDate = (value) => {
                    const datePart = value?.split(' ')[0]; // Gets "06/09/2025" from "06/09/2025 [Second Half]"
                    return new Date(datePart);
                };

                const dateA = extractDate(a["Request Date"]);
                const dateB = extractDate(b["Request Date"]);

                return dateB - dateA; // Descending
            });


            setTableData(sortedData); // ✅ Set data

            setLoading(false);

        } catch (error) {
            console.error("Error fetching data:", error);
            setLoading(false);
        }

    }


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

    const optionsStatus = approvalStatus.map(status => ({
        value: status.sCode,
        label: status.sname,
    }));

    const handleStatusChange = (selectedOptions) => {
        // Convert selected options to a comma-separated string of values
        const selectedValues = selectedOptions.map(option => option.value).join(',');
        setStatusType(selectedValues);
    };

    useEffect(() => {


        const fetchRequestTypeData = async () => {
            const moduleID = 2;
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetRequestTypeByModuleID}/${moduleID}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }

                const data = await response.json();
                //console.log("API Response:", data); // Debugging

                // ✅ Store the fetched data in state
                if (Array.isArray(data)) {
                    setlstRequestType(data);
                } else {
                    console.warn("Unexpected response format, expected an array");
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchRequestTypeData();
    }, []);

    const handleRemarksChange = (id, value) => {
        setRemarks((prev) => ({
            ...prev,
            [id]: value
        }));
    };


    useEffect(() => {
        const getColumns = () => {
            if (flowID === "4") {
                return [
                    { id: "employeeCode", name: <div>Employee <br />Code</div>, selector: (row) => `${row.Employee} [${row["Employee Code"]}]`, sortable: true, wrap: true },
                    { id: "department", name: "Department", selector: (row) => row.Department, sortable: true, wrap: true },
                    { id: "designation", name: "Designation", selector: (row) => row.Designation, sortable: true, wrap: true },
                    { id: "requestDate", name: <div>Request <br />Date</div>, selector: (row) => row["Request Date"], sortable: true, wrap: true },
                    {
                        id: "approvedDate",
                        name: <div>Approved <br />Date</div>,
                        selector: (row) => typeof row["Approved Date"] === "object" ? "-" : row["Approved Date"],
                        sortable: true,
                        wrap: true,
                    },
                    {
                        id: "checkInOut",
                        name: <div>Check- <br />in/out</div>,
                        selector: (row) => typeof row["Check-in/out"] === "object" ? "-" : row["Check-in/out"],
                        sortable: true,
                        wrap: true,
                    },
                    { id: "reqInOut", name: <div>Req-in<br />/out</div>, selector: (row) => row["Req-in/out"], sortable: true, wrap: true, },
                    { id: "requestType", name: <div>Request<br />Type</div>, selector: (row) => row["Request Type"], sortable: true, wrap: true, },
                    { id: "requestMode", name: <div>Request<br />Mode</div>, selector: (row) => row["Request Mode"], sortable: true, wrap: true, },
                    { id: "reason", name: "Reason", selector: (row) => row.Reason, sortable: true },
                    {

                        name: <div>View <br />Action</div>,
                        cell: (row) => (
                            <button
                                className="btn btn-outline-secondary"
                                style={{ border: "none", background: "transparent" }}
                                onClick={() => handleFlowHistory(row.RequestId, row.FlowId)}
                            >
                                <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                            </button>
                        ),
                        ignoreRowClick: true,
                        allowOverflow: true,
                        button: true,
                        wrap: true,
                    },
                    {
                        id: "pendingOn",
                        name: <div>Pending <br />On</div>,
                        selector: (row) => typeof row["Pending On"] === "object" ? "-" : row["Pending On"],
                        sortable: true,
                        wrap: true,
                    },
                    {

                        name: "Remarks",
                        selector: (row) => row.Remarks,
                        cell: (row) =>
                            status === "0" ? (
                                <input
                                    type="text"
                                    placeholder="Remarks max(200 characters)"
                                    onChange={(e) => handleRemarksChange(row.id, e.target.value)}
                                    className="form-control"
                                    style={{ width: "100%" }}
                                />
                            ) : (
                                row.Remarks || "-"
                            ),
                        sortable: true,
                        wrap: true,
                    }
                ];
            }


            if (flowID === "1") {
                return [
                    { id: "nameCode", name: <div>Name <br />[Code]</div>, selector: (row) => row["Name [Code]"], sortable: true, wrap: true },
                    { id: "department", name: "Department", selector: (row) => row.Department, sortable: true, wrap: true },
                    { id: "designation", name: "Designation", selector: (row) => row.Designation, sortable: true, wrap: true },
                    { id: "leaveCode", name: <div>Leave <br />Code</div>, selector: (row) => row["Leave Code"], sortable: true, wrap: true },
                    { id: "noOfLeave", name: <div>No of <br />Leave</div>, selector: (row) => row["No of Leave"], sortable: true, wrap: true },
                    { id: "fromDate", name: <div>From<br />Date</div>, selector: (row) => typeof row["From Date"] === "object" ? "" : row["From Date"], sortable: true, wrap: true },
                    { id: "toDate", name: <div>To<br />Date</div>, selector: (row) => typeof row["To Date"] === "object" ? "" : row["To Date"], sortable: true, wrap: true },
                    { id: "requestDate", name: <div>Request<br />Date</div>, selector: (row) => typeof row["Request Date"] === "object" ? "" : row["Request Date"], sortable: true, wrap: true },
                    { id: "approvedDate", name: <div>Approved<br />Date</div>, selector: (row) => typeof row["Approved Date"] === "object" ? "" : row["Approved Date"], sortable: true, wrap: true },
                    { id: "type", name: "Type", selector: (row) => row.Type, sortable: true, wrap: true },
                    { id: "status", name: "Status", selector: (row) => row.Status, sortable: true, wrap: true },
                    { id: "reason", name: "Reason", selector: (row) => row.Reason, sortable: true, wrap: true },
                    {

                        name: <di>View<br />Action</di>,
                        cell: (row) => (
                            <button
                                className="btn btn-outline-secondary"
                                style={{ border: "none", background: "transparent" }}
                                onClick={() => handleFlowHistory(row.RequestId, row.FlowId)}
                            >
                                <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                            </button>
                        ),
                        ignoreRowClick: true,
                        allowOverflow: true,
                        button: true,
                    },
                    { id: "pendingOn", name: <div>Pending<br />On</div>, selector: (row) => typeof row["Pending On"] === "object" ? "" : row["Pending On"], sortable: true, wrap: true },
                    {

                        name: "Remark",
                        selector: (row) => row.Remark,
                        cell: (row) =>
                            status === "0" ? (
                                <input
                                    type="text"
                                    placeholder="Remarks max(200 characters)"
                                    onChange={(e) => handleRemarksChange(row.id, e.target.value)}
                                    className="form-control"
                                    style={{ width: "100%" }}
                                />
                            ) : (
                                row.Remark || "-"
                            ),
                        sortable: true
                    },
                    {

                        name: "Attachment",
                        selector: (row) => {
                            if (typeof row.Attachment === "object" && Object.keys(row.Attachment).length === 0) {
                                return "-";
                            }
                            if (typeof row.Attachment === "string" && row.Attachment.trim() !== "" && row.Attachment !== "NULL") {
                                return (
                                    <a
                                        className="dt_link FColor"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            downloadFile(row.Attachment);
                                        }}
                                    >
                                        Download
                                    </a>
                                );
                            }
                            return "-";
                        },
                        sortable: true
                    }
                ];
            }


            if (flowID === "2") {
                return [
                    { id: "employeeCode", name: <div>Employee <br />Code</div>, selector: (row) => `${row.Name} [${row["Employee Code"]}]`, sortable: true, wrap: true },
                    { id: "department", name: "Department", selector: (row) => row.Department, sortable: true, wrap: true },
                    { id: "designation", name: "Designation", selector: (row) => row.Designation, sortable: true, wrap: true },
                    { id: "requestDate", name: "Request Date", selector: (row) => typeof row["Request Date"] === "object" ? "" : row["Request Date"], sortable: true, wrap: true },
                    { id: "approvedDate", name: "Approved Date", selector: (row) => typeof row["Approved Date"] === "object" ? "" : row["Approved Date"], sortable: true, wrap: true },
                    { id: "checkInOut", name: "Check-in/out", selector: (row) => typeof row["Check-in/out"] === "object" ? "" : row["Check-in/out"], sortable: true, wrap: true },
                    { id: "reqInOut", name: "Req-in/out", selector: (row) => typeof row["Req-in/out"] === "object" ? "" : row["Req-in/out"], sortable: true, wrap: true },
                    { id: "requestType", name: "Request Type", selector: (row) => typeof row["Request Type"] === "object" ? "" : row["Request Type"], sortable: true, wrap: true },
                    { id: "requestMode", name: "Request Mode", selector: (row) => typeof row["Request Mode"] === "object" ? "" : row["Request Mode"], sortable: true, wrap: true },
                    { id: "reason", name: "Reason", selector: (row) => row.Reason, sortable: true, wrap: true },
                    {

                        name: "View Action",
                        cell: (row) => (
                            <button
                                className="btn btn-outline-secondary"
                                style={{ border: "none", background: "transparent" }}
                                onClick={() => handleFlowHistory(row.RequestId, row.FlowId)}
                            >
                                <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                            </button>
                        ),
                        ignoreRowClick: true,
                        allowOverflow: true,
                        button: true,
                    },
                    { id: "pendingOn", name: "Pending On", selector: (row) => typeof row["Pending On"] === "object" ? "" : row["Pending On"], sortable: true },
                    {

                        name: "Remarks",
                        selector: (row) => row.Remarks,
                        cell: (row) =>
                            status === "0" ? (
                                <input
                                    type="text"
                                    placeholder="Remarks max(200 characters)"
                                    onChange={(e) => handleRemarksChange(row.id, e.target.value)}
                                    className="form-control"
                                    style={{ width: "100%" }}
                                />
                            ) : (
                                row.remarks || "-"
                            ),
                        sortable: true
                    }
                ];
            }


            if (flowID === "19") {
                return [
                    { id: "employeeCode", name: <div>Employee <br />Code</div>, selector: (row) => `${row.Name} [${row["Employee Code"]}]`, sortable: true, wrap: true },
                    { id: "department", name: "Department", selector: (row) => row.Department, sortable: true, wrap: true },
                    { id: "designation", name: "Designation", selector: (row) => row.Designation, sortable: true, wrap: true },
                    { id: "requestDate", name: "Request Date", selector: (row) => typeof row["Request Date"] === "object" ? "" : row["Request Date"], sortable: true, wrap: true },
                    { id: "approvedDate", name: "Approved Date", selector: (row) => typeof row["Approved Date"] === "object" ? "" : row["Approved Date"], sortable: true, wrap: true },
                    { id: "attendanceDate", name: "Attendance Date", selector: (row) => typeof row["Attendance Date"] === "object" ? "" : row["Attendance Date"], sortable: true, wrap: true },
                    { id: "checkInOut", name: "Check-in/out", selector: (row) => typeof row["Check-in/out"] === "object" ? "" : row["Check-in/out"], sortable: true, wrap: true },
                    { id: "workSchedule", name: "Work Schedule", selector: (row) => typeof row["Work Schedule"] === "object" ? "" : row["Work Schedule"], sortable: true, wrap: true },
                    { id: "shift", name: "Shift", selector: (row) => typeof row["Shift"] === "object" ? "" : row["Shift"], sortable: true, wrap: true },
                    { id: "benefitHours", name: "Benefit Hours", selector: (row) => typeof row["Benefit Hours"] === "object" ? "" : row["Benefit Hours"], sortable: true, wrap: true },
                    { id: "remarks", name: "Remarks", selector: (row) => row.Remarks, sortable: true, wrap: true },
                    {

                        name: "View Action",
                        cell: (row) => (
                            <button
                                className="btn btn-outline-secondary"
                                style={{ border: "none", background: "transparent" }}
                                onClick={() => handleFlowHistory(row.RequestId, row.FlowId)}
                            >
                                <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                            </button>
                        ),
                        ignoreRowClick: true,
                        allowOverflow: true,
                        button: true,
                    },
                    {

                        name: "Remarks",
                        selector: (row) => row.Remarks,
                        cell: (row) =>
                            status === "0" ? (
                                <input
                                    type="text"
                                    placeholder="Remarks max(200 characters)"
                                    onChange={(e) => handleRemarksChange(row.id, e.target.value)}
                                    className="form-control"
                                    style={{ width: "100%" }}
                                />
                            ) : (
                                row.remarks || "-"
                            ),
                        sortable: true
                    },
                    { id: "pendingOn", name: "Pending On", selector: (row) => typeof row["Pending On"] === "object" ? "" : row["Pending On"], sortable: true, wrap: true },
                ];
            }


            if (flowID === "69") {
                return [
                    { id: "employeeCode", name: <div>Employee <br />Code</div>, selector: (row) => `${row.Name} [${row["Employee Code"]}]`, sortable: true, wrap: true },
                    { id: "department", name: "Department", selector: (row) => row.Department, sortable: true, wrap: true },
                    { id: "designation", name: "Designation", selector: (row) => row.Designation, sortable: true, wrap: true },
                    { id: "requestDate", name: "Request Date", selector: (row) => typeof row["Request Date"] === "object" ? "" : row["Request Date"], sortable: true, wrap: true },
                    { id: "attendanceDate", name: "Attendance Date", selector: (row) => typeof row["Attendance Date"] === "object" ? "" : row["Attendance Date"], sortable: true, wrap: true },
                    { id: "checkInOut", name: "Check-in/out", selector: (row) => typeof row["Check-in/out"] === "object" ? "" : row["Check-in/out"], sortable: true, wrap: true },
                    { id: "workSchedule", name: "Work Schedule", selector: (row) => typeof row["Work Schedule"] === "object" ? "" : row["Work Schedule"], sortable: true, wrap: true },
                    { id: "shift", name: "Shift", selector: (row) => typeof row["Shift"] === "object" ? "" : row["Shift"], sortable: true, wrap: true },
                    { id: "benefitHours", name: "Benefit Hours", selector: (row) => typeof row["Benefit Hours"] === "object" ? "" : row["Benefit Hours"], sortable: true, wrap: true },
                    { id: "remarks", name: "Remarks", selector: (row) => row.Remarks, sortable: true, wrap: true },
                    {

                        name: "View Action",
                        cell: (row) => (
                            <button
                                className="btn btn-outline-secondary"
                                style={{ border: "none", background: "transparent" }}
                                onClick={() => handleFlowHistory(row.RequestId, row.FlowId)}
                            >
                                <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                            </button>
                        ),
                        ignoreRowClick: true,
                        allowOverflow: true,
                        button: true,
                    },
                    {

                        name: "Remarks",
                        selector: (row) => row.Remarks,
                        cell: (row) =>
                            status === "0" ? (
                                <input
                                    type="text"
                                    placeholder="Remarks max(200 characters)"
                                    onChange={(e) => handleRemarksChange(row.id, e.target.value)}
                                    className="form-control"
                                    style={{ width: "100%" }}
                                />
                            ) : (
                                row.remarks || "-"
                            ),
                        sortable: true
                    },
                    { id: "pendingOn", name: "Pending On", selector: (row) => typeof row["Pending On"] === "object" ? "" : row["Pending On"], sortable: true, wrap: true },
                ];
            }

        };


        // Set the columns based on odType
        setColumns(getColumns());
    }, [updateColumnsTrigger]);



    const downloadFile = (fileUrl) => {
        if (!fileUrl) return;

        const link = document.createElement("a");
        link.href = fileUrl;
        link.setAttribute("download", "attachment"); // Change filename if needed
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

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

    const nameSet = new Set();

    /*const nameOptions = tableData.reduce((acc, item) => {
        const name = item["Name [Code]"] ;
        if (name && !nameSet.has(name)) {
            nameSet.add(name);
            acc.push({ value: name, label: name });
        }
        return acc;
    }, []);




    // Filter table data based on search text
    const filteredData1 = tableData.filter((item) =>
        Object.values(item).some(
            (val) =>
                val &&
                val.toString().toLowerCase().includes(searchText.toLowerCase())
        )
    );

    const filteredData = tableData.filter((item) => {
        const name = item["Name [Code]"] || item["Employee Code"];
        return (
            selectedNames.length === 0 ||
            selectedNames.some(selected => selected.value === name)
        );
    });*/





    // Handle dropdown selection change
    const handleAprrovalStatusChange = (event) => {
        setStatusType(event.target.value); // Update selected value
        //console.log("Selected Status:", event.target.value);
    };
    const handleSelect = (value) => {

        //console.log("Selected Value:", value); // Logs the selected value
        if (value === "On Duty") {
            // Redirect to the On Duty page
            navigate("/AllRequestOnDuty");  // Redirect to the new path
        }
        else if (value === "Leave Request") {
            navigate("/AllRequestLeave");
        }
        else {
            navigate("/AllRequestAttendanceCorrection");
        }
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



    const handleFlowHistory = async (requestid, flowmasterid) => {

        setShowHistoryModal(true);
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

    const customStyles = {
        headCells: {
            style: {
                fontWeight: "bold", // Bold font
                fontSize: "12px", // Readable header size
                color: "#333", // Darker text for contrast
                //backgroundColor: "#f8f9fa", // Light background for headers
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




    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);

    const filteredData = useMemo(() => {
        return tableData.filter(row =>
            columns.every(col => {
                const filterValue = columnFilters[col.id];
                if (!filterValue) return true;
                const rowValue = col.selector ? col.selector(row) : '';
                return rowValue?.toString().toLowerCase().includes(filterValue.toLowerCase());
            })
        );
    }, [tableData, columnFilters, columns]);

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

    const handleGo = async (e) => {
        e.preventDefault(); // Prevent default action
        setUpdateColumnsTrigger((prev) => !prev);
        setLoading(true);
        setTableData([]);
        fetchapproverequestalldata();

    };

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
        fetchapproverequestalldata({ employeeCode: clearedEmpSearch });
    };

    const exportToCSV = () => {
        const exportData = selectedRows.length > 0 ? selectedRows : filteredData;

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "AllRequest");
        XLSX.writeFile(wb, "AllRequest.xlsx");
    };



    const generateXMLData = (flowId) => {
        let xmlData = "";
        //console.log(selectedRows);
        switch (flowId) {
            case 1: // Leave Approval
                xmlData = `<NewDataSet>${selectedRows
                    .map(row => `<Table1><REQUESTID>${row.RequestId}</REQUESTID><FLOWID>${flowId}</FLOWID><Remarks>${remarks[row.RequestId] || ""}</Remarks></Table1>`)
                    .join('')}</NewDataSet>`;
                break;
            case 4: // OD Approval
                xmlData = `<NewDataSet>${selectedRows
                    .map(row => `<Table1><REQUESTID>${row.RequestId}</REQUESTID><FLOWID>${flowId}</FLOWID><Remarks>${remarks[row.RequestId] || ""}</Remarks></Table1>`)
                    .join('')}</NewDataSet>`;
                break;
            case 69: // Short Leave Approval
                xmlData = `<NewDataSet>${selectedRows
                    .map(row => `<Table1><REQUESTID>${row.RequestId}</REQUESTID><Remarks>${remarks[row.RequestId] || ""}</Remarks></Table1>`)
                    .join('')}</NewDataSet>`;
                break;

            case 19: // CO/OT Approval
                xmlData = `<NewDataSet>${selectedRows
                    .map(row => `<Table1><REQUESTID>${row.RequestId}</REQUESTID><Remarks>${remarks[row.RequestId] || ""}</Remarks></Table1>`)
                    .join('')}</NewDataSet>`;
                break;

            default:
                xmlData = `<NewDataSet>${selectedRows
                    .map(row => `<Table1><REQUESTID>${row.RequestId}</REQUESTID><FLOWID>${flowId}</FLOWID><Remarks>${remarks[row.RequestId] || ""}
                    </Remarks></Table1>`)
                    .join('')}</NewDataSet>`;
                break;
        }

        return xmlData.trim();
    };
    const location = useLocation();

    const executeProcedure = async (e, statusval) => {
        const startTime = Date.now();
        const strdate = new Date(startTime);
        strdate.setHours(strdate.getHours() + 5);  // Add 5 hours
        strdate.setMinutes(strdate.getMinutes() + 30);  // Add 30 minutes
        const startdate = strdate.toISOString().slice(0, 19).replace('T', ' ');
        let logactionstatus = ""; let logremarks = "";

        //console.log(flowID);
        const xmlData = generateXMLData(flowID);
        if (!xmlData) {
            toast.error("No data selected.");
            return;
        }

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.ApproveRequestMasterApproval}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    "xmldata": xmlData,
                    "rtype": statusval,
                    "user": globalValue
                })
            });

            const data = await response.json(); // Parse JSON response
            //console.log("Response:", data);

            if (response.ok) {
                toast.success(data.results || "Approved successfully");
                setRefreshKey((prev) => prev + 1); // 👈 Triggers useEffect to reload data
                logremarks = "Approved successfully";
                logactionstatus = "Success";
            } else {
                toast.error("Error: " + (data.message || "Failed to approve data"));
                logremarks = "Failed to approve data";
                logactionstatus = "Failed";
            }
            setToggleCleared(!toggleCleared);

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
            logremarks = "Execption,Failed to approve data";
            logactionstatus = "Failed";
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
        const requestData = {
            page_name: pageName,
            page_url: pageUrl,
            action_method: "ApproveRequestMasterApproval",
            action_status: logactionstatus,
            action_start: startdate,
            action_end: enddate,
            remarks: logremarks,
            created_by: globalValue,
        };

        console.log(requestData);
        logData(requestData);
        //logs tracking end
    };


    const handleApprove = () => executeProcedure(flowID, 1);
    const handleReject = () => executeProcedure(flowID, 2);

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
                            All Request
                        </h3>
                    </div>
                </div>
            </div> */}
            <div class="container-fluid-new topbar_margin">
                <div class="row mb-2">
                    <div class="d-flex justify-content-between w-100">
                        <div>
                            <h4 class="text-primary text_color mb-3" style={{ textDecoration: "underline" }}>All Request </h4>
                        </div>

                        <div>
                            <FilterMenu handleFiltersState={handleFiltersState} />
                        </div>


                    </div>
                </div>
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


                                <Select
                                    isMulti
                                    value={optionsStatus.filter(option => status.split(',').includes(option.value))}
                                    onChange={handleStatusChange}
                                    options={optionsStatus}
                                    getOptionLabel={(e) => e.label}
                                    getOptionValue={(e) => e.value}
                                    placeholder="--Select Status--"
                                    styles={{
                                        container: (base) => ({
                                            ...base,
                                            width: '150px',
                                        }),
                                        indicatorsContainer: (base) => ({
                                            ...base,
                                            display: 'none',  // 👈 Hides dropdown indicator
                                        }),
                                    }}
                                />
                            </div>
                            <div class="col-sm-6">
                                <Form.Select
                                    value={flowID}
                                    onChange={(e) => {
                                        const selectedValue = e.target.value;
                                        const selectedText = e.target.options[e.target.selectedIndex].text;

                                        setRequestType(selectedValue);
                                        setRequestTypeText(selectedText);

                                        // Conditionally set dataType when flowID is 19
                                        if (parseInt(selectedValue) === 19) {
                                            let dataTypeValue = "";
                                            switch (selectedText) {
                                                case "Compensatory off":
                                                    dataTypeValue = "CO";
                                                    break;
                                                case "Overtime":
                                                    dataTypeValue = "OT";
                                                    break;
                                                default:
                                                    dataTypeValue = "";
                                                    break;
                                            }
                                            setDataType(dataTypeValue);
                                        }
                                    }}
                                >
                                    <option>--Select Request--</option>
                                    {lstRequestType.map((types) => (
                                        <option key={types.requestTypeId} value={types.requestTypeId}>
                                            {types.requestType}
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
                                <Button variant="primary" className="btn_color" onClick={handleGo}>Search</Button>
                            </div>
                        </form>
                    </div>
                    <div class="col-md-3 col-sm-12">
                        <div class="col-auto text-center" style={{ marginLeft: "38%" }}>
                            <div class="dropdown">
                                <Dropdown>
                                    <Dropdown.Toggle className="btn_color" variant="primary">Apply New</Dropdown.Toggle>
                                    <Dropdown.Menu>
                                        <Dropdown.Item onClick={() => handleSelect("On Duty")}>OD Request</Dropdown.Item>
                                        <Dropdown.Item onClick={() => handleSelect("Attendance Correction")}>Attendance Correction</Dropdown.Item>
                                        <Dropdown.Item onClick={() => handleSelect("Leave Request")}>Leave Request</Dropdown.Item>
                                    </Dropdown.Menu>
                                </Dropdown>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {/* Data Table */}
            <div className="container-fluid-new mt-4">
                {tableData.length > 0 && (

                    <div className="row mb-3">
                        <div className="col-md-12 d-flex justify-content-between">


                            <Button variant="link" className="text-danger" onClick={exportToCSV}>
                                Export to Excel
                            </Button>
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
                                                {columns.map((col) => (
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
                                                ))}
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
                            columns={columns}
                            data={currentPageData}  // Pass only the paginated data
                            pagination
                            paginationServer
                            paginationTotalRows={totalRows}  // Total number of rows for pagination
                            onChangePage={handleChangePage}
                            onChangeRowsPerPage={handleChangeRowsPerPage}
                            highlightOnHover
                            striped
                            responsive
                            //selectableRows={status === "0" || status === "1"}
                            selectableRows={["0", "1"].some(value => status.split(',').map(s => s.trim()).includes(value))}
                            onSelectedRowsChange={handleRowSelect}
                            clearSelectedRows={toggleCleared}
                            //fixedHeader
                            //fixedHeaderScrollHeight="auto"
                            //customStyles={customStyles}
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
                {tableData.length > 0 && (
                    <>

                        {status.split(',').some(s => s.trim() === "1" || s.trim() === "0") && (
                            <div className="form-footer mt-4 text-end">
                                {status.split(',').some(s => s.trim() === "0") && (
                                    <Button className="btn btn-primary me-2 btn_color" onClick={(e) => handleApprove(e, 1)}>
                                        Approve
                                    </Button>
                                )}
                                <Button className="btn btn-secondary btn_color" onClick={(e) => handleReject(e, 2)}>
                                    Reject
                                </Button>
                            </div>
                        )}
                    </>
                )}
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
                                    {items.slice(0, 4).map((item, index) => (
                                        <div className="timeline-step completed" key={index}>
                                            <div className="circle">{index + 1}</div>
                                            <div className="label">{item.name}</div>
                                        </div>
                                    ))}
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Remarks</label>
                                    <input type="text" className="form-control" placeholder="Enter remarks" value={cancelPopupRemarks} onChange={(e) => setCancelPopupRemarks(e.target.value)} />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary btn-color" onClick={closeModal}>
                                    Close
                                </button>
                                <button type="button" className="btn btn-primary btn-color" >Save changes</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Modal show={showHistoryModal} onHide={handleClose} size="xl" >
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

            <ToastContainer />

            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>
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

export default RequestAll;
