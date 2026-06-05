import React, { useState, useEffect, useRef } from "react";
import * as XLSX from "xlsx"; // For Excel export
import DataTable from "react-data-table-component";
import config from "./config";
import axios from "axios";
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useGlobal } from "./GlobalContext";

import { useAuth } from "./AuthContext";

const AttendanceMarkStatus = () => {
    const [data, setData] = useState([]);
    //const [startDate, setStartDate] = useState();
    //const [endDate, setEndDate] = useState();
    const [filteredData, setFilteredData] = useState([]);
    const [searchText, setSearchText] = useState("");
    const employeeID = "KVK01305";
    const [columns, setColumns] = useState([]);
    const fileInputRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState(null);

    const { globalValue, setGlobalValue } = useGlobal();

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

    //console.log("Start Date:", mstartDate);
    //console.log("End Date:", mendDate);




    // Fetch Data from API
    useEffect(() => {
        setFormData({ ...formData, startDate: mstartDate, endDate: mendDate });
        LoadData();

    }, []); // Add dependencies if these might change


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

            //console.log("Posted Success:", result);
            alert("File upload success");
            exportToXLS(result);
        }

        if (fileInputRef.current) {
            fileInputRef.current.value = ""; // Clear file input
        }
    }

    const LoadData = () => {


        const startDate = formData.startDate === "" ? mstartDate : formData.startDate;
        const endDate = formData.endDate === "" ? mendDate : formData.endDate;

    



        axios
            .get(`${config.apiBaseUrl}${config.endpoints.GetAttendanceMarkStatusDetails}/${globalValue}/${startDate}/${endDate}`)
            .then((response) => {
                setData(response.data);
                setFilteredData(response.data);

                // Generate column definitions dynamically
                const generatedColumns = Object.keys(response.data[0]).map((key) => ({
                    name: key.toUpperCase(),
                    selector: row => row[key],
                    sortable: true,
                }));
                setColumns(generatedColumns);
            })
            .catch((error) => {
                console.error("Error fetching data:", error);
            });


    }

    // Export to CSV function
    const exportToCSV = () => {
        const ws = XLSX.utils.json_to_sheet(data);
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

    return (<div className="container mt-4">
        <div className="container form-container" >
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
                        <div className="col-auto mt-1">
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
                        <div className="col-auto mt-1">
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
                        <div className="col-auto">
                            <button type="button" className="btn btn-primary" onClick={LoadData}>
                                Search
                            </button>
                        </div>
                        {/* File Upload */}
                        
                        <div className="col-auto">
                            <input
                                type="file"
                                accept=".xls,.xlsx"
                                className="form-control"
                                style={{width:"285px"}}
                                onChange={handleFileUpload}
                                ref={fileInputRef}

                            />
                        </div>
                        <div className="col-auto">
                            <button type="button" className="btn btn-primary" onClick={UploadData} disabled={loading}>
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
        <div className="container form-container">
            {/* Export Button */}
            <div className="d-flex justify-content-end mb-3">
                <Form.Control
                    type="text"
                    placeholder="Search..."
                    value={searchText}
                    onChange={handleSearch}
                    style={{ width: "200px",marginRight: "10px" }}
                />
                <Button variant="success" onClick={exportToCSV}>Export to Excel</Button>
            </div>

            <DataTable
                title="Employees Punching Data"
                data={filteredData}
                columns={columns}
                pagination
                highlightOnHover
                striped
                responsive
                selectableRows
                fixedHeader
                fixedHeaderScrollHeight=""
                customStyles={customStyles}
            />
        </div>
    </div>
    );
};

export default AttendanceMarkStatus;
