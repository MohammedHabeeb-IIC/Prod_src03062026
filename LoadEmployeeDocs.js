import React, { useState, useEffect } from "react";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import DataTable from "react-data-table-component";
import config from "./config";
import axios from "axios";
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip, Modal, Row, Col, Table } from "react-bootstrap";
import { useGlobal, useSelectedEmployee } from "./GlobalContext";
import { useAuth } from "./AuthContext";
import { ToastContainer, toast } from "react-toastify";

const LoadEmployeeDocs = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [modalData, setModalData] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [selectedRowIds, setSelectedRowIds] = useState(new Set());
    const [selectedRows, setSelectedRows] = useState([]);
    const [refreshKey, setRefreshKey] = useState(0);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [toggleCleared, setToggleCleared] = useState(false);
    const { glblemp, setEmpid } = useGlobal();
    const [selectedEmployeeCode, setSelectedEmployeeCode] = useSelectedEmployee();

    const fetchData = async () => {
    try {
        // Defining parameters
        const empid = selectedEmployeeCode;  // Ensure this is the correct value
        const acetusr = globalValue;  // Ensure API expects this as a string

        const response = await axios.get(
            `${config.apiBaseUrl}${config.endpoints.LoadEmployeeDocs}/${empid}/${acetusr}`
        );

        // Check if there is any data in the response
        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
            // Set the data only if it is an array with items
            setData(response.data);
        } else {
            // Handle case where no data is returned or data is empty
            setData([]);  // Clear data or set empty array if no data
            
        }
        setLoading(false);  // Stop loading after data is fetched

    } catch (error) {
        
        setLoading(false);  // Stop loading if an error occurs
        // Optionally, you can handle this case and show a user-friendly message
        setData([]); 
    }
};



    useEffect(() => {

        fetchData(); // Call the async function inside useEffect
    }, [refreshKey]);


    const columns = [

        // { name: "Code", selector: (row) => row.empCode, sortable: true, width: "150px", wordBreak: "break-word" }, //check it once
        { name: "Document Name", selector: (row) => row["Document Name"], sortable: true, width: "150px", wordBreak: "break-word" },
        { name: "Old File Name", selector: (row) => row["Old File Name"], sortable: true, width: "150px", wordBreak: "break-word" },
        {
            name: "New File Name", selector: (row) => row["File Name"], sortable: true, width: "150px"
        },
        { name: "Comment", selector: (row) => row.Comment, sortable: true, width: "150px" },
        //  { name: "History", selector: (row) => row["nosort-History"], sortable: true, width: "150px" },
        {
            name: 'History',
            cell: row =>
                row.History ? (
                    <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => handleViewAction(row.docid)}
                    >
                        View
                    </button>
                ) : (
                    <span className="text-muted"></span>
                ),
        },
    ];

    const handleViewAction = async (historyid) => {
        //console.log(historyid);
        setShowHistoryModal(true);
        const empcode = selectedEmployeeCode;
        const actionUser = globalValue;
        const docid = historyid;
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeDocsHistory}/${docid}/${empcode}/${actionUser}`);
            const result = await response.json();
            //console.log(result);
            setModalData(result);
        } catch (error) {
            toast.error('Error fetching data:', error);
        }

    };

    const handleDownload = async (filepath) => {
        if (!filepath) {
            alert('File path is missing!');
            return;
        }

        try {
            const params = new URLSearchParams({
                fileName: filepath
            });

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.DownloadFileToClient}?${params}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            if (!response.ok) {
                toast.error('File not found or failed to download');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            // Trigger download
            const link = document.createElement('a');
            link.href = url;
            link.download = filepath.split('/').pop(); // Use the last part of the file path as the download name
            link.click();

            // Clean up the URL after the download
            setTimeout(() => window.URL.revokeObjectURL(url), 100);
        } catch (error) {
            toast.error(error.message);
        }
    };

    const modalColumns = [
        { name: "Upload Date", selector: row => row["Upload Date"] },
        { name: "Submitted By", selector: row => row["Submitted By"] },
        { name: "Comment", selector: row => row.Comment },
        {
            name: 'Uploaded File',
            cell: row =>
                row.filePath ? (
                    <i
                        className="fa fa-download fa-2x"
                        onClick={() => handleDownload(row.filePath)} // Pass filepath to the handler
                        style={{ cursor: 'pointer' }}
                    ></i>
                ) : (
                    <span className="text-muted">No File</span>
                )
        },
        { name: "Approver", selector: row => row.Approver },
        { name: "Approver Comment", selector: row => row["Approver Comment"] },
        { name: "Status", selector: row => row.Status }
    ];

    const handleClose = () => {
        setShowHistoryModal(false);
    };
    const handleRowSelect = ({ selectedRows }) => {
        const ids = new Set(selectedRows.map(row => String(row.docid)));
        setSelectedRowIds(ids);
        setSelectedRows(selectedRows);
    };

    const handleSave = async () => {

        const ecno = selectedEmployeeCode;
        //console.log("Selected rows",selectedRows);

        const xmlData = `<NewDataSet>${selectedRows.map(row => `
            <ApproveDoc>
              <PK_DOC_ID>${row.id}</PK_DOC_ID>
              <DOC_NAME>${row["Document Name"]}</DOC_NAME>
              <FILE_PATH>${row["file path"]}</FILE_PATH>              
              <FILE_NAME>${row["File Name"]}</FILE_NAME> 
              <APPROVERCOMMENT>""</APPROVERCOMMENT>            
            </ApproveDoc>`).join('')}
          </NewDataSet>`;
        //console.log(xmlData);
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UPLOADEDJOININGDOCUMENTSApprove}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    xmldata: xmlData,
                    empcode: ecno,
                    user: globalValue,
                    isprofile: 0,
                    status: 1,
                })
            });

            const result = await response.json();
            if (response.ok) {
                toast.success("Record Submitted Successfully");
                // ✅ Clear selection and reset document fields
                setSelectedRows([]);
                setSelectedRowIds(new Set()); // Clear selection state
                setToggleCleared(prev => !prev);
                fetchData();

            } else {
                toast.error("Error: " + (result.message || "Failed to approve data"));
            }
        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
        }

        
    };





    // Custom styles for making the headers bold

    return (<div className="container mt-3">

        <div className="container form-container">
            <h4 class="text-primary mb-1 text_color" style={{ textDecoration: "underline", color: "red" }} >Employee Docs</h4>
            {/* Export Button */}

            {loading ? (
                <div className="text-center">
                    <Spinner animation="border" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </Spinner>
                </div>
            ) : (
                <DataTable
                    keyField="docid"
                    columns={columns}
                    data={data}
                    selectableRows
                    onSelectedRowsChange={handleRowSelect}
                    selectableRowDisabled={row => !row.docid}
                    clearSelectedRows={toggleCleared}
                    pagination
                    striped
                    highlightOnHover
                />
            )}

            <div className="form-footer mt-4 text-end">
                <Button className="btn btn-primary btn_color me-2" >
                    Reject
                </Button>
                <Button className="btn btn-primary btn_color" onClick={handleSave}>
                    Approve
                </Button>
            </div>
        </div>



        <Modal show={showHistoryModal} onHide={handleClose} size="lg">
            <Modal.Header closeButton>
                <Modal.Title>Document History</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <DataTable columns={modalColumns} data={modalData} />
            </Modal.Body>
        </Modal>
        <ToastContainer />
    </div>
    );
};
// Inline styles for simplicity
const styles = {
    mandatory: {
        borderLeft: "2px solid red"
    }
};
export default LoadEmployeeDocs;
