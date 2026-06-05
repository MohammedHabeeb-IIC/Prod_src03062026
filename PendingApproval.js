// src/ManageEmployee.js
import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';

// Inside your component

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import DataTable from "react-data-table-component";
import axios from "axios";

import config from "./config";
import { ToastContainer, toast } from "react-toastify";
import { Container, Form, Button, Spinner, Modal } from "react-bootstrap";
import $ from 'jquery';
import { useGlobal,useSelectedEmployee } from "./GlobalContext";
window.$ = window.jQuery = $;


const PendingApproval = () => {
 
const [leaveType, setLeaveType] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const { globalValue, setGlobalValue } = useGlobal();
    const [selectedRowIds, setSelectedRowIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]); // Stores API data
    const [remarks, setRemarks] = useState({}); // State to store remarks for each row
    const [selectedRows, setSelectedRows] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [modalData, setModalData] = useState([]);
    const [headers, setHeaders] = useState([]);
    const [refreshKey, setRefreshKey] = useState(0);
     const [selectedEmployeeCode, setSelectedEmployeeCode]=useSelectedEmployee();

const navigate = useNavigate();

 useEffect(() => {
        const fetchData = async () => {
            try {

                // Defining parameters
                const empid = globalValue;
                const type = "0";  // Ensure API expects string

                // Constructing the URL dynamically
               // const url = `${config.apiBaseUrl}${config.endpoints.GETDocsREQUESTEMPLIST}/${empid}`;

                const response = await axios.get(
                `${config.apiBaseUrl}${config.endpoints.GETDocsREQUESTEMPLIST}/${empid}`
            );              
                //console.log(response.data);
                setData(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching data:", error);
                setLoading(false);
            }
        };

        fetchData(); // Call the async function inside useEffect
    }, [refreshKey]);

    const handleSelectedCode= (code)=>{
      setSelectedEmployeeCode("");
      navigate("/LoadEmployeeDocs");
      setSelectedEmployeeCode(code);
    };

 const columns = [

{
            name: "Code",
            selector: (row) => row.empCode,
            cell: row => {
                const ecode = row.empCode;
                return (
                  <button
                    onClick={() => handleSelectedCode(row.empCode)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "blue",
                      textDecoration: "none",
                      cursor: "pointer"
                    }}
                  >
                    {ecode}
                  </button>
                );
              },
            sortable: true, width: "150px"
        },

       // { name: "Code", selector: (row) => row.empCode, sortable: true, width: "150px", wordBreak: "break-word" }, //check it once
        { name: "Name", selector: (row) => row.Name, sortable: true, width: "150px", wordBreak: "break-word" },
        { name: "Sub Company", selector: (row) => row["Sub Company"], sortable: true, width: "150px", wordBreak: "break-word" },
        { name: "Department", selector: (row) => row.Department, sortable: true, width: "150px" },
        { name: "Designation", selector: (row) => row.Designation, sortable: true, width: "150px" },
        { name: "Requested Date", selector: (row) => row["Requested Date"], sortable: true, width: "150px" },
        { name: "Reporting Manager", selector: (row) => row["Reporting Manager"], sortable: true, width: "150px" }
        // { name: "Status", selector: (row) => row.status, sortable: true, width: "150px" },
        
    ];

    const handleRowSelect = ({ selectedRows }) => {
        const selectedInfo = selectedRows.map(row => ({
            requestid: row.Code,
            // flowid: row.flowid,
        }));

        setSelectedRowIds(selectedInfo); // You may want to rename this to `setSelectedRowsInfo`
        //console.log(selectedInfo);
    };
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

  return (
    <div className="container form-container_tab topbar_margin">
      <h4 className="text_color mb-2" style={{ textDecoration: 'underline' }}>
        Manage Employee
      </h4>
      <br />
      {/* Tabs */}
      <ul className="nav nav-tabs" role="tablist">
        <li className="nav-item">
          <a className="nav-link active" data-bs-toggle="tab" href="#profile">
            Profile
          </a>
        </li>
        <li className="nav-item">
          <a className="nav-link" data-bs-toggle="tab" href="#documents">
            Documents
          </a>
        </li>
      </ul>

      {/* Tab Contents */}
      <div className="tab-content">
        <div id="profile" className="container tab-pane active">
          <div className="container form-container_tab_inner mt-3">
            <table
              id="example"
              className="table table-striped table-bordered"
              style={{ width: '100%' }}
            >
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Reason</th>
                  <th>To</th>
                  <th>Request In</th>
                  <th>Request Out</th>
                  <th>Request Date</th>
                  <th>Status</th>
                  <th>Remarks</th>
                  <th>History</th>
                </tr>
              </thead>
              <tbody>{renderRows()}</tbody>
            </table>
          </div>
        </div>

        <div id="documents" className="container tab-pane fade">
         <div className="form-container mt-2">
               
                <DataTable
                    title=""
                    columns={columns}
                    data={data}
                    pagination
                    highlightOnHover
                    striped
                    responsive
                    // selectableRows
                    fixedHeader
                    // onSelectedRowsChange={handleRowSelect} // Handles row selection changes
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
            
            </div>
        </div>
      </div>
    </div>
  );
};

const renderRows = () => {
  const row = (
    <tr>
      <td>1/12/2024</td>
      <td>Reason</td>
      <td>5/12/2024</td>
      <td>Request In</td>
      <td>Request Out</td>
      <td>1/12/2024</td>
      <td>Status</td>
      <td>Remarks</td>
      <td>History</td>
    </tr>
  );
  return Array(7).fill(row);
};

export default PendingApproval;
