import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx"; // For Excel export
import DataTable from "react-data-table-component";
import config from "./config";
import axios from "axios";
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip, Modal } from "react-bootstrap";
import { useGlobal } from "./GlobalContext";
import { ToastContainer, toast } from "react-toastify";
import { useAuth } from "./AuthContext";

const AttendanceProcess = () => {
    const [data, setData] = useState([]);
    //const [startDate, setStartDate] = useState();
    //const [endDate, setEndDate] = useState();
    const [filteredData, setFilteredData] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [loading, setLoading] = useState(false);
    const [selectedRows, setSelectedRows] = useState([]);

    const [columns, setColumns] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [showModal, setShowModal] = useState(false);


    const [formData, setFormData] = useState({
        startMonth: "",
        endYear: "",
    });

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


    const extractBracketContent = (str) => {
        const match = str.match(/\[(.*?)\]/);
        return match ? match[1] : null; // Returns content inside brackets or null if not found
    };

    const formatJsonWithoutQuotes = (jsonData) => {
        let jsonString = JSON.stringify(jsonData, null, 2);
        return jsonString.replace(/"([^"]+)":/g, '$1:'); // Removes quotes from keys
    };


    const processData = async () => {
        if (selectedRows.length > 0) {
            //const approverID = "KVK01305";
            const approverID = globalValue;

            //console.log(formData.startMonth);
            //console.log(formData.endYear);

            let month;

            if (formData.startMonth == "1") {
                month = "01";
            } else if (formData.startMonth == "2") {
                month = "02";
            } else if (formData.startMonth == "3") {
                // Check for leap year
                month = "03";
            } else if (formData.startMonth == "4") {
                month = "04";
            } else if (formData.startMonth == "5") {
                month = "05";
            } else if (formData.startMonth == "6") {
                month = "06";
            } else if (formData.startMonth == "7") {
                month = "07";
            } else if (formData.startMonth == "8") {
                month = "08";
            } else if (formData.startMonth == "9") {
                month = "09";
            }
            else {
                month = formData.startMonth;
            }



            const lastDay = getLastDayOfMonth(Number(formData.startMonth), Number(formData.endYear));

            const startDate = formData.endYear + "-" + month + "-01";
            const endDate = formData.endYear + "-" + month + "-" + lastDay;


            // Process the data (copy to another array)
            const newApproveRows = selectedRows.map((row) => ({
                EmployeeID: extractBracketContent(row.empName),
                FromDate: startDate,
                ToDate: endDate,
                HrUser: approverID
            }));


            // Remove unnecessary spaces

            const jsonstr = formatJsonWithoutQuotes(newApproveRows);

            const reqJson = JSON.stringify(jsonstr).replace(/\s+/g, '').trim();

            const formattedString = JSON.stringify(newApproveRows)
                .replace(/\n/g, '') // Remove new lines
                .replace(/\s+/g, ''); // Remove unnecessary spaces
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertEmpProcessData}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: formattedString,
            });
            const result = await response.json();
            if (response.ok) {
                if (result) {
                    toast.success("Data submitted successfully!");
                }

            }
            else {
                toast.error("Failed to submit form");
            }

        }
        else {
            toast.error("Please select atleast one employee.")
        }


    }

    const handleClose = () => setShowModal(false);


    // Fetch Data from API
    useEffect(() => {
        //  LoadData();

    }, []); // Add dependencies if these might change

    const handleHistory = async (empname) => {
        //console.log(empname);
    };

    const LoadData = async () => {
        try {
            setLoading(true);
            const employeeID = globalValue;
            const monthYear = formData.startMonth + "-" + formData.endYear;
            //console.log(monthYear);

            const response = await axios.get(
                `${config.apiBaseUrl}${config.endpoints.GetAttendancenotProcessEmpDetailsByDuration}/${employeeID}/${monthYear}`
            );


            const modifiedData = response.data.map(row => ({
                ...row,
                empName: (
                    <a
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            handleHistory(row.empName);
                        }}
                        style={{
                            color: "blue",
                            textDecoration: "underline",
                            cursor: "pointer"
                        }}
                    >
                        {row.empName}
                    </a>
                )
            }));
            //console.log(modifiedData);
            setData(modifiedData);
            setFilteredData(modifiedData);

            // Generate column definitions dynamically
            if (response.data.length > 0) {
                const generatedColumns = Object.keys(response.data[0]).map((key) => ({
                    name: key.toUpperCase(),
                    selector: row => row[key],
                    sortable: true,
                }));
                setColumns(generatedColumns);
            }

        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };



    // Export to CSV function
    const exportToCSV = () => {
        const ws = XLSX.utils.json_to_sheet(data);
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
        <div className="form-container mt-4" >
            <div className="row">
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
                                name="startMonth"
                                value={formData.startMonth}
                                onChange={handleChange}
                            >
                                <option value="">Select Month</option>
                                <option value="1">January</option>
                                <option value="2">February</option>
                                <option value="3">March</option>
                                <option value="4">April</option>
                                <option value="5">May</option>
                                <option value="6">June</option>
                                <option value="7">July</option>
                                <option value="8">August</option>
                                <option value="9">September</option>
                                <option value="10">October</option>
                                <option value="11">November</option>
                                <option value="12">December</option>
                            </select>

                        </div>
                        <div className="col-auto">
                            Year *</div>
                        <div className="col-auto">
                            <select
                                className="form-control"
                                name="endYear"
                                value={formData.endYear}
                                onChange={handleChange}
                            >
                                <option value="">Select Year</option>
                                <option value="2021">2021</option>
                                <option value="2022">2022</option>
                                <option value="2023">2023</option>
                                <option value="2024">2024</option>
                                <option value="2025">2025</option>
                            </select>

                        </div>
                        <div className="col-auto">
                            <button type="button" className="btn btn-primary" onClick={LoadData}>
                                Search
                            </button>
                        </div>
                        <div className="col-auto">
                            <button type="button" className="btn btn-primary" onClick={processData}>
                                Process
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div >
        <div className="container mt-4">
            {/* Export Button */}
            <div className="d-flex justify-content-end mb-3">
                <Form.Control
                    type="text"
                    placeholder="Search..."
                    value={searchText}
                    onChange={handleSearch}
                    style={{ width: "200px" }}
                />
                <Button variant="success" onClick={exportToCSV}>Export to Excel</Button>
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
                    data={filteredData}
                    columns={columns}
                    pagination
                    highlightOnHover
                    onSelectedRowsChange={handleSelectedRowsChange}
                    striped
                    responsive
                    selectableRows
                    fixedHeader
                    fixedHeaderScrollHeight=""
                    customStyles={customStyles}
                />)}
        </div>
        <Modal show={showModal} onHide={handleClose} size="lg" >
            <Modal.Header closeButton>
                <Modal.Title>Work Flow History</Modal.Title>
            </Modal.Header>
            <Modal.Body>

            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                    Close
                </Button>
            </Modal.Footer>
        </Modal>
        <ToastContainer />
    </div>
    );
};

export default AttendanceProcess;
