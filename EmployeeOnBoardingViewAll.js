import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip } from "react-bootstrap";
import axios from "axios";
import { useGlobal,useSelectedEmployee } from "./GlobalContext";
import { useNavigate } from "react-router-dom";

import DataTable from "react-data-table-component";

import * as XLSX from "xlsx"; // For Excel export
import config from "./config";

const EmployeeOnBoardingViewAll = () => {
    const [key, setKey] = useState("manage_employee");
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]); // Stores API data    
    const [selectedEmployeeCode, setSelectedEmployeeCode]=useSelectedEmployee();
    const navigate = useNavigate();
    const [selectedRows, setSelectedRows] = useState([]);
    const [recordsCount,setRecordsCount] =useState();
  
   

    // Fetch Data from API
    useEffect(() => {
        axios
            .get(`${config.apiBaseUrl}${config.endpoints.GetEmployeeOnBoardingViewAll}`) // Replace with your API endpoint
            .then((response) => {
                setData(response.data); // Store response data
                setFilteredData(response.data); // Initially, filtered data = all data
                setLoading(false);
            })
            .catch((error) => {
                console.error("Error fetching data:", error);
                setLoading(false);
            });
    }, []);

    const handleNameClick = (code) => {
        //console.log("Clicked:", code);
        setSelectedEmployeeCode(code)
        // Optional: navigate to detail page or open a modal
        navigate(`/employeeupdate`); 
      };

    // Table Columns
    const columns = [
        {
            name: "Employee Code",
            selector: (row) => row.employeeCode,
            cell: row => {
                const name = row.employeeCode;
                return (
                  <button
                    onClick={() => handleNameClick(name)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "blue",
                      textDecoration: "underline",
                      cursor: "pointer"
                    }}
                  >
                    {name}
                  </button>
                );
              },
            sortable: true, width: "170px"
        },
        {
            name: "Employee Name",
            selector: (row) => row.employeeName,
            sortable: true, width: "180px"
        },
        {
            name: "Email",
            selector: (row) => row.email || "-",
        },
        {
            name: "Department",
            selector: (row) => row.department,
            sortable: true, width: "170px"
        },
        {
            name: "Designation",
            selector: (row) => row.designation,
            sortable: true, width: "170px"
        },
        {
            name: "Branch",
            selector: (row) => row.branch,
            sortable: true,
        },
        {
            name: "Date of Joining",
            selector: (row) => row.dateOfJoining,
            sortable: true, width: "170px"
        },
        {
            name: "Status",
            selector: (row) => row.status,
            sortable: true,
        },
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
                fontWeight: "bold", // Bold font
                fontSize: "16px", // Optional: Adjust font size
                color: "#333", // Optional: Adjust text color
                wordBreak: "break-word",
            },
        },
        cells: {
            style: {
                whiteSpace: "normal", // Allow text wrapping in cells
                wordBreak: "break-word", // Handle long words
            },
        },
    };

    const handleSelectedRowsChange = ({ selectedRows }) => {
        setSelectedRows(selectedRows);
    };

    // Search State
    const [searchText, setSearchText] = useState("");
    const [filteredData, setFilteredData] = useState(data);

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


    return (      
<>

  <Container className="">
            <Tabs activeKey={key} onSelect={(k) => setKey(k)} className="">
                <Tab eventKey="manage_employee" title="Manage Employee">
                    <Container className="form-container topbar_margin p-3 shadow-sm bg-white rounded ">
                 
          <div className="container form-container_tab_inner">
          
            <div className="row mt-3">
              <div className="col-md-4">
                <form className="row g-3">
                  <div className="col-sm-6">
                    <label htmlFor="leaveType" className="form-label">Reporting Manager</label>
                  </div>
                  <div className="col-sm-6">
                    <select className="form-select" id="leaveType">
                      <option defaultValue>Select</option>
                      <option value="sick">Date of Confirmation</option>
                      <option value="casual">Date of joining</option>
                      <option value="annual">Date of Resignation</option>
                      <option value="">Date of Relieving</option>
                    </select>
                  </div>
                </form>
              </div>

              <div className="col-md-6">
                <form className="row g-3 justify-content-center align-items-center">
                  <div className="col-auto">
                    <input type="text" className="form-control" placeholder="From Date" />
                  </div>
                  <div className="col-auto">
                    <input type="text" className="form-control" placeholder="To Date" />
                  </div>
                  <div className="col-auto">
                    <button type="submit" className="btn btn-primary" style={{ backgroundColor: "#e85151", borderColor: "#e85151" }}>Search</button>
                  </div>
                </form>
              </div>

              <div className="col-md-2 text-center">
                <a href="/employee">
                  <button className="btn btn-primary" style={{ backgroundColor: "#e85151", borderColor: "#e85151" }}>Add</button>
                
                </a>
              </div>
            </div>
          </div>

          <div className="container form-container_tab_inner">
            <div className="container">
              <ul className="nav justify-content-end">
                <li className="nav-item">
                  <Link style={{ color: '#e85151', textDecoration: 'none', fontSize: '95%' }} onClick={exportToCSV} >Pending Approval</Link>
                </li>
                <li className="nav-item">
                  <Link style={{ marginLeft: '20px', color: '#e85151', textDecoration: 'none', fontSize: '95%' }} to="/PendingApproval">Pending Approval</Link>
                  
                  <span className="badge bg-success">
                                
                            </span>
                </li>
                <li className="nav-item">
                  {/* <a className="nav-link text-danger" href="#">Send Profile Reminder</a> */}
                   <Link style={{ marginLeft: '20px', color: '#e85151', textDecoration: 'none', fontSize: '95%' }} >Send Profile Reminder</Link>
                </li>
              </ul>
            </div>

            <div className="container mt-2">
              {/* Show Loading Spinner */}
                            {loading ? (
                                <div className="text-center">
                                    <Spinner animation="border" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </Spinner>
                                </div>
                            ) : (
                                <DataTable
                                    title="Employees Data"
                                    columns={columns}
                                    data={filteredData}
                                    pagination
                                    highlightOnHover
                                    onSelectedRowsChange={handleSelectedRowsChange}
                                    striped
                                    responsive
                                    selectableRows
                                    fixedHeader
                                    fixedHeaderScrollHeight=""
                                    customStyles={customStyles}
                                    paginationRowsPerPageOptions={[10,20,50,100, data.length]}
                                />)}
            </div>
          </div>                          
          
          </Container>
                </Tab>
                <Tab eventKey="confirmation" title="Confirmation">
                    <h3>Confirmation</h3>
                    <p>Content for Confirmation Tab</p>
                </Tab>

            </Tabs>
        </Container>
<div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>
</>
    );
};

export default EmployeeOnBoardingViewAll;
