import React, { useState, useEffect } from "react";
import { Button, Form, Modal } from "react-bootstrap";
import Select from 'react-select';
import config from "./config";
import { useGlobal } from "./GlobalContext";
import { ToastContainer, toast } from "react-toastify";
import Table from 'react-bootstrap/Table';
import "./style.css";
import { useAuth } from "./AuthContext";
import './Footer.css'; // Import the CSS file for styling
import "./general.css";
import "./Timeline.css";
import DataTable from "react-data-table-component";
import { useNavigate } from "react-router-dom";

const LeaveRequestAll = () => {
    const navigate = useNavigate();
    const { globalValue, setGlobalValue } = useGlobal();
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [statusType, setStatusType] = useState([]);
    const [leaveRequestData, setLeaveRequestData] = useState([]);
    const [modalData, setModalData] = useState([]);
    const [showHistoryModal, setShowHistoryModal] = useState(false);

    const [showLeaveCancel, setshowLeaveCancel] = useState(false);
    const [workFlowData, setWorkFlowData] = useState([]);
    const [leaveCancellation, setLeaveCancellation] = useState([]);
    const [selectedDates, setSelectedDates] = useState([]);
    const [isAllSelected, setIsAllSelected] = useState(false);
    const [cancelRemarks, setCancelRemarks] = useState("");
    const [statusID, setStatusID] = useState("");
    const [leaveID, setLeaveID] = useState("");
    const [loading, setLoading] = useState(false);

    const options = [
        { value: "0", label: "Pending" },
        { value: "1", label: "Approved" },
        { value: "2", label: "Cancelled" },
        { value: "3", label: "Rejected" },
    ];

    const getSelectedleaveStatus = (selectedOptions) => {
        const selectedValues = selectedOptions.map(option => option.value);
        const selectedString = selectedValues.length > 0 ? selectedValues.join(",") : [];
        setStatusType(selectedString);
    };

    const handleChangeStatus = (selectedOptions) => {
        getSelectedleaveStatus(selectedOptions);
    };

    const LoadLeaveRequestAll = async () => {
        try {
            setLoading(true);  // Show loading state
            const resignationPayload = {
                empcode: globalValue,
                fromdate: fromDate,
                todate: toDate,
                statustype: statusType.length > 0 ? statusType : '0,1,2,3',
                actionuser: globalValue
            };

           // console.log(resignationPayload);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadLeaveRequestAll}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(resignationPayload)
            });

            const data = await response.json();

            if (response.ok) {
                setLeaveRequestData(data);
            } else {
                toast.error("Error fetching leave data!");
            }
        } catch (error) {
            setLeaveRequestData([]);
            toast.error("Error: " + error.message);
        } finally {
            setLoading(false); // Hide loading state
        }
    };

    const leavereqcolumns = [
        { name: "Leave Type", selector: (row) => `${row.leaveName} [${row.leaveCode}]`, sortable: true, wrap: true },
        { name: "From", selector: (row) => row.fromDate, sortable: true, wrap: true },
        { name: "To", selector: (row) => row.toDate, sortable: true, wrap: true },
        { name: "Leave Days", selector: (row) => row.leaveDays, sortable: true, wrap: true },
        { name: "Status", selector: (row) => row.status, sortable: true, wrap: true },
        { name: "Request Date", selector: (row) => row.requestDate, sortable: true, wrap: true },
        { name: "Reason", selector: (row) => row.reason, sortable: true, wrap: true },

        {
            name: "Cancel Leave",
            selector: (row) => (
                row.isCancelLeave !== "False" && row.isCancelLeave !== false && row.isCancelLeave != null && (
                <a
                    href="#"
                    onClick={(e) => {
                    e.preventDefault();
                    handleCancelLeaveRequest(row);
                    }}
                >
                    Cancel Leave
                </a>
                )
            ),
            sortable: true,
            wrap: true,
            },





        {
            name: "View Actions",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleViewAction(row.requestId, "1")}
                >
                    <i className="fa fa-line-chart" aria-hidden="true" style={{ fontSize: "10px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },

        { name: "Attachment", selector: (row) => row.attachment, sortable: true, wrap: true },
    ];

    const modalColumns = [
        {
            name: "Level No.",
            selector: (row) => row.LEVEL_NO,
            warp: true,
            width: "100px"
        },
        {
            name: "Assign To",
            selector: (row) => row.ASSIGNED_TO,
            warp: true,
        },
        {
            name: <div>Approver <br /> Code</div>,
            selector: (row) => row.APPROVER_CODE,
            warp: true,
            width: "120px"
        },
        {
            name: "Approver Name",
            selector: (row) => row.APPROVER_NAME,
            warp: true
        },
        {
            name: <div>Request <br /> Status</div>,
            selector: (row) => row.REQUEST_STATUS,
            warp: true,
            width: "100px"
        },
        {
            name: <div>Approval <br /> Date</div>,
            selector: (row) => row.APPROVAL_DATE ? formatDate(row.APPROVAL_DATE) : "",
            warp: true,
            width: "100px"
        },
        {
            name: "Remarks",
            selector: (row) => row.REMARKS,
            warp: true
        }
    ];

    function formatDate(dateString) {
        const months = {
            Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
            Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12"
        };

        const [day, month, year] = dateString.split(" ");
        return `${day}/${months[month]}/${year}`;
    }

    const handleViewAction = async (reqid, flwid) => {
        ShowFlowHistory(reqid, flwid);
    };

    const ShowFlowHistory = async (requestid, flowid) => {
        setShowHistoryModal(true);
        try {
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.ShowFlowHistory}/${requestid}/${flowid}/${actionuser}`);

            if (response.ok) {
                const data = await response.json();
                setModalData(data);
            }
        } catch (error) {
            console.error("Error:", error);
        }
    };

    const fetchWorkFlowData = async () => {
        setWorkFlowData([]);
        try {
            const RuleId = 9;
            const empCode = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetWorkFlow}/${RuleId}/${empCode}`);

            const results = await response.json();

            if (results.length > 0 && results[results.length - 1].Flow === " Manikyamba Devarakonda") {
                results[results.length - 1] = {
                    ...results[results.length - 1],
                    Flow: "HRTEAM"
                };
            }
            if (results.length > 0 && results[results.length - 2].Flow === " Manikyamba Devarakonda") {
                results[results.length - 2] = {
                    ...results[results.length - 2],
                    Flow: "HRTEAM"
                };
            }

            if (response.ok) {
                setWorkFlowData(results);
            } else {
                toast.error(`No work flow details`);
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }
    };

    const BindLeaveDetailsForCancelation = async (data) => {
        setCancelRemarks("");
        setStatusID("");
        setLeaveID("");
        setStatusID(data.statusId);
        setLeaveID(data.requestId);
        setshowLeaveCancel(true);
        setLeaveCancellation([]);
        try {
            const LeaveId = parseInt(data.requestId);
            const empCode = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.BindLeaveDetailsForCancelation}/${LeaveId}/${empCode}`);

            if (response.ok) {
                const results = await response.json();
                setLeaveCancellation(results);
            }

        } catch (error) {
            setLeaveCancellation([]);
        }
    };

    const handleCancelLeaveRequest = async (row) => {
        if(row.statusId ==="1"){
            toast.warn("Leave cancellation is not permitted after approval. Please contact HR for assistance.");
            return;
        }
        setIsAllSelected(false);
        setSelectedDates([]);
        fetchWorkFlowData();
        BindLeaveDetailsForCancelation(row);

    };

    useEffect(() => {
        LoadLeaveRequestAll();

    }, []);

    const handleClose = () => { setShowHistoryModal(false); setshowLeaveCancel(false); };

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

    const handleCheckboxChange = (e, optId) => {
        const updatedSelectedDates = [...selectedDates];

        if (e.target.checked) {
            updatedSelectedDates.push(optId);
        } else {
            const index = updatedSelectedDates.indexOf(optId);
            if (index > -1) {
                updatedSelectedDates.splice(index, 1);
            }
        }

        setSelectedDates(updatedSelectedDates);
    };

    useEffect(() => {
        if (leaveCancellation[1]) {
            const allDatesSelected = leaveCancellation[1].every(opt => selectedDates.includes(opt.ID));
            setIsAllSelected(allDatesSelected);
        }
    }, [selectedDates, leaveCancellation]);

    // Handle the "All" checkbox change
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            // Select all dates
            const allIDs = leaveCancellation[1].map((opt) => opt.ID);
            setSelectedDates(allIDs);
        } else {
            // Deselect all dates
            setSelectedDates([]);
        }
        setIsAllSelected(e.target.checked);
    };

    const handleCancelSave = async () => {
        let dates = "";
        let lvall = "Y";
        if (statusID === "1") {
            dates = selectedDates.length > 0 ? selectedDates.join(',') : "";
            lvall = isAllSelected === true ? "Y" : "N";
            if (dates === "") {
                toast.warn("Please select Date");
                return false;
            }
        }
        const lid = leaveID;
        const remarks = cancelRemarks;

        try {
            setLoading(true);  // Show loading state
            const cancelData = {
                LeaveID: parseInt(lid),
                Remark: remarks,
                LeaveAll: lvall,
                LeaveDate: dates,
                ActionUser: globalValue
            };

           // console.log(cancelData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SaveLeaveCancelation}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(cancelData)
            });

            const data = await response.json();

            if (response.ok) {
                const mData = data[0].RESULT.split(":");
                if (mData[1] === "11") { toast.success(mData[0]); setshowLeaveCancel(false); LoadLeaveRequestAll();}
                else { toast.warn(mData[0]); LoadLeaveRequestAll(); }


            } else {
                toast.error("Error canceling the leave");
            }
        } catch (error) {
            toast.error("Error: " + error.message);
        }


    }

    const handleApplyNew = () => {

        navigate("/LeaveRequest");
    }

    return (
        <>
            <div className="container-fluid-new topbar_margin">
                <h4 className="text-primary mb-3 text_color" style={{ textDecoration: "underline", color: "red" }}>Leave</h4>
                <div className="row">
                    <div className="col-md-2 col-sm-12"></div>
                    <div className="col-md-8 col-sm-12">
                        <h5 style={{ textAlign: "center" }}>Search</h5>
                    </div>
                    <div className="col-md-2 col-sm-12">
                        <h5 style={{ textAlign: "center" }}>Actions</h5>
                    </div>
                </div>
                <div className="row mt-3">
                    <div className="col-md-4 col-sm-12">
                        <form className="row g-3">
                            <div className="col-sm-12">
                                <Select
                                    isMulti
                                    options={options}
                                    value={options.filter(option => statusType.includes(option.value))}
                                    onChange={handleChangeStatus}
                                    placeholder="Select Status"
                                    classNamePrefix="select"
                                    styles={{
                                        container: (base) => ({
                                            ...base,
                                            width: '350px',
                                        }),
                                        indicatorsContainer: (base) => ({
                                            ...base,
                                            display: 'none', // Hides dropdown indicator
                                        }),
                                    }}
                                />
                            </div>
                        </form>
                    </div>
                    <div className="col-md-5 col-sm-12">
                        <form className="row g-3 justify-content-center align-items-center">
                            <div className="col-auto">
                                <Form.Control type="date" placeholder="From Date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                            </div>
                            <div className="col-auto">
                                <Form.Control type="date" placeholder="To Date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
                            </div>
                            <div className="col-auto">
                                <Button type="button" className="btn btn-primary btn_color" onClick={LoadLeaveRequestAll} >
                                    Go
                                </Button>
                            </div>
                        </form>
                    </div>
                    <div className="col-md-3 col-sm-12">
                        <div className="col-auto text-center" style={{ marginLeft: "38%" }}>
                            <div className="dropdown">
                                <Button className="btn_color" type="submit" style={{ marginLeft: '10px' }} onClick={handleApplyNew}>Apply New</Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container-fluid-new">
                <DataTable
                    columns={leavereqcolumns}
                    data={leaveRequestData}
                    pagination
                    highlightOnHover
                    striped
                    paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                    paginationComponentOptions={{
                        rowsPerPageText: 'Rows per page:',
                        rangeSeparatorText: 'of',
                        selectAllRowsItem: true,
                        selectAllRowsItemText: 'All',
                    }} />
            </div>

            <Modal show={showHistoryModal} onHide={handleClose} size="xl" >
                <Modal.Header closeButton>
                    <Modal.Title>Work Flow History</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <DataTable
                        columns={modalColumns}
                        data={modalData}
                        highlightOnHover
                        striped
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal show={showLeaveCancel} onHide={handleClose} size="xl" >
                <Modal.Header closeButton>
                    <Modal.Title>Leave Cancellation</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="timeline">
                        {workFlowData.map((item, index) => (
                            item.Flow && item.Flow.trim() !== "" && (
                                <div key={index} className="timeline-step text-center">
                                    <div className="timeline-dot"></div>
                                    <p>{item.Flow}</p>
                                </div>
                            )
                        ))}
                    </div>

                    {leaveCancellation.length > 0 && leaveCancellation[0]?.[0] && (
                        <div className="row">
                            <div className="col-sm-6">
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Employee :</label>
                                    <div className="col-sm-5">
                                        <label className="col-form-label text-start">{leaveCancellation[0]?.[0]?.empName || 'N/A'}</label>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">From Date :</label>
                                    <div className="col-sm-5">
                                        <label className="col-form-label text-start">{leaveCancellation[0]?.[0]?.fromDate || 'N/A'}</label>
                                    </div>
                                </div>
                            </div>
                            <div className="col-sm-6">
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">Leave Type :</label>
                                    <div className="col-sm-5">
                                        <label className="col-form-label text-start">{leaveCancellation[0]?.[0]?.leaveName || 'N/A'}</label>
                                    </div>
                                </div>
                                <div className="row mb-3">
                                    <label className="col-sm-5 col-form-label text-end">To Date :</label>
                                    <div className="col-sm-5">
                                        <label className="col-form-label text-start">{leaveCancellation[0]?.[0]?.toDate || 'N/A'}</label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {leaveCancellation[0]?.[0]?.leaveStatus === 1 && (
                        <div className="row">
                            <div className="col-sm-12">
                                <div className="form-group row">
                                    <label className="col-sm-2 col-form-label text-end">Leave Date</label>
                                    <div className="col-sm-9">
                                        {/* "All" Checkbox */}
                                        <div className="d-flex align-items-center mb-2">
                                            <input
                                                type="checkbox"
                                                className="form-check-input"
                                                style={{ borderColor: "black" }}
                                                checked={isAllSelected}
                                                onChange={handleSelectAll}
                                            />
                                            <span className="ms-2">All</span>
                                        </div>

                                        {/* Map through leaveCancellation[1] to render individual leave dates */}
                                        {leaveCancellation[1]?.map((opt, index) => (
                                            <div key={index} className="d-flex align-items-center mb-2">
                                                <input
                                                    type="checkbox"
                                                    className="form-check-input"
                                                    style={{ borderColor: "black" }}
                                                    checked={selectedDates.includes(opt.ID)}  // Check if the current date is selected
                                                    onChange={(e) => handleCheckboxChange(e, opt.ID)}  // Update the selected dates
                                                    value={opt.ID}
                                                />
                                                <span className="ms-2">{opt.leaveDate}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div className="row">
                        <div className="col-sm-12">
                            <div className="from-group row">
                                <label className="col-sm-2 col-form-label text-end">Remarks </label>
                                <div className="col-sm-9">
                                    <input type="text"
                                        className="form-control"
                                        style={{ borderColor: "black" }}
                                        onChange={(e) => setCancelRemarks(e.target.value)}

                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <br />
                    <div className="row">
                        <DataTable
                            columns={modalColumns}
                            data={modalData}
                            highlightOnHover striped
                        />
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button type="button" className="btn_color" onClick={handleCancelSave}>
                        Submit
                    </Button>
                </Modal.Footer>
            </Modal>
            <ToastContainer />
        </>
    );
};

export default LeaveRequestAll;
