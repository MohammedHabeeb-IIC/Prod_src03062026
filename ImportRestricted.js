import React, { useEffect, useState, memo, useMemo } from "react";
import { Form, Button } from "react-bootstrap";
import DataTable from "react-data-table-component";
import Modal from 'react-bootstrap/Modal';
import * as XLSX from "xlsx";
import { useGlobal } from "./GlobalContext";
import axios from "axios";
import config from "./config";
import { ToastContainer, toast } from "react-toastify";



const ImportRestricted = ({ showHolidayImportModal, handleClickCloseImportModel, importData, sendYearToParent, handleClickImport }) => {

    const [isProcessing, setIsProcessing] = useState(false);
    const { globalValue, setGlobalValue } = useGlobal();
    const [importTableData, setImportTableData] = useState([]);
    const [uplodTableData, setUploadTableData] = useState([])
    const [searchText, setSearchText] = useState("");
    const [holidayData, setHolidayData] = useState([]);
    const [selectedYear, setSelectedYear] = useState(2025);
    const [file, setFile] = useState(null);
    const [uploadedData, setUploadedData] = useState([]);
    const [uploadStatus, setUploadStatus] = useState(false);
    const [showProcessStatus, setShowProcessStatus] = useState(false);
    const [processData, setProcessData] = useState([]);

    const importListColumns = [
        {
            name: "Employee Code",
            selector: (row) => row['Employee Code'],
            hide: true
        },
        {
            name: "Name",
            selector: (row) => row.Name,
            sortable: true,
            wrap: true
        },
        {
            name: "Deprtment",
            selector: (row) => row.Deprtment,
            sortable: true,
            wrap: true
        },
        {
            name: "Designation",
            selector: (row) => row.Designation,
            sortable: true,
            wrap: true
        },
        {
            name: "Year",
            selector: (row) => row.Year,
            sortable: true,
            wrap: true
        },
        {
            name: "Limit",
            selector: (row) => row.Limit,
            sortable: true,
            wrap: true
        },
    ];

    const processListColumns = [
        {
            name: "Employee Code",
            selector: (row) => row['Employee Code'],
            hide: true
        },
        {
            name: "Limit",
            selector: (row) => row.Limit,
            sortable: true,
            wrap: true
        },
        {
            name: "Message",
            selector: (row) => row.Message,
            sortable: true,
            wrap: true
        }
    ];

    useEffect(() => {
        setUploadedData([]);
        if (file) {
            setUploadTableData(file);
        } else {
            if (searchText) {
                const filtered = importData.filter((item) =>
                    Object.values(item).some((value) =>
                        String(value).toLowerCase().includes(searchText.toLowerCase())
                    )
                );
                setImportTableData(filtered);
            } else {
                setImportTableData(importData);
            }
        }
    }, [file, importData, searchText]);

    const handleSearch = (e) => {
        const searchText = e.target.value;
        setSearchText(searchText);
    };

    const handleYearChange = (event) => {
        setSelectedYear(event.target.value);
    };

    const handleClickGoYear = () => {
        sendYearToParent(selectedYear);
    }

    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear + 1; year >= 2016; year--) {
        years.push(year);
    }

    const exportToCSV = () => {
        const formattedData = importData.map((row) => {
            return {
                "Employee Code": row['Employee Code'],
                "Name": row.Name,
                "Deprtment": row.Deprtment,
                "Designation": row.Designation,
                "Year": row.Year,
                "Limit": row.Limit
            };
        });

        const ws = XLSX.utils.json_to_sheet(formattedData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "RestrictedHoliday");
        XLSX.writeFile(wb, "RestrictedHoliday.xlsx");
    };

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file && file.name.endsWith('.xlsx')) {
            setFile(file);
            setUploadStatus(true);
            readExcelFile(file);
        } else {
            alert("Please upload a valid Excel (.xlsx) file.");
        }
    };

    const readExcelFile = (file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const data = e.target.result;

            const workbook = XLSX.read(data, { type: "binary" });

            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];

            const jsonData = XLSX.utils.sheet_to_json(worksheet);
            console.log("Imported Excel Data:", jsonData);
            setImportTableData(jsonData);
            setUploadTableData(jsonData);
        };

        reader.readAsBinaryString(file);
    };
    const handleClose = () => setShowProcessStatus(false);

    const handleFileUpload = async () => {
        
        if (uplodTableData.length > 0) {
            const xmlRows = uplodTableData.map((item) => `
                <Table1>
                    <FK_EMP_CODE>${item['Employee Code']}</FK_EMP_CODE>
                    <RH_LIMIT>${item.Limit}</RH_LIMIT>
                    <RH_YEAR>${item.Year}</RH_YEAR>
                </Table1>
            `).join('');

            const reqData = {
                XMLDATA: `<NewDataSet>${xmlRows}</NewDataSet>`,
                ACTIONUSER: globalValue,
            }

            try {
                const url = `${config.apiBaseUrl}${config.endpoints.InsertRHLIMITUpload}`;
                const response = await axios.post(url, reqData, {
                    headers: { "Content-Type": "application/json" }
                });

                if (response.statusText === "OK") {

                    setProcessData(response.data);
                    setShowProcessStatus(true);
                    setUploadStatus(false);
                }
            } catch (error) {
                console.error("Error:", error);
                toast.error("An error occurred while saving.");
            }
        } else {
            toast.warning("Please upload excel(.xlsx) file.");
        }
    };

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

    return (
        <>
        {isProcessing && (
                <div className="page-overlay">
                    <div className="processing-box">
                        Processing...
                    </div>
                </div>
            )}
            <Modal
                size="xl"
                show={showHolidayImportModal}
                onHide={() => handleClickCloseImportModel()}
            >
                <Modal.Header closeButton>
                    <h4 className="text-primary mb-2 text_color" style={{ textDecoration: "underline", color: "red" }} >
                        Import Restricted Holiday Limit
                    </h4>
                </Modal.Header>

                <Modal.Body>
                    <div className="container form-container ">

                        <div class="row">
                            <div class="col-md-6 col-sm-12">
                                <h5 className='text-center'>Search</h5>
                            </div>
                            <div class="col-md-3 offset-2 col-sm-12">
                                <h5 className='text-center'>Actions</h5>
                            </div>
                        </div>
                        <div class="row mt-3">
                            <div class="col-md-8 col-sm-12" style={{ borderRightStyle: 'groove' }}>
                                <div class="row g-3">
                                    <div className="col-sm-3">
                                        <label style={{ float: 'right', position: 'relative', top: '4px' }}>Year</label>
                                    </div>

                                    <div class="col-sm-3">
                                        <select id="year" className="form-select" value={selectedYear} onChange={handleYearChange}>
                                            <option value="">Select Year</option>
                                            {years.map((year) => (
                                                <option key={year} value={year}>
                                                    {year}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div class="col-sm-3">
                                        <Button variant="secondary" className="btn_color" onClick={() => handleClickGoYear()}>Go</Button>
                                    </div>

                                </div>
                            </div>

                            <div class="col-md-4 col-sm-12 d-flex">
                                <div style={{ marginLeft: '20px' }}>
                                    <input
                                        type="file"
                                        accept=".xlsx"
                                        onChange={handleFileChange}
                                        style={{ display: "none" }}
                                        id="fileUpload"
                                    />
                                    <Button
                                        variant={uploadStatus ? "secondary" : "secondary"}
                                        onClick={() => document.getElementById('fileUpload').click()}
                                        style={{
                                            position: "relative",
                                            fontSize: "1rem",
                                            padding: "6px 20px",
                                        }}
                                    >
                                        {uploadStatus && (
                                            <span
                                                style={{
                                                    position: "absolute",
                                                    top: "-5px",
                                                    right: "-5px",
                                                    backgroundColor: "red",
                                                    borderRadius: "50%",
                                                    color: "#fff",
                                                    padding: "3px 7px",
                                                    fontSize: "12px",
                                                    fontWeight: "bold",
                                                    minWidth: "20px",
                                                    textAlign: "center",
                                                    lineHeight: "16px",
                                                }}
                                            >
                                                1
                                            </span>
                                        )}
                                        Upload
                                    </Button>
                                </div>
                                <div style={{ marginLeft: '5px' }}>
                                    <Button variant="primary" className="btn_color" onClick={handleFileUpload} disabled={importTableData && importTableData.length === 0}>Process</Button>                                </div>
                            </div>

                        </div>
                    </div>
                    <div className="container form-container mt-3">
                        <div className="d-flex mb-2" style={{ float: 'right', marginRight: '2rem' }}>
                            <Form.Control
                                type="text"
                                placeholder="Search..."
                                value={searchText}
                                onChange={(e) => handleSearch(e)}
                                style={{ width: "200px" }}
                            />
                            <Button
                                variant="success"
                                style={{ marginLeft: "10px" }}
                                onClick={() => exportToCSV()}
                            >
                                Download Excel
                            </Button>
                        </div>

                        <DataTable
                            columns={importListColumns}
                            data={importTableData}
                            pagination
                            highlightOnHover
                            striped
                            paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                            paginationComponentOptions={{
                                rowsPerPageText: "Rows per page:",
                                rangeSeparatorText: "of",
                                selectAllRowsItem: true,
                                selectAllRowsItemText: "All"
                            }}
                        />
                    </div>
                </Modal.Body>

            </Modal>
            <Modal show={showProcessStatus} onHide={handleClose} size="lg" >
                <Modal.Header closeButton>
                    <Modal.Title>Bulk Upload Logs</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <DataTable

                        columns={processListColumns}
                        data={processData}
                        customStyles={customStyles}
                    />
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

export default ImportRestricted;

