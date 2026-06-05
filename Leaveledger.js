import React, { useEffect, useState } from "react";
import { Button, Spinner } from "react-bootstrap";
import DataTable from "react-data-table-component";
import "bootstrap/dist/css/bootstrap.min.css";
import { ToastContainer } from "react-toastify";
import config from "./config";
import axios from "axios";
import "./style.css";
import "react-toastify/dist/ReactToastify.css";
import { useGlobal } from "./GlobalContext";
import FilterMenu from "./FilterMenu";


const Leaveledger = () => {
    const [leaveType, setLeaveType] = useState("");
    const [leaveYear, setLeaveYear] = useState("");
    const [leaveYearType, setLeaveYearType] = useState("CY");
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]);
    const [columns, setColumns] = useState([]);
    const [optLeave, setOptLeave] = useState([]);
    const [optLeaveYear, setOptLeaveYear] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [leaveLedgerSearchText, setLeaveLedgerSearchText] = useState("");
    const [leaveLedgerData, setLeaveLedgerData] = useState([]);
    const [showLeaveLedgerSearch, setShowLeaveLedgerSearch] = useState(false);

    useEffect(() => {
        funLoadData();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getSalutation}`);
                const data = await response.json();
                setOptLeave(data[0].empleavebal);
                setOptLeaveYear(data[0].fltYear);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        fetchData();
    }, []);

    const handleGo = async (e) => {
        e.preventDefault();
        funLoadData();

    };

    const funLoadData = () => {

        const reqData = {
            SUBCOMPANYCODE: '',
            DEPARTMENTCODE: '',
            SUBDEPARTMENTCODE: '',
            GRADECODE: '',
            DESIGNATIONCODE: '',
            LEVELCODE: '',
            BRANCHCODE: '',
            SUBBRANCHCODE: '',
            EMPSTATUS: '',
            EMPTYPE: '',
            EMPNAME: '',
            EMPLOYEECODE: '',
            LEAVEID: leaveType === "" ? "0" : parseInt(leaveType),
            LEAVEYEAR: leaveYear === "" ? "0" : parseInt(leaveYear),
            LEAVEYEARTYPE: leaveYearType === "" ? "" : leaveYearType,
            ACTIONUSER: globalValue,
        };

        axios
            .post(`${config.apiBaseUrl}${config.endpoints.GetLeaveLedgerBalance}`, reqData)
            .then((response) => {
                setData(response.data);
                const generatedColumns = Object.keys(response.data[0]).map((key) => ({
                    name: key,
                    selector: row => row[key],
                    sortable: true,
                    wrap: true,
                }));
                setColumns(generatedColumns);
                setLoading(false);
            })
            .catch((error) => {
                console.error("Error fetching data:", error);
                setLoading(false);
            });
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
        setLeaveLedgerSearchText(searchText);
        const filtered = data.filter(item =>
            Object.values(item).some(value =>
                String(value).toLowerCase().includes(searchText.toLowerCase())
            )
        );
        setLeaveLedgerData(filtered);
    };
    const leaveLedgerList = leaveLedgerSearchText ? leaveLedgerData : data;

    const handleFiltersState = async (list, emplist) => {
        //console.log(list);
       // console.log(emplist);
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
                EMPNAME: '',
                EMPLOYEECODE: emplist,
                LEAVEID: parseInt(leaveType),
                LEAVEYEAR: parseInt(leaveYear),
                LEAVEYEARTYPE: leaveYearType,
                ACTIONUSER: globalValue,
            };

            //console.log("response", reqData);

            const response = await axios.post(`${config.apiBaseUrl}${config.endpoints.GetLeaveLedgerBalance}`, reqData);            
            setData(response.data);

        } catch (error) {
            //console.error('Error fetching data:', error);
        }

    }

    return (
        <>
            {/* <h2 className="text-primary" style={{ textDecoration: "underline", textAlign: "center" }}>
        Leave
      </h2> */}

            {/* Search Section */}
            <FilterMenu handleFiltersState={handleFiltersState} />

            <div className="container-fluid-new topbar_margin">
                <h4 class="text-primary mb-3 text_color" style={{ textDecoration: "underline", color: "red" }} >Leave </h4>
                <div className="row">
                    <div className="col-md-2">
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
                    <div className="col-md-8">
                        <form className="row g-3 justify-content-center align-items-center">
                            <div className="col-auto">
                                <select

                                    className="form-select mandatory"
                                    id="leaveYear"
                                    value={leaveYear}
                                    onChange={(e) => {
                                        setLeaveYear(e.target.value);
                                    }}
                                >

                                    {optLeaveYear.map((option) => (
                                        <option key={option.id} value={option.id}>
                                            {option.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-auto">
                                <select

                                    className="form-select mandatory"
                                    id="leaveYear"
                                    value={leaveYearType}
                                    onChange={(e) => {
                                        setLeaveYearType(e.target.value);
                                    }}
                                >

                                    <option value="CY">Calendar Year</option>
                                    <option value="FY">Financial Year</option>

                                </select>
                            </div>
                            <div className="col-auto"><Button className="btn btn-primary btn_color" onClick={handleGo}>Go</Button></div>

                        </form>
                    </div>

                </div>
            </div>

            <div className="container-fluid-new mt-4">
                {/* Table Section */}

                {loading ? (
                    <div className="text-center">
                        <Spinner animation="border" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </Spinner>
                    </div>
                ) : (
                    <>
                        <div className="d-flex justify-content-end align-items-center position-relative mb-4">
                            {/* Search Box */}
                            <div className={`search-box ${showLeaveLedgerSearch ? "open" : ""}`}>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search LeaveLedger..."
                                    value={leaveLedgerSearchText}
                                    onChange={handleSearch}
                                />
                            </div>

                            {/* Search Icon */}
                            {!showLeaveLedgerSearch && (
                                <a
                                    href="#"
                                    className="fa fa-search text-danger ms-4"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setShowLeaveLedgerSearch(true);
                                        setLeaveLedgerSearchText("");
                                    }}
                                ></a>
                            )}

                            {/* Close Icon (X) */}
                            {showLeaveLedgerSearch && (
                                <a
                                    href="#"
                                    className="fa fa-times text-danger ms-4"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setShowLeaveLedgerSearch(false); // Hide the search input
                                        setLeaveLedgerSearchText("");  // Clear the search text
                                        setLeaveLedgerData([]); // Reset the filtered data when search is closed
                                    }}
                                ></a>
                            )}
                        </div>
                        <DataTable
                            data={leaveLedgerList}
                            columns={columns}
                            pagination
                            highlightOnHover
                            striped
                            responsive
                            //fixedHeader
                            //fixedHeaderScrollHeight=""
                            customStyles={customStyles}
                            paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                            paginationComponentOptions={{
                                rowsPerPageText: 'Rows per page:',
                                rangeSeparatorText: 'of',
                                selectAllRowsItem: true,
                                selectAllRowsItemText: 'All',
                            }}
                        />
                    </>
                )}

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


export default Leaveledger;
