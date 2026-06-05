import React, { useState, useEffect, useRef } from "react";
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip, Modal, Dropdown, Row, Col } from "react-bootstrap";
import DataTable from "react-data-table-component";
import { useNavigate, Link, useLocation } from "react-router-dom";
import axios from "axios";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import * as XLSX from "xlsx";
import { ToastContainer, toast } from "react-toastify";
import { ArrowLeft } from "lucide-react";
import Choices from "choices.js";
import 'choices.js/public/assets/styles/choices.min.css';
import { logData } from "./logdata";


const ManageShiftView = () => {
    const [assignPeriod, setAssignPeriod] = useState("D");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [newShift, setNewShift] = useState("");
    const [isDefaultShift, setIsDefaultShift] = useState(true);
    const [shiftInOut, setShiftInOut] = useState("");
    const [isDefaultWeekOff, setIsDefaultWeekOff] = useState(false);
    const location = useLocation();

    const [loading, setLoading] = useState(false);
    const { globalValue, setGlobalValue } = useGlobal();
    const [selectedRows, setSelectedRows] = useState("");
    const [searchText, setSearchText] = useState("");

    const [tableData, setTableData] = useState([]);
    const [policyName, setPolicyName] = useState([]);
    const [policyid, setPolicyId] = useState("2");
    const [shiftName, setShiftName] = useState([]);
    const [shiftid, setShiftId] = useState("");
    const [shift, setShift] = useState("");
    const [status, setStatusType] = useState("");
    const [requestid, setRequestId] = useState(null);  // State to control content for modal   
    const [alertMessage, setAlertMessage] = useState("");
    const [weeks, setWeeks] = useState([]);
    const [weekOffs, setWeekOffs] = useState({});
    const navigate = useNavigate();
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const [showHistoryModal, setShowHistoryModal] = useState(false);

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

        fetchShiftEmployeeDetails(selectedFilters);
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
        fetchShiftEmployeeDetails({ employeeCode: clearedEmpSearch });
    };


    const handleSelectionChange = (weekNumber, day, value) => {
        setWeekOffs((prev) => {
            let newWeekOffs = { ...prev };

            // Update all weeks where the selected day appears
            weeks.forEach((week) => {
                newWeekOffs[`${week.weekNumber}_${day}`] = value;
            });

            return newWeekOffs;
        });
    };




    const getWeekendWeeks = () => {
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth();
        const firstDay = new Date(currentYear, currentMonth, 1);
        const lastDay = new Date(currentYear, currentMonth + 1, 0);

        let weeks = [];
        let weekCount = 1;
        let currentWeek = {};

        let startDate = new Date(firstDay);

        while (startDate <= lastDay) {
            let dayName = days[startDate.getDay()]; // Get day as "SUN", "MON", etc.

            if (!currentWeek.weekNumber) {
                currentWeek = { weekNumber: toRoman(weekCount) }; // Assign week number
            }

            currentWeek[dayName] = startDate.toDateString(); // Store date for each day

            if (startDate.getDay() === 6) { // End of the week (Saturday)
                weeks.push(currentWeek);
                weekCount++;
                currentWeek = {};
            }

            startDate.setDate(startDate.getDate() + 1);
        }

        //console.log(weeks);
        setWeeks(weeks); // Assuming React state
    };


    // Function to convert numbers to Roman numerals
    const toRoman = (num) => {
        const romanNumerals = [
            ["I", "IV", "V", "IX"],
            ["X", "XL", "L", "XC"],
            ["C", "CD", "D", "CM"],
            ["M"]
        ];

        let result = "";
        let digits = num.toString().split("").reverse();

        for (let i = 0; i < digits.length; i++) {
            let digit = parseInt(digits[i]);
            if (digit === 9) {
                result = romanNumerals[i][3] + result;
            } else if (digit >= 5) {
                result = romanNumerals[i][2] + romanNumerals[i][0].repeat(digit - 5) + result;
            } else if (digit === 4) {
                result = romanNumerals[i][1] + result;
            } else {
                result = romanNumerals[i][0].repeat(digit) + result;
            }
        }

        return result;
    };

    const getWeeklyOffValues = () => {
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]; // Days of the week
        let weeklyOffs = {};

        days.forEach((day) => {
            // ✅ Collect values for each day across all weeks
            let dayOffs = weeks.map((week) => {
                let key = `${week.weekNumber}_${day}`;
                //console.log(weekOffs[key]);
                return weekOffs.hasOwnProperty(key) ? weekOffs[key] : "N"; // ✅ Proper lookup
            });

            // ✅ Convert array to SQL-style string format
            weeklyOffs[`${day}`] = `${dayOffs.join(",")}`;
        });

        return weeklyOffs;
    };



    const handlePeriodChange = (e) => {
        setAssignPeriod(e.target.value);
        if (e.target.value === "P") {
            setToDate(""); // Hide "To Date" if "Permanent" is selected
        }
    };

    const handleShiftChange = (event, start, end, name) => {
        setShiftId(event.target.value);
        setShiftInOut("");
        setShift(name);
        if (start && end) {
            setShiftInOut(`Start Time: ${start}  End Time: ${end}`);
        } else {
            setShiftInOut("");
        }

    };



    const setInAndOutTimeForShift = (shift) => {
        //console.log("Selected Shift:", shift);
        // Logic to update In/Out Time based on shift (if needed)
    };
const host = window.location.hostname;
    const handleSubmit = async (e) => {
        e.preventDefault();
        const startTime = Date.now();
        const strdate = new Date(startTime);
        strdate.setHours(strdate.getHours() + 5);  // Add 5 hours
        strdate.setMinutes(strdate.getMinutes() + 30);  // Add 30 minutes
        const startdate = strdate.toISOString().slice(0, 19).replace('T', ' ');        
       let logactionstatus="";let logremarks="";


        if (shift !== "") {

            let shtID = assignPeriod === "D" ? "N" : "Y";
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.AssignShiftToEmployees}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        "employeeCode": selectedRows,
                        "fromDate": fromDate,
                        "toDate": toDate,
                        "shiftCode": shift,
                        "policyid": parseInt(policyid),
                        "actionUser": globalValue,
                        "defaultshift": shtID,
                    })
                });

                const data = await response.json(); // Parse JSON response
                //console.log("Response:", data);

                if (response.ok) {
                    toast.success(data.results || "Shift Assigned Successfully!");
                    setShiftName([]);
                    setShiftId("");
                    setShift("");
                    setAssignPeriod("D");
                    setFromDate("");
                    setToDate("");
                    setShiftInOut("");

                     logremarks="Shift Assigned Successfully";
                    logactionstatus="Success";

                } else {
                    toast.error("Error: " + (data.message || "Failed to approve data"));
                     logremarks="Failed to Assign data.";
               logactionstatus="Failed";
                }

            } catch (error) {
                toast.error("An error occurred while submitting the request.");
                console.error("Error:", error);
                logremarks="An error occurred,Failed to Assign data.";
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
                        action_method: "AssignShiftToEmployees",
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
        else {
            toast.error("Please select shift.");
        }

    };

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

    const fetchShiftEmployeeDetails = async (filters = {}) => {
        try {
            setLoading(true);
            setTableData([]);
            const cleanedEmployeeCodes = filters.employeeCode !== undefined
                ? filters.employeeCode
                : employeeSearch
                    .split(",")
                    .map(code => code.trim())
                    .filter(Boolean)
                    .join(",");
            const actionUser = globalValue;

            if (!policyid) {
                console.warn("Policy ID is missing");
                setLoading(false);
                return;
            }

            const baseUrl = `${config.apiBaseUrl}${config.endpoints.GetShiftEmployeesDetails}`;
            const params = new URLSearchParams({
                ...filters,
                employeeCode: cleanedEmployeeCodes,
                empName: '',
                actionUser: actionUser,
                policyid: policyid

            });

            const url = `${baseUrl}?${params.toString()}`;
            //console.log("API URL:", url);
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
            setTableData(responseData); // ✅ Set data

            setLoading(false);

        } catch (error) {
            console.error("Error fetching data:", error);
            setLoading(false);
        }

    };

    const fetchShiftType = async () => {
        try {

            const actionUser = globalValue;

            const url = `${config.apiBaseUrl}${config.endpoints.GetMappedShift}/${policyid}/${actionUser}`;
            //console.log("Fetching:", url); // Debugging step

            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const responseData = await response.json();
            if (!Array.isArray(responseData)) {
                console.warn("Invalid data format received");
                setShiftName([]);
                return;
            }

            setShiftName(responseData);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };


    useEffect(() => {
        const fetchPolicyName = async () => {
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetPolicyName}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }

                const data = await response.json();
                //console.log("API Response:", data); // Debugging


                if (Array.isArray(data) && data.length > 0) {
                    setPolicyName(data);
                } else {
                    throw new Error("No Data");
                    setPolicyName([]);
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchPolicyName();
        fetchShiftEmployeeDetails();
    }, []);

    const handleGo = async (e) => {
        e.preventDefault(); // Prevent default action
        fetchShiftEmployeeDetails();

    };

    const columns = [
        {
            name: "Name [Code]",
            selector: (row) => row.name ? row.name : "",
            sortable: true,

        },
        {
            name: "Department",
            selector: (row) => row.department ? row.department : "",
            sortable: true,

        },
        {
            name: "Designation",
            selector: (row) => row.designation ? row.designation : "",
            sortable: true,

        },
        {
            name: "Branch",
            selector: (row) => row.branch ? row.branch : "",
            sortable: true,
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

    const filteredData = tableData.filter((item) => {
        const name = item.name ? item.name.toLowerCase() : "";
        const department = item.department ? item.department.toLowerCase() : ""; // Ensure role is not undefined
        const designation = item.designation ? item.designation.toLowerCase() : "";
        const branch = item.branch ? item.branch.toLowerCase() : "";

        return (
            name.includes(searchText.toLowerCase())
            || department.includes(searchText.toLowerCase())
            || designation.includes(searchText.toLowerCase())
            || branch.includes(searchText.toLowerCase())

        );
    });


    const handleRowSelect = ({ selectedRows }) => {
        const selectedEmpCode = selectedRows.map(row => row.empCode); // Convert to an array
        const empCodeString = selectedEmpCode.join(','); // Convert array to comma-separated string
        setSelectedRows(empCodeString); // Store as a single string
    };

    const handleChangeWeekOff = async (e) => {
        if (shift !== "") {
            setIsDefaultWeekOff(true);
            setWeekOffs("");
            getWeekendWeeks();
        }

        else {
            toast.error("Please select shift.");
        }
    };

    const handleWeekOffSubmit = async (e) => {
        e.preventDefault();



        //console.log("Shif ID", assignPeriod);
        // Validate FromDate and ToDate
        if (!fromDate) {
            toast.error("Please select From Date.");
            return;
        }
        if (!toDate && assignPeriod === "D") {
            toast.error("Please select To Date.");
            return;
        }

        if (new Date(fromDate) > new Date(toDate)) {
            toast.error("From Date cannot be later than To Date.");
            return;
        }

        if (Object.keys(weekOffs).length === 0) {
            toast.error("Please select Weekly Off.");
            return;
        }
        // Confirmation alert before submission
        const isConfirmed = window.confirm("Are you sure you want to assign a new shift and change weekly off(s)?");
        if (!isConfirmed) {
            return; // Stop execution if user cancels
        }

        const weekwiseData = getWeeklyOffValues(weekOffs);
        let shtID = assignPeriod === "D" ? "N" : "Y";

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.AssignWeeklyOffEmployees}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    "employeeCode": selectedRows,
                    "fromDate": fromDate,
                    "toDate": toDate,
                    "shiftCode": shift,
                    "policyid": parseInt(policyid),
                    "actionUser": globalValue,
                    "defaultshift": shtID,
                    "changeweekoff": "Y",
                    "sun": weekwiseData["Sun"],
                    "mon": weekwiseData["Mon"],
                    "tue": weekwiseData["Tue"],
                    "wed": weekwiseData["Wed"],
                    "thr": weekwiseData["Thu"],
                    "fri": weekwiseData["Fri"],
                    "sat": weekwiseData["Sat"],
                    "isonlyshift": false,
                })
            });

            const data = await response.json();

            if (response.ok) {
                toast.success(data.results || "Shift Assigned Successfully!");
                setIsDefaultShift(true);
                setShiftName([]);
                setShiftId("");
                setShift("");
                setAssignPeriod("D");
                setFromDate("");
                setToDate("");
                setShiftInOut("");
            } else {
                toast.error("Error: " + (data.message || "Failed to approve data"));
            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");

        }
    };



    const handleShiftAssign = async (e) => {

        if (selectedRows.length > 0) {

            setShiftName([]);
            setShiftId("");
            setShift("");
            setAssignPeriod("D");
            setFromDate("");
            setToDate("");
            setShiftInOut("");
            setIsDefaultShift(false);  // Update state
            await fetchShiftType();   // Fetch shift type after state change
        }
        else {
            toast.error("Please select atleast one employee.")
        }
    };

    const handleBackClick = () => {
        setIsDefaultShift(true);
        //console.log("isDefaultShift updated to:", true);
    };

    return (
 <div className="container-fluid-new topbar_margin">

        <Container>

            {isDefaultShift ? (
                <>
                    <div class="container-fluid-new topbar_margin">
                        <div class="d-flex justify-content-between w-100">
                            <div>
                                <h4 class="text-primary text_color mb-3" style={{ textDecoration: "underline" }}>Manage Shift </h4>
                            </div>

                            <div>
                                <a ref={buttonRef} className="btn-red" style={styles.btnRed} onClick={togglePopup}>
                                    <i className="bi bi-list-task"></i>
                                </a>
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
                                    <div className="col-sm-6">
                                        <label style={{ float: 'right', position: 'relative', top: '4px' }}>View</label>
                                    </div>

                                    <div class="col-sm-6">
                                        <Form.Select value={status} onChange={(e) => setStatusType(e.target.value)}>
                                            <option>List view</option>

                                        </Form.Select>
                                    </div>
                                </form>
                            </div>
                            <div class="col-md-5 col-sm-12">
                                <form class="row g-3 justify-content-center align-items-center ">
                                    <div class="col-auto">
                                        <Form.Select value={policyid} onChange={(e) => setPolicyId(e.target.value)}>

                                            {policyName
                                                .filter(policy => policy.id === 2)  // Only keep the one with id = 2
                                                .map(policy => (
                                                    <option key={policy.id} value={policy.id}>
                                                        {policy.name}
                                                    </option>
                                                ))
                                            }
                                        </Form.Select>
                                    </div>
                                    <div class="col-auto">
                                        <Button variant="primary" className="btn_color" onClick={handleGo}> Go</Button>
                                    </div>
                                </form>
                            </div>
                            <div class="col-md-3 col-sm-12">
                                <div class="col-auto text-center" style={{ marginLeft: "38%" }}>
                                    <Button variant="primary" className="btn_color" onClick={handleShiftAssign}>Assign Shift</Button>

                                </div>
                            </div>
                        </div>
                    </div>


                    {/* Data Table */}
                    <div className="container-fluid-new mt-4">
                        {filteredData.length > 0 && (

                            <div className="row mb-3">
                                <div className="col-md-12 d-flex justify-content-between">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Search..."
                                        value={searchText}
                                        onChange={(e) => setSearchText(e.target.value)}
                                        style={{ width: "200px" }}
                                    />

                                    <Link
                                        to="/ImportManageShift"

                                    >
                                        Import Shift
                                    </Link>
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

                            <DataTable
                                columns={columns}
                                data={filteredData}
                                pagination
                                highlightOnHover
                                striped
                                responsive
                                selectableRows
                                onSelectedRowsChange={handleRowSelect}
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
                            />
                        )}

                    </div>
                    {showPopup && (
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
                    )}
                    <div class="footer_height">
                        <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                            &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                        </footer>
                    </div>
                </>
            ) : (

                <>

                    <div className="container-fluid-new mt-4">
                        <div className="divEmployeeShiftAssign wrapper wrapper-content animated fadeInRight">
                            <div className="float-e-margins">
                                <div className="ibox-content">
                                    <Button
                                        onClick={handleBackClick}
                                        className="flex items-center gap-2 px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-md transition-all btn_color"
                                    >
                                        <ArrowLeft size={18} />
                                        Back
                                    </Button>
                                    <div className="form-horizontal">
                                        <div>

                                            <p className="p-t15 border-left-right border-top border-bottom p-sm m-t h-130">
                                                <strong>Assign New Shift</strong> <br />
                                                1. Select Period (Defined/Permanent) from the dropdown menu basis shift tenure <br />
                                                2. Choose "From Date" and "To Date". If Permanent shift is chosen, only "Effective Date" is required. <br />
                                                3. Choose "New Shift" from the dropdown menu and press "Submit" button. <br /><br />
                                                <strong>Change Weekly Off</strong> <br />
                                                1. If you want to change the weekly off, then click on "Change Weekly Off" <br />
                                                2. Change "Weekly Off" and click on "Submit" <br /> <br />
                                                <strong>Note:</strong><br />
                                                If block shift change setting is enabled, then shifts will not be updated for the days where leave is applied.
                                            </p>
                                        </div>

                                        {/* Period Selection */}

                                        <Row className="mb-3 align-items-top row">
                                            {/* Period Selection */}
                                            <Col md="auto">
                                                <Form.Label className="fw-bold mb-0">Period</Form.Label>
                                            </Col>
                                            <Col md="auto">
                                                <Form.Select value={assignPeriod} onChange={handlePeriodChange}>
                                                    <option value="D">Defined Period</option>
                                                    <option value="P">Permanent</option>
                                                </Form.Select>
                                            </Col>

                                            {/* Date Selection */}
                                            <Col md="auto">
                                                <Form.Control
                                                    type="date"
                                                    value={fromDate}
                                                    onChange={(e) => setFromDate(e.target.value)}
                                                    placeholder="Effective Date"
                                                />
                                            </Col>

                                            {assignPeriod === "D" && (
                                                <>
                                                    <Col md="auto">
                                                        <Form.Label className="fw-bold mb-0">to</Form.Label>
                                                    </Col>
                                                    <Col md="auto">
                                                        <Form.Control
                                                            type="date"
                                                            value={toDate}
                                                            onChange={(e) => setToDate(e.target.value)}
                                                            placeholder="To Date"
                                                        />
                                                    </Col>
                                                </>
                                            )}
                                            <Col md="auto">
                                                <Form.Label className="fw-bold mb-0">New Shift</Form.Label>
                                            </Col>
                                            <Col md={3} sm={6}>

                                                <Form.Select
                                                    value={shiftid}
                                                    onChange={(e) => {
                                                        const selectedShift = shiftName.find(shift => String(shift.id) === e.target.value);
                                                        handleShiftChange(e, selectedShift?.starttime, selectedShift?.endtime, selectedShift?.name);
                                                    }}
                                                    className="form-select mandatory"
                                                >
                                                    <option value="">--Select--</option>
                                                    {shiftName.map((shift) => (
                                                        <option key={shift.id} value={shift.id}>
                                                            {shift.name}
                                                        </option>
                                                    ))}
                                                </Form.Select>

                                                <Form.Label className="">{shiftInOut}</Form.Label>
                                            </Col>


                                        </Row>



                                    </div>
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="modal-footer">
                                <button className="btn btn-primary chweek me-2 btn_color" >
                                    Close
                                </button>
                                <button className="btn btn-primary chweek me-2 btn_color" onClick={handleSubmit}>
                                    Submit
                                </button>
                                <button className="btn btn-primary btn_color" onClick={handleChangeWeekOff}>
                                    Change Weekly Off
                                </button>
                            </div>
                        </div>
                    </div>



                    {isDefaultWeekOff && (
                        <div className="container-fluid-new mt-4">
                            <table className="table table-border table-striped">
                                <thead>
                                    <tr>
                                        <th>Week No</th>
                                        {days.map((day) => (
                                            <th key={day}>{day}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {weeks.map((week) => (
                                        <tr key={week.weekNumber}>
                                            <td>{week.weekNumber}</td>
                                            {days.map((day) => (
                                                <td key={day}>
                                                    <select
                                                        className="form-control"
                                                        value={weekOffs[`${week.weekNumber}_${day}`] || "N"}
                                                        onChange={(e) => handleSelectionChange(week.weekNumber, day, e.target.value)}
                                                    >
                                                        <option value="N">Select</option>
                                                        <option value="FD">Paid Weekly Off</option>
                                                    </select>
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <div className="modal-footer">
                                <button className="btn btn-primary chweek me-2 btn_color" >
                                    Close
                                </button>
                                <button className="btn btn-primary chweek btn_color" onClick={handleWeekOffSubmit}>
                                    Submit
                                </button>

                            </div>
                        </div>

                    )}
                </>

            )}
            <ToastContainer />

        </Container>
        </div>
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
export default ManageShiftView;
