import React, { useState, useEffect, useCallback } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { useLocation, Link } from "react-router-dom";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import "./style.css";
import "./Footer.css";
import "./general.css";
import "./Timeline.css";
import { Form, Button, Modal, Row, Col, Tab, Tabs, Accordion, Dropdown } from 'react-bootstrap';
import { ToastContainer, toast } from "react-toastify";
import DataTable from "react-data-table-component";
import Select, { components } from 'react-select';
import { Autocomplete, TextField, CircularProgress } from "@mui/material";
import 'font-awesome/css/font-awesome.min.css';
import { FaFilePdf, FaFileExcel } from 'react-icons/fa';
import ExcelJS from "exceljs";

const Salary = () => {

    const [isProcessing, setIsProcessing] = useState(false);
    const location = useLocation();
    const { globalValue, setGlobalValue } = useGlobal();

    // Tab title to eventKey mapping
    const tabMap = {
        "Salary Details": "salarydetails",
        "Salary Process": "salaryprocess",

    };

    const [activeTab, setActiveTab] = useState("salaryprocess");

    //Imports
    const [updatetableData, setUpdateTableData] = useState([]);
    const [modules, setmodules] = useState("");
    const [moduleslst, setmoduleslst] = useState([]);
    const [templates, settemplates] = useState("");
    const [templateslst, settemplateslst] = useState([]);
    const [mode, setmode] = useState("");
    const [modeDisabled, setModeDisabled] = useState(false);
    const [fileCount, setFileCount] = useState(0);
    const [excelData, setExcelData] = useState([]);


    const fetchTemplate =async () =>{

        const empID = globalValue;
        const mid = Number(3);
        const page = 'null';
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETBULKUPLOADLIST}/${mid}/${empID}/${page}`);
            const data = await response.json();

            if (data.length > 0) {
                const filteredData = data.filter(item => ["8", "9", "15", "16", "18"].includes(item.MODULEID));                    
                settemplateslst(filteredData);
            }

        } catch (error) {
            console.error('Error fetching data:', error);
        }
    }
    useEffect(() => {
        // Replace with your API endpoint        
        fetchTemplate();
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
            const mid = Number(3);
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

        setModeDisabled(false);
        setmode("");

    };

    const handleMonthChange = (value) => {
        // do something if needed
    };

    const handleYearChange = (value) => {
        // do something if needed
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
        //console.log(formattedData);
        setExcelData(formattedData);


    };

    const handleModeChange = async (modeid) => {
        setUpdateTableData([]);
        setFileCount(0);
        setmode(modeid);
        
    }

    const handleProcess = async () => {

        settemplates("");
        setmode("");
        setmodules("");
        setUpdateTableData([]);
        setModeDisabled(false);
    }

    //Salary Process
    const [selected, setSelected] = useState('notProcessed');
    const [month, setMonth] = useState([]);
    const [year, setYear] = useState([]);
    const [showProcess, setShowProcess] = useState(true);
    const [showbtns, setShowbtns] = useState(true);
    const [showProcessBtn, setShowProcessBtn] = useState("");
    const [showImports, setShowImports] = useState(false);
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const [notProcessedData, setNotProcessedData] = useState({
        month: currentMonth,
        year: currentYear,
        templateID: ''
    });

    const [processedData, setProcessedData] = useState({
        month: currentMonth,
        year: currentYear,
        salaryProcessStatus: 'ALL',
        templateID: '',
        salaryFlag: '',
        salaryValue: '0.00'
    });

    const handleClick = (button) => {
        if (button === "notProcessed") {
            setShowbtns(true);
            setShowProcess(true);
            setNotProcessedData({
                month: currentMonth,
                year: currentYear,
                templateID: ''
            });
        } else {
            setShowbtns(false);
            setShowProcess(false);
            setProcessedData({
                month: currentMonth,
                year: currentYear,
                salaryProcessStatus: 'ALL',
                templateID: '',
                salaryFlag: '',
                salaryValue: '0.00'
            });
        }
        setSelected(button);
    };

    const handleImports = () => {        
        setShowImports(true);
    }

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

    // Update active tab from navigation state
    useEffect(() => {
        if (location.state?.activeTab && tabMap[location.state.activeTab]) {
            setActiveTab(tabMap[location.state.activeTab]);
        }
    }, [location.state]);

    const handleProcessGo = () => {
        setShowProcessBtn(processedData.salaryProcessStatus);
    }

    return (
        <>
            {isProcessing && (
                <div className="page-overlay">
                    <div className="processing-box">
                        Processing...
                    </div>
                </div>
            )}


            <div className="container-fluid-new topbar_margin">

                <div className="row mt-4">
                    <Tabs
                        id="roles-permission-tabs"
                        activeKey={activeTab}
                        onSelect={(k) => setActiveTab(k)}
                        className="mb-3"
                    >
                        <Tab eventKey="salarydetails" title="Salary Details">

                        </Tab>
                        <Tab eventKey="salaryprocess" title="Salary Process" >
                            {showImports ? (
                                <>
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
                                                            <option value="3">Payroll</option>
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
                                                                    //disabled={modeDisabled}
                                                                >
                                                                    {month.map((m) => (
                                                                        <option key={m.id} value={m.id}>
                                                                            {m.name}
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
                                                                    //disabled={modeDisabled}
                                                                >
                                                                    {year.map((y) => (
                                                                        <option key={y.id} value={y.id}>
                                                                            {y.name}
                                                                        </option>
                                                                    ))}
                                                                </Form.Select>
                                                            </Col>
                                                        </Row>
                                                    </Col>
                                                </Form.Group>

                                                {/* Mode */}
                                                <Form.Group as={Row} className="col-md-6 mb-2 align-items-center">
                                                    <Form.Label column sm={4} className="fw-bold" style={{ color: "#605c5c" }}>
                                                        Mode
                                                    </Form.Label>
                                                    <Col sm={8}>
                                                        <Form.Select value={mode} onChange={(e) => { handleModeChange(e.target.value); setmode(e.target.value); }} 
                                                        //disabled={modeDisabled}
                                                        >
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
                                </>

                            ) : (
                                <>
                                    <div className="row">
                                        <div className="col-md-2 col-sm-12">

                                        </div>

                                        <div className="col-md-8 col-sm-12 text-center">
                                            <h5>Search</h5>
                                        </div>

                                        <div className="col-md-2 col-sm-12">
                                            <h5>Actions</h5>
                                        </div>
                                    </div>
                                    <div className="row mt-3">
                                        <div className="col-md-4 col-sm-12  d-flex gap-2 me-2">
                                            <button
                                                style={{ width: "auto" }}
                                                className={`form-control ${selected === 'notProcessed' ? ' btn_color' : 'btn btn-light'}`}
                                                onClick={() => handleClick('notProcessed')}
                                            >
                                                Not Processed
                                            </button>

                                            {/* Processed Button */}
                                            <button
                                                style={{ width: "auto" }}
                                                className={`form-control ${selected === 'processed' ? ' btn_color' : 'btn btn-light'}`}
                                                onClick={() => handleClick('processed')}
                                            >
                                                Processed
                                            </button>
                                        </div></div>
                                    {showProcess ? (
                                        <div className="row mt-3">
                                            {/* Process Month */}
                                            <div className="col-md-4 col-sm-12">
                                                <div className="row g-2 align-items-center">
                                                    <div className="col-sm-4">
                                                        <label className="fw-bold mb-0">Process Month</label>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <Form.Select
                                                            value={notProcessedData.month}
                                                            onChange={(e) =>
                                                                setNotProcessedData({ ...notProcessedData, month: e.target.value })
                                                            }
                                                        >
                                                            {month.map((m) => (
                                                                <option key={m.id} value={m.id}>
                                                                    {m.name}
                                                                </option>
                                                            ))}
                                                        </Form.Select>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <Form.Select
                                                            value={notProcessedData.year}
                                                            onChange={(e) =>
                                                                setNotProcessedData({ ...notProcessedData, year: e.target.value })
                                                            }
                                                        >
                                                            {year.map((y) => (
                                                                <option key={y.id} value={y.id}>
                                                                    {y.name}
                                                                </option>
                                                            ))}
                                                        </Form.Select>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Pay Group */}
                                            <div className="col-md-5 col-sm-12">
                                                <div className="row g-2 align-items-center">
                                                    <div className="col-sm-4 d-flex justify-content-center align-items-center">
                                                        <label className="fw-bold mb-0">Pay Group</label>
                                                    </div>
                                                    <div className="col-sm-4">
                                                        <Form.Select
                                                            value={notProcessedData.templateID}
                                                            onChange={(e) =>
                                                                setNotProcessedData({ ...notProcessedData, templateID: e.target.value })
                                                            }
                                                        >
                                                            <option value="">All</option>
                                                            <option value="Temp">Temp</option>
                                                        </Form.Select>

                                                    </div>
                                                    <div className="col-sm-4 ">
                                                        <button type="button" className="btn btn-primary btn_color">Go</button>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Process Button */}
                                            <div className="col-md-3 col-sm-12 d-flex justify-content-center align-items-center">
                                                <div class="dropdown">
                                                    <Dropdown>
                                                        <Dropdown.Toggle variant="primary" className="btn_color">Salary Process</Dropdown.Toggle>
                                                        <Dropdown.Menu className="btn_color">
                                                            <Dropdown.Item style={{ fontSize: "14px" }}
                                                            //onClick={() => handleSelect("Attendance Correction")}
                                                            >
                                                                Tax With Proposed Amount
                                                            </Dropdown.Item>
                                                            <Dropdown.Item style={{ fontSize: "14px" }}
                                                            //onClick={() => handleSelect("On Duty")}
                                                            >Tax With Document Submitted</Dropdown.Item>
                                                        </Dropdown.Menu>
                                                    </Dropdown>
                                                </div>
                                            </div>
                                        </div>

                                    ) : (
                                        <>
                                            <div className="row mt-3">
                                                <div className="col-md-4 col-sm-12">
                                                    <div className="row g-2 align-items-center">
                                                        <div className="col-sm-4">
                                                            <label className="fw-bold mb-0">Process Month</label>
                                                        </div>
                                                        <div className="col-sm-4">
                                                            <Form.Select
                                                                value={processedData.month}
                                                                onChange={(e) =>
                                                                    setProcessedData({ ...processedData, month: e.target.value })
                                                                }
                                                            >
                                                                {month.map((m) => (
                                                                    <option key={m.id} value={m.id}>
                                                                        {m.name}
                                                                    </option>
                                                                ))}
                                                            </Form.Select>
                                                        </div>
                                                        <div className="col-sm-4">
                                                            <Form.Select
                                                                value={processedData.year}
                                                                onChange={(e) =>
                                                                    setProcessedData({ ...processedData, year: e.target.value })
                                                                }
                                                            >
                                                                {year.map((y) => (
                                                                    <option key={y.id} value={y.id}>
                                                                        {y.name}
                                                                    </option>
                                                                ))}
                                                            </Form.Select>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Status */}
                                                <div className="col-md-5 col-sm-12">
                                                    <div className="row g-2 align-items-center">
                                                        <div className="col-sm-4 d-flex justify-content-center align-items-center">
                                                            <label className="fw-bold mb-0">Status</label>
                                                        </div>
                                                        <div className="col-sm-4">
                                                            <Form.Select
                                                                value={processedData.salaryProcessStatus}
                                                                onChange={(e) =>
                                                                    setProcessedData({ ...processedData, salaryProcessStatus: e.target.value })
                                                                }
                                                            >
                                                                <option value="ALL">All</option>
                                                                <option value="SWT">Processed</option>

                                                                <option value="SH">Hold</option>
                                                                <option value="SPL">Freezed</option>
                                                            </Form.Select>

                                                        </div>
                                                        <div className="col-sm-4 ">
                                                            <button type="button" className="btn btn-primary btn_color" onClick={handleProcessGo}>Go</button>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Process Button */}
                                                <div className="col-md-3 col-sm-12 d-flex justify-content-center align-items-center">
                                                    {showProcessBtn === "SWT" && (
                                                        <div >
                                                            <button type="button" className="btn btn-primary btn_color me-2" >Hold</button>
                                                            <button type="button" className="btn btn-primary btn_color">Unclock</button>
                                                        </div>
                                                    )}
                                                    {showProcessBtn === "SH" && (
                                                        <div >
                                                            <button type="button" className="btn btn-primary btn_color me-2" >Unhold</button>

                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="row mt-3">
                                                <div className="col-md-4 col-sm-12">
                                                    <div className="row g-2 align-items-center">
                                                        <div className="col-sm-4">
                                                            <label className="fw-bold mb-0">Process Group</label>
                                                        </div>
                                                        <div className="col-sm-8">
                                                            <Form.Select
                                                                value={processedData.templateID}
                                                                onChange={(e) =>
                                                                    setProcessedData({ ...processedData, templateID: e.target.value })
                                                                }
                                                            >
                                                                <option value="">All</option>
                                                                <option value="Temp">Temp</option>
                                                            </Form.Select>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Pay Group */}
                                                <div className="col-md-5 col-sm-12">
                                                    <div className="row g-2 align-items-center">
                                                        <div className="col-sm-4 d-flex justify-content-center align-items-center">
                                                            <label className="fw-bold mb-0">Net Salary</label>
                                                        </div>
                                                        <div className="col-sm-4">
                                                            <Form.Select
                                                                value={processedData.salaryFlag}
                                                                onChange={(e) =>
                                                                    setProcessedData({ ...processedData, salaryFlag: e.target.value })

                                                                }
                                                            >
                                                                <option selected="selected" value="">All</option>
                                                                <option value="L">&lt;</option>
                                                                <option value="G">&gt;</option>
                                                                <option value="I">=</option>
                                                            </Form.Select>

                                                        </div>
                                                        <div className="col-sm-4 ">
                                                            {processedData.salaryFlag !== "" && processedData.salaryFlag !== "All" && (
                                                                <Form.Control
                                                                    className="mandatory"
                                                                    type="text"
                                                                    placeholder="Type here..."
                                                                    value={processedData.salaryValue}
                                                                    onChange={(e) =>
                                                                        setProcessedData({ ...processedData, salaryValue: e.target.value })
                                                                    }
                                                                />
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Process Button */}
                                                <div className="col-md-3 col-sm-12 d-flex justify-content-center align-items-center">

                                                </div>
                                            </div>
                                        </>
                                    )}
                                    <div className="container-fluid-new mt-2">
                                        <div className="row mb-2">
                                            <div className="col-md-4">
                                                Total Employee for salary process - 0
                                            </div>
                                            <div className="col-md-8 d-flex justify-content-end align-items-center">
                                                {/* Import Link */}
                                                <button
                                                    style={{ color: '#e85151', textDecoration: 'none', fontSize: '100%' }}
                                                    onClick={handleImports}
                                                    className="flex items-center gap-2 me-2 bg-transparent border-0 cursor-pointer"
                                                >
                                                    Import
                                                </button>

                                                {/* Export Dropdown */}
                                                <Dropdown drop="down" align="end">
                                                    <Dropdown.Toggle
                                                        variant="link"
                                                        id="export-dropdown"
                                                        style={{ color: '#e85151', textDecoration: 'none', fontSize: '100%' }}
                                                        className="d-flex align-items-center gap-2"
                                                    >
                                                        Export
                                                    </Dropdown.Toggle>

                                                    <Dropdown.Menu className="dropdown-menu-end">
                                                        <Dropdown.Item as="button" onClick={() => console.log('Export to PDF')}>
                                                            <FaFilePdf style={{ marginRight: '8px' }} />
                                                            PDF
                                                        </Dropdown.Item>
                                                        <Dropdown.Item as="button" onClick={() => console.log('Export to Excel')}>
                                                            <FaFileExcel style={{ marginRight: '8px' }} />
                                                            Excel
                                                        </Dropdown.Item>
                                                    </Dropdown.Menu>
                                                </Dropdown>
                                            </div>
                                        </div>
                                    </div>
                                    {showbtns ? (
                                        <div className="container-fluid-new mt-2">
                                            <button type="button" className="btn btn-primary btn_color">Send email alert to employees for tax declaration</button>
                                        </div>
                                    ) : (
                                        <div className="container-fluid-new mt-2">
                                            <div className="col-md-8 d-flex justify-content-start align-items-center">
                                                {/* Export Dropdown */}
                                                <Dropdown drop="down" align="end">
                                                    <Dropdown.Toggle
                                                        id="export-dropdown"
                                                        className="d-flex align-items-center gap-2 btn_color me-2"
                                                    >
                                                        View Salary Slip
                                                    </Dropdown.Toggle>

                                                    <Dropdown.Menu className="dropdown-menu-end">
                                                        <Dropdown.Item as="button" onClick={() => console.log('Export to PDF')}>

                                                            PDF
                                                        </Dropdown.Item>
                                                        <Dropdown.Item as="button" onClick={() => console.log('Export to Excel')}>

                                                            HTML
                                                        </Dropdown.Item>
                                                    </Dropdown.Menu>
                                                </Dropdown>
                                                {/* Import Link */}
                                                <Button

                                                    //onClick={handleDownloadTemplate} 
                                                    className="flex items-center gap-2 me-2 btn_color">
                                                    Send Salary Slip
                                                </Button>


                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </Tab>


                    </Tabs>
                </div>
            </div>



            <ToastContainer />

            <div className="footer_height">
                <footer className="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by{" "}
                    <a href="http://www.iictechnologies.com/" className="acolor" target="_blank" rel="noopener noreferrer">
                        IIC Technologies.
                    </a>{" "}
                    All Rights Reserved.
                </footer>
            </div>
        </>
    );
};

export default Salary;
