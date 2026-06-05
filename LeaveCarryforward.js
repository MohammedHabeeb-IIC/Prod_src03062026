import React, { useEffect, useState } from "react";
import { Button, Spinner } from "react-bootstrap";
import DataTable from "react-data-table-component";
import "bootstrap/dist/css/bootstrap.min.css";
// Importing toastify module
import { ToastContainer, toast } from "react-toastify";
import config from "./config";
import axios from "axios";
import "./style.css";
// Import toastify css file 
import "react-toastify/dist/ReactToastify.css";
import { useGlobal } from "./GlobalContext";
import FilterMenu from "./FilterMenu";

const LeaveCarryforward = () => {
    const [isChecked, setIsChecked] = useState(true);
    const [leaveType, setLeaveType] = useState("");
    const [leaveRule, setLeaveRule] = useState("");
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]);
    const [columns, setColumns] = useState([]);
    const [optLeave, setOptLeave] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [selectedRowData, setSelectedRowData] = useState([]);
    const [refreshKey, setRefreshKey] = useState(0);
    const [ruledata, setruledata] = useState([]);
    const [leaveCarrySearchText, setLeaveCarrySearchText] = useState("");
    const [leaveCarryData, setLeaveCarryData] = useState([]);
    const [showLeaveCarrySearch, setShowLeaveCarrySearch] = useState(false);

    useEffect(() => {
        funLoadData();
        fetchLeaveRuledata();
    }, []);

    const handleCheckboxChange = (e) => {
        setIsChecked(e.target.checked);
    };

    const handleRowSelect = ({ selectedRows }) => {
        setSelectedRowData(selectedRows);
    };

    const proceedWithTransfer = async () => {
        const xmlData = `<NewDataSet>${selectedRowData
            .map(row => `
            <Table1>
              <EmpCode>${row["Emp Code"]}</EmpCode>
              <LeaveType>${row.leaveid}</LeaveType>
              <LeaveBalance>${row["Leave Balance"]}</LeaveBalance>
              <TransferBalance>${row["Transfer Balance"]}</TransferBalance>
              <OpeningBalance>${row["Opening Balance"]}</OpeningBalance>
              <LeavePending>${row["Pending Leave"]}</LeavePending>
              <PolicyId>${row.policyid}</PolicyId>
              <LapsLeave>${row["Laps Balance"]}</LapsLeave>
              <TransferLimit>${row["Transfer Limit"]}</TransferLimit>
            </Table1>`).join('')}
          </NewDataSet>`;
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.LeaveBalanaceLapsCredits}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    xmldata: xmlData,
                    leavepending: isChecked,
                    user: globalValue
                })
            });

            const data = await response.json();
            if (response.ok) {
                toast.success(data.results || "Approved successfully");
                setRefreshKey((prev) => prev + 1);
            } else {
                toast.error("Error: " + (data.message || "Failed to approve data"));
            }
        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
        }
    };

    const handleTransfer = (e) => {
        e.preventDefault();
        if (!selectedRowData || selectedRowData.length === 0) {
            toast.warn("Please select at least one row.");
            return;
        }
        const result = window.confirm("Do you want to save the changes?");
        if (result) {
            proceedWithTransfer();
        } else {
        }
    };

    const handleGo = async (e) => {
        e.preventDefault();
        funLoadData();

    };

    const handlePendingLeaveChange = (value, index) => {
        const updatedData = [...data];
        updatedData[index]["Pending Leave"] = value;
        setData(updatedData);
    };

    const funLoadData = () => {
        const EmpStatus = "1,2,3,6";
        const LeaveID = leaveType === "" ? "" : leaveType;
        const LeavePolicy = leaveRule === "" ? "" : leaveRule;

        const reqData = {
            SUBCOMPANYCODE: '',
            DEPARTMENTCODE: '',
            SUBDEPARTMENTCODE: '',
            GRADECODE: '',
            DESIGNATIONCODE: '',
            LEVELCODE: '',
            EMPLOYEECODE: '',
            EMPNAME: '',
            BRANCHCODE: '',
            SUBBRANCHCODE: '',
            MODULEID: '',
            LEAVEPOLICY: Number(LeavePolicy),
            LEAVEID: LeaveID,
            EMPSTATUS: EmpStatus,
            EMPTYPE: '',
            ACTIONUSER: globalValue,
            EXPORT:'',
        };
        // const queryParams = new URLSearchParams({
        //     empStatus: EmpStatus,
        //     leavePolicy: LeavePolicy,
        //     leaveID: LeaveID,
        //     actionUser: actionUser,
        // }).toString();

        axios
            .post(`${config.apiBaseUrl}${config.endpoints.GetLeaveCarryForward}`, reqData)
            .then((response) => {
                setData(response.data);

                if (response.data.length > 0) {
                    const generatedColumns = Object.keys(response.data[0]).map((key) => ({
                        name: key,
                        selector: row => row[key],
                        sortable: true,
                    }));
                    setColumns(generatedColumns);
                }

                setLoading(false);
            })
            .catch((error) => {
                console.error("Error fetching data:", error);
                setLoading(false);
            });
    };

    const columns1 = [
        { name: <div>Emp <br /> Code</div>, selector: (row) => row["Emp Code"], sortable: true, wrap: true },
        { name: <div>Emp <br /> Name</div>, selector: (row) => row["Emp Name"], sortable: true, width: "150px", wrap: true },
        { name: <div>Policy <br /> Name</div>, selector: (row) => row["Policy Name"], sortable: true, wrap: true },
        { name: <div>Leave <br /> Code</div>, selector: (row) => row["Leave Code"], sortable: true, wrap: true },
        { name: <div>Leave <br /> Cycle</div>, selector: (row) => row["Leave Cycle"], sortable: true, wrap: true },
        { name: <div>Leave <br /> Balance</div>, selector: (row) => row["Leave Balance"], sortable: true, wrap: true },
        { name: <div>Transfer <br /> Limit</div>, selector: (row) => row["Transfer Limit"], sortable: true, wrap: true },
        { name: <div>Transfer <br /> Balance</div>, selector: (row) => row["Transfer Balance"], sortable: true, wrap: true },
        { name: <div>Laps <br /> Balance</div>, selector: (row) => row["Laps Balance"], sortable: true, wrap: true },
        { name: <div>Opening <br /> Balance</div>, selector: (row) => row["Opening Balance"], sortable: true, wrap: true },
        { name: <div>Pending <br /> Leave</div>, selector: (row) => row["Pending Leave"], sortable: true, wrap: true },
        {
            name: "Total Balance",
            cell: (row, index) => (
                <input
                    type="text"
                    value={row["Total Balance"] || ""}
                    onChange={(e) => handlePendingLeaveChange(e.target.value, index)}
                    style={{ width: "100%" }}
                />
            ),
            sortable: false,
            width: "150px",
        }

    ];

    const customStyles = {
        headCells: {
            style: {
                fontWeight: "bold",
                fontSize: "13px",
                color: "white",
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

    const handleLeaveRule = (value) => {
        setLeaveRule(value);
        const fetchData = async () => {
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getSalutation}`);
                const data = await response.json();
                if (value === "1") {
                    setOptLeave(data[0].empleavebal);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        fetchData();
    };

    const fetchLeaveRuledata = async () => {
        try {
            const pid = 0;
            const ptype = 'LEAVE';
            const actionuser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetAttendanceRule}/${pid}/${ptype}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();

                setruledata(data);
                //console.log("Rule data", data);
            }
            else { setruledata([]); }

        } catch (error) {
            toast.error(error);
        }
    };

    const handleSearch = (e) => {
        const searchText = e.target.value;
        setLeaveCarrySearchText(searchText);
        const filtered = data.filter(item =>
            Object.values(item).some(value =>
                String(value).toLowerCase().includes(searchText.toLowerCase())
            )
        );
        setLeaveCarryData(filtered);
    };
    const leaveCarryList = leaveCarrySearchText ? leaveCarryData : data;

    const handleFiltersState = async (list, emplist) => {
        //console.log(list);
        //console.log(emplist);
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
                EMPLOYEECODE: emplist,
                EMPNAME: '',
                BRANCHCODE: brch,
                SUBBRANCHCODE: subBrch,
                ACTIONUSER: globalValue,
                MODULEID:'',
                LEAVEPOLICY:0,
                LEAVEID:'',
                EMPSTATUS: empSts,
                EMPTYPE: empTyp,
                EXPORT:''


                // ACTION: 'R',
                // PAGENUMBER: '0',
                // PAGESIZE: '7000',
                // FROMDATE: '', // formBasicData.fromDate
                // TODATE: '', //formBasicData.toDate
                // SEARCHBY: '', // formBasicData.DOC
                // REPORTING: '', //formBasicData?.reportingManager?.rmngCode ? formBasicData?.reportingManager?.rmngCode : ''
            };

            //console.log(reqData);

            const response = await axios.post(`${config.apiBaseUrl}${config.endpoints.GetLeaveCarryForward}`, reqData);
            //console.log("response", response.data)
            setData(response.data);

        } catch (error) {
            console.error('Error fetching data:', error);
        }

    }

    return (
        <>
            <FilterMenu handleFiltersState={handleFiltersState} />
            <div className="container-fluid-new topbar_margin">
                {/* Search Section */}
                <div className="">
                    <h4 class="text-primary mb-3 text_color" style={{ textDecoration: "underline", color: "red" }} >Leave </h4>
                    <div className="row">
                        <div className="col-md-2">
                            <select

                                className="form-select mandatory"
                                id="leaveRule"
                                value={leaveRule}
                                onChange={(e) => handleLeaveRule(e.target.value)}

                            >

                                <option value="0">Select Leave Rule</option>
                                {ruledata.map((option) => (
                                    <option key={option.PK_ATT_POLICY_ID} value={option.PK_ATT_POLICY_ID}>
                                        {option.POLICY_NAME}
                                    </option>
                                ))}


                            </select>
                        </div>
                        <div className="col-md-8">
                            <form className="row g-3 justify-content-center align-items-center">
                                <div className="col-auto">
                                    <select

                                        className="form-select mandatory"
                                        id="leaveType"
                                        value={leaveType}
                                        onChange={(e) => {
                                            setLeaveType(e.target.value);
                                        }}
                                    >

                                        {optLeave.map((option) => (
                                            <option key={option.lcode} value={option.lcode}>
                                                {option.lname}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-auto">

                                </div>
                                <div className="col-auto"><Button className="btn btn-primary btn_color" onClick={handleGo}>Go</Button></div>

                            </form>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-md-8">
                            <label htmlFor="chkPendingLeave" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                Do you want to add pending leave with total balance
                                <input
                                    id="chkPendingLeave"
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={handleCheckboxChange}
                                />
                            </label>

                        </div>

                    </div>
                </div>
            </div>

            {/* Table Section */}
            <div className="container-fluid-new mt-4">
                <div className="d-flex justify-content-end align-items-center position-relative mb-4" style={{ marginRight: "10px" }}>
                    <div className={`search-box ${showLeaveCarrySearch ? "open" : ""}`}>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Search..."
                            value={leaveCarrySearchText}
                            onChange={handleSearch}
                        />
                    </div>
                    {/* Search Icon */}
                    {!showLeaveCarrySearch && (
                        <a
                            href="#"
                            className="fa fa-search text-danger ms-4"
                            onClick={(e) => {
                                e.preventDefault();
                                setShowLeaveCarrySearch(true);
                                setLeaveCarrySearchText("");
                            }}
                        ></a>
                    )}

                    {/* Close Icon (X) */}
                    {showLeaveCarrySearch && (
                        <a
                            href="#"
                            className="fa fa-times text-danger ms-4"
                            onClick={(e) => {
                                e.preventDefault();
                                setShowLeaveCarrySearch(false);
                                setLeaveCarrySearchText("");
                                setLeaveCarryData([]);
                            }}
                        ></a>
                    )}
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
                        data={leaveCarryList}
                        columns={columns1}
                        pagination
                        highlightOnHover
                        striped
                        responsive
                        selectableRows
                        onSelectedRowsChange={handleRowSelect}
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
                <div className="form-footer mt-4 text-end">
                    <Button className="btn btn-primary btn_color" onClick={(e) => handleTransfer(e)}>Transfer</Button>

                </div>
            </div>
            <ToastContainer />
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

export default LeaveCarryforward;
