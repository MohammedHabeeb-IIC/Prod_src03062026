import React, { useState, useEffect, useRef, useMemo } from "react";
import * as XLSX from "xlsx"; // For Excel export
import DataTable from "react-data-table-component";
import config from "./config";
import axios from "axios";
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip, Modal } from "react-bootstrap";
import { useGlobal } from "./GlobalContext";
import { ToastContainer, toast } from "react-toastify";
import { useAuth } from "./AuthContext";
import Choices from "choices.js";
import 'choices.js/public/assets/styles/choices.min.css';
import { f } from "html2pdf.js";
import confirmToast from './confirmtoast';
import { logData } from "./logdata";
import { useLocation } from 'react-router-dom';
import FilterMenu from "./FilterMenu";

const AttendanceNotProcess = () => {
    const [formBasicData, setFormBasicData] = useState({
        subCompany: [],
        designation: [],
        grade: [],
        department: [],
        branch: [],
        level: [],
        subDepartment: [],
        subBranch: [],
        employetype: [],
        employestatus: [],
    });
    const [selectedEmpCode, setSelectedEmpCode] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [data, setData] = useState([]);
    const [monthid, setMonthID] = useState();
    const [yearid, setYearID] = useState();
    const [filteredData, setFilteredData] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [loading, setLoading] = useState(false);
    const [selectedRows, setSelectedRows] = useState([]);

    const [columns, setColumns] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [showModal, setShowModal] = useState(false);
    const [attendanceData1, setAttendanceData1] = useState([]);
    const [attendanceData2, setAttendanceData2] = useState([]);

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
    const location = useLocation();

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
    const [month, setMonth] = useState([]);
    const [year, setYear] = useState([]);
    const [toggleCleared, setToggleCleared] = useState(false);
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1; // Months are 0-indexed (0 = January)
    const currentYear = currentDate.getFullYear();
    const [formData, setFormData] = useState({
        startMonth: currentMonth,
        endYear: currentYear,
    });

    useEffect(() => {
        const fetchMonthYear = async () => {
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getSalutation}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }

                const data = await response.json();
                //console.log("API Response:", data); // Debugging

                // Since the response is an array, access the first item
                if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0].fltMonth)) {
                    setMonth(data[0].fltMonth);
                } else {
                    throw new Error("Invalid data format: 'empapprstatus' is missing or not an array");
                }

                if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0].fltYear)) {
                    setYear(data[0].fltYear);
                } else {
                    throw new Error("Invalid data format: 'empapprstatus' is missing or not an array");
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchMonthYear();
    }, []);

    useEffect(() => {
        LoadData(formBasicData, employeeSearch);
    }, []);

    const handleFiltersState = async (list, emplist) => {
        LoadData(list, emplist);

    }

    const handleGo = async () => {
        LoadData(formBasicData, employeeSearch);

    }

    //Multiple search
    const handleMultipleSearch = () => {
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

        LoadData(selectedFilters); // Pass filters directly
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

        const value = employeeSearch;
        const endsWithComma = value.trim().endsWith(",");
        let values = value.split(",").map(v => v.trim()).filter(Boolean);

        // If input ends with comma, user already finished last entry → append new
        if (endsWithComma) {
            values.push(empCode);
        } else {
            // User is typing → replace last term
            values[values.length - 1] = empCode;
        }

        // Ensure uniqueness
        const uniqueList = [...new Set(values)];

        const updatedText = uniqueList.join(", ") + ", ";

        setEmployeeSearch(updatedText);
        setShowEmpSuggestions(false);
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
                console.log("subDepts", subDepts);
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
            console.log("Fetched SubDept:", data);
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
                console.log("subbranch", subDepts);
                allSubBranch = [...allSubBranch, ...subDepts];
            } catch (err) {
                console.error(`Error fetching subdepartments for ${code}:`, err);
            }
        }
        console.log(allSubBranch);

        setoptSubBranch(allSubBranch);
    };

    const fetchsubBranch = async (branchID) => {
        try {

            const subBranchRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getSubBranchData}/${branchID}`);

            const data = await subBranchRes.json();
            console.log("Fetched SubBranch:", data);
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
        LoadData({ employeeCode: clearedEmpSearch });
    };

    // Function to handle row selection
    const handleSelectedRowsChange = ({ selectedRows }) => {
        setSelectedRows(selectedRows);
    };

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prevState) => ({
            ...prevState,
            [name]: value, // Update only the changed field
        }));
    };

    const getLastDayOfMonth = (month, year) => {
        let lastDay;

        if ([1, 3, 5, 7, 8, 10, 12].includes(month)) {
            lastDay = 31;
        } else if ([4, 6, 9, 11].includes(month)) {
            lastDay = 30;
        } else if (month === 2) {
            // Check for leap year
            lastDay = (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) ? 29 : 28;
        } else {
            lastDay = "Invalid Month";
        }

        return lastDay;
    };

    const extractBracketContent = (reactElement) => {
        if (typeof reactElement === "object" && reactElement.props && reactElement.props.children) {
            const textContent = reactElement.props.children; // Extract text from React element
            const match = textContent.match(/\[(.*?)\]/);
            return match ? match[1] : "";
        }
        return "";
    };

    const formatJsonWithoutQuotes = (jsonData) => {
        let jsonString = JSON.stringify(jsonData, null, 2);
        return jsonString.replace(/"([^"]+)":/g, '$1:'); // Removes quotes from keys
    };

    const host = window.location.hostname;
    const processData = async () => {

        const startTime = Date.now();
        const strdate = new Date(startTime);
        strdate.setHours(strdate.getHours() + 5);  // Add 5 hours
        strdate.setMinutes(strdate.getMinutes() + 30);  // Add 30 minutes
        const startdate = strdate.toISOString().slice(0, 19).replace('T', ' ');
        let logactionstatus = ""; let logremarks = "";

        try {
            setIsProcessing(true);
            const codes = selectedRows.map((employee) => employee.EMP_CODE).join(',');
            const requestData = {
                subCompanyCode: '',
                departmentCode: '',
                subDepartmentCode: '',
                gradeCode: '',
                designationCode: '',
                levelCode: '',
                employeeCode: codes,
                empName: '',
                month: parseInt(formData.startMonth),
                year: parseInt(formData.endYear),
                branchCode: '',
                subBranchCode: '',
                actionuser: globalValue
            };


            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertProcessAttendance}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const result = await response.json();
                const code = result[0].RESULT;
                if (code === "1") {

                    toast.success("Data submitted successfully!");
                    LoadData(formBasicData, employeeSearch);
                    setIsProcessing(false);
                    logremarks = "Data submitted successfully.";
                    logactionstatus = "Success";
                }

            }
            else {
                toast.error("Failed to submit form");
                logremarks = "Failed to submit form";
                logactionstatus = "Failed";
            }

        }
        catch (error) {
            toast.error("An error occurred while submitting the request.");
            logremarks = "An error occurred to submit form";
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
        // Fetch IP Address asynchronously
        const ipAddress = await getIpAddress();
        console.log("IP address", ipAddress);

        const requestData = {
            page_name: pageName,
            page_url: pageUrl,
            sys_name: window.location.hostname,
            action_method: "InsertProcessAttendance",
            action_status: logactionstatus,
            action_start: startdate,
            action_end: enddate,
            remarks: logremarks,
            created_by: globalValue,
            //ipaddress:"",
        };

        console.log(requestData);
        logData(requestData);
        //logs tracking end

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

    const handleProcess = async () => {
        if (!selectedRows || selectedRows.length === 0) {
            toast.warn("Please select at least one row.");
            return;
        } else {
            confirmToast("Are you sure you want to save?", () => {
                processData();
                setToggleCleared(prev => !prev);
            });
        }
    }

    const handleClose = () => setShowModal(false);


    // Fetch Data from API
    useEffect(() => {
        //  LoadData();

    }, []); // Add dependencies if these might change

    const extractValue = (text) => {
        const match = text.match(/\[(.*?)\]/);
        return match ? match[1] : "";
    };

    const handleHistory = async (empcodes) => {

        setShowModal(true);
        const empCode = empcodes;
        const month = formData.startMonth;
        const year = formData.endYear;
        const response = await axios.get(
            `${config.apiBaseUrl}${config.endpoints.GetAttendanceProcessTotalWorkingHours}/${empCode}/${month}/${year}`
        );
        //console.log(response.data);
        
        setAttendanceData1(response.data);
        const response1 = await axios.get(
            `${config.apiBaseUrl}${config.endpoints.GetAttendanceProcessEmpInOutDetails}/${empCode}`,
            {
                params: {
                    MM: month,
                    YY: year,
                    ATTDATE: ''
                }
            }
        );
        setAttendanceData2(response1.data);
    
    };

    const LoadData = async (list, emplist) => {
        try {
            setLoading(true);
            const employeeID = globalValue;
            const ptype = "AN";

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
            const requestBody = {
                subCompanyCode: subComp,
                departmentCode: dep,
                subDepartmentCode: subDep,
                gradeCode: grd,
                designationCode: desig,
                levelCode: lvl,
                employeeCode: emplist,
                branchCode: brch,
                subBranchCode: subBrch,
                empName: '',
                month: parseInt(formData.startMonth),
                year: parseInt(formData.endYear),
                ptype: ptype,
                actionUser: employeeID,
                empStatus: empSts,
                empType: empTyp,
                pageNumber: 0,
                pageSize: 10000
            };


            const baseUrl = `${config.apiBaseUrl}${config.endpoints.GetAttendanceProcessUnProcess}`;
            const response = await fetch(baseUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });



            if (response.ok) {
                const responseData = await response.json();
                const modifiedData = responseData.map(row => ({
                    ...row,
                    EMPNAME: (
                        <a
                            href="#"
                            onClick={(e) => {
                                e.preventDefault();
                                handleHistory(row.EMP_CODE);
                            }}
                            style={{
                                color: "blue",
                                textDecoration: "underline",
                                cursor: "pointer"
                            }}
                        >
                            {`${row.EMPNAME} [${row.EMP_CODE}]`}

                        </a>
                    )
                }));

                setData(modifiedData);
                setFilteredData(modifiedData);

                if (responseData.length > 0) {
                    const generatedColumns = Object.keys(responseData[0])
                        .filter(key => key !== "ALL" && key !== "EMP_CODE" && key !== "ATTPSTATUS")
                        .map(key => ({
                            name: key,
                            selector: row => row[key],
                            sortable: true
                        }));

                    setColumns(generatedColumns);
                }
            }

        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const [columnFilters, setColumnFilters] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);

    const filteredDatas = useMemo(() => {
        return filteredData.filter(row =>
            columns.every(col => {
                const filterValue = columnFilters[col.id];
                if (!filterValue) return true;
                const rowValue = col.selector ? col.selector(row) : '';
                return rowValue?.toString().toLowerCase().includes(filterValue.toLowerCase());
            })
        );
    }, [filteredData, columns]);

    useEffect(() => {
        // Update the total rows when filtered data changes
        setTotalRows(filteredDatas.length);
    }, [filteredDatas]);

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
    const currentPageData = filteredDatas.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );

    const modalcolumns2 = [
        { name: "Date", selector: row => row.attendanceDate, sortable: true },
        { name: "Time In", selector: row => row.inTime, sortable: true },
        { name: "Time Out", selector: row => row.outTime, sortable: true },
        { name: "Working Hours", selector: row => row.workingHour, sortable: true },
        { name: "Shift", selector: row => row.shift, sortable: true },
        { name: "Shift Start Time", selector: row => row.shiftStartTime, sortable: true },
        { name: "Shift End Time", selector: row => row.shiftEndTime, sortable: true },
        { name: "Work Schedule", selector: row => row.workSchedule, sortable: true },
        { name: "1st Half", selector: row => row.firstHalf, sortable: true },
        { name: "2nd Half", selector: row => row.secondHalf, sortable: true },
        { name: "Status", selector: row => row.status, sortable: true },
    ];

    const modalcolumns1 = [
        { name: "Present days", selector: row => row.presentDays },
        { name: "Leaves availed", selector: row => row.leave },
        { name: "Weekly off", selector: row => row.weekOff },
        { name: "Holidays", selector: row => row.holidays },
        { name: "Absent", selector: row => row.absent },
        { name: "Paid days", selector: row => row.paidDays },
        { name: "Total working hours", selector: row => row.workingHours },

    ];

    // Export to CSV function
    const exportToCSV = () => {
        const exportData = selectedRows.length > 0 ? selectedRows : filteredData;

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Employees");
        XLSX.writeFile(wb, "Employees.xlsx");
    };

    // Custom styles for making the headers bold
    const customStyles = {
        headCells: {
            style: {
                fontWeight: "bold",
                fontSize: "16px",
                color: "#333",
                wordBreak: "break-word",
            },
        },
        cells: {
            style: {
                whiteSpace: "normal",
                wordBreak: "break-word",
            },
        },
    };

    const customTableStyles = {
        table: {
            style: {
                width: "100%", // Ensures full width
                minWidth: "800px", // Ensures the table doesn't get too narrow
            },
        },
        headRow: {
            style: {
                fontSize: "12px",
                fontWeight: "bold",
                backgroundColor: "#f8f9fa",
            },
        },
        rows: {
            style: {
                fontSize: "12px",
                padding: "12px",
            },
        },
    };


    // Handle Search Input
    const handleSearch = (event) => {
        const value = event.target.value.toLowerCase();
        setSearchText(value);

        // Filter Data
        const filtered = data.filter((row) =>
            Object.values(row).some((field) =>
                field?.toString().toLowerCase().includes(value)
            )
        );
        setFilteredData(filtered);
    };



    const [expandedRows, setExpandedRows] = useState([]);


    const toggleRow = (rowIndex) => {
        setExpandedRows((prev) =>
            prev.includes(rowIndex)
                ? prev.filter((i) => i !== rowIndex)
                : [...prev, rowIndex]
        );
    };

    const ExpandedComponent = ({ data }) => {



        const [attendance, setAttendance] = useState([]);
        const { globalValue } = useGlobal(); // if you use context

        const convertDate = (inputDate) => {
            const [day, month, year] = inputDate.split("/");
            return `${year}-${month}-${day}`;
        };

        const date = convertDate(data.attendanceDate);

        useEffect(() => {
            const fetchAttendance = async () => {
                try {
                    const actionUser = selectedEmpCode;
                    const month = formData?.startMonth || "1";
                    const year = formData?.endYear || "2025";

                    const response = await axios.get(
                        `${config.apiBaseUrl}${config.endpoints.GetEMPATTENDANCEMONTHLYDETAILS}/${actionUser}/${month}/${year}/${date}`
                    );
                    //console.log("Expanded data fetch:", response.data);
                    setAttendance(response.data || []);
                } catch (error) {
                    console.error("Error fetching attendance data:", error);
                }
            };

            fetchAttendance();
        }, [date, globalValue, formData]);

        return (


            <div className="p-3">
                <table className="table table-bordered table-sm mb-0" >
                    <tbody>
                        <tr>
                            <td>
                                On Duty
                                <table className="table table-bordered table-sm " style={{ fontSize: 'small', textAlign: "center", width: "85%" }}>
                                    <thead className="table-light">
                                        <tr>
                                            <th>Date</th>
                                            <th>Time In</th>
                                            <th>Time Out</th>
                                            <th>OD type</th>
                                            <th>Description</th>
                                            <th>Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        {attendance[1] && attendance[1].length > 0 ? (
                                            attendance[1].map((row, idx) => (
                                                <tr key={idx}>
                                                    <td>{row.OD_DATE}</td>
                                                    <td>{row.OD_TIME_IN}</td>
                                                    <td>{row.OD_TIME_OUT}</td>
                                                    <td>{row.OD_TYPE}</td>
                                                    <td>{row.DESCRIPTION}</td>
                                                    <td>{row.REASON}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5">Record not found</td>
                                            </tr>
                                        )}

                                    </tbody>
                                </table>
                            </td>
                        </tr>
                        <tr>
                            <td>
                                Attendance Regularization
                                <table className="table table-bordered table-sm " style={{ fontSize: 'small', textAlign: "center", width: "85%" }}>
                                    <thead className="table-light">
                                        <tr>
                                            <th>Date</th>
                                            <th>Time In</th>
                                            <th>Time Out</th>
                                            <th>Description</th>
                                            <th>Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        {attendance[2] && attendance[2].length > 0 ? (
                                            attendance[2].map((row, idx) => (
                                                <tr key={idx}>
                                                    <td>{row.REGULARIZE_DATE}</td>
                                                    <td>{row.AR_TIME_IN}</td>
                                                    <td>{row.AR_TIME_OUT}</td>
                                                    <td>{row.DESCRIPTION}</td>
                                                    <td>{row.REASON}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5">Record not found</td>
                                            </tr>
                                        )}

                                    </tbody>
                                </table>
                            </td>
                        </tr>
                        <tr>
                            <td>
                                Leave
                                <table className="table table-bordered table-sm " style={{ fontSize: 'small', textAlign: "center", width: "85%" }}>
                                    <thead className="table-light">
                                        <tr>
                                            <th>From Date</th>
                                            <th>To Date</th>
                                            <th>Leave Code</th>
                                            <th>Description</th>
                                            <th>Reason</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        {attendance[0] && attendance[0].length > 0 ? (
                                            attendance[0].map((row, idx) => (
                                                <tr key={idx}>
                                                    <td>{row.FROM_DATE}</td>
                                                    <td>{row.TO_DATE}</td>
                                                    <td>{row.LEAVE_CODE}</td>
                                                    <td>{row.DESCRIPTION}</td>
                                                    <td>{row.REASON}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5">Record not found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </td>
                        </tr>
                        <tr>
                            <td>
                                Raw Punch
                                <table className="table table-bordered table-sm " style={{ fontSize: 'small', textAlign: "center", width: "85%" }}>
                                    <thead className="table-light">
                                        <tr>
                                            <th>Date</th>
                                            <th>Time</th>
                                            <th>Reason</th>
                                            <th>Location</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        {attendance[3] && attendance[3].length > 0 ? (
                                            attendance[3].map((row, idx) => (
                                                <tr key={idx}>
                                                    <td>{row.TRNDATE}</td>
                                                    <td>{row.TIME}</td>
                                                    <td>{row.REASON}</td>
                                                    <td>{row.LOCATION}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4">Record not found</td>
                                            </tr>
                                        )}

                                    </tbody>
                                </table>
                            </td>
                        </tr>
                    </tbody>
                </table>

            </div>
        );
    };

    return (
        <>
            {isProcessing && (
                <div className="page-overlay">
                    <div className="processing-box">
                        Processing...
                    </div>
                </div>
            )}
            {/* <div className=""> */}
            <div className="container-fluid-new topbar_margin" >
                <div className="row">
                    <div class="row mb-2">
                        <div class="d-flex justify-content-between w-100">
                            <div>
                                <h4 class="text-primary text_color mb-3" style={{ textDecoration: "underline" }}>Not Process</h4>
                            </div>

                            <div>
                                <FilterMenu handleFiltersState={handleFiltersState} />
                            </div>


                        </div>
                    </div>
                    <div className="col-md-8">

                        <form
                            className="row g-3 justify-content-center align-items-center"
                            onSubmit={handleSearch}
                        >
                            <div className="col-auto">
                                Month *</div>
                            <div className="col-auto">
                                <select
                                    className="form-control"
                                    style={{ width: "100px" }}
                                    name="startMonth"
                                    value={formData.startMonth}
                                    onChange={handleChange}
                                >
                                    {month.map((status) => (
                                        <option key={status.id} value={status.id}>
                                            {status.name}
                                        </option>
                                    ))}
                                </select>

                            </div>
                            <div className="col-auto">
                                Year *</div>
                            <div className="col-auto">
                                <select
                                    className="form-control"
                                    style={{ width: "100px" }}
                                    name="endYear"
                                    value={formData.endYear}
                                    onChange={handleChange}
                                >
                                    {year.map((status) => (
                                        <option key={status.id} value={status.id}>
                                            {status.name}
                                        </option>
                                    ))}
                                </select>

                            </div>
                            <div className="col-auto">
                                <button type="button" className="btn btn-primary btn_color" onClick={handleGo}>
                                    Search
                                </button>
                            </div>
                            <div className="col-auto">
                                <button type="button" className="btn btn-primary btn_color" onClick={handleProcess}>
                                    Process
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div >
            <div className="container-fluid-new mt-4">
                {/* Export Button */}
                <div className="d-flex justify-content-end mb-3">

                    <Button variant="success" style={{ marginLeft: '10px' }} onClick={exportToCSV}>Export to Excel</Button>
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
                        title="Not Process"
                        data={currentPageData}
                        columns={columns}
                        pagination
                        paginationServer
                        paginationTotalRows={totalRows}  // Total number of rows for pagination
                        onChangePage={handleChangePage}
                        onChangeRowsPerPage={handleChangeRowsPerPage}
                        highlightOnHover
                        selectableRows
                        onSelectedRowsChange={handleSelectedRowsChange}
                        selectableRowDisabled={row => row.ALL !== "Y"}
                        striped
                        responsive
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
                    />)}
            </div>


            {/* </div> */}
            <Modal show={showModal} onHide={handleClose} size="xl">
                <Modal.Header closeButton>
                    <Modal.Title>Attendance Details</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div style={{ width: "100%", marginBottom: "20px" }}>
                        <DataTable
                            columns={modalcolumns1}
                            data={attendanceData1}
                            highlightOnHover
                            striped
                            customStyles={customTableStyles}
                        />
                    </div>

                    <div style={{ width: "100%" }}>
                        <DataTable
                            columns={modalcolumns2}
                            data={attendanceData2}
                            pagination
                            highlightOnHover
                            striped
                            customStyles={customTableStyles}

                            expandableRows
                            expandableRowsComponent={ExpandedComponent}
                            expandableRowExpanded={(row) => expandedRows.includes(row.index)}
                            onRowClicked={(row) => toggleRow(row.index)}
                            expandOnRowClicked
                        />
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>
            {showPopup && (
                <div ref={popupRef} style={{ ...styles.popup, ...popupStyle }}>
                    <div className="row">
                        <div className="col-sm-12 mb-2">
                            <button className="btn me-2 btn_color" style={styles.btnColor} onClick={handleMultipleSearch}>Search</button>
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
            )}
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
export default AttendanceNotProcess;
