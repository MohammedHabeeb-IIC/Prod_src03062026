import React, { useState, useEffect, useRef, useMemo } from "react";
import { Form, Button, Modal, Row, Col } from "react-bootstrap";
import DataTable from "react-data-table-component";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./style.css";
import Choices from "choices.js";
import { Link } from "react-router-dom";
import axios from "axios";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import { ToastContainer, toast } from "react-toastify";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

import 'choices.js/public/assets/styles/choices.min.css';






const Imports = () => {
    const [month, setMonth] = useState('');
    const [year, setYear] = useState('');

    const [outputData, setOutputData] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [updatetableData, setUpdateTableData] = useState([]);
    const [modules, setmodules] = useState("");
    const [moduleslst, setmoduleslst] = useState([]);
    const [templates, settemplates] = useState("");
    const [templateslst, settemplateslst] = useState([]);
    const [mode, setmode] = useState("");
    const [modeDisabled, setModeDisabled] = useState(false);
    const [fileCount, setFileCount] = useState(0);
    const [excelData, setExcelData] = useState([]);
    const [toggleCleared, setToggleCleared] = useState(false);
    const [selectedRowData, setSelectedRowData] = useState([]);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [showOutputHistoryModal, setOutputShowHistoryModal] = useState(false);
    const [modalData, setModalData] = useState([]);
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
    const [empstatusCode, setempstatusCode] = useState("1,2,3");
    const [emptypeCode, setemptypeCode] = useState("");



    useEffect(() => {
        // Replace with your API endpoint
        const fetchData = async () => {
            const empID = globalValue;
            const mid = 0;
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETBULKUPLOADModules}/${mid}/${empID}`);
                const data = await response.json();

                if (data.length > 0) {
                    setmoduleslst(data);
                }

            } catch (error) {
                console.error('Error fetching data:', error);
            }

        };

        fetchData();
    }, []);


    // Handle dropdown selection change
    const handleModuleChange = async (moduleID) => {
        setModeDisabled(false);
        setmode("");
        setUpdateTableData([]);
        setFileCount(0);
        settemplates("");
        setmodules(moduleID);
        if (moduleID != "") {
            const empID = globalValue;
            const mid = Number(moduleID);
            const page = 'null';
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETBULKUPLOADLIST}/${mid}/${empID}/${page}`);
                const data = await response.json();

                if (data.length > 0) {
                    settemplateslst(data);
                }

            } catch (error) {
                console.error('Error fetching data:', error);
            }
        }
    };

    const handleTemplateChange = (tempID) => {
        setModeDisabled(false);
        setmode("");
        setUpdateTableData([]);
        setFileCount(0);
        settemplates(tempID);
        if (tempID === "27") {
            setmode("2");
            setModeDisabled(true);


        } else if (tempID === "138") {
            ExportTimeOffice(tempID);
            setmode("1");
            setModeDisabled(true);


        }
        else {
            setModeDisabled(false);
            setmode(""); // optional: reset mode when not "27"
        }
    };

    const handleMonthChange = (value) => {
        // do something if needed
    };

    const handleYearChange = (value) => {
        // do something if needed
    };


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
                moduleID: modules,
                actionUser: globalValue,
                templateMode: mode,
                month: month,
                year: year,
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

    const ExportWorkForce = async () => {
        setUpdateTableData([]);
        try {
            //console.log(subdepartmentCode);
            const cleanedEmployeeCodes = employeeSearch
                .split(",")
                .map(code => code.trim())
                .filter(Boolean) // removes empty strings from trailing comma
                .join(",");

            const requestData = {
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
                moduleID: modules,
                actionUser: globalValue,
                templateMode: mode,
                empStatus: empstatusCode,
                empType: emptypeCode,
                templateid: parseInt(templates)
            };
            console.log(requestData);
            
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetWorkForceExport}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            const result = await response.json();
            console.log(result);

            if (response.ok) {
                setUpdateTableData(result); // Call your CSV export function
            } else {
                toast.error("Error: " + (result.message || "Failed to export data"));
                setUpdateTableData([]);
            }
        } catch (error) {
            toast.error("An error occurred while exporting the data.");
            console.error("Error:", error);
        }
    };



    const UpdatexportToCSV = async () => {
        if (!selectedRowData || selectedRowData.length === 0) {
            toast.warn("Please select rows to export.");
            return;
        }
        let excelName = "";
        let headers = [];

        if (templates === "1") {
            excelName = "Employee Information";
            headers = Object.keys(selectedRowData[0]);
        } else if (templates === "19") {
            excelName = "Department Information"; // fallback/default name
            headers = Object.keys(selectedRowData[0]);
        }
        else if (templates === "20") {
            excelName = "Designation Information"; // fallback/default name
            headers = Object.keys(selectedRowData[0]);
        }
        else if (templates === "21") {
            excelName = "Child Information"; // fallback/default name
            headers = Object.keys(selectedRowData[0]);
        }
        else if (templates === "22") {
            excelName = "Work Experience"; // fallback/default name
            headers = Object.keys(selectedRowData[0]);
        }
        else if (templates === "23") {
            excelName = "Qualification Information"; // fallback/default name
            headers = Object.keys(selectedRowData[0]);
        } else if (templates === "49") {
            excelName = "Reporting Manager"; // fallback/default name
            headers = Object.keys(selectedRowData[0]);
        } else if (templates === "138") {
            excelName = "Open Leave Balance"; // fallback/default name
            headers = Object.keys(selectedRowData[0]);
        }
        else if (templates === "25") {
            excelName = "Attendance Raw Punch"; // fallback/default name
            headers = Object.keys(selectedRowData[0]);
        } else if (templates === "26") {
            excelName = "PaidDays"; // fallback/default name
            headers = Object.keys(selectedRowData[0]);
        } else if (templates === "27") {
            excelName = "Leave balance"; // fallback/default name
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

    const InsertexportToCSV = async () => {
        let excelName = "";
        let headers = [];

        if (templates === "1") {
            excelName = "Employee Information";
            headers = Object.keys(updatetableData[0]);
        } else if (templates === "19") {
            excelName = "Department Information"; // fallback/default name
            headers = Object.keys(updatetableData[0]);
        }
        else if (templates === "20") {
            excelName = "Designation Information"; // fallback/default name
            headers = Object.keys(updatetableData[0]);
        }
        else if (templates === "21") {
            excelName = "Child Information"; // fallback/default name
            headers = Object.keys(updatetableData[0]);
        }
        else if (templates === "22") {
            excelName = "Work Experience"; // fallback/default name
            headers = Object.keys(updatetableData[0]);
        }
        else if (templates === "23") {
            excelName = "Qualification Information"; // fallback/default name
            headers = Object.keys(updatetableData[0]);
        } else if (templates === "49") {
            excelName = "Reporting Manager"; // fallback/default name
            headers = Object.keys(updatetableData[0]);
        } else if (templates === "138") {
            excelName = "Open Leave Balance"; // fallback/default name
            headers = Object.keys(updatetableData[0]);
        }
        else if (templates === "25") {
            excelName = "Attendance Raw Punch"; // fallback/default name
            headers = Object.keys(updatetableData[0]);
        } else if (templates === "26") {
            excelName = "PaidDays"; // fallback/default name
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



    const handlePreviewData = () => {
        setShowHistoryModal(true);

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


    const handleRowSelect = ({ selectedRows }) => {
        setSelectedRowData(selectedRows);
    };
    //Muliple search
    const handleSearch = async () => {
        getSelectedSubCompanies();
        getSelectedDegisnation();
        getSelectedDepartment();
        getSelectedBranch();
        getSelectedEmpStatus();
        getSelectedEmpType();
        getSelectedGrade();
        getSelectedLevel();
        getSelectedsubDepartment();
        getSelectedSubBranch();
        if (modules === "1") { ExportWorkForce(); }
        else if (modules === "2") { ExportTimeOffice(templates); }
        setShowPopup(false);
        setEmployeeSearch("");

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
                //console.log("subDepts",subDepts);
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
                //console.log("subbranch",subDepts);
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
        setOutputShowHistoryModal(false);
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
    const selectedString = selectedValues.length > 0 ? selectedValues.join(",") : '1,2,3'; // Fallback to '1,2,3' if empty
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


    const handleModeChange = async (modeid) => {
        setUpdateTableData([]);
        setFileCount(0);
        setmode(modeid);
        if (modules === "1" && modeid === "1") { ExportWorkForce(); }
        if (modules === "2" && modeid === "1") { ExportTimeOffice(templates); }


    }

    const handleProcess = async () => {
        if (modules === "1") { InsertWorkForceData(); }
        if (modules === "2") { InsUpdTimeOfficeData(); }
        settemplates("");
        setmode("");
        setmodules("");
        setUpdateTableData([]);
        setModeDisabled(false);
    }

    function extractTagNamesFromXml(xmlString) {
        const parser = new DOMParser();
        const xml = parser.parseFromString(xmlString, 'text/xml');
        const table1 = xml.querySelector('Table1');

        if (!table1) return '';

        const tags = Array.from(table1.children)
            .map(el => el.tagName.trim())
            .filter(tag => !!tag); // remove empty or undefined

        return tags.join(',');
    }

    const employeeconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';
    
        const safe = (value) => {
            if (value === undefined || value === null || value === 'undefined') return '';
            return String(value)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&apos;');
        };
    
        const safeDate = (value) => {
            if (!value || value === 'undefined') return '';
            const d = new Date(value);
            return isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0]; // yyyy-MM-dd
        };
    
        let xml = `<NewDataSet>`;
    
        data.forEach((row) => {
            xml += `<Table1>`;
    
            // Safe string fields
            xml += `<SALUTAION>${safe(row["Salutation"])}</SALUTAION>`;
            xml += `<SEX>${safe(row["Gender"])}</SEX>`;
            xml += `<FIRST_NAME>${safe(row["First Name"])}</FIRST_NAME>`;
            xml += `<MIDDLE_NAME>${safe(row["Middle Name"])}</MIDDLE_NAME>`;
            xml += `<LAST_NAME>${safe(row["Last Name"])}</LAST_NAME>`;
            xml += `<FK_MSTBLOODGROUPCODE>${safe(row["Blood Group"])}</FK_MSTBLOODGROUPCODE>`;
    
            // Safe date fields
            xml += `<DOJ>${safeDate(row["Date Of Joining"])}</DOJ>`;
            xml += `<DOB>${safeDate(row["Date Of Birth"])}</DOB>`;
    
            xml += `<SALARIED>${safe(row["Employee Status"])}</SALARIED>`;
            xml += `<EMPLOYEETYPE>${safe(row["Employee Type"])}</EMPLOYEETYPE>`;
            xml += `<FATHER_NAME>${safe(row["Father Name"])}</FATHER_NAME>`;
            xml += `<MOTHER_NAME>${safe(row["Mother Name"])}</MOTHER_NAME>`;
            xml += `<MARRIED>${safe(row["Marital Status"])}</MARRIED>`;
            xml += `<PK_EMP_CODE>${safe(row["Employee Code"])}</PK_EMP_CODE>`;
            xml += `<FK_COSTCENTER_CODE>${safe(row["Sub Company"])}</FK_COSTCENTER_CODE>`;
            xml += `<FK_DESIG_CODE>${safe(row["Designation"])}</FK_DESIG_CODE>`;
            xml += `<FK_DEPT_CODE>${safe(row["Department"])}</FK_DEPT_CODE>`;
            xml += `<FK_SUBDEPT>${safe(row["Sub Department"])}</FK_SUBDEPT>`;
            xml += `<FK_LEVEL_CODE>${safe(row["Level"])}</FK_LEVEL_CODE>`;
            xml += `<FK_GRADE_CODE>${safe(row["Grade"])}</FK_GRADE_CODE>`;
    
            xml += `<FK_LOC_CODE>${safe(row["Branch"])}</FK_LOC_CODE>`;
            xml += `<FK_UNIT>${safe(row["Sub Branch"])}</FK_UNIT>`;
            xml += `<PERSEMAIL>${safe(row["Personal Email"])}</PERSEMAIL>`;
            xml += `<NOTICE_PERIOD>${safe(row["Notice Period"])}</NOTICE_PERIOD>`;
            xml += `<EMP_PHOTO_SCANCOPY>${safe(row["Employee Image"])}</EMP_PHOTO_SCANCOPY>`;
            xml += `<ADDRESS1>${safe(row["Current Address"])}</ADDRESS1>`;
            xml += `<ADDRESS3>${safe(row["Permanent Address"])}</ADDRESS3>`;
            xml += `<FK_COUNTRYCODE1>${safe(row["Current Country"])}</FK_COUNTRYCODE1>`;
            xml += `<FK_COUNTRYCODE2>${safe(row["Permanent Country"])}</FK_COUNTRYCODE2>`;
            xml += `<FK_STATECODE1>${safe(row["Current State"])}</FK_STATECODE1>`;
            xml += `<FK_STATECODE2>${safe(row["Permanent State"])}</FK_STATECODE2>`;
            xml += `<FK_CITY_CODE1>${safe(row["Current City"])}</FK_CITY_CODE1>`;
            xml += `<FK_CITY_CODE2>${safe(row["Permanent City"])}</FK_CITY_CODE2>`;
            xml += `<ZIP_CODE1>${safe(row["Current Zip"])}</ZIP_CODE1>`;
            xml += `<ZIP_CODE2>${safe(row["Permanent Zip"])}</ZIP_CODE2>`;
            xml += `<MARITAL_NAME>${safe(row["Spouse Name"])}</MARITAL_NAME>`;
            xml += `<DOM>${safeDate(row["Date Of Marriage"])}</DOM>`;
            xml += `<EMAIL>${safe(row["Email Address"])}</EMAIL>`;
            xml += `<DOC>${safeDate(row["Date of Confirmation"])}</DOC>`;
            xml += `<NATIONALITY>${safe(row["Nationality"])}</NATIONALITY>`;
    
            xml += `<SPOUSEDOB>${safeDate(row["Spouse Date of Birth"])}</SPOUSEDOB>`;
            xml += `<ACTIVE>${safe(row["Self Service"])}</ACTIVE>`;
            xml += `<REPORTSTO>${safe(row["Reporting Manager"])}</REPORTSTO>`;
            xml += `<STAFF_ID>${safe(row["Bio Metric Id"])}</STAFF_ID>`;
            xml += `<DOL>${safeDate(row["Date of Leaving"])}</DOL>`;
            xml += `<NOTICETYPE>${safe(row["Notice Type"])}</NOTICETYPE>`;
            xml += `<RELIGION>${safe(row["Religion"])}</RELIGION>`;
            xml += `<MOBILE_NO>${safe(row["Mobile No"])}</MOBILE_NO>`;
            xml += `<FUNTIONALREPORTING>${safe(row["Functional Manager"])}</FUNTIONALREPORTING>`;
            xml += `<FK_CONTRACTUALID>${safe(row["Contractual Status"])}</FK_CONTRACTUALID>`;
            xml += `<DO_RETIREMENT>${safeDate(row["Date of Retirement"])}</DO_RETIREMENT>`;
            xml += `<DOR>${safeDate(row["Date of Resignation"])}</DOR>`;
            xml += `<Employee_Type_Second>${safe(row["Employee Type Second"])}</Employee_Type_Second>`;
            xml += `<Employee_Type>${safe(row["Employee Type1"])}</Employee_Type>`;
    
            xml += `</Table1>`;
        });
    
        xml += `</NewDataSet>`;
        return xml;
    };
    

    const departmentconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';

        let xml = `<NewDataSet>`;

        data.forEach((row) => {
            xml += `  <Table1>`;

            xml += `<PK_DEPT>${row["Code"]}</PK_DEPT>`;
            xml += `<DEPT_DESC>${row["Department"]}</DEPT_DESC>`;

            xml += `  </Table1>`;
        });

        xml += `</NewDataSet>`;
        console.log(xml);
        return xml;

    };

    const designationconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';

        let xml = `<NewDataSet>`;

        data.forEach((row) => {
            xml += `  <Table1>`;

            xml += `<PK_DESIG>${row["Code"]}</PK_DESIG>`;
            xml += `<DESIG_DESC>${row["Designation"]}</DESIG_DESC>`;
            xml += `<MIN_SALARY_DES>${row["Min. Salary"]}</MIN_SALARY_DES>`;
            xml += `<MAX_SALARY_DES>${row["Max. Salary"]}</MAX_SALARY_DES>`;
            xml += `<MIN_EXP_DES>${row["Min. Experience"]}</MIN_EXP_DES>`;
            xml += `<MAX_EXP_DES>${row["Max. Experience"]}</MAX_EXP_DES>`;

            xml += `  </Table1>`;
        });

        xml += `</NewDataSet>`;
        return xml;
    };

    const childconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';
    
        // Escape XML special characters
        const safe = (value) => {
            if (value === undefined || value === null || value === 'undefined') return '';
            return String(value)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&apos;');
        };
    
        // Format valid dates, or return empty string
        const safeDate = (value) => {
            if (!value || value === 'undefined') return '';
            const d = new Date(value);
            return isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
        };
    
        let xml = `<NewDataSet>`;
    
        data.forEach((row) => {
            xml += `<Table1>`;
    
            xml += `<FK_EMP_CODE>${safe(row["Employee Code"])}</FK_EMP_CODE>`;
            xml += `<CHILDNAME>${safe(row["Name"])}</CHILDNAME>`;
            xml += `<CHILDDOB>${safeDate(row["Date Of Birth"])}</CHILDDOB>`;
            xml += `<CHILDGENDER>${safe(row["Gender"])}</CHILDGENDER>`;
            xml += `<REMARKS>${safe(row["Remarks"])}</REMARKS>`;
    
            xml += `</Table1>`;
        });
    
        xml += `</NewDataSet>`;
        return xml;
    };
    

    const workconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';
    
        const safe = (value) => {
            if (value === undefined || value === null || value === 'undefined') return '';
            return String(value)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&apos;');
        };
    
        const safeDate = (value) => {
            if (!value || value === 'undefined') return '';
            const d = new Date(value);
            return isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
        };
    
        let xml = `<NewDataSet>`;
    
        data.forEach((row) => {
            xml += `<Table1>`;
    
            xml += `<FK_EMP_CODE>${safe(row["Employee Code"])}</FK_EMP_CODE>`;
            xml += `<COMPANYNAME>${safe(row["Company Name"])}</COMPANYNAME>`;
            xml += `<FROMDATE>${safeDate(row["From Date"])}</FROMDATE>`;
            xml += `<TODATE>${safeDate(row["To Date"])}</TODATE>`;
            xml += `<MONTHS>${safe(row["Months"])}</MONTHS>`;
            xml += `<REMARKS>${safe(row["Job description"])}</REMARKS>`;
            xml += `<DESIGNATION>${safe(row["Designation"])}</DESIGNATION>`;
    
            xml += `</Table1>`;
        });
    
        xml += `</NewDataSet>`;
        return xml;
    };
    

    const qualificationconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';

        let xml = `<NewDataSet>`;

        data.forEach((row) => {
            xml += `  <Table1>`;

            xml += `<FK_EMP_CODE>${row["Employee Code"]}</FK_EMP_CODE>`;
            xml += `<FK_QUALIFICATIONCODE>${row["Qualification Name"]}</FK_QUALIFICATIONCODE>`;
            xml += `<NAMEOFINSTITUTE>${row["School / College"]}</NAMEOFINSTITUTE>`;
            xml += `<BOARDUNIVERSITYNAME>${row["Board/University"]}</BOARDUNIVERSITYNAME>`;
            xml += `<YEAROFPASSING>${row["Passing Year"]}</YEAROFPASSING>`;
            xml += `<PERCENTAGE>${row["Percentage"]}</PERCENTAGE>`;
            xml += `<GRADE>${row["Grade"]}</GRADE>`;
            xml += `<FK_SPECIFICATIONID>${row["Specialisation"]}</FK_SPECIFICATIONID>`;
            xml += `<QUALIFICATION_MODE>${row["Education Mode"]}</QUALIFICATION_MODE>`;

            xml += `  </Table1>`;
        });

        xml += `</NewDataSet>`;
        return xml;
    };

    const reportingconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';

        let xml = `<NewDataSet>`;

        data.forEach((row) => {
            xml += `  <Table1>`;

            xml += `<EMP_CODE>${row["Employee Code"]}</EMP_CODE>`;
            xml += `<FK_SANC_EMPID>${row["Reporting Manager"]}</FK_SANC_EMPID>`;
            xml += `<FUNCTIONAL_REPORTING>${row["Functional Manager"]}</FUNCTIONAL_REPORTING>`;

            xml += `  </Table1>`;
        });

        xml += `</NewDataSet>`;
        return xml;
    };

    const leavebalanceconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';

        let xml = `<NewDataSet>`;

        data.forEach((row) => {
            xml += `  <Table1>`;

            xml += `<FK_EMP_CODE>${row["Employee Code"]}</FK_EMP_CODE>`;
            xml += `<LEAVE_TYPE>${row["Leave Code"]}</LEAVE_TYPE>`;
            xml += `<LEAVES_REMAINING>${row["Leave Balance"]}</LEAVES_REMAINING>`;
            xml += `<ACTION_TYPE>${row["Action Type"]}</ACTION_TYPE>`;
            xml += `<LEAVE_COUNT>${row["Leave Count"]}</LEAVE_COUNT>`;

            xml += `  </Table1>`;
        });

        xml += `</NewDataSet>`;
        return xml;
    };

    const openleavebalconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';

        let xml = `<NewDataSet>`;

        data.forEach((row) => {
            xml += `  <Table1>`;

            xml += `<FK_EMP_CODE>${row["Employee Code"]}</FK_EMP_CODE>`;
            xml += `<LEAVE_TYPE>${row["Leave Code"]}</LEAVE_TYPE>`;
            xml += `<BAL_OPENING>${row["Opening Balance"]}</BAL_OPENING>`;

            xml += `  </Table1>`;
        });

        xml += `</NewDataSet>`;
        return xml;
    };

    const paiddaysbalconvertToXml = (data) => {
        if (!Array.isArray(data) || data.length === 0) return '';

        let xml = `<NewDataSet>`;

        data.forEach((row) => {
            xml += `  <Table1>`;

            xml += `<FK_EMP_CODE>${row["Employee Code"]}</FK_EMP_CODE>`;
            xml += `<CURR_MM>${row["Month"]}</CURR_MM>`;
            xml += `<CURR_YY>${row["Year"]}</CURR_YY>`;
            xml += `<tdays>${row["Total Days"]}</tdays>`;
            xml += `<PRESENT>${row["Present Days"]}</PRESENT>`;
            xml += `<SL>${row["Leave Days"]}</SL>`;
            xml += `<NH>${row["Holidays"]}</NH>`;
            xml += `<WOFF>${row["Weekly off days"]}</WOFF>`;
            xml += `<OTHRS>"0"</OTHRS>`;
            xml += `<WORKING_HRS>${row["Normal day OT Hrs."]}</WORKING_HRS>`;
            xml += `<WEEKLYOFF_HRS>${row["Weeklyoff OT Hrs."]}</WEEKLYOFF_HRS>`;
            xml += `<HOLIDAY_HRS>${row["Holiday OT Hrs."]}</HOLIDAY_HRS>`;
            xml += `<N_HOLIDAY_HRS>${row["National holiday OT Hrs."]}</N_HOLIDAY_HRS>`;

            xml += `  </Table1>`;
        });

        xml += `</NewDataSet>`;
        return xml;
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


    const InsertWorkForceData = async () => {
        setOutputShowHistoryModal(false);
        setOutputData([]);
        try {
            let xmlData = "";
            let xmlname = "";

            if (templates === "1") {
                xmlData = employeeconvertToXml(excelData);
                xmlname = extractTagNamesFromXml(xmlData);
            } else if (templates === "19") {
                xmlData = departmentconvertToXml(excelData);
            } else if (templates === "20") {
                xmlData = designationconvertToXml(excelData);
            } else if (templates === "21") {
                xmlData = childconvertToXml(excelData);
            } else if (templates === "22") {
                xmlData = workconvertToXml(excelData);
            } else if (templates === "23") {
                xmlData = qualificationconvertToXml(excelData);
            } else {
                xmlData = reportingconvertToXml(excelData);
            }

            const requestData = {
                xmldata: xmlData,
                mode: parseInt(mode),
                actionuser: globalValue,
                templateid: parseInt(templates),
                selectedcol: xmlname

            };
            console.log(requestData);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertWorkForceData}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                setOutputData(results);
                setOutputShowHistoryModal(true);
                setFileCount(0);

            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            setOutputShowHistoryModal(false);
            setOutputData([]);
        }
    };

    const InsUpdTimeOfficeData = async () => {
        setOutputData([]);
        try {
            let xmlData = "";


            if (templates === "27") {
                xmlData = leavebalanceconvertToXml(excelData);
            }else if(templates=="138")
            {xmlData = openleavebalconvertToXml(excelData);}
            else if(templates=="26")
            {xmlData = paiddaysbalconvertToXml(excelData);}
            else if(templates=="25")
            {xmlData = rawpunchconvertToXml(excelData);}


            const requestData = {
                xmldata: xmlData,
                mode: parseInt(mode),
                actionuser: globalValue,
                ipaddr: "",
                month:month,
                year:year,
                templateid:parseInt(templates)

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

            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            setOutputShowHistoryModal(false);
            setOutputData([]);
        }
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
    const [years, setYears] = useState([]);
    const [months, setMonths] = useState([]);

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
                    setMonths(data[0].fltMonth);
                } else {
                    throw new Error("Invalid data format: 'empapprstatus' is missing or not an array");
                }

                if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0].fltYear)) {
                    setYears(data[0].fltYear);
                } else {
                    throw new Error("Invalid data format: 'empapprstatus' is missing or not an array");
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchMonthYear();
    }, []);



    return (
        <>
            <div class="container-fluid-new topbar_margin">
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
                                    <Form.Select value={modules} onChange={(e) => handleModuleChange(e.target.value)}>
                                        <option value="">Select Module</option>
                                        {moduleslst.map((modul) => (
                                            <option key={modul.PK_MODULE_ID} value={modul.PK_MODULE_ID}>
                                                {modul.MODULENAME}
                                            </option>
                                        ))}
                                    </Form.Select>
                                </Col>
                            </Form.Group>

                            {/* Template */}
                            <Form.Group as={Row} className="col-md-6 mb-2 align-items-center">
                                <Form.Label column sm={4} className="fw-bold" style={{ color: "#605c5c" }}>
                                    Template
                                </Form.Label>
                                <Col sm={8}>
                                    <Form.Select value={templates} onChange={(e) => handleTemplateChange(e.target.value)}>
                                        {templateslst.length === 0 ? (<option value="">Loading...</option>) : (
                                            <>
                                                <option value="">Select Template</option>
                                                {templateslst.map((templ) => (
                                                    <option key={templ.MODULEID} value={templ.MODULEID}>
                                                        {templ.UPLOAD_NAME}
                                                    </option>
                                                ))}
                                            </>
                                        )}
                                    </Form.Select>
                                </Col>
                            </Form.Group>
                            {templates === "26" && (
                                <>
                                    {/* Month */}
                                    <Form.Group as={Row} className="col-md-6 mb-2 align-items-center">
                                        <Form.Label column sm={4} className="fw-bold" style={{ color: "#605c5c" }}>
                                            Month / Year
                                        </Form.Label>

                                        <Col sm={8}>
                                            <Row>
                                                <Col xs={6}>
                                                    <Form.Select
                                                        value={month}
                                                        onChange={(e) => {
                                                            handleMonthChange(e.target.value);
                                                            setMonth(e.target.value);
                                                        }}
                                                        disabled={modeDisabled}
                                                    >
                                                         {months.map((status) => (
                                            <option key={status.id} value={status.id}>
                                                {status.name}
                                            </option>
                                        ))}
                                                    </Form.Select>
                                                </Col>

                                                <Col xs={6}>
                                                    <Form.Select
                                                        value={year}
                                                        onChange={(e) => {
                                                            handleYearChange(e.target.value);
                                                            setYear(e.target.value);
                                                        }}
                                                        disabled={modeDisabled}
                                                    >
                                                       {years.map((status) => (
                                        <option key={status.id} value={status.id}>
                                            {status.name}
                                        </option>
                                    ))}
                                                    </Form.Select>
                                                </Col>
                                            </Row>
                                        </Col>
                                    </Form.Group>
                                </>
                            )}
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
            <div className="container-fluid-new mt-2">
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



            </div>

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

            {showPopup && (
                <div ref={popupRef} style={{ ...styles.popup, ...popupStyle }}>
                    <div className="row">
                        <div className="col-sm-12 mb-2">
                            <button className="btn me-2 btn_color" style={styles.btnColor} onClick={handleSearch}>Search</button>
                            <button className="btn btn_color" style={styles.btnColor} onClick={handleSearch}  >Clear Filter</button>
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
export default Imports;
