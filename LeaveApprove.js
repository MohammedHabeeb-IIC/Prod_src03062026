import React, { useEffect, useState,useMemo} from "react";
import { Button, Modal } from "react-bootstrap";
import DataTable from "react-data-table-component";

import "bootstrap/dist/css/bootstrap.min.css";
// Importing toastify module
import { ToastContainer, toast } from "react-toastify";
import config from "./config";
import axios from "axios";
import { useGlobal } from "./GlobalContext";

// Import toastify css file
import "react-toastify/dist/ReactToastify.css";
import './Footer.css'; // Import the CSS file for styling
import { useNavigate } from "react-router-dom";
import { logData } from "./logdata";
import { useLocation } from 'react-router-dom';

const LeaveApprove = () => {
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
    const [isVisible, setVisible] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [toggleCleared, setToggleCleared] = useState(false);

    const navigate = useNavigate();

    const handleButtonClick = () => {
        navigate("/leave"); // Redirect to the NewComponent
    };

    const [selectedItem, setSelectedItem] = useState(null);

    const handleRowSelect = ({ selectedRows }) => {
        const selectedInfo = selectedRows.map(row => ({
            requestid: row.reqid,
            flowid: row.flowid,
        }));

        setSelectedRowIds(selectedInfo); // You may want to rename this to `setSelectedRowsInfo`
        //console.log(selectedInfo);
    };

const location = useLocation();
    const handleapprove = async (e, statusval) => {

         const startTime = Date.now();
        const strdate = new Date(startTime);
        strdate.setHours(strdate.getHours() + 5);  // Add 5 hours
        strdate.setMinutes(strdate.getMinutes() + 30);  // Add 30 minutes
        const startdate = strdate.toISOString().slice(0, 19).replace('T', ' ');        
       let logactionstatus="";let logremarks="";


        e.preventDefault(); // Prevent default action
        setIsProcessing(true);
        console.log("approval",statusval);
        const xmlData = `<NewDataSet>${selectedRowIds
            .map(({ requestid, flowid }) => `
      <Table1>
        <RsReqId>${requestid}</RsReqId>
        <Remarks>${remarks[requestid] || ""}</Remarks>        
      </Table1>`)
            .join('')
            }</NewDataSet>`;

        console.log("XML Datalv:", xmlData);
        const tt = {
            "xmldata": xmlData,
            "comments": "",
            "status": statusval,
            "user": globalValue
        };
        //console.log(tt);

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.ApproveLeavesData}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    "xmldata": xmlData,
                    "comments": "",
                    "status": statusval,
                    "user": globalValue
                })                
            });

            const data = await response.json(); // Parse JSON response
            // console.log("Response:", data);

            if (response.ok) {
                setIsProcessing(false);
                if (data.results === "11") {
                    toast.success("Approved Successfully");
                     logremarks="Approved Successfully";
                    logactionstatus="Success";
                }
                setToggleCleared(!toggleCleared);
                setRefreshKey((prev) => prev + 1); // 👈 Triggers useEffect to reload data
            } else {
                setIsProcessing(false);
                toast.error("Error: " + (data.results || "Failed to approve data"));
                logremarks="Failed to approve data.";
               logactionstatus="Failed";
            }

        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
            logremarks="Invalid Credentials.";
               logactionstatus="Failed";
        }

 //logs tracking start
        const pageUrl = location.pathname;
        const pageName = pageUrl.split('/').pop() || 'Home';
        console.log('Page Name:', pageName);
        console.log('Page URL:', pageUrl);

       const endTime = Date.now();
        const endate = new Date(endTime);
         endate.setHours(endate.getHours() + 5);  // Add 5 hours
        endate.setMinutes(endate.getMinutes() + 30);  // Add 30 minutes
        const enddate = endate.toISOString().slice(0, 19).replace('T', ' ');

        const timeTaken = enddate - startdate;
        const requestData = {
            page_name: pageName,
            page_url: pageUrl,
            sys_name:window.location.host,
            action_method: "ApproveLeavesData",
            action_status: logactionstatus,
            action_start: startdate,
            action_end: enddate,
            remarks:logremarks,
            created_by: globalValue,
        };

        console.log(requestData);
        logData(requestData);
    //logs tracking end

    };

    // Function to open the popup
    const openPopup = (item) => {
        setSelectedItem(item);
    };

    // Function to close the popup
    const closePopup = () => {
        setSelectedItem(null);
    };

    const employeeID = globalValue;

    function formatDate(dateString) {
        const months = {
            Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
            Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12"
        };

        const [day, month, year] = dateString.split(" ");
        return `${day}/${months[month]}/${year}`;
    }

    const removeDuplicates = (data) => {
        const seen = new Set();
        return data.filter(item => {
            const key = `${item.requestid}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
    };

    const handleViewAction = async (id, emp) => {
        //console.log(requestid);
        setShowModal(true);
        try {
            const actionuser = globalValue;
            const requestid = Number(id);
            const flowmasterid = 1;


            axios
                .get(`${config.apiBaseUrl}${config.endpoints.GetRequestStatus}/${requestid}/${flowmasterid}/${actionuser}`) // Replace with your API endpoint
                .then((response) => {
                    //console.log(response.data);
                    setModalData(response.data); // Store response data
                    //setFilteredData(response.data); // Initially, filtered data = all data
                    setHeaders(((response.data)[0]) ? Object.keys((response.data)[0]) : []);

                    //console.log(((response.data)[0]) ? Object.keys((response.data)[0]) : []);
                })
                .catch((error) => {
                    console.error("Error fetching data:", error);
                    //setLoading(false);
                });

        } catch (error) {
            console.error("Error fetching data:", error);
        }
        // Navigate or open a modal here
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                const empid = globalValue;
                const type = "0";

                // ✅ Cache-busting query param to prevent stale data
                const timestamp = Date.now();
                const url = `${config.apiBaseUrl}${config.endpoints.GetLeavesForApproval}/${empid}/${type}?t=${timestamp}`;

                const response = await axios.get(url);

                //  Check that response is a valid array
                if (Array.isArray(response.data) && response.data.length > 0) {
                    setData(removeDuplicates(response.data));
                    setVisible(true);
                } else {
                    setData([]);
                    setVisible(false);
                }
            } catch (error) {
                console.error("Error fetching data:", error);
                toast.error("Failed to load data.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [refreshKey]);

    const columns = [

        { name: <div>Employee <br/> Code</div>, selector: (row) => row.empCode, sortable: true, wrap: true },
        { name: "Name", selector: (row) => row.name, sortable: true, wrap: true },
        { name: "Leave Type", selector: (row) => row.leaveName, sortable: true,wrap: true },
        { name: "From Date", selector: (row) => row.fromDate, sortable: true,wrap: true},
        { name: "To Date", selector: (row) => row.toDate, sortable: true,wrap: true},
        { name: "Leave Days", selector: (row) => row.leaveDays, sortable: true, wrap: true},
        { name: "Reason", selector: (row) => row.reason, sortable: true, wrap: true },
        { name: "Status", selector: (row) => row.status, sortable: true, wrap: true },
        {
    name: "Remark",
    selector: (row) =>
        selectedRowIds.some(item => item.requestid === row.reqid) // Ensure matching the correct property
            ? remarks[row.reqid] || "" // Or use row.requestid if you want that as the key
            : "-",
    cell: (row) => {
        const text = remarks[row.reqid] || "";  // Ensure matching the correct property
        const isSelected = selectedRowIds.some(item => item.requestid === row.reqid);  // Match the property correctly

        return isSelected ? (
            <input
                type="text"
                className="form-control"
                value={text}
                onChange={(e) => handleRemarkChange(row.reqid, e.target.value)}  // Ensure the correct requestid
            />
        ) : (
            <div
                style={{
                    //minWidth: "200px",  // Adjust as needed
                    //width: `${Math.min(400, Math.max(200, (text?.length || 0) * 8))}px`,  // Adjust based on text length
                    whiteSpace: "nowrap",  // Prevent line breaks
                    overflow: "hidden",    // Hide overflow text
                    textOverflow: "ellipsis",  // Add ellipsis when text overflows
                }}
                title={text}  // Title shows full text on hover
            >
                {text}
            </div>
        );
    },
    wrap: true, // Ensure that the table component supports this for text wrapping
}
        ,
        {
            name: "View Action",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleViewAction(row.requestid, row.empCode)}
                >
                    <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            wrap: true
        },
        { name: "Attachment", selector: (row) => row.empImage, sortable: true,wrap: true},
    ];

    const [columnFilters, setColumnFilters] = useState({});
        const [currentPage, setCurrentPage] = useState(1);
        const [rowsPerPage, setRowsPerPage] = useState(10);
        const [totalRows, setTotalRows] = useState(0);
    
        const filteredDatas = useMemo(() => {
            return data.filter(row =>
                columns.every(col => {
                    const filterValue = columnFilters[col.id];
                    if (!filterValue) return true;
                    const rowValue = col.selector ? col.selector(row) : '';
                    return rowValue?.toString().toLowerCase().includes(filterValue.toLowerCase());
                })
            );
        }, [data, columns]);
    
        useEffect(() => {
            // Update the total rows when filtered data changes
            setTotalRows(data.length);
        }, [filteredDatas]);
    
            
        const handleChangePage = (page) => {
            setCurrentPage(page);
        };
    
        const handleChangeRowsPerPage = (newPerPage) => {
            setRowsPerPage(newPerPage);
            setCurrentPage(1); // Reset to page 1 when rows per page is changed
        };
    
        // Slice the filteredData for pagination
        const currentPageData = filteredDatas.slice(
            (currentPage - 1) * rowsPerPage,
            currentPage * rowsPerPage
        );

    // Handle remark updates
    const handleRemarkChange = (id, newRemark) => {
        setRemarks((prevRemarks) => ({
            ...prevRemarks,
            [id]: newRemark,
        }));
    };

    const handleClose = () => setShowModal(false);

    const modalColumns = [
        {
            name: "Level No.",
            selector: (row) => row.levelNo,
        },
        {
            name: "Assign To",
            selector: (row) => row.assignTo,
        },
        {
            name: "Approver Code",
            selector: (row) => row.approverID,
        },
        {
            name: "Approver Name",
            selector: (row) => row.approverName,
        },
        {
            name: "Request Status",
            selector: (row) => row.reqStatus,
        },
        {
            name: "Approval Date",
            selector: (row) => row.approvedDate ? formatDate(row.approvedDate) : "",
        },
        {
            name: "Remarks",
            selector: (row) => row.remarks,
        }
    ];    

    const handleSearch = (e) => {
        e.preventDefault();
        //console.log("Search clicked", { leaveType, fromDate, toDate });
    };

    const handleSearchClick = (e) => {
        e.preventDefault();

        if (leaveType == "") { toast.error('Select Leave Type..!'); return; }
    };

    

    // Function to handle row selection
    const handleSelectedRowsChange = ({ selectedRows }) => {
        setSelectedRows(selectedRows);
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
            <div className="container-fluid-new topbar_margin">
                {/* Table Section */}
                <h4 className="text-primary mb-2 text_color" style={{ textDecoration: "underline", color: "red" }}>Leave Approval</h4>
                <DataTable
                    title=""
                    columns={columns}
                    data={currentPageData}
                    keyField="requestid"
                    pagination
                    paginationServer
                    paginationTotalRows={totalRows}  // Total number of rows for pagination
                    onChangePage={handleChangePage}
                    onChangeRowsPerPage={handleChangeRowsPerPage}
                    
                    highlightOnHover
                    striped
                    responsive
                    selectableRows
                    fixedHeader
                    onSelectedRowsChange={handleRowSelect}
                    clearSelectedRows={toggleCleared}
                    fixedHeaderScrollHeight=""
                    //customStyles={customStyles}
                    paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                    paginationComponentOptions={{
                        rowsPerPageText: 'Rows per page:',
                        rangeSeparatorText: 'of',
                        selectAllRowsItem: true,
                        selectAllRowsItemText: 'All',
                    }}
                />
                {isVisible && (
                    <div className="text-end mt-2">
                        {/* <Button className="btn btn-primary me-2 btn_color" onClick={(e) => handleapprove(e, 1)}>Approve</Button>
                <Button className="btn btn-secondary btn_color" onClick={(e) => handleapprove(e, 2)}>Reject</Button> */}

                        <Button type="button" className="btn btn-primary me-2 btn_color" onClick={(e) => {
                            const isConfirmed = window.confirm('Are you sure you want to approve the selected records?');
                            if (isConfirmed) {
                                handleapprove(e, 1)
                            }
                        }}>Approve</Button>

                        <Button type="button" className="btn btn-secondary btn_color" onClick={(e) => {
                            const isRej = window.confirm('Are you sure you want to reject the selected records?');
                            if (isRej) {
                                handleapprove(e, 2)
                            }
                        }}>Reject</Button>

                    </div>
                )}

                {/* Popup */}
                <Modal show={showModal} onHide={handleClose} size="lg">
                    <Modal.Header closeButton>
                        <Modal.Title>Work Flow History</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <DataTable
                            columns={modalColumns}
                            data={modalData}
                            customStyles={customStyles}
                        />
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleClose}>
                            Close
                        </Button>
                    </Modal.Footer>
                </Modal>
                <ToastContainer />

                <div className="footer_height">
                    <footer className="bg-dark footer_bg text-light text-center py-2 fixed-bottom">
                        &copy; Copyright 2025 by <a href="http://www.iictechnologies.com/" className="a_color" target="_blank">IIC Technologies.</a> All Rights Reserved.
                    </footer>
                </div>
            </div>
        </>
    );

};

// Inline styles for simplicity
const styles = {
    overlay: {
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
    },
    popup: {
        background: "white",
        padding: "20px",
        borderRadius: "8px",
        textAlign: "center",
        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
        minWidth: "300px",
    },
};
const customStyles = {
    rdt_TableHeadRow: {
        style: {
            backgroundColor: '#4a90e2', // Whole header row background
        },
    },
    headCells: {
        style: {
            color: 'white',             // Font color
            fontWeight: 'bold',
        },
    },
};

export default LeaveApprove;
