import React, { useState, useEffect, useRef, useMemo } from "react";
import * as XLSX from "xlsx"; // For Excel export
import DataTable from "react-data-table-component";
import config from "./config";
import axios from "axios";
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useGlobal } from "./GlobalContext";

import { useAuth } from "./AuthContext";
import Choices from "choices.js";
import 'choices.js/public/assets/styles/choices.min.css';
import parse from 'html-react-parser';
import { ToastContainer, toast } from "react-toastify";

const AttendanceMarkStatus = () => {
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
    //const [startDate, setStartDate] = useState();
    //const [endDate, setEndDate] = useState();
    const [filteredData, setFilteredData] = useState([]);
    const [searchText, setSearchText] = useState("");
    const employeeID = "KVK01305";
    const fileInputRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [selectedRows, setSelectedRows] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [fullHalfDay, setFullHalfDay] = useState("1");

    const [formData, setFormData] = useState({
        startDate: "",
        endDate: "",
    });

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prevState) => ({
            ...prevState,
            [name]: value, // Update only the changed field
        }));
    };

    const [excelData, setExcelData] = useState([]);

    const generateXML = (data) => {
        const xmlString = data.reduce((xml, employee) => {
            if (!employee["Employee Code"]) return xml; // Skip if Employee Code is empty

            const records = Object.entries(employee)
                .filter(([key, value]) => key.match(/^\d{2} \w{3} \d{4}$/) && value.trim()) // Extract only valid date keys & non-empty values
                .map(([date, status]) => {
                    const [IHALF, IINDHALF] = status.split("|"); // Split "A|A" into two parts
                    return `
            <Table1>
              <EMPCODE>${employee["Employee Code"]}</EMPCODE>
              <ATTENDANCE_DATE>${date}</ATTENDANCE_DATE>
              <IHALF>${IHALF || ""}</IHALF>
              <IINDHALF>${IINDHALF || ""}</IINDHALF>
              <ERROR></ERROR>
            </Table1>`;
                })
                .join(""); // Join to remove commas

            return records ? xml + records : xml; // Skip empty employees with no valid records
        }, "<NewDataSet>") + "\n</NewDataSet>";

        return xmlString;
    };

    const handleRowSelect = (state) => {
        if (state && state.selectedRows) {
            setSelectedRows(state.selectedRows);
        } else {
            setSelectedRows([]);
        }
    };


    const handleFileUpload = (event) => {
        const file = event.target.files[0];

        setFile(event.target.files[0]);

        if (file) {
            const reader = new FileReader();

            reader.onload = (e) => {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: "array" });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];
                const parsedData = XLSX.utils.sheet_to_json(sheet);

                setExcelData(parsedData);

                //const xmldata = generateXML(parsedData);
                //console.log(xmldata);
            };

            reader.readAsArrayBuffer(file);
        }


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
    //  console.log("End Date:", mendDate);




    // Fetch Data from API


    const UploadData = async (e) => {

        if (!file) {
            alert("Please select a file!");
            fileInputRef.current.focus();
            return;
        }

        setLoading(true); // Show loader

        const empcodefile = generateXML(excelData);
        const actionuser = globalValue;

        const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeDetailsImport}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                EmployeeCodeFile: empcodefile,
                ActionUser: actionuser
            }),
        });
        const result = await response.json();
        setLoading(false); // Show loader

        if (!response.ok) {
            // console.log("Failed to post data." + result.error);
            alert("failed");

        }
        else {

            // console.log("Posted Success:", result);
            alert("File upload success");
            exportToXLS(result);
        }

        if (fileInputRef.current) {
            fileInputRef.current.value = ""; // Clear file input
        }
    }


    const [leaveattstatus, setleaveattstatus] = useState([]);
    const [editingCell, setEditingCell] = useState(null); // Cell being edited
    const [editingValue, setEditingValue] = useState('');  // Local state for editing value
    const [originalValue, setOriginalValue] = useState('');
    const dropdownRef = useRef(null);
    // UseEffect to load data initially
    useEffect(() => {
        setFormData({
            ...formData,
            startDate: mstartDate,
            endDate: mendDate,
        });
        LoadData();
    }, []);



    const handleGoClick = () => {
        setSearchText("");
        LoadData();  // Now only called when the Go button is clicked
    };

    const handleDoubleClick = (row, key, index, half) => {
        console.log('Double-clicked on row:', row, 'Key:', key, 'Index:', index, 'Half :', half);
        GetEmpLeaveAttStatus(row["Employee Code"], key, half);

        setEditingCell({ rowIndex: index, key });
        setOriginalValue(row[key]); // Store original value before editing
        setEditingValue(row[key]); // Set the initial value for editing
        console.log('Editing cell state:', { rowIndex: index, key });
    };



    const LoadData = async (filters = {}) => {
        try {
            const startDate = formData.startDate === "" ? mstartDate : formData.startDate;
            const endDate = formData.endDate === "" ? mendDate : formData.endDate;

            const actionUser = globalValue;

            const cleanedEmployeeCodes = filters.employeeCode !== undefined
                ? filters.employeeCode
                : employeeSearch
                    .split(",")
                    .map(code => code.trim())
                    .filter(Boolean)
                    .join(","); // Ensure employeeCode is a string

            const requestBody = {
                subCompanyCode: subCompanyCode || null,
                departmentCode: departmentCode || null,
                subDepartmentCode: subdepartmentCode || null,
                gradeCode: gradeCode || null,
                designationCode: desigCode || null,
                levelCode: levelCode || null,
                employeeCode: cleanedEmployeeCodes || null,
                empName: '',
                branchCode: branchCode || null,
                subBranchCode: subbranchCode || null,
                fromDate: startDate || null,
                toDate: endDate || null,
                fullHalfDay: fullHalfDay || null,
                actionUser: actionUser || null,
                empStatus: empstatusCode || null,
                empType: emptypeCode || null,
                pageNumber: 0,
                pageSize: 10000,
                rqstSource: '' || null
            };

            const baseUrl = `${config.apiBaseUrl}${config.endpoints.GetAttendanceMarkStatusDetails}`;
            const response = await fetch(baseUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            const responseData = await response.json();

            if (response.ok) {
                setData(responseData);
                setFilteredData(responseData);
            } else {
                console.error("Error fetching data:", responseData);
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };



    const handleCellChange = (statusid, ddlText, row, key, index, currentValue, half) => {
        const arrddlText = ddlText.split('~');
        const updatedData = [...data];
        const fullHalfDayValue = arrddlText[0]?.trim() || ddlText.trim();

        let RetunTxt = '';
        let Updatefor = '';

        // Leave validation
        if (arrddlText.length === 2) {
            const leaveBalance = parseFloat(arrddlText[1].trim());
            const leaveValue = parseFloat(fullHalfDayValue);

            if (leaveBalance < leaveValue) {
                toast.error(`No leave balance for ${arrddlText[0]}`);
                RetunTxt = currentValue;
            } else {
                RetunTxt = arrddlText[0].trim();
                Updatefor = 'L';
            }
        } else {
            RetunTxt = ddlText.trim();
            Updatefor = 'A';
        }

        // 🧩 Split the cell value based on the pipe ('|')
        let firstHalf, secondHalf;

        const parts = currentValue.split('|');
        if (parts.length > 2) {
            firstHalf = parts[0];
            secondHalf = parts[1];
            console.warn('Invalid value detected, more than 2 parts: ', currentValue);
        } else {
            firstHalf = parts[0];
            secondHalf = parts[1] || '';
        }

        let newValue = currentValue;
        if (half === 'F') {
            newValue = `${fullHalfDayValue}|${secondHalf}`;
        } else if (half === 'S') {
            newValue = `${firstHalf}|${fullHalfDayValue}`;
        } else {
            newValue = fullHalfDayValue;
        }

        if (Updatefor && newValue !== currentValue) {
            updatedData[index][key] = newValue;
            setData(updatedData);
            const employeecode = row["Employee Code"];
            UpdateLeaveAttendanceStatus(employeecode, key, statusid, Updatefor, half);
            //toast.success("Status updated successfully");
            setEditingCell(null); // Hide the dropdown after change
        }
    };

    const handleOutsideClick = (event) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
            if (editingCell) {
                // If the user clicks outside, revert to the original value
                const updatedData = [...data];
                updatedData[editingCell.rowIndex][editingCell.key] = originalValue; // Revert to original value
                setData(updatedData);
                setEditingCell(null); // Hide the dropdown
            }
        }
    };

    useEffect(() => {
        // Attach event listener to the document to detect clicks outside
        document.addEventListener('click', handleOutsideClick);

        // Clean up event listener on unmount
        return () => {
            document.removeEventListener('click', handleOutsideClick);
        };
    }, [editingCell, data]);

    const columns = useMemo(() => {
        if (!data || data.length === 0) return [];

        const decodedOptions = leaveattstatus[0]?.STRINGVALUE
            ?.replace(/\\u003C/g, "<")
            .replace(/\\u003E/g, ">");

        let parsedOptions = [];
        if (decodedOptions) {
            const parser = new DOMParser();
            const doc = parser.parseFromString(`<select>${decodedOptions}</select>`, "text/html");
            parsedOptions = Array.from(doc.querySelectorAll("option")).map((opt) => ({
                value: opt.value,
                label: opt.textContent,
            }));
        }

        return Object.keys(data[0]).map((key) => ({
            name: key.toUpperCase(),
            selector: (row) => row[key],
            sortable: true,
            cell: (row, index) => {
                const cellValue = row[key];
                const isEditing = editingCell && editingCell.rowIndex === index && editingCell.key === key;


                if (cellValue && leaveattstatus[0]?.STRINGVALUE !== "") {
                    const isFull = !cellValue.includes("|");
                    const [firstHalf, secondHalf] = isFull ? [cellValue, null] : cellValue.split("|");
                    const half = isFull ? "" : (firstHalf ? "F" : "S");

                    return (
                        <span
                            style={{ cursor: "pointer" }}
                            onDoubleClick={() => handleDoubleClick(row, key, index, half)}
                        >
                            {isEditing ? (
                                isFull ? (
                                    <select
                                        ref={dropdownRef} // Attach ref to the select
                                        className="form-select"
                                        value={editingValue}
                                        onChange={(e) => {
                                            const ddlText = e.target.options[e.target.selectedIndex].text;
                                            const statusid = e.target.value;
                                            const currentValue = cellValue;
                                            const half = ""; // Single day (no pipe)
                                            const newValue = `${ddlText}`;
                                            setEditingValue(newValue); // Update local editing value
                                            handleCellChange(statusid, ddlText, row, key, index, currentValue, half);
                                        }}
                                    >
                                        {parsedOptions.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <div style={{ display: "flex", gap: "8px" }}>
                                        <select
                                            ref={dropdownRef} // Attach ref to the select
                                            className="form-select"
                                            value={firstHalf}
                                            onChange={(e) => {
                                                const ddlText = e.target.options[e.target.selectedIndex].text;
                                                const statusid = e.target.value;
                                                const currentValue = `${firstHalf}|${secondHalf}`;
                                                const half = "F"; // First half
                                                const newValue = `${ddlText}|${secondHalf}`;
                                                setEditingValue(newValue); // Update local editing value
                                                handleCellChange(statusid, ddlText, row, key, index, currentValue, half);
                                            }}
                                        >
                                            {parsedOptions.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                        |
                                        <select
                                            ref={dropdownRef} // Attach ref to the select
                                            className="form-select"
                                            value={secondHalf}
                                            onChange={(e) => {
                                                const ddlText = e.target.options[e.target.selectedIndex].text;
                                                const statusid = e.target.value;
                                                const currentValue = `${firstHalf}|${secondHalf}`;
                                                const half = "S"; // Second half
                                                const newValue = `${firstHalf}|${ddlText}`;
                                                setEditingValue(newValue); // Update local editing value
                                                handleCellChange(statusid, ddlText, row, key, index, currentValue, half);
                                            }}
                                        >
                                            {parsedOptions.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )
                            ) : (
                                <span>{cellValue}</span>
                            )}
                        </span>
                    );
                }
                return cellValue;
            },
        }));
    }, [data, editingCell, leaveattstatus, editingValue]);


    const UpdateLeaveAttendanceStatus = async (empCode, attDate, statusID, updFor, half) => {


        try {
            const requestData = {
                empcode: empCode,
                attdate: attDate,
                statusid: statusID,
                updatefor: updFor,
                halfdaytype: half,
                actionuser: globalValue

            };
            console.log(requestData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateLeaveAttendanceStatus}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                console.log("Result", results[0].RESULT);
                toast.success(results[0].RESULT);

            }

        } catch (error) {

            toast.error("An error occurred while submitting the request.");
        }
    }



    const GetEmpLeaveAttStatus = async (employeecode, adate, half) => {

        try {
            const requestData = {
                empcode: employeecode,
                attdate: adate,
                halfdaytype: half,
                actionuser: globalValue

            };

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmpLeaveAttStatus}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const responseData = await response.json();
                console.log("Leaveattstatus", data);
                if (responseData[0]?.STRINGVALUE === "") {
                    // If STRINGVALUE is empty, show an info toast and return early
                    toast.info("You cannot change this status");
                    return;
                }

                // If STRINGVALUE is not empty, proceed with the data update
                setleaveattstatus(responseData);

            }

        } catch (error) {

            //toast.error(error);
        }
    }


    // Export to CSV function
    const exportToCSV = () => {
        const exportData = selectedRows.length > 0 ? selectedRows : filteredData;

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Employees");
        XLSX.writeFile(wb, "Employees.xlsx");
    };

    // Export to CSV function
    const exportToXLS = (jsondata) => {
        const ws = XLSX.utils.json_to_sheet(jsondata);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Employees");
        XLSX.writeFile(wb, "EmployeesErrorData.xlsx");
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
                // console.log("subDepts", subDepts);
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
            //  console.log("Fetched SubDept:", data);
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
        // console.log(allSubBranch);

        setoptSubBranch(allSubBranch);
    };

    const fetchsubBranch = async (branchID) => {
        try {

            const subBranchRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getSubBranchData}/${branchID}`);

            const data = await subBranchRes.json();
            //  console.log("Fetched SubBranch:", data);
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



    return (
        <>
            <div className="container-fluid-new mt-4">
                <div className="container-fluid-new topbar_margin" >
                    <div class="row mb-2">
                        <div class="d-flex justify-content-between w-100">
                            <div>
                                <h4 class="text-primary text_color mb-3" style={{ textDecoration: "underline" }}>Mark Status </h4>
                            </div>

                            <div>
                                <a ref={buttonRef} className="btn-red" style={styles.btnRed} onClick={togglePopup}>
                                    <i className="bi bi-list-task"></i>
                                </a>
                            </div>


                        </div>
                    </div>
                    <div class="row">

                        <div class="col-md-8 col-sm-12">
                            <h5 style={{ textAlign: "center" }}>Search</h5>
                        </div>
                        <div class="col-md-2 col-sm-12">
                            <h5 style={{ textAlign: "center" }}>Upload</h5>
                        </div>
                    </div>
                    <div className="row mt-3">

                        <form onSubmit={handleSearch}>
                            <div className="align-items-center row">
                                <div className="col-auto fw-bold">
                                    <label className="form-label">Attendance Date</label>
                                </div>
                                <div className="col-md-2">
                                    <input
                                        type="date"
                                        className="form-control me-2"
                                        name="startDate"
                                        value={formData.startDate}
                                        onChange={handleChange}
                                        placeholder="From Date"
                                    />
                                </div>
                                <div className="col-md-2">
                                    <input
                                        type="date"
                                        className="form-control"
                                        name="endDate"
                                        value={formData.endDate}
                                        onChange={handleChange}
                                        placeholder="To Date"
                                    />
                                </div>
                                <div className="col-md-2">
                                    <button
                                        type="button"
                                        className="btn btn-primary btn_color"
                                        onClick={handleGoClick}
                                    >
                                        Go
                                    </button>
                                </div>
                                {/* File Upload */}

                                <div className="col-auto">
                                    <input
                                        type="file"
                                        accept=".xls,.xlsx"
                                        className="form-control"
                                        style={{ width: "285px" }}
                                        onChange={handleFileUpload}
                                        ref={fileInputRef}

                                    />
                                </div>
                                <div className="col-auto">
                                    <button type="button" className="btn btn-primary btn_color" onClick={UploadData} disabled={loading}>
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm"></span> Uploading...
                                            </>
                                        ) : (
                                            "Upload File"
                                        )}
                                    </button></div>
                            </div>
                            <div className="mt-1"></div>
                            <div className="align-items-center row">
                                <div className="col-auto fw-bold">
                                    <label className="form-label">Update For</label>
                                </div>
                                <div className="col-md-2">
                                    <select className="form-select" value={fullHalfDay} onChange={(e) => setFullHalfDay(e.target.value)}>
                                        <option value="1">Full Day</option>
                                        <option value="0.5">Half Day</option>
                                    </select>
                                </div>
                                <div className="mt-2">
                                    <b>"You cannot change the status when any request is pending in the workflow"</b>
                                    <br />
                                    1. If you change any status from the UI, the actual punches would not be considered while processing attendance.
                                    <br />
                                    2. If you want the actual punch, select the status 'As per actual'.
                                </div>
                            </div>
                        </form>

                    </div>
                </div >
                <div className="container-fluid-new mt-2">
                    <div class="col-md-12 white-bg text-right">
                        <p><strong><i class="fa fa-caret-right text-info"></i>&nbsp;<small>Note: Double click to change status.</small></strong></p>
                    </div>
                    {/* Export Button */}
                    <div className="d-flex justify-content-end mb-3">
                        <Form.Control
                            type="text"
                            placeholder="Search..."
                            value={searchText}
                            onChange={handleSearch}
                            style={{ width: "200px" }}
                        />
                        <Button variant="success" style={{ marginLeft: '10px' }} onClick={exportToCSV}>Export to Excel</Button>
                    </div>

                    <DataTable
                        title="Employees Punching Data"
                        data={filteredData}
                        columns={columns}
                        pagination
                        highlightOnHover
                        striped
                        responsive
                        //selectableRows
                        //onSelectedRowsChange={handleRowSelect}
                        //fixedHeader
                        //fixedHeaderScrollHeight="400px"
                        customStyles={customStyles}
                        paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                        paginationComponentOptions={{
                            rowsPerPageText: 'Rows per page:',
                            rangeSeparatorText: 'of',
                            selectAllRowsItem: true,
                            selectAllRowsItemText: 'All',
                        }}
                    />
                </div>
                <ToastContainer />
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


export default AttendanceMarkStatus;
