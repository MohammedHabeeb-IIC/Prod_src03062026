import React, { useState } from "react";

const AssignShift = () => {
    const [assignPeriod, setAssignPeriod] = useState("D"); // Default value: Defined Period
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [newShift, setNewShift] = useState("");
    const [isDefaultShift, setIsDefaultShift] = useState(false);

    const handlePeriodChange = (e) => {
        setAssignPeriod(e.target.value);
        if (e.target.value === "P") {
            setToDate(""); // Hide "To Date" if "Permanent" is selected
        }
    };

    const handleShiftChange = (e) => {
        setNewShift(e.target.value);
        setInAndOutTimeForShift(e.target.value);
    };

    const setInAndOutTimeForShift = (shift) => {
        console.log("Selected Shift:", shift);
        // Logic to update In/Out Time based on shift (if needed)
    };

    const handleSubmit = () => {
        console.log({
            assignPeriod,
            fromDate,
            toDate: assignPeriod === "D" ? toDate : null,
            newShift,
            isDefaultShift,
        });

        alert("Shift Assigned Successfully!");
    };

    return (
        <div className="divEmployeeShiftAssign wrapper wrapper-content animated fadeInRight">
            <div className="float-e-margins">
                <div className="ibox-content">
                    <div className="form-horizontal">
                        <div>
                            <p className="p-t15 border-left-right border-top border-bottom p-sm m-t h-130">
                                <strong>Assign New Shift</strong> <br />
                                1. Select Period (Defined/Permanent) from the dropdown menu basis shift tenure <br />
                                2. Choose "From Date" and "To Date". If Permanent shift is chosen, only "Effective Date" is required. <br />
                                3. Choose "New Shift" from the dropdown menu and press "Submit" button. <br /><br />
                                <strong>Change Weekly Off</strong> <br />
                                1. If you want to change the weekly off, then click on "Change Weekly Off" <br />
                                2. Change "Weekly Off" and click on "Submit" <br /> <br />
                                <strong>Note:</strong><br />
                                If block shift change setting is enabled, then shifts will not be updated for the days where leave is applied.
                            </p>
                        </div>
                        
                        {/* Period Selection */}
                        <div className="form-group">
                            <label className="control-label col-md-1">Period</label>
                            <div className="col-md-3">
                                <select
                                    className="form-control dropdown"
                                    value={assignPeriod}
                                    onChange={handlePeriodChange}
                                >
                                    <option value="D">Defined Period</option>
                                    <option value="P">Permanent</option>
                                </select>
                            </div>

                            {/* Date Range Picker */}
                            <div className="col-md-4">
                                <div className="input-daterange input-group">
                                    <input
                                        className="form-control required defaultDate dateGb"
                                        id="txtSFromDate"
                                        placeholder="Effective Date"
                                        type="date"
                                        value={fromDate}
                                        onChange={(e) => setFromDate(e.target.value)}
                                    />
                                    {assignPeriod === "D" && (
                                        <>
                                            <span className="input-group-addon HideTo">to</span>
                                            <input
                                                className="form-control required defaultDate dateGb HideTo"
                                                id="txtSToDate"
                                                placeholder="To Date"
                                                type="date"
                                                value={toDate}
                                                onChange={(e) => setToDate(e.target.value)}
                                            />
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Shift Selection */}
                            <label className="control-label col-md-1 p-r0">New Shift</label>
                            <div className="col-md-3">
                                <select
                                    id="ddlMappedShift"
                                    className="form-control required dropdown"
                                    value={newShift}
                                    onChange={handleShiftChange}
                                >
                                    <option value="">Select Shift</option>
                                    <option value="5">FS</option>
                                    <option value="4">Flexi</option>
                                    <option value="2">B</option>
                                    <option value="1">AA</option>
                                    <option value="6">Gene</option>
                                    <option value="3">C</option>
                                    <option value="7">EX</option>
                                    <option value="8">CExt</option>
                                    <option value="10">FS1</option>
                                    <option value="11">GSSurvey</option>
                                    <option value="12">T5</option>
                                </select>
                            </div>

                            {/* Checkbox for Default Shift */}
                            <div className="col-md-6 m-t">
                                <label>Make this shift default for future</label>
                                <input
                                    type="checkbox"
                                    id="chkIsDefaultShift"
                                    checked={isDefaultShift}
                                    onChange={(e) => setIsDefaultShift(e.target.checked)}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Footer */}
            <div className="modal-footer">
                <button className="btn btn-primary chweek" onClick={() => alert("Closed")}>
                    Close
                </button>
                <button className="btn btn-primary chweek" onClick={handleSubmit}>
                    Submit
                </button>
                <button className="btn btn-primary" onClick={() => alert("Change Weekly Off Clicked")}>
                    Change Weekly Off
                </button>
            </div>
        </div>
    );
};

export default AssignShift;
