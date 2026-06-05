import React, { useState, useRef, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import DataTable from "react-data-table-component";
import config from "./config";
import axios from "axios";
import Select from "react-select";
import { ToastContainer, toast } from "react-toastify";
import { useGlobal, useSelectedEmployee } from "./GlobalContext";


const CalendarDetails = () => {

    const { globalValue, setGlobalValue } = useGlobal();
    const [selectedEmployeeCode, setSelectedEmployeeCode] = useSelectedEmployee();
    const [attendanceData1, setAttendanceData1] = useState([]);
    const [attendanceData2, setAttendanceData2] = useState([]);
    const [expandedRows, setExpandedRows] = useState([]);
    

    const toggleRow = (rowIndex) => {
        setExpandedRows((prev) =>
            prev.includes(rowIndex)
                ? prev.filter((i) => i !== rowIndex)
                : [...prev, rowIndex]
        );
    };

    const loadEmployeeData = async (e) => {
        try {

            const employeeCode = selectedEmployeeCode !== "" ? selectedEmployeeCode : globalValue;
            // console.log(employeeCode);
            const employeeId = 0;
        }
        catch (error) {
            console.error("Error fetching SubDept:", error);
            return [];
        }
    }

    const currentDate = new Date();
    const currentMonth = (currentDate.getMonth() + 1).toString(); // getMonth() is 0-based, so add 1
    const currentYear = currentDate.getFullYear().toString();

    // Initialize state with dynamic values
    const [formData, setFormData] = useState({
        startMonth: currentMonth,
        endYear: currentYear,
    });


    const modalcolumns2 = [
        { name: "Date", selector: row => row.attendanceDate, sortable: true },
        { name: "Time In", selector: row => row.inTime, sortable: true },
        { name: "Time Out", selector: row => row.outTime, sortable: true },
        { name: "Working Hours", selector: row => row.workingHour, sortable: true },
        { name: "Shift", selector: row => row.shift, sortable: true },
        { name: "Shift Start Time", selector: row => row.shiftStartTime, sortable: true },
        { name: "Shift End Time", selector: row => row.shiftEndTime, sortable: true },
        { name: "Work Schedule", selector: row => row.workSchedule, sortable: true },
        { name: "1st Half", selector: row => row.firstHalf, sortable: true },
        { name: "2nd Half", selector: row => row.secondHalf, sortable: true },
        { name: "Status", selector: row => row.status, sortable: true },
    ];

    const modalcolumns1 = [
        { name: "Present days", selector: row => row.presentDays },
        { name: "Leaves availed", selector: row => row.leave },
        { name: "Weekly off", selector: row => row.weekOff },
        { name: "Holidays", selector: row => row.holidays },
        { name: "Absent", selector: row => row.absent },
        { name: "Paid days", selector: row => row.paidDays },
        { name: "Total working hours", selector: row => row.workingHours },

    ];
    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prevState) => ({
            ...prevState,
            [name]: value, // Update only the changed field
        }));
    };

    const fetchAttendanceData = async () => {
        try {

            const empCode = globalValue;
            const month = formData.startMonth;
            const year = formData.endYear;

            const response = await axios.get(
                `${config.apiBaseUrl}${config.endpoints.GetAttendanceProcessTotalWorkingHours}/${empCode}/${month}/${year}`
            );
            // console.log(response.data);
            setAttendanceData1(response.data);

            const response1 = await axios.get(
                `${config.apiBaseUrl}${config.endpoints.GetAttendanceProcessEmpInOutDetails}/${empCode}`,
                {
                    params: {
                        MM: month,
                        YY: year,
                        ATTDATE: ''
                    }
                }
            );
            setAttendanceData2(response1.data);
        } catch (error) {
            console.error('Error fetching attendance data:', error);
        }
    };

    useEffect(() => {

        fetchAttendanceData();
    }, []);


    const customTableStyles = {
        table: {
            style: {
                width: "100%", // Ensures full width
                minWidth: "800px", // Ensures the table doesn't get too narrow
            },
        },
        headRow: {
            style: {
                fontSize: "12px",
                fontWeight: "bold",
                backgroundColor: "#f8f9fa",
            },
        },
        rows: {
            style: {
                fontSize: "12px",
                padding: "12px",
            },
        },
    };

    const ExpandedComponent = ({ data }) => {

        const [attendance, setAttendance] = useState([]);
        const { globalValue } = useGlobal(); // if you use context

        const convertDate = (inputDate) => {
            const [day, month, year] = inputDate.split("/");
            return `${year}-${month}-${day}`;
        };

        const date = convertDate(data.attendanceDate);

        useEffect(() => {
            const fetchAttendance = async () => {
                try {
                    const actionUser = globalValue;
                    const month = formData?.startMonth || "1";
                    const year = formData?.endYear || "2025";

                    const response = await axios.get(
                        `${config.apiBaseUrl}${config.endpoints.GetEMPATTENDANCEMONTHLYDETAILS}/${actionUser}/${month}/${year}/${date}`
                    );
                    console.log("Expanded data fetch:", response.data);
                    setAttendance(response.data || []);
                } catch (error) {
                    console.error("Error fetching attendance data:", error);
                }
            };

            fetchAttendance();
        }, [date, globalValue, formData]);

        return (


            <div className="p-3">
                <table className="table table-bordered table-sm mb-0" >
                    <tbody>
                        <tr>
                            <td>
                                On Duty
                                <table className="table table-bordered table-sm " style={{ fontSize: 'small', textAlign: "center", width: "85%" }}>
                                    <thead className="table-light">
                                        <tr>
                                            <th>Date</th>
                                            <th>Time In</th>
                                            <th>Time Out</th>
                                            <th>OD type</th>
                                            <th>Description</th>
                                            <th>Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        {attendance[1] && attendance[1].length > 0 ? (
                                            attendance[1].map((row, idx) => (
                                                <tr key={idx}>
                                                    <td>{row.OD_DATE}</td>
                                                    <td>{row.OD_TIME_IN}</td>
                                                    <td>{row.OD_TIME_OUT}</td>
                                                    <td>{row.OD_TYPE}</td>
                                                    <td>{row.DESCRIPTION}</td>
                                                    <td>{row.REASON}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5">Record not found</td>
                                            </tr>
                                        )}

                                    </tbody>
                                </table>
                            </td>
                        </tr>
                        <tr>
                            <td>
                                Attendance Regularization
                                <table className="table table-bordered table-sm " style={{ fontSize: 'small', textAlign: "center", width: "85%" }}>
                                    <thead className="table-light">
                                        <tr>
                                            <th>Date</th>
                                            <th>Time In</th>
                                            <th>Time Out</th>
                                            <th>Description</th>
                                            <th>Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        {attendance[2] && attendance[2].length > 0 ? (
                                            attendance[2].map((row, idx) => (
                                                <tr key={idx}>
                                                    <td>{row.REGULARIZE_DATE}</td>
                                                    <td>{row.AR_TIME_IN}</td>
                                                    <td>{row.AR_TIME_OUT}</td>
                                                    <td>{row.DESCRIPTION}</td>
                                                    <td>{row.REASON}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5">Record not found</td>
                                            </tr>
                                        )}

                                    </tbody>
                                </table>
                            </td>
                        </tr>
                        <tr>
                            <td>
                                Leave
                                <table className="table table-bordered table-sm " style={{ fontSize: 'small', textAlign: "center", width: "85%" }}>
                                    <thead className="table-light">
                                        <tr>
                                            <th>From Date</th>
                                            <th>To Date</th>
                                            <th>Leave Code</th>
                                            <th>Description</th>
                                            <th>Reason</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        {attendance[0] && attendance[0].length > 0 ? (
                                            attendance[0].map((row, idx) => (
                                                <tr key={idx}>
                                                    <td>{row.FROM_DATE}</td>
                                                    <td>{row.TO_DATE}</td>
                                                    <td>{row.LEAVE_CODE}</td>
                                                    <td>{row.DESCRIPTION}</td>
                                                    <td>{row.REASON}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5">Record not found</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </td>
                        </tr>
                        <tr>
                            <td>
                                Raw Punch
                                <table className="table table-bordered table-sm " style={{ fontSize: 'small', textAlign: "center", width: "85%" }}>
                                    <thead className="table-light">
                                        <tr>
                                            <th>Date</th>
                                            <th>Time</th>
                                            <th>Reason</th>
                                            <th>Location</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        {attendance[3] && attendance[3].length > 0 ? (
                                            attendance[3].map((row, idx) => (
                                                <tr key={idx}>
                                                    <td>{row.TRNDATE}</td>
                                                    <td>{row.TIME}</td>
                                                    <td>{row.REASON}</td>
                                                    <td>{row.LOCATION}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4">Record not found</td>
                                            </tr>
                                        )}

                                    </tbody>
                                </table>
                            </td>
                        </tr>
                    </tbody>
                </table>

            </div>
        );
    };

    const [year, setYear] = useState([]);
    
        useEffect(() => {
            const fetchMonthYear = async () => {
                try {
                    const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getSalutation}`);
                    if (!response.ok) {
                        throw new Error(`HTTP error! Status: ${response.status}`);
                    }
    
                    const data = await response.json();
                    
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


    return (
        <>
            <div className="container mt-3">
                <div className="container form-container topbar_margin">
                    <div className="row">
                        <div className="col-md-2 col-sm-12"></div>
                        <div className="col-md-8 col-sm-12 text-center">
                            <h5>Search</h5>
                        </div>
                    </div>
                    <div className="row mt-3">
                        <div className="col-md-3 col-sm-12">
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
                        <div className="col-md-4 col-sm-12 d-flex align-items-center">
                            <select
                                className="form-control"
                                name="endYear"
                                value={formData.endYear}
                                onChange={handleChange}
                            >
                                 {year.map((status) => (
                                        <option key={status.id} value={status.id}>
                                            {status.name}
                                        </option>
                                    ))}
                            </select>

                        </div>
                        <div className="col-auto">
                            <button type="button" className="btn btn-primary btn_color" onClick={fetchAttendanceData}>
                                Search
                            </button>
                        </div>
                    </div>

                    <div className="mt-4">
                        <div style={{ width: "100%", marginBottom: "20px" }}>
                            <DataTable
                                columns={modalcolumns1}
                                data={attendanceData1}
                                highlightOnHover
                                striped
                                customStyles={customTableStyles}
                                paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                                paginationComponentOptions={{
                                    rowsPerPageText: 'Rows per page:',
                                    rangeSeparatorText: 'of',
                                    selectAllRowsItem: true,
                                    selectAllRowsItemText: 'All',
                                }}
                            />
                        </div>

                        <div style={{ width: "100%" }}>
                            <DataTable
                                columns={modalcolumns2}
                                data={attendanceData2}
                                pagination
                                highlightOnHover
                                striped
                                customStyles={customTableStyles}
                                paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                                paginationComponentOptions={{
                                    rowsPerPageText: 'Rows per page:',
                                    rangeSeparatorText: 'of',
                                    selectAllRowsItem: true,
                                    selectAllRowsItemText: 'All',
                                }}

                                expandableRows
                                expandableRowsComponent={ExpandedComponent}
                                expandableRowExpanded={(row) => expandedRows.includes(row.index)}
                                onRowClicked={(row) => toggleRow(row.index)}
                                expandOnRowClicked
                            />
                        </div>
                    </div>
                </div>

            </div>

            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>
        </>
    );


};


export default CalendarDetails;