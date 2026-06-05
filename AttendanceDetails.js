import React, { useState, useEffect, useRef, useMemo } from "react";
import * as XLSX from "xlsx"; // For Excel export
import DataTable from "react-data-table-component";
import config from "./config";
import axios from "axios";
import { Form, Button, Modal, Row, Col } from "react-bootstrap";
import { useGlobal } from "./GlobalContext";
import { Link } from "react-router-dom";
import { useAuth } from "./AuthContext";
import Choices from "choices.js";
import 'choices.js/public/assets/styles/choices.min.css';
import { ToastContainer, toast } from "react-toastify";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import "./confirmtoast.css";
import { logData } from "./logdata";
import { useLocation } from 'react-router-dom';

const AttendanceDetails = () => {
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
    const [data, setData] = useState([]);
    const location = useLocation();

    //const [startDate, setStartDate] = useState();
    //const [endDate, setEndDate] = useState();
    const [filteredData, setFilteredData] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [selectedRows, setSelectedRows] = useState([]);
    const [columns, setColumns] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const employeeID = globalValue;
    const [showPunchDetails, setshowPunchDetails] = useState(false);
    const [employeecode, setEmployeecode] = useState("");
    const [attendancedate, setAttendanceDate] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [formData, setFormData] = useState({
        startDate: "",
        endDate: "",
    });

    //Multiple search
    const handleMultipleSearch = async () => {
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
        LoadData(selectedFilters);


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
            // console.log("Fetched SubDept:", data);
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
                // console.log("subbranch", subDepts);
                allSubBranch = [...allSubBranch, ...subDepts];
            } catch (err) {
                console.error(`Error fetching subdepartments for ${code}:`, err);
            }
        }
        // console.log(allSubBranch);

        setoptSubBranch(allSubBranch);
    };

    const fetchsubBranch = async (branchID) => {
        try {

            const subBranchRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getSubBranchData}/${branchID}`);

            const data = await subBranchRes.json();
            // console.log("Fetched SubBranch:", data);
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

    const handleRowSelect = (state) => {
        setSelectedRows([]);
        if (state && state.selectedRows) {
            setSelectedRows(state.selectedRows);
        } else {
            setSelectedRows([]);
        }
    };



    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prevState) => ({
            ...prevState,
            [name]: value, // Update only the changed field
        }));
    };

    const getCurrentMonthRange = () => {
        const now = new Date();
        const mstartDate = new Date(now.getFullYear(), now.getMonth(), 1);
        mstartDate.setDate(mstartDate.getDate() + 1);
        const mendDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        mendDate.setDate(mendDate.getDate() + 1);

        return {
            mstartDate: mstartDate.toISOString().split("T")[0], // Format: YYYY-MM-DD
            mendDate: mendDate.toISOString().split("T")[0],     // Format: YYYY-MM-DD
        };
    };

    const { mstartDate, mendDate } = getCurrentMonthRange();

    // console.log("Start Date:", mstartDate);
    // console.log("End Date:", mendDate);


    // Fetch Data from API
    useEffect(() => {
        setFormData({ ...formData, startDate: mstartDate, endDate: mendDate });
        LoadData();

    }, []); // Add dependencies if these might change



    const formatDate = (dateStr) => {
        try {
            const date = new Date(dateStr);
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            return `${day}/${month}/${year}`;
        } catch (e) {
            return dateStr; // fallback in case parsing fails
        }
    };

    const formatCalDate = (dateStr) => {
        try {
            // Split the date string into components (DD, MM, YYYY)
            const [day, month, year] = dateStr.split("/");

            // Create a new Date object using the parsed components
            const date_obj = new Date(`${year}-${month}-${day}`);

            // Format the date as YYYY-MM-DD
            const formattedDate = date_obj.toISOString().split("T")[0];
            return formattedDate;
        } catch (e) {
            return dateStr; // Fallback in case of an error
        }
    };

    const [columnFilters, setColumnFilters] = useState({});


    const LoadData = async (filters = {}) => {
        try {
            setSearchText("");
            const startDate = formData.startDate === "" ? mstartDate : formData.startDate;
            const endDate = formData.endDate === "" ? mendDate : formData.endDate;


            const actionUser = globalValue;

            const cleanedEmployeeCodes = filters.employeeCode !== undefined
                ? filters.employeeCode
                : employeeSearch
                    .split(",")
                    .map(code => code.trim())
                    .filter(Boolean)
                    .join(",");


            const baseUrl = `${config.apiBaseUrl}${config.endpoints.getEmployeeAttendanceViewAll}`;
            const params = new URLSearchParams({


                subCompanyCode: subCompanyCode,
                departmentCode: departmentCode,
                subDepartmentCode: subdepartmentCode,
                gradeCode: gradeCode,
                designationCode: desigCode,
                levelCode: levelCode,
                employeeCode: cleanedEmployeeCodes,
                branchCode: branchCode,
                subBranchCode: subbranchCode,
                empName: '',
                month: 0,
                year: 0,
                ptype: null,
                actionUser: actionUser,
                empStatus: empstatusCode,
                empType: emptypeCode,
                fromDate: startDate,
                toDate: endDate,
                pageNumber: 0,
                pageSize: 10000



            });


            const url = `${baseUrl}?${params.toString()}`;
            const response = await fetch(url);
            const responseData = await response.json();

            if (response.ok) {
                setData(responseData);
                console.log("Mark punches", responseData);
                setFilteredData(responseData);
                // Generate column definitions dynamically
                const isDate = (value) => /^\d{2} \w{3} \d{4}$/.test(value);

                const formatHeader = (key) => {
                    if (isDate(key)) {
                        const [day, month, year] = key.split(' ');
                        return (
                            <span style={{ textAlign: 'center', lineHeight: '16px' }}>
                                {day}<br />
                                {month}<br />
                                {year}
                            </span>
                        );
                    }
                    return key;
                };

                const generatedColumns = Object.keys(responseData[0])
    .filter((key) => key !== 'ALL') // Filter out columns with the "ALL" key
    .map((key) => ({
        name: formatHeader(key), // This formats the column header if it's a date
        selector: (row) => row[key],
        sortable: true,
        wrap: true,
        cell: (row) => {
            const cellValue = row[key];

            // Detect clickable cells (time ranges or '--:-- | --:--')
            if (
                cellValue === '--:-- | --:--' ||
                /\d{2}:\d{2} \|\s?\d{2}:\d{2}/.test(cellValue)
            ) {
                // Split the time range by " | " and add <br/> between them
                const timeParts = cellValue.split(' | ');
                return (
                    <span
                        style={{ color: 'black', cursor: 'pointer' }}
                        onClick={() => handleModalOpen(row, key)} // Pass both row and column name
                    >
                        {timeParts[0]} |<br />
                        {timeParts[1]}
                    </span>
                );
            }

            // Format date values (like '01 Jan 2026') in the cell content with line breaks
            if (isDate(cellValue)) {
                const [day, month, year] = cellValue.split(' ');
                return (
                    <span style={{ lineHeight: '16px' }}>
                        {day}<br />
                        {month}<br />
                        {year}
                    </span>
                );
            }

            // Return the cell value as is if it's not a date
            return cellValue;
        },
    }));




                console.log("GeneratedColumns :", generatedColumns);

                setColumns(generatedColumns);
            }



        }
        catch (error) {
            console.error("Error fetching data:", error);
        }

    }
    const [selectedRowCell, setSelectedRowCell] = useState(null);
    const [inTime, setInTime] = useState("");
    const [inDate, setInDate] = useState("");
    const [outTime, setOutTime] = useState("");
    const [outDate, setoutDate] = useState("");
    const [cellkey, setcellKey] = useState("");

    const GetEmployeePunchTimeDetails = async (row, attdate) => {
        const attendate = formatDate(attdate);
        setInTime("");
        setInDate("");
        setOutTime("");
        setoutDate("");
        try {


            const empcode = row.ALL;
            const actionuser = globalValue;
            const attendancedate = formatCalDate(attendate);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeePunchTimeDetails}/${empcode}/${actionuser}/${attendancedate}`);
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                setInTime(data[0]?.STARTTIME);
                setInDate(formatCalDate(data[0]?.STARTDATE));
                setOutTime(data[0]?.ENDTIME);
                setoutDate(formatCalDate(data[0]?.ENDDATE));

            }

        } catch (error) {

            toast.error(error);
        }
    }

    const handleModalOpen = (rowData, key) => {
        setSelectedRowCell(rowData);
        console.log(rowData);
        GetEmployeePunchTimeDetails(rowData, key);
        setEmployeecode(rowData.ALL);
        setAttendanceDate(formatDate(key));
        setshowPunchDetails(true);
        setcellKey(key);
    };

    const handleUpdatePunch = async () => {

        try {

            const empcode = employeecode;
            const punchdate = formatCalDate(attendancedate);
            const indate = inDate;
            const intime = inTime;
            const outdate = outDate;
            const outtime = outTime;
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateEmployeePunchTimeDetails}/${empcode}/${punchdate}/${indate}/${intime}/${outdate}/${outtime}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                console.log(data[0].RESULT.split(':')[0]);
                toast.info(data[0].RESULT.split(':')[0]);

                setFilteredData((prevData) => {
                    return prevData.map((row) => {
                        if (row.ALL === selectedRowCell.ALL) {
                            // Dynamically update the specific date column in the row
                            const updatedRow = { ...row };
                            updatedRow[cellkey] = `${intime} | ${outtime}`; // Update the cell for the selected date

                            console.log(updatedRow); // Log the updated row to see the change

                            return updatedRow; // Return the updated row
                        }
                        return row; // Return other rows as they are
                    });
                });

                setshowPunchDetails(false);
                //setRefreshKey((prev) => prev + 1);
                setSearchText("");
            }

        } catch (error) {

            toast.error(error);
        }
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
        LoadData({ employeeCode: clearedEmpSearch });
    };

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
                
                fontSize: "14px",
                color: "white",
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

    const [modules, setmodules] = useState("2");
    const [templates, settemplates] = useState("25");
    const [mode, setmode] = useState("");
    const [modeDisabled, setModeDisabled] = useState(false);
    const [outputData, setOutputData] = useState([]);
    const [fileCount, setFileCount] = useState(0);
    const [excelData, setExcelData] = useState([]);
    const [showOutputHistoryModal, setOutputShowHistoryModal] = useState(false);
    const [updatetableData, setUpdateTableData] = useState([]);
    const [isImport, setIsImport] = useState(true);
    const [toggleCleared, setToggleCleared] = useState(false);
    const [selectedRowData, setSelectedRowData] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);

    const handleModeChange = async (modeid) => {
        setUpdateTableData([]);
        setFileCount(0);
        setmode(modeid);
        if (modules === "2" && modeid === "1") { ExportTimeOffice(templates); }

    }

    const handleProcess = async () => {
        if (modules === "2") { InsUpdTimeOfficeData(); }
        settemplates("");
        setmode("");
        setmodules("");
        setUpdateTableData([]);
        setModeDisabled(false);
    }

    const ExportTimeOffice = async (tempid) => {
        try {
            //console.log(subdepartmentCode);
            const cleanedEmployeeCodes = employeeSearch
                .split(",")
                .map(code => code.trim())
                .filter(Boolean) // removes empty strings from trailing comma
                .join(",");

            const queryParams = new URLSearchParams({
                subCompanyCode: subCompanyCode,
                departmentCode: departmentCode,
                subDepartmentCode: subdepartmentCode,
                gradeCode: gradeCode,
                designationCode: desigCode,
                levelCode: levelCode,
                employeeCode: cleanedEmployeeCodes,
                empName: '',
                branchCode: branchCode,
                subBranchCode: subbranchCode,
                moduleID: '',
                actionUser: globalValue,
                templateMode: mode,
                month: 0,
                year: 0,
                empStatus: empstatusCode,
                empType: emptypeCode,
                templateid: tempid
            }).toString();

            const url = `${config.apiBaseUrl}${config.endpoints.GetTimeOfficeExport}?${queryParams}`;

            const response = await fetch(url, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            });
            const result = await response.json();

            if (response.ok) {
                setUpdateTableData(result);
            } else {
                toast.error("Error: " + (result.message || "Failed to export data"));
            }
        } catch (error) {
            toast.error("An error occurred while exporting the data.");
            console.error("Error:", error);
        }
    };

     const host = window.location.hostname;
    const InsUpdTimeOfficeData = async () => {
        setOutputData([]);

        const startTime = Date.now();
        const strdate = new Date(startTime);
        strdate.setHours(strdate.getHours() + 5);  // Add 5 hours
        strdate.setMinutes(strdate.getMinutes() + 30);  // Add 30 minutes
        const startdate = strdate.toISOString().slice(0, 19).replace('T', ' ');        
       let logactionstatus="";let logremarks="";

        try {
            let xmlData = "";

            if (templates == "25") { xmlData = rawpunchconvertToXml(excelData); }             

            const requestData = {
                xmldata: xmlData,
                mode: parseInt(mode),
                actionuser: globalValue,
                ipaddr: "",
                month: 0,
                year: 0,
                templateid: parseInt(templates)

            };
            console.log(requestData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsUpdTimeOfficeData}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                setOutputData(results);
                setOutputShowHistoryModal(true);
                setFileCount(0);
                logremarks="Records Processed.";
               logactionstatus="Success";
            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            setOutputShowHistoryModal(false);
            setOutputData([]);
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
                    action_method: "InsUpdTimeOfficeData",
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

    const rawpunchconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';

        let xml = `<NewDataSet>`;

        data.forEach((row) => {
            xml += `  <Table1>`;

            xml += `<FK_EMP_CODE>${row["EMPLOYEE CODE"]}</FK_EMP_CODE>`;
            xml += `<TRNDATE>${row["PUNCH DATE"]}</TRNDATE>`;
            xml += `<Time>${row["TIME"]}</Time>`;

            xml += `  </Table1>`;
        });

        xml += `</NewDataSet>`;
        return xml;
    };

    const handleFileChange = async (e) => {
        setFileCount(e.target.files.length);
        const file = e.target.files[0];
        if (!file) return;

        const workbook = new ExcelJS.Workbook();

        // Read file as buffer
        const arrayBuffer = await file.arrayBuffer();
        await workbook.xlsx.load(arrayBuffer);

        const worksheet = workbook.worksheets[0]; // First worksheet
        const rawData = [];

        worksheet.eachRow({ includeEmpty: false }, (row) => {
            const rowData = row.values;
            rowData.shift(); // remove first empty item (ExcelJS adds undefined at index 0)
            rawData.push(rowData);
        });

        if (rawData.length < 2) {
            toast.warn("Excel file must contain a header and at least one row of data.");
            return;
        }

        const headers = rawData[0];
        const rows = rawData.slice(1);

        const formattedData = rows.map(row => {
            const obj = {};
            headers.forEach((header, i) => {
                obj[header] = row[i] ?? ""; // fallback to empty string if undefined
            });
            return obj;
        });
        console.log(formattedData);
        setExcelData(formattedData);

    };

    const previewcolumns = useMemo(() => {
        if (!excelData || excelData.length === 0) return [];

        return Object.keys(excelData[0]).map((key) => ({
            name: key,
            selector: row => row[key],
            sortable: true,
            wrap: true
        }));
    }, [excelData]);

    const outputcolumns = useMemo(() => {
        if (!outputData || outputData.length === 0) return [];

        return Object.keys(outputData[0]).map((key) => ({
            name: key,
            selector: row => row[key],
            sortable: true,
            wrap: true
        }));
    }, [outputData]);

    const updatecolumns = useMemo(() => {
        if (!updatetableData || updatetableData.length === 0) return [];

        return Object.keys(updatetableData[0]).map((key) => ({
            name: key,
            selector: row => row[key],
            sortable: true,
            wrap: true
        }));
    }, [updatetableData]);

    const handleDownloadTemplate = () => {
        if (mode === "1") { InsertexportToCSV(); }
        else if (mode === "2") { UpdatexportToCSV(); }
    };

    const UpdatexportToCSV = async () => {
        if (!selectedRowData || selectedRowData.length === 0) {
            toast.warn("Please select rows to export.");
            return;
        }
        let excelName = "";
        let headers = [];

        if (templates === "25") {
            excelName = "Attendance Raw Punch";
            headers = Object.keys(selectedRowData[0]);
        }

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet(excelName);

        // Add header row with styling
        const headerRow = worksheet.addRow(headers);
        headerRow.eachCell((cell) => {
            cell.font = { bold: true, color: { argb: "FFFFFF" } }; // White text
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "e85151" } }; // Blue background

        });

        // Add data rows
        selectedRowData.forEach((row) => {
            worksheet.addRow(Object.values(row));
        });

        // 🔹 **Auto-fit column width dynamically based on content**
        worksheet.columns.forEach((column) => {
            let maxLength = 0;
            column.eachCell({ includeEmpty: true }, (cell) => {
                const cellValue = cell.value ? cell.value.toString() : "";
                maxLength = Math.max(maxLength, cellValue.length);
            });
            column.width = maxLength + 2; // Add padding for readability
        });

        // Generate and download file
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        saveAs(blob, `${excelName}.xlsx`);
    };

    const handlePreviewData = () => {
        setShowHistoryModal(true);

    };

    const InsertexportToCSV = async () => {
        let excelName = "";
        let headers = [];

        if (templates === "25") {
            excelName = "Attendance Raw Punch"; // fallback/default name
            headers = Object.keys(updatetableData[0]);
        }

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet(excelName);

        // Define headers

        // Add header row with styling
        const headerRow = worksheet.addRow(headers);
        headerRow.eachCell((cell) => {
            cell.font = { bold: true, color: { argb: "FFFFFFFF" } }; // White text
            cell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FFe85151" } // Red background
            };
        });

        // Add data rows
        updatetableData.forEach((row) => {
            worksheet.addRow(Object.values(row));
        });

        // Auto-fit column width
        worksheet.columns.forEach((column) => {
            let maxLength = 0;
            column.eachCell({ includeEmpty: true }, (cell) => {
                const value = cell.value ? cell.value.toString() : "";
                maxLength = Math.max(maxLength, value.length);
            });
            column.width = maxLength + 2;
        });

        // Generate and download file
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        });
        saveAs(blob, `${excelName}.xlsx`);
    };

   
    const InsertUpdatePunches = async () => {
        setIsProcessing(false);

        const startTime = Date.now();
        const strdate = new Date(startTime);
        strdate.setHours(strdate.getHours() + 5);  // Add 5 hours
        strdate.setMinutes(strdate.getMinutes() + 30);  // Add 30 minutes
        const startdate = strdate.toISOString().slice(0, 19).replace('T', ' ');        
       let logactionstatus="";let logremarks="";

        try {
            const empcodeValues = selectedRows.map(item => item.ALL).join(',');
            console.log(empcodeValues);

            const requestData = {
                empcode: empcodeValues,
                month: 0,
                year: 0,
                fromdate: formData.startDate,
                todate: formData.endDate,
                actionuser: globalValue,
                flag: 0,
            };
            console.log(requestData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertUpdatePunches}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                const code = results[0].RESULT;

                if (code === "1") {
                    setFormData({ ...formData, startDate: mstartDate, endDate: mendDate });
                    LoadData();
                    setIsProcessing(false);
                }
                  logremarks="Punches data saved successfully.";
               logactionstatus="Success";
            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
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
                    action_method: "InsertUpdatePunches",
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
    };

    const handleProcessClick = async () => {
        if (!selectedRows || selectedRows.length === 0) {
            toast.warn("Please select at least one row.");
            return;
        } else {
            confirmToast("Are you sure you want to save?", () => {
                InsertUpdatePunches();
                setToggleCleared(prev => !prev);
            });
        }

    }

    const filteredDatas = useMemo(() => {
        return filteredData.filter(row =>
            columns.every(col => {
                const filterValue = columnFilters[col.id];
                if (!filterValue) return true;
                const rowValue = col.selector ? col.selector(row) : '';
                return rowValue?.toString().toLowerCase().includes(filterValue.toLowerCase());
            })
        );
    }, [filteredData, columnFilters, columns]);

    useEffect(() => {
        // Update the total rows when filtered data changes
        setTotalRows(filteredDatas.length);
    }, [filteredDatas]);

    const handleChangePage = (page) => {
        setCurrentPage(page);
    };

    const handleChangeRowsPerPage = (newPerPage) => {
        setRowsPerPage(newPerPage);
        setCurrentPage(1); // Reset to page 1 when rows per page is changed
    };

    // Slice the filteredDatas for pagination
    const currentPageData = filteredDatas.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );

    return (
        <>
            {isProcessing && (
                <div className="page-overlay">
                    <div className="processing-box">
                        Processing...
                    </div>
                </div>
            )}

            <div className="container-fluid-new">
                {isImport ? (
                    <>
                        <div className="container-fluid-new topbar_margin" >
                            <div className="row">
                                <div className="col-md-12">
                                    <div class="row mb-2">
                                        <div class="d-flex justify-content-between w-100">
                                            <div>
                                                <h4 class="text-primary text_color mb-3" style={{ textDecoration: "underline" }}>Mark Punches </h4>
                                            </div>

                                            <div>
                                                <a ref={buttonRef} className="btn-red" style={styles.btnRed} onClick={togglePopup}>
                                                    <i className="bi bi-list-task"></i>
                                                </a>
                                            </div>


                                        </div>
                                    </div>
                                    <form
                                        className="row g-3 justify-content-center align-items-center"
                                        onSubmit={handleSearch}
                                    >
                                        <div className="col-auto">
                                            Start Date*</div>
                                        <div className="col-auto">
                                            <input
                                                type="date"
                                                className="form-control"
                                                name="startDate"
                                                value={formData.startDate}
                                                onChange={handleChange}
                                                placeholder="From Date"
                                            />
                                        </div>
                                        <div className="col-auto">
                                            End Date*</div>
                                        <div className="col-auto">
                                            <input
                                                type="date"
                                                className="form-control"
                                                name="endDate"
                                                value={formData.endDate}
                                                onChange={handleChange}
                                                placeholder="To Date"
                                            />
                                        </div>
                                        <div className="col-auto me-5">
                                            <button type="button" className="btn btn-primary btn_color" onClick={LoadData}>
                                                Search
                                            </button>
                                        </div>
                                        <div className="col-auto">
                                            <Button
                                                className="btn btn-primary btn_color"
                                                onClick={() => setIsImport(false)} // Corrected: Use an arrow function to call setIsImport

                                            >
                                                Import
                                            </Button>

                                        </div>
                                        <div className="col-auto">
                                            <Button
                                                className="btn btn-primary btn_color"
                                                onClick={() => handleProcessClick()} // Corrected: Use an arrow function to call setIsImport

                                            >
                                                Process
                                            </Button>

                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div >
                        <div className="container-fluid-new mt-3">
                            {/* Export Button */}

                            <div className="d-flex justify-content-between align-items-center mb-2">
                               
                                <div className="d-flex">
                                    <Form.Control
                                        type="text"
                                        placeholder="Search..."
                                        value={searchText}
                                        onChange={handleSearch}
                                        style={{ width: "200px" }}
                                    />
                                    <Button
                                        variant="success"
                                        style={{ marginLeft: "10px" }}
                                        onClick={exportToCSV}
                                    >
                                        Export to Excel
                                    </Button>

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
                                selectableRows={true}
                                onSelectedRowsChange={handleRowSelect}
                                //fixedHeader
                                //fixedHeaderScrollHeight="auto"
                                //customStyles={customStyles}
                                clearSelectedRows={toggleCleared}
                                paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                                paginationComponentOptions={{
                                    rowsPerPageText: 'Rows per page:',
                                    rangeSeparatorText: 'of',
                                    selectAllRowsItem: true,
                                    selectAllRowsItemText: 'All',
                                }}
                            />
                        </div>
                    </>

                ) : (
                    <>
                        <div className="container form-container topbar_margin" >
                            <div class="row mb-2">
                                <div class="d-flex justify-content-between w-100">
                                    <div>
                                        <h4 class="text-primary text_color mb-3" style={{ textDecoration: "underline" }}>Imports </h4>
                                    </div>
                                    {mode === "2" && (
                                        <div>
                                            <a ref={buttonRef} className="btn-red" style={styles.btnRed} onClick={togglePopup}>
                                                <i className="bi bi-list-task"></i>
                                            </a>
                                        </div>
                                    )}

                                </div>
                            </div>
                            <div class="row">

                                <div class="col-md-8 col-sm-12">
                                    <h5 style={{ textAlign: "center" }}>Search</h5>
                                </div>
                                <div class="col-md-2 col-sm-12">
                                    <h5 style={{ textAlign: "center" }}>Actions</h5>
                                </div>
                            </div>
                            <div className="row mt-3">
                                <div className="col-md-8 col-sm-12">
                                    <Form className="row g-3">

                                        {/* Module */}
                                        <Form.Group as={Row} className="col-md-6 mb-2 align-items-center">
                                            <Form.Label column sm={4} className="fw-bold" style={{ color: "#605c5c" }}>
                                                Module
                                            </Form.Label>
                                            <Col sm={8}>
                                                <Form.Select value={modules}>
                                                    <option value="2">Time Office</option>

                                                </Form.Select>
                                            </Col>
                                        </Form.Group>

                                        {/* Template */}
                                        <Form.Group as={Row} className="col-md-6 mb-2 align-items-center">
                                            <Form.Label column sm={4} className="fw-bold" style={{ color: "#605c5c" }}>
                                                Template
                                            </Form.Label>
                                            <Col sm={8}>
                                                <Form.Select value={templates}>

                                                    <option value="25">Attendance Raw Punch</option>

                                                </Form.Select>
                                            </Col>
                                        </Form.Group>

                                        {/* Mode */}
                                        <Form.Group as={Row} className="col-md-6 mb-2 align-items-center">
                                            <Form.Label column sm={4} className="fw-bold" style={{ color: "#605c5c" }}>
                                                Mode
                                            </Form.Label>
                                            <Col sm={8}>
                                                <Form.Select value={mode} onChange={(e) => { handleModeChange(e.target.value); setmode(e.target.value); }} disabled={modeDisabled}>
                                                    <option value="">Select</option>
                                                    <option value="1">Insert</option>
                                                    <option value="2">Update</option>
                                                </Form.Select>
                                            </Col>
                                        </Form.Group>

                                    </Form>
                                </div>

                                {/* Buttons Inline with Module Row */}
                                <div className="col-md-2 col-sm-12">
                                    {templates && (
                                        <div className="d-flex flex-column flex-md-row gap-2">
                                            <input
                                                className="btn_color"
                                                type="file"
                                                id="fileUpload"
                                                style={{ display: 'none' }}
                                                onChange={handleFileChange}

                                            />

                                            <label
                                                htmlFor="fileUpload"
                                                className="btn btn_color btn btn-primary me-2 position-relative"
                                            >
                                                Upload
                                                {fileCount > 0 && (
                                                    <span
                                                        className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-success"
                                                        style={{ fontSize: '0.6rem' }}
                                                    >
                                                        {fileCount}
                                                    </span>
                                                )}
                                            </label>

                                            <Button variant="primary" className="btn btn_color" onClick={handleProcess}>Process</Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        {/* Data Table */}
                        <div className="container form-container mt-2">
                            {updatetableData.length > 0 && (
                                <>
                                    <div className="d-flex align-items-center gap-3 mb-3">

                                        <Link style={{ color: '#e85151', textDecoration: 'none', fontSize: '100%' }} onClick={handleDownloadTemplate} className="flex items-center gap-2">
                                            Download Template
                                        </Link>
                                        {fileCount > 0 && (
                                            <>
                                                <span style={{ display: "inline" }}>|</span>

                                                <Link style={{ color: '#e85151', textDecoration: 'none', fontSize: '100%' }} onClick={handlePreviewData} className="flex items-center gap-2">
                                                    Preview Data
                                                </Link>
                                            </>
                                        )}
                                    </div>
                                    {mode === "2" && (
                                        <DataTable
                                            columns={updatecolumns}
                                            data={updatetableData}
                                            // className="custom-bordered-table"
                                            pagination
                                            highlightOnHover
                                            striped
                                            responsive
                                            selectableRows
                                            onSelectedRowsChange={handleRowSelect}
                                            clearSelectedRows={toggleCleared}
                                            customStyles={customStyles}

                                            paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                                            paginationComponentOptions={{
                                                rowsPerPageText: 'Rows per page:',
                                                rangeSeparatorText: 'of',
                                                selectAllRowsItem: true,
                                                selectAllRowsItemText: 'All',
                                            }} />
                                    )}
                                </>
                            )}

                            <br />

                            {/* Align button to right */}
                            <div className="text-end">
                                <Button variant="primary" className="btn btn_color" onClick={() => setIsImport(true)}>Close</Button>
                            </div>

                        </div>
                    </>
                )}

            </div>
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

            <Modal show={showHistoryModal} onHide={handleClose} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Preview Data</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <DataTable columns={previewcolumns} data={excelData}
                        pagination
                        highlightOnHover
                        striped
                        responsive
                        customStyles={customStyles}
                        paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                        paginationComponentOptions={{
                            rowsPerPageText: 'Rows per page:',
                            rangeSeparatorText: 'of',
                            selectAllRowsItem: true,
                            selectAllRowsItemText: 'All',
                        }}
                    />
                </Modal.Body>
            </Modal>

            <Modal show={showOutputHistoryModal} onHide={handleClose} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Output</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <DataTable columns={outputcolumns} data={outputData}
                        pagination
                        highlightOnHover
                        striped
                        responsive
                        customStyles={customStyles}
                        paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                        paginationComponentOptions={{
                            rowsPerPageText: 'Rows per page:',
                            rangeSeparatorText: 'of',
                            selectAllRowsItem: true,
                            selectAllRowsItemText: 'All',
                        }}
                    />
                </Modal.Body>
            </Modal>

            <Modal
                //size="sm"
                show={showPunchDetails}
                onHide={() => setshowPunchDetails(false)}

            >
                <Modal.Dialog style={{ maxWidth: '500px', width: "500px" }}>
                    <Modal.Header closeButton>
                        <Modal.Title> Punch Details</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <form>
                            <div className="col-lg-7 d-flex align-items-center">
                                <label
                                    htmlFor="workflowName"
                                    className="form-label me-2 mb-0 fw-bold"
                                    style={{ minWidth: "120px" }} // fixed label width for alignment
                                >
                                    Employee Code:
                                </label>
                                <label
                                    htmlFor="workflowName"
                                    className="form-label me-2 mb-0"
                                    style={{ minWidth: "120px" }} // fixed label width for alignment
                                >
                                    {employeecode}
                                </label>
                            </div>


                            <div className="col-lg-7 d-flex align-items-center mt-3">
                                <label
                                    htmlFor="workflowDescription"
                                    className="form-label me-2 mb-0 fw-bold"
                                    style={{ minWidth: "120px" }}
                                >
                                    Attendance Date:
                                </label>
                                <label
                                    htmlFor="workflowDescription"
                                    className="form-label me-2 mb-0"
                                    style={{ minWidth: "120px" }}
                                >
                                    {attendancedate}
                                </label>
                            </div>
                            <div className="col-lg-7 d-flex align-items-center mt-3">
                                <label
                                    htmlFor="workflowDescription"
                                    className="form-label me-2 mb-0 fw-bold"
                                    style={{ minWidth: "120px" }}
                                >
                                    In Punch:
                                </label>
                                <input
                                    className="form-control me-2"
                                    id="InDate"
                                    type="date"
                                    value={inDate}  // Correct format
                                    onChange={(e) => setInDate(e.target.value)}
                                />

                                <input
                                    className="form-control"
                                    id="InPunch"
                                    type="time"

                                    value={inTime}
                                    onChange={(e) => setInTime(e.target.value)}
                                    style={{ minWidth: "100px" }}
                                />
                            </div>

                            <div className="col-lg-7 d-flex align-items-center mt-3">
                                <label
                                    htmlFor="workflowDescription"
                                    className="form-label me-2 mb-0 fw-bold"
                                    style={{ minWidth: "120px" }}
                                >
                                    Out Punch:
                                </label>
                                <input
                                    className="form-control me-2"
                                    id="outDate"
                                    type="date"
                                    value={outDate} // Correct format
                                    onChange={(e) => setoutDate(e.target.value)}
                                />
                                <input
                                    className="form-control"
                                    id="OutPunch"
                                    type="time"

                                    value={outTime}
                                    onChange={(e) => setOutTime(e.target.value)}
                                    style={{ minWidth: "100px" }} // fill remaining space, prevent overflow
                                />

                            </div>

                        </form>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" className="btn_color" onClick={() => setshowPunchDetails(false)}>Close</Button>
                        <Button variant="secondary" className="btn_color" onClick={() => handleUpdatePunch()} >Save</Button>

                    </Modal.Footer>
                </Modal.Dialog>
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

const confirmToast = (message, onConfirm) => {
    toast(
        ({ closeToast }) => (
            <div className="confirm-toast-container">
                <p className="confirm-toast-message">{message}</p>

                <div className="confirm-toast-buttons">
                    <button
                        className="confirm-btn yes"
                        onClick={() => {
                            onConfirm();
                            closeToast();
                        }}
                    >
                        Yes
                    </button>

                    <button
                        className="confirm-btn no"
                        onClick={closeToast}
                    >
                        No
                    </button>
                </div>
            </div>
        ),
        {
            autoClose: false,
            closeOnClick: false,
            position: "top-center",  // Center of screen
            className: "confirm-toast-wrapper"
        }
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
    },

};

export default AttendanceDetails;
