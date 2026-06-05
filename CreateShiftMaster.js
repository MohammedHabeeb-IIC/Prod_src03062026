import React, { useState, useRef, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./LeaveRequest.css"; // Create a separate CSS file for custom styles
import { ToastContainer, toast } from "react-toastify";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import "./style.css";
import './Footer.css'; // Import the CSS file for styling
import "./general.css";
import "./Timeline.css";
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import DataTable from "react-data-table-component";
import axios from "axios";

// import "./SearchToggle.css";
// import "./CreateShiftMaster.css";

const CreateShiftMaster = () => {

    const [shiftdata, setshiftdata] = useState([]);
    const [shiftid, setshiftid] = useState("0");
    const { globalValue, setGlobalValue } = useGlobal();
    const [ShowAdd, setShowAdd] = useState(false);
    const [editPopup, setEditPopup] = useState(false);

    const [formData, setFormData] = useState({
        shiftCode: "",
        shiftColor: "#ffffff",
        shiftName: "",
        startTime: "",
        endTime: "",
        nightShift: "No",
        singlePunch: "No",
        autoPunch: "No",
        halfDayShift: "No",
        weekOffPaid: "Yes",
        shiftAllowance: "No",
        weeklyOffs: Array(5).fill({ Mon: "", Tue: "", Wed: "", Thu: "", Fri: "", Sat: "", Sun: "" }),
    });
    const [headerSelections, setHeaderSelections] = useState({
        Mon: "",
        Tue: "",
        Wed: "",
        Thu: "",
        Fri: "",
        Sat: "",
        Sun: "",
    });

    useEffect(() => {
        fetchShiftdata();
    }, []);

    const shiftcolumns = [
        {
            name: "Shift Code", selector: (row) => row.SHIFT_CODE, sortable: true, wrap: true, left: true, width: "250px",
        },
        {
            name: "Shift Name",
            selector: (row) => row.SHIFT_NAME,
            sortable: true,
            wrap: true,
            left: true,
            width: "100px",
        },
        {
            name: "Shift Start Time",
            selector: (row) => row.SHIFT_START_TIME,
            sortable: false,
            wrap: true,
            left: true,
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            width: "300px",
        },
        {
            name: "Shift End Time",
            selector: (row) => row.SHIFT_END_TIME,
            sortable: true,
            wrap: true,
            left: true,
            width: "200px",
        },
        {
            name: "Edit",
            cell: (row) => (
                <button style={{ border: "none", background: "transparent" }}
                    onClick={(e) => handleRowEdit(row)}
                >
                    <i className="fa fa-pencil" style={{ fontSize: "14px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },
        {
            name: "Delete",
            cell: (row) => (

                <button style={{ border: "none", background: "transparent" }}
                    onClick={(e) => handleRowDelete(row)}
                >
                    <i className="fa fa-trash" style={{ fontSize: "14px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },
    ];

    const shiftCodesFromData = shiftdata.map((row) => row.SHIFT_CODE);
    const allCodesSorted = Array.from(shiftCodesFromData).sort();

    const fetchShiftdata = async () => {
        try {

            const shftid = '0';
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetSHIFTMASTER}/${shftid}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();

                setshiftdata(data);
            }
            else { setshiftdata([]); }

        } catch (error) {
            toast.error(error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleWeeklyOffChange = (weekIndex, day, value) => {
        const updatedWeeks = [...formData.weeklyOffs];
        updatedWeeks[weekIndex] = { ...updatedWeeks[weekIndex], [day]: value };
        setFormData((prev) => ({ ...prev, weeklyOffs: updatedWeeks }));
    };

    const handleSave = async () => {
        try {
            // Step 1: Collect all unique keys (days)
            const allDays = new Set();
            formData.weeklyOffs.forEach(entry => {
                Object.keys(entry).forEach(day => allDays.add(day));
            });

            // Step 2: Group values by each day
            const groupedByDay = {};
            allDays.forEach(day => {
                groupedByDay[day] = formData.weeklyOffs.map(entry => entry[day] || 'N');
            });

            const requestData = {
                SHIFTCODE: formData.shiftCode,
                SHIFTNAME: formData.shiftName,
                SHIFTSTARTTIME: formData.startTime,
                SHIFTENDTIME: formData.endTime,
                ISFLEXISHIFT: '0', // 0 or 1
                ISPREVIOUSDAYSHIFT: '0', // 0 or 1
                ISNIGHTSHIFT: formData.nightShift === 'Yes' ? '1' : '0', // 0 or 1
                ISSINGLEPUNCHSHIFT: formData.singlePunch === 'Yes' ? '1' : '0', // 0 or 1
                BG_COLOR: formData.shiftColor,
                ACTIONUSER: globalValue,
                IsDefaultShift: null,
                ISNOPUNCH: '0', // 0 or 1
                SUN: groupedByDay['Sun'].toString(),
                MON: groupedByDay['Mon'].toString(),
                TUE: groupedByDay['Tue'].toString(),
                WED: groupedByDay['Wed'].toString(),
                THR: groupedByDay['Thu'].toString(),
                FRI: groupedByDay['Fri'].toString(),
                SAT: groupedByDay['Sat'].toString(),
                SUN_UNPAID: null,
                MON_UNPAID: null,
                TUE_UNPAID: null,
                WED_UNPAID: null,
                THR_UNPAID: null,
                FRI_UNPAID: null,
                SAT_UNPAID: null,
                SUN_REST: null,
                MON_REST: null,
                TUE_REST: null,
                WED_REST: null,
                THR_REST: null,
                FRI_REST: null,
                SAT_REST: null,
                IS_WO_PAID: formData.weekOffPaid === 'Yes' ? '1' : '0', // 0 or 1
                HALFDAY_WEEKOFF: formData.halfDayShift === 'Yes' ? 'Y' : 'N', // N or Y
                SHIFT_ALLOWANCE: formData.shiftAllowance === 'Yes' ? 'Y' : 'N', // N or Y
            };

            if (editPopup) {
                const reqData = {
                    ...requestData,
                    SHIFTID: shiftid,
                }

                // console.log("req",reqData);
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateShiftMaster}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(reqData)
                });

                if (response.ok) {
                    const results = await response.json();
                    toast.success("Shift updated successfully");
                    setShowAdd(false);
                    fetchShiftdata();

                }
            } else {

                const reqData = {
                    ...requestData,
                    SHIFTID: '0',
                }

                console.log("req", reqData);
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsShiftMaster}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(requestData)
                });

                if (response.ok) {
                    const results = await response.json();
                    toast.success("Shift added successfully");
                    setShowAdd(false);
                    fetchShiftdata();
                }
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }
        console.log('Button was clicked');
        console.log('form data', formData);

    };

    const handleHeaderChange = (day, value) => {
        // Update header state
        setHeaderSelections((prev) => ({ ...prev, [day]: value }));

        // Update all week rows for that day
        setFormData((prev) => ({
            ...prev,
            weeklyOffs: prev.weeklyOffs.map((week) => ({
                ...week,
                [day]: value,
            })),
        }));
    };

    const handleRowDelete = async (selectedRowForDelete) => {
        try {
            const url = `${config.apiBaseUrl}${config.endpoints.DeleteShiftMaster}/${selectedRowForDelete.SHIFTID}`;
            const response = await axios.get(url);
            toast.success("Record deleted  successfully");
            fetchShiftdata();

        } catch (error) {
            console.error("Error:", error);
        }
    }

    const handleClickAddShift = () => {
        setFormData({
            shiftCode: "",
            shiftColor: "#ffffff",
            shiftName: "",
            startTime: "",
            endTime: "",
            nightShift: "No",
            singlePunch: "No",
            autoPunch: "No",
            halfDayShift: "No",
            weekOffPaid: "Yes",
            shiftAllowance: "No",
            weeklyOffs: Array(5).fill({ Mon: "", Tue: "", Wed: "", Thu: "", Fri: "", Sat: "", Sun: "" })
        });
        setShowAdd(true);
        setEditPopup(false);
    }

    const handleRowEdit = async (selectedRowEdit) => {
        setFormData({
            shiftCode: "",
            shiftColor: "#ffffff",
            shiftName: "",
            startTime: "",
            endTime: "",
            nightShift: "No",
            singlePunch: "No",
            autoPunch: "No",
            halfDayShift: "No",
            weekOffPaid: "NO",
            shiftAllowance: "Yes",
            weeklyOffs: Array(5).fill({ Mon: "", Tue: "", Wed: "", Thu: "", Fri: "", Sat: "", Sun: "" })
        });
        setShowAdd(true);
        setEditPopup(true);

        console.log("roleid-", selectedRowEdit.SHIFTID)
        try {
            const url = `${config.apiBaseUrl}${config.endpoints.GetSHIFTROSTER}/${selectedRowEdit.SHIFTID}/${globalValue}`;
            const response = await axios.get(url);

            console.log("role data-", response)
            setshiftid(selectedRowEdit.SHIFTID);
            const weeklyData = {
                Mon: response.data[0].MON.split(','),
                Tue: response.data[0].TUE.split(','),
                Wed: response.data[0].WED.split(','),
                Thu: response.data[0].THR.split(','),
                Fri: response.data[0].FRI.split(','),
                Sat: response.data[0].SAT.split(','),
                Sun: response.data[0].SUN.split(',')
            }

            const days = Object.keys(weeklyData);
            const length = weeklyData[days[0]].length;

            const weeklyOffs = Array.from({ length }, (_, i) => {
                const entry = {};
                days.forEach(day => {
                    entry[day] = weeklyData[day][i] || '';
                });
                return entry;
            });


            const singleRowData = {
                shiftCode: selectedRowEdit.SHIFT_CODE,
                shiftColor: selectedRowEdit.BG_COLOR,
                startTime: selectedRowEdit.SHIFT_START_TIME,
                nightShift: selectedRowEdit.IS_NIGHT_SHIFT === 'Yes' ? 'Y' : 'N',
                autoPunch: selectedRowEdit.IS_NO_PUNCH === 'Yes' ? 'Y' : 'N',
                weekOffPaid: 'N',
                shiftName: selectedRowEdit.SHIFT_NAME,
                endTime: selectedRowEdit.SHIFT_END_TIME,
                singlePunch: selectedRowEdit.IS_SINGLE_PUNCH_SHIFT === 'Yes' ? 'Y' : 'N',
                halfDayShift: selectedRowEdit.HALFDAY_WEEKOFF,
                shiftAllowance: selectedRowEdit.SHIFT_ALLOWANCE,
                weeklyOffs: weeklyOffs
            }

            setFormData(singleRowData);

        } catch (error) {
            console.error("Error:", error);
            // toast.error(`Shift Roster Details ${error.response.data.message}`);
        }
    }

    return (
        <>
            
                <h4 className="text-primary mb-2 text_color" style={{ textDecoration: "underline", color: "red" }} >Create Shift </h4>
           
                    <div className="d-flex justify-content-end align-items-center position-relative">
                        <h5 style={{ marginRight: "44%", fontSize: "12px" }}>Note: Please do not use reserved codes (A,NA,P,HO,WO,HL,HD,OD,RD,WOU,LOP,FD,UFD)</h5>

                        <a href="#" className="text-danger ms-3" onClick={() => { handleClickAddShift() }}>
                            Add
                        </a>
                    </div>

                    <DataTable
                        columns={shiftcolumns}
                        data={shiftdata}
                        pagination
                        highlightOnHover
                        striped
                        responsive
                        paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                        paginationComponentOptions={{
                            rowsPerPageText: 'Rows per page:',
                            rangeSeparatorText: 'of',
                            selectAllRowsItem: true,
                            selectAllRowsItemText: 'All',
                        }}
                    />

                    <Modal size="lg" show={ShowAdd} onHide={() => setShowAdd(false)}>
                        <Modal.Header closeButton style={{ height: "40px" }}>
                            <Modal.Title>{editPopup ? 'Edit Shift' : 'Add Shift'}</Modal.Title>
                        </Modal.Header>
                        <Modal.Body>
                            <div className="row">
                                {/* <div className="col-sm-1"></div> */}
                                <div className="col-sm-6">

                                    <div className="row mb-3">
                                        <label className="col-sm-6 col-form-label text-end">Shift Code :</label>
                                        <div className="col-sm-6">
                                            <div className="row">
                                                <div className="col-sm-6">
                                                    <input
                                                        type="text"
                                                        className="form-control mandatory"
                                                        name="shiftCode"
                                                        value={formData.shiftCode}
                                                        onChange={handleInputChange}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-sm-6">
                                                    <input
                                                        type="color"
                                                        className="form-control"
                                                        name="shiftColor"
                                                        value={formData.shiftColor}
                                                        onChange={handleInputChange}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                    </div>
                                    <div className="row mb-3">
                                        <label className="col-sm-6 col-form-label text-end">Shift start time :</label>
                                        <div className="col-sm-6">
                                            <input
                                                type="time"
                                                className="form-control mandatory"
                                                name="startTime"
                                                value={formData.startTime}
                                                onChange={handleInputChange}
                                                required
                                            />

                                        </div>
                                    </div>
                                    <div className="row mb-3">
                                        <label className="col-sm-6 col-form-label text-end">Night shift :</label>
                                        <div className="col-sm-6">
                                            <select
                                                name="nightShift"
                                                className="form-control"
                                                value={formData.nightShift}
                                                onChange={handleInputChange}
                                            >
                                                <option value="N">No</option>
                                                <option value="Y">Yes</option>
                                            </select>

                                        </div>
                                    </div>
                                    <div className="row mb-3">
                                        <label className="col-sm-6 col-form-label text-end">Auto Punch :</label>
                                        <div className="col-sm-6">
                                            <select
                                                name="autoPunch"
                                                className="form-control"
                                                value={formData.autoPunch}
                                                onChange={handleInputChange}
                                            >
                                                <option value="N">No</option>
                                                <option value="Y">Yes</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="row mb-3">
                                        <label className="col-sm-6 col-form-label text-end" style={{ paddingRight: "0px" }}>Week offs are treted as paid:</label>
                                        <div className="col-sm-6">
                                            <select
                                                name="weekOffPaid"
                                                className="form-control"
                                                value={formData.weekOffPaid}
                                                onChange={handleInputChange}
                                            >
                                                <option value="N">No</option>
                                                <option value="Y">Yes</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-sm-6">
                                    <div className="row mb-3">
                                        <label className="col-sm-6 col-form-label text-end">Shift Name:</label>
                                        <div className="col-sm-6">
                                            <input
                                                type="text"
                                                className="form-control mandatory"
                                                name="shiftName"
                                                value={formData.shiftName}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="row mb-3">
                                        <label className="col-sm-6 col-form-label text-end">Shift end time :</label>
                                        <div className="col-sm-6">
                                            <input
                                                type="time"
                                                className="form-control mandatory"
                                                name="endTime"
                                                value={formData.endTime}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="row mb-3">
                                        <label className="col-sm-6 col-form-label text-end">Single Punch :</label>
                                        <div className="col-sm-6">
                                            <select
                                                name="singlePunch"
                                                className="form-control"
                                                value={formData.singlePunch}
                                                onChange={handleInputChange}
                                            >
                                                <option value="N">No</option>
                                                <option value="Y">Yes</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="row mb-3">
                                        <label className="col-sm-6 col-form-label text-end">Half Day Shift :</label>
                                        <div className="col-sm-6">
                                            <select
                                                name="halfDayShift"
                                                className="form-control"
                                                value={formData.halfDayShift}
                                                onChange={handleInputChange}
                                            >
                                                <option value="N">No</option>
                                                <option value="Y">Yes</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="row mb-3">
                                        <label className="col-sm-6 col-form-label text-end">Shift Allowance:</label>
                                        <div className="col-sm-6">
                                            <select
                                                name="shiftAllowance"
                                                className="form-control"
                                                value={formData.shiftAllowance}
                                                onChange={handleInputChange}
                                            >
                                                <option value="N">No</option>
                                                <option value="Y">Yes</option>
                                            </select>
                                        </div>
                                    </div>

                                </div>
                            </div>

                            <div className="row">
                                <h5><b>Weekly Off</b></h5>

                                <table className="weekly-off-table">
                                    <thead>
                                        <tr>
                                            <th>Week No</th>
                                            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                                                <th key={day}>
                                                    {day}
                                                    <select
                                                        className="form-control form-control-sm mt-1"
                                                        value={headerSelections[day]}
                                                        onChange={(e) => handleHeaderChange(day, e.target.value)}
                                                    >
                                                        <option value="">Select</option>
                                                        <option value="FD">Paid weekly off</option>
                                                    </select>
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {formData.weeklyOffs.map((week, index) => (
                                            <tr key={index}>
                                                <td>{["I", "II", "III", "IV", "V"][index]}</td>
                                                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                                                    <td key={day}>
                                                        <select className="form-control"
                                                            value={week[day]}
                                                            onChange={(e) => handleWeeklyOffChange(index, day, e.target.value)}
                                                        >
                                                            <option value="">Select</option>
                                                            <option value="FD">Paid weekly off</option>
                                                            {/* Add more if needed */}
                                                        </select>
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Modal.Body>
                        <Modal.Footer>
                            <Button variant="secondary" className="btn_color" onClick={() => setShowAdd(false)}>Close</Button>
                            <Button variant="secondary" className="btn_color" onClick={() => handleSave()} >{editPopup ? 'Update' : 'Save'}</Button>
                        </Modal.Footer>
                    </Modal >

               

            <ToastContainer />

            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>
        </>
    );
};

export default CreateShiftMaster;
