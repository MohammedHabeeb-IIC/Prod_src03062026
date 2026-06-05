import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx"; // For Excel export
import DataTable from "react-data-table-component";
import config from "./config";
import axios from "axios";
import { Form, Button, Spinner, Modal, Row, Col, Table } from "react-bootstrap";
import { useGlobal } from "./GlobalContext";
import { Link } from "react-router-dom";

import Leaveledger from "./Leaveledger";
import { ToastContainer, toast } from "react-toastify";
import FilterMenu from "./FilterMenu";

const Leave = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]);
    const [modalData, setmodalData] = useState([]);
    const [employeeInfo, setemployeeInfo] = useState([]);
    const [columns, setColumns] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [amounts, setAmounts] = useState({});
    const [mdlempcode, setmdlempcode] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [actionTypes, setActionTypes] = useState({});
    const [leaveData, setLeaveData] = useState([]);
    const [showLeaveSearch, setShowLeaveSearch] = useState(false);
    const [leaveSearchText, setLeaveSearchText] = useState("");

    useEffect(() => {
        LoadData();
    }, []);

    const handleActionChange = (index, value) => {
        setActionTypes((prev) => ({
            ...prev,
            [index]: value,
            action: value === 1 ? 'CR' : 'DR'
        }));
    };

    const handleClose = () => setShowModal(false);

    const handleSave = async () => {
        let hasError = false;
        const changedRows = modalData
            .map((leave, index) => {
                const actionType = actionTypes[index];
                const amount = amounts[index];

                if (actionType && actionType !== "0") {
                    if (!amount || parseFloat(amount) <= 0) {
                        toast.error(`Please enter a value greater than 0 for ${leave.LEAVE_CODE}`);
                        hasError = true;
                        return null;
                    }
                    return {
                        ...leave,
                        actionType,
                        action: actionType === "1" ? "CR" : "DR",
                        count: amount,
                    };
                }
                return null;
            })
            .filter(Boolean);
        if (hasError) return;

        const xmlData = `<NewDataSet>${changedRows.map(row => `
            <Table>
              <LeaveCode>${row.LEAVE_CODE}</LeaveCode>
              <RemainingBal>${row.LEAVES_REMAINING}</RemainingBal>
              <ActionType>${row.action}</ActionType>              
              <LeaveCount>${row.count}</LeaveCount>
            </Table >`).join('')}
          </NewDataSet>`;

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsUpdateLeaveBalanace}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    xmldata: xmlData,
                    empcode: mdlempcode,
                    user: globalValue

                })
            });

            const result = await response.json();

            if (result.results === "1") {
                toast.success("Record Submitted Successfully");
                setAmounts({});
                setmodalData([]);
                setmdlempcode("");
                setActionTypes({});
                setShowModal(false);
                LoadData();
            } else {
                toast.error("Error: " + (result.message || "Failed to approve data"));
            }
        } catch (error) {
            toast.error("An error occurred while submitting the request.");
        }
    };

    const handleEmployeeClick = (code) => {
        setShowModal(true);
        const actionUser = code;
        setmdlempcode(code);
        axios
            .get(`${config.apiBaseUrl}${config.endpoints.GetLeaveCodewithLeaveBalance}/${actionUser}`)
            .then((response) => {
                const data = response.data;
                setmodalData(data);
                setemployeeInfo(data[0]);
            })
            .catch((error) => {
                console.error("Error fetching data:", error);
                setLoading(false);
            });
    };

    const LoadData = () => {
        const reqData = {
            SUBCOMPANYCODE: '',
            DEPARTMENTCODE: '',
            SUBDEPARTMENTCODE: '',
            GRADECODE: ' ',
            DESIGNATIONCODE: '',
            LEVELCODE: '',
            BRANCHCODE: '',
            SUBBRANCHCODE: '',
            EMPSTATUS: "1,2,3,6",
            EMPTYPE: '',
            EMPLOYEECODE: '',
            ACTIONUSER: globalValue,
        };
        // const empStatus = "1,2,3,6";
        // const actionUser = globalValue;
        axios
            .post(`${config.apiBaseUrl}${config.endpoints.GetLeaveBalance}`,
                reqData
            )
            .then((response) => {
                setData(response.data);
                console.log("response.data", response.data);
                const generatedColumns = Object.keys(response.data[0]).map((key) => ({
                    name: key,
                    selector: row => {
                        if (key === "Code") {
                            return <a href="#" style={{ color: '#e85151' }} onClick={() => handleEmployeeClick(row[key])}>
                                {row[key]}
                            </a>
                        } else {
                            return row[key];
                        }
                    },
                    sortable: true,
                    ...(key === "Name" && { width: "200px" }),
                    ...(key === "Department" && { width: "200px" })
                }));
                setColumns(generatedColumns);
                setLoading(false);
            })
            .catch((error) => {
                console.error("Error fetching data:", error);
                setLoading(false);
            });
    }

    const ExportLeaveBalanceSummary = async () => {
        try {
            const queryParams = new URLSearchParams({
                subCompanyCode: '',
                departmentCode: '',
                subDepartmentCode: '',
                gradeCode: '',
                designationCode: '',
                levelCode: '',
                employeeCode: '',
                empName: '',
                branchCode: '',
                subBranchCode: '',
                actionUser: globalValue,
                flag: '',
                empStatus: '1,2,3,6',
                empType: ''
            }).toString();

            const url = `${config.apiBaseUrl}${config.endpoints.GetLeaveBalanceSummaryExport}?${queryParams}`;

            const response = await fetch(url, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            const result = await response.json();
            if (response.ok) {
                exportToCSV(result);
            } else {
                toast.error("Error: " + (result.message || "Failed to export data"));
            }
        } catch (error) {
            toast.error("An error occurred while exporting the data.");
            console.error("Error:", error);
        }
    };

    const exportToCSV = (datas) => {
        const ws = XLSX.utils.json_to_sheet(datas);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "LeaveBalance");
        XLSX.writeFile(wb, "LeaveBalance.xlsx");
    };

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

    const handleSearch = (e) => {
        const searchText = e.target.value;
        setLeaveSearchText(searchText);
        const filtered = data.filter(item =>
            Object.values(item).some(value =>
                String(value).toLowerCase().includes(searchText.toLowerCase())
            )
        );
        setLeaveData(filtered);
    };
    const holidaysList = leaveSearchText ? leaveData : data;

    const handleFiltersState = async (list, emplist) => {
        console.log(list);
        console.log(emplist);
        const subComp = list.subCompany.flatMap(desig => desig.scCode).join(',');
        const desig = list.designation.flatMap(desig => desig.dCode).join(',');
        const dep = list.department.flatMap(desig => desig.dCode).join(',');
        const subDep = list.subDepartment.flatMap(desig => desig.deptid).join(',');
        const grd = list.grade.flatMap(desig => desig.lCode).join(',');
        const lvl = list.level.flatMap(desig => desig.lCode).join(',');
        const brch = list.branch.flatMap(desig => desig.bCode).join(',');
        const subBrch = list.subBranch.flatMap(desig => desig.bid).join(',');
        const empSts = list.employestatus.flatMap(desig => desig.wsCode).join(',');
        const empTyp = list.employetype.flatMap(desig => desig.tCode).join(',');

        try {
            const reqData = {
                SUBCOMPANYCODE: subComp,
                DEPARTMENTCODE: dep,
                SUBDEPARTMENTCODE: subDep,
                GRADECODE: grd,
                DESIGNATIONCODE: desig,
                LEVELCODE: lvl,
                BRANCHCODE: brch,
                SUBBRANCHCODE: subBrch,
                EMPSTATUS: empSts,
                EMPTYPE: empTyp,
                EMPLOYEECODE: emplist,
                ACTIONUSER: globalValue,

                // EMPNAME: '',
                // ACTION: 'R',
                // PAGENUMBER: '0',
                // PAGESIZE: '7000',
                // FROMDATE: '', // formBasicData.fromDate
                // TODATE: '', //formBasicData.toDate
                // SEARCHBY: '', // formBasicData.DOC
                // REPORTING: '', //formBasicData?.reportingManager?.rmngCode ? formBasicData?.reportingManager?.rmngCode : ''
            };

            console.log(reqData);

            const response = await axios.post(`${config.apiBaseUrl}${config.endpoints.GetLeaveBalance}`, reqData);
            console.log("response", response.data)
            // setTableData(response.data);
            setData(response.data);

        } catch (error) {
            console.error('Error fetching data:', error);
        }

    }

    return (

        <>
            <FilterMenu handleFiltersState={handleFiltersState} />

            <div className="container-fluid-new topbar_margin">

                <h4 class="text-primary mb-1 text_color" style={{ textDecoration: "underline", color: "red" }} >Leave Balance</h4>
                {/* Export Button */}
                <div className="d-flex justify-content-end mb-2 gap-3">

                    <div className="d-flex justify-content-end align-items-center position-relative ">
                        <div className={`search-box ${showLeaveSearch ? "open" : ""}`}>
                            <input
                                type="text"
                                className="form-control"
                                style={{ marginBottom: '14px' }}
                                placeholder="Search..."
                                value={leaveSearchText}
                                onChange={handleSearch}

                            />
                        </div>

                        {/* Search Icon */}
                        {!showLeaveSearch && (
                            <a
                                href="#"
                                className="fa fa-search text-danger ms-4"
                                style={{ marginBottom: '24px' }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    setShowLeaveSearch(true);
                                    setLeaveSearchText("");
                                }}
                            ></a>
                        )}

                        {/* Close Icon (X) */}
                        {showLeaveSearch && (
                            <a
                                href="#"
                                className="fa fa-times text-danger ms-4"
                                style={{ marginBottom: '24px' }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    setShowLeaveSearch(false);
                                    setLeaveSearchText("");
                                    setLeaveData([]);
                                }}
                            ></a>
                        )}
                    </div>
                    <Link style={{ marginLeft: '10px', color: '#e85151', textDecoration: 'none', fontSize: '88%' }} to="/LeaveCarryforward">Leave carry forward</Link>
                    <Link style={{ marginLeft: '10px', color: '#e85151', textDecoration: 'none', fontSize: '88%' }} to="/Leaveledger">Leave ledger</Link>
                    <Link style={{ marginLeft: '10px', color: '#e85151', textDecoration: 'none', fontSize: '88%' }} onClick={ExportLeaveBalanceSummary}>Leave balance summary</Link>
                    <Link style={{ marginLeft: '10px', color: '#e85151', textDecoration: 'none', fontSize: '88%' }} onClick={() => exportToCSV(data)}>Excel</Link>
                </div>
                {loading ? (
                    <div className="text-center">
                        <Spinner animation="border" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </Spinner>
                    </div>
                ) : (
                    <DataTable
                        title=""
                        data={holidaysList}
                        columns={columns}
                        pagination
                        highlightOnHover
                        striped
                        responsive
                        fixedHeader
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
                )}
            </div>
            <Modal show={showModal} onHide={handleClose} size="lg" centered>
                <Modal.Header closeButton>
                    <Modal.Title>Leave Details</Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <Row>
                        <Col sm={6}>
                            <Form.Group as={Row} className="mb-3">
                                <Form.Label column sm={6} className="text-end">Employee Code:</Form.Label>
                                <Col sm={6}>
                                    <Form.Label className="form-control-plaintext">{employeeInfo.PK_EMP_CODE}</Form.Label>
                                </Col>
                            </Form.Group>

                            <Form.Group as={Row} className="mb-3">
                                <Form.Label column sm={6} className="text-end">Department:</Form.Label>
                                <Col sm={6}>
                                    <Form.Label className="form-control-plaintext">{employeeInfo.DEPT_DESC}</Form.Label>
                                </Col>
                            </Form.Group>
                        </Col>

                        <Col sm={6}>
                            <Form.Group as={Row} className="mb-3">
                                <Form.Label column sm={6} className="text-end">Employee Name:</Form.Label>
                                <Col sm={6}>
                                    <Form.Label className="form-control-plaintext">{employeeInfo.EMP_NAME}</Form.Label>
                                </Col>
                            </Form.Group>

                            <Form.Group as={Row} className="mb-3">
                                <Form.Label column sm={6} className="text-end">Designation:</Form.Label>
                                <Col sm={6}>
                                    <Form.Label className="form-control-plaintext">{employeeInfo.DESIG_DESC}</Form.Label>
                                </Col>
                            </Form.Group>
                        </Col>
                    </Row>

                    <Table striped bordered hover responsive>
                        <thead>
                            <tr>
                                <th>Leave Code</th>
                                <th>Leave Balance</th>
                                <th>Action Type</th>
                                <th>Leave Count</th>
                            </tr>
                        </thead>
                        <tbody>
                            {modalData.map((leave, index) => (
                                <tr key={index}>
                                    <td>{leave.LEAVE_CODE}</td>
                                    <td>{leave.LEAVES_REMAINING}</td>
                                    <td>
                                        <Form.Select
                                            value={actionTypes[index] || "0"}
                                            onChange={(e) => handleActionChange(index, e.target.value)}
                                        >
                                            <option value="0">No Change</option>
                                            <option value="1">Addition</option>
                                            <option value="2">Deduction</option>
                                        </Form.Select>
                                    </td>
                                    <td>
                                        <Form.Control
                                            type="text"
                                            className={
                                                actionTypes[index] !== "0" && actionTypes[index]
                                                    ? "mandatory"
                                                    : ""
                                            }
                                            disabled={actionTypes[index] === "0" || !actionTypes[index]}
                                            value={amounts[index] || "0"}
                                            onChange={(e) =>
                                                setAmounts((prev) => ({
                                                    ...prev,
                                                    [index]: e.target.value,
                                                }))
                                            }
                                        />


                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Close
                    </Button>
                    <Button className="btn btn-primary btn_color" onClick={handleSave}>
                        Save
                    </Button>
                </Modal.Footer>
            </Modal>
            <ToastContainer />


            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>
        </>
    );
};

export default Leave;
