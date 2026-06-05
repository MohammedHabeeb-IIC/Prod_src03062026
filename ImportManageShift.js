import React, { useState, useEffect, useRef } from "react";
import * as XLSX from "xlsx"; // For Excel export
import DataTable from "react-data-table-component";
import config from "./config";
import axios from "axios";
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useGlobal } from "./GlobalContext";
import { ToastContainer, toast } from "react-toastify";
import { useAuth } from "./AuthContext";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { FaDownload } from "react-icons/fa";

const ImportManageShift = () => {
    const [policyName, setPolicyName] = useState([]);
    const [policyid, setPolicyId] = useState("2,3,4");

    const [data, setData] = useState([]);
    //const [startDate, setStartDate] = useState();
    //const [endDate, setEndDate] = useState();
    const [filteredData, setFilteredData] = useState([]);
    const [searchText, setSearchText] = useState("");    
    const [columns, setColumns] = useState([]);
    const fileInputRef = useRef(null);
    const [loading, setLoading] = useState(false);  
    const [loadings, setLoadings] = useState(false);   
    const [file, setFile] = useState(null);
    const [month, setMonth] = useState([]);
    const [year, setYear] = useState([]);
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1; // Months are 0-indexed (0 = January)
    const currentYear = currentDate.getFullYear();
    const [monthvalue, setMonthValue] = useState(currentMonth);
    const [yearvalue, setYearValue] = useState(currentYear);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");


    const { globalValue, setGlobalValue } = useGlobal();



    useEffect(() => {
        const dates = getMonthStartEndDates(monthvalue, yearvalue);

        if (dates) {
            LoadData(dates.startDate, dates.endDate);
        }
    }, []);

    useEffect(() => {
        getMonthStartEndDates(monthvalue, yearvalue);
    }, [monthvalue, yearvalue]);


    const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0"); // Ensure 2-digit month
        const day = String(date.getDate()).padStart(2, "0"); // Ensure 2-digit day
        return `${year}-${month}-${day}`;
    };

    const getMonthStartEndDates = (selectedMonth, selectedYear) => {
        if (!selectedMonth || !selectedYear) return;
        //console.log(selectedMonth);
        const months = parseInt(selectedMonth, 10);
        const years = parseInt(selectedYear, 10);

        if (isNaN(months) || isNaN(years) || months < 1 || months > 12 || years < 1) {
            alert("Invalid month or year");
            return;
        }

        // Create valid date objects
        const startDateObj = new Date(years, months - 1, 1); // First day of the month
        const endDateObj = new Date(years, months, 0); // Last day of the month

        // Ensure Date objects are valid
        if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
            alert("Error calculating dates");
            return;
        }

        // Format dates manually to prevent timezone shifts
        const formattedStartDate = formatDate(startDateObj);
        const formattedEndDate = formatDate(endDateObj);

        //console.log(formattedStartDate);
        //console.log(formattedEndDate);

        setStartDate(formattedStartDate);
        setEndDate(formattedEndDate);
        return { startDate: formattedStartDate, endDate: formattedEndDate };
    };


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

    }, []);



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
              <SHIFT_CODE>${IHALF || ""}</SHIFT_CODE>              
            </Table1>`;
                })
                .join(""); // Join to remove commas

            return records ? xml + records : xml; // Skip empty employees with no valid records
        }, "<NewDataSet>") + "\n</NewDataSet>";

        return xmlString;
    };

    const handleGo = (e) => {

        const dates = getMonthStartEndDates(monthvalue, yearvalue);
        LoadData(dates.startDate, dates.endDate);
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

    const getStartAndEndDate = (month, year) => {
        const firstDay = new Date(year, month - 1, 1); // First day of the month
        const lastDay = new Date(year, month, 0); // Last day of the month

        return {
            formattedStartDate: firstDay.toISOString().split("T")[0],
            formattedEndDate: lastDay.toISOString().split("T")[0],
        };
    };


    const UploadData = async (e) => {
        e.preventDefault();
        if (!file) {
            alert("Please select a file!");
            fileInputRef.current.focus();
            return;
        }

        setLoading(true); // Show loader

        const empcodefile = generateXML(excelData);
        const actionuser = globalValue;

        const response = await fetch(`${config.apiBaseUrl}${config.endpoints.ImportAssignShift}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                EmployeeCodeFile: empcodefile,
                ActionUser: actionuser
            }),
        });
        const data = await response.json();
        setLoading(false); // Show loader

        if (!response.ok) {
            toast.error("Failed to post data." + data.error);


        }
        else {

            toast.success(data.results);


        }

        if (fileInputRef.current) {
            fileInputRef.current.value = ""; // Clear file input
        }
        const dates = getMonthStartEndDates(monthvalue, yearvalue);
        LoadData(dates.startDate, dates.endDate);
    }

    const LoadData = async (startDate, endDate) => {
        setLoadings(true);
        //console.log(startDate);
        //console.log(endDate);
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetAsignShiftViewAll}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    "fromDate": startDate,
                    "toDate": endDate,
                    "subCode": "",
                    "depCode": "",
                    "subdepCode": "",
                    "grdCode": "",
                    "disCode": "",
                    "levCode": "",
                    "empCode": "",
                    "brnCode": "",
                    "subbrCode": "",
                    "empName": "",
                    "actionUser": globalValue,
                    "empStatus": "1,2,3,6",
                    "empType": "",
                    "policyID": policyid
                }),
            });

            if (!response.ok) {
                setData([]);
                setFilteredData([]);
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();
            //console.log("Raw API Response:", data); // ✅ Log before using data

            if (!data || data.length === 0) { // ✅ Proper check for empty array
                setData([]);
                setFilteredData([]);
                throw new Error("Empty response received from API");
            }

            setData(data);
            setFilteredData(data);

            if (data.length > 0) {
                const generatedColumns = Object.keys(data[0]).map((key) => ({ // ✅ Fixed data reference
                    name: key,
                    selector: row => row[key],
                    sortable: true,
                }));
                setColumns(generatedColumns);
                //console.log("Generated Columns:", generatedColumns);
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        }
        setLoadings(false);
    };





    // Export to CSV function
    const exportToCSV = async () => {
        if (!data || data.length === 0) {
            console.error("No data available for export.");
            return;
        }

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("EmployeeShiftList");

        // Define headers
        const headers = Object.keys(data[0]);

        // Add header row with styling
        const headerRow = worksheet.addRow(headers);
        headerRow.eachCell((cell) => {
            cell.font = { bold: true, color: { argb: "FFFFFF" } }; // White text
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "e85151" } }; // Blue background

        });

        // Add data rows
        data.forEach((row) => {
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
        saveAs(blob, "EmployeeShiftList.xlsx");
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
                fontSize: "14px",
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

    return (<div className="container mt-4">
        <div className="container form-container topbar_margin" >
            <div class="row">

                <div class="col-md-8 col-sm-12">
                    <h5 style={{ textAlign: "center" }}>Search</h5>
                </div>
                <div class="col-md-2 col-sm-12">
                    <h5 style={{ textAlign: "center" }}>Upload</h5>
                </div>
            </div>
            <div className="row mt-3">
                <div className="col-auto">
                    <form
                        className="row"
                        onSubmit={handleSearch}
                    >
                        <div className="col-auto fw-bold mt-1">
                            Month Year</div>
                        <div className="col-auto">
                            <Form.Select value={monthvalue} onChange={(e) => setMonthValue(e.target.value)}>

                                {month.map((status) => (
                                    <option key={status.id} value={status.id}>
                                        {status.name}
                                    </option>
                                ))}
                            </Form.Select>
                        </div>
                        <div className="col-auto">
                            <Form.Select value={yearvalue} onChange={(e) => setYearValue(e.target.value)}>

                                {year.map((status) => (
                                    <option key={status.id} value={status.id}>
                                        {status.name}
                                    </option>
                                ))}
                            </Form.Select>
                        </div>
                        <div className="col-auto fw-bold mt-1">
                            Rule</div>
                        <div className="col-auto">
                            <Form.Select value={policyid} onChange={(e) => setPolicyId(e.target.value)} className="form-select mandatory">
                                <option value="2,3,4">All</option>
                                {policyName.map((policy) => (
                                    <option key={policy.id} value={policy.id}>
                                        {policy.name}
                                    </option>
                                ))}
                            </Form.Select>
                        </div>
                        <div className="col-auto">
                            <button type="button" className="btn btn-primary btn_color" onClick={handleGo}>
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
                    </form>
                </div>
            </div>
        </div >
        <div className="container form-container mt-4">
            {/* Export Button */}
            <div className="d-flex justify-content-between align-items-center mb-3">
                <Form.Control
                    type="text"
                    placeholder="Search..."
                    value={searchText}
                    onChange={handleSearch}
                    style={{ width: "200px" }}
                />
                <Button variant="success" onClick={exportToCSV} className="flex items-center gap-2">
                    <FaDownload className="w-5 h-5" /> Download Template
                </Button>
            </div>
            {loadings ? (
                <>
                    <span className="spinner-border spinner-border-sm"></span> loading...
                </>
            ) : (
                <DataTable

                    data={filteredData}
                    columns={columns}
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
            )}
        </div>
    </div>
    );
};

export default ImportManageShift;
