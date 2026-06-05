import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { TextField, Button, Autocomplete, Chip } from "@mui/material";
import Modal from "react-bootstrap/Modal";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import axios from "axios";

const AddNewAttendanceRule = ({
  showAttendanceModal,
  onClickCloseModel,
  editMode,
  editResponse,
}) => {
  const { globalValue, setGlobalValue } = useGlobal();

  const initialValue = {
    POLICYTYPE: "ATT",
    // 1st section
    POLICYNAME: "",
    POLICYDESCRIPTION: "",
    ATTENDANCE_CUTOFF_DATE: "0",
    cutOffDaySetValue: "0",
    calculationDaysForSalary: "0",
    DIVIDE_FACTOR: "0", // caluclation set value
    ISREVERSAL: "0",
    BD_AR_APPLY: "0",
    BD_OD_APPLY: "0",
    MAX_AR_COUNT: "0",
    GET_WO_BASED_ON: "M",
    WEEKLY_OFF_GAIN_DAYS: "0",
    ARREAR_MONTH: "",
    AWA_AS_AAA: "",
    AHA_AS_AAA: "",
    // 2nd section
    GRACEDAY: "0",
    ALTERNET_DAY: "0",
    DEDUCTION_TYPE: "A",
    DEDUCTION_VALUE: "0.5",
    XML: [{ Priority: 1, Leave_Type: "2", Ded_Bal: 0 }],
    // 3rd section
    CO_NOTALLOWED_DAY: "",
    OT_NOTALLOWED_DAY: "",
    XMLBENIFIT: [{ Benift_Type: "1", OT: "", OT_NORMAL: "", COM: "" }],
    AUTO_INITIATE: "",
    OT_ROUND_ON: "",
    FULLCOMPOFFHOURS: "", //dou
    HALFCOMPOFFHOURS: "",
    ISEXPIRATION: "0",
    NOOFEXPIREDAY: "0",
    // 4th section
    OD_XML: [{ OD_TYPE: "", ALLOW_DAY: "", ODMANDATORY: "N" }],
    // 5th section
    ALLOW_SHIFT_ALLOWANCE: "N",
    PAYOUT_TYPE: "D",
    PAYOUT_RATE: "0",
    MAX_PAYOUT_DAYS: "0",
    REQUIRED_PAYOUT_DAYS: "0",

    REQUEST_TYPE: "0",
    EXTRA_BENEFITS_NORMALDAY: "0",
    EXTRA_BENEFITS_WEEKLYOFF: "0",
    EXTRA_BENEFITS_HOLIDAY: "0",
    EXTRA_BENEFITS_NATIONAL_HOLIDAY: "0",
    HOLIDAY_GAIN_DAYS: "0",
    ISWEEKLYOFF: "0",
    ISHOLIDAY: "0",
    MAX_SHORTLEAVE_COUNT: null,
    SHORT_LEAVE_HOURS: null,
    ALLOW_OVERTIME_PLANNING: null,
    BD_SHORT_LEAVE_APPLY: null,
  };
  const [formData, setFormData] = useState(initialValue);

  useEffect(() => {
    if (editMode === true) {
      setFormData(editResponse);
    }
    if (editMode === false) {
      setFormData(initialValue);
    }
  }, [editMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLeaveCodeChange = (index, field, value) => {
    const updated = [...formData.XML];
    updated[index][field] = value;
    setFormData((prev) => ({ ...prev, XML: updated }));
  };

  const addLateRow = () => {
    setFormData((prev) => ({
      ...prev,
      XML: [
        ...prev.XML,
        { Priority: prev.XML.length + 1, Leave_Type: "", Ded_Bal: 0 },
      ],
    }));
  };

  const removeLateRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      XML: prev.XML.slice(0, -1),
    }));
  };

  const overTimeAddRow = () => {
    setFormData((prev) => ({
      ...prev,
      XMLBENIFIT: [
        ...prev.XMLBENIFIT,
        { Benift_Type: "", OT: "", OT_NORMAL: "", COM: "" },
      ],
    }));
  };

  const overTimeRemoveRow = () => {
    // if (rows.length > 1) {
    setFormData((prev) => ({
      ...prev,
      // lateComingTable: prev.lateComingTable.filter((_, i) => i !== index),
      XMLBENIFIT: prev.XMLBENIFIT.slice(0, -1),
    }));
    // }
  };

  const overTimeUpdateRow = (index, field, value) => {
    const updated = [...formData.XMLBENIFIT];
    updated[index][field] = value;
    setFormData((prev) => ({ ...prev, XMLBENIFIT: updated }));
  };

  const onDutyAddRow = () => {
    setFormData((prev) => ({
      ...prev,
      OD_XML: [
        ...prev.OD_XML,
        { OD_TYPE: "", ALLOW_DAY: "", ODMANDATORY: "N" },
      ],
    }));
  };

  const onDutyRemoveRow = () => {
    setFormData((prev) => ({
      ...prev,
      OD_XML: prev.OD_XML.slice(0, -1),
    }));
  };

  const onDutyUpdateRow = (index, field, value) => {
    const updated = [...formData.OD_XML];
    updated[index][field] = value;
    setFormData((prev) => ({ ...prev, OD_XML: updated }));
  };

  const validateForm = () => {
    let isValid = true;
    const mandatoryFields = [
      "POLICYNAME",
      "ATTENDANCE_CUTOFF_DATE",
      "DIVIDE_FACTOR",
      "ISREVERSAL",
      "ARREAR_MONTH",
      "GRACEDAY",
      "ALTERNET_DAY",
      "DEDUCTION_TYPE",
      "DEDUCTION_VALUE",
      "AUTO_INITIATE",
      "OT_ROUND_ON",
      "FULLCOMPOFFHOURS",
      "HALFCOMPOFFHOURS",
      "ISEXPIRATION",
      "NOOFEXPIREDAY",
    ];

    mandatoryFields.forEach((field) => {
      if (!formData[field] || formData[field] === "Select") {
        isValid = false;
        toast.error(`${field.replace(/_/g, " ")} is required.`);
      }
    });

    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      try {
        const [hours, minutes] =
          formData.FULLCOMPOFFHOURS.split(":").map(Number);
        const [halfHours, halfMinutes] =
          formData.HALFCOMPOFFHOURS.split(":").map(Number);

        const convertToMinutes = hours * 60 + minutes;
        const convertToMinutesHalf = halfHours * 60 + halfMinutes;

        const odXmlData = () => {
          if (!formData.OD_XML || !Array.isArray(formData.OD_XML)) {
            console.warn("OD_XML is missing or invalid");
            return "<NewDataSet></NewDataSet>";
          }

          const xmlRows = formData.OD_XML.map(
            (item) => `
                          <Table1>
                              <OD_TYPE>${item.OD_TYPE}</OD_TYPE>
                              <ALLOW_DAY>${item.ALLOW_DAY}</ALLOW_DAY>
                              <ODMANDATORY>${item.ODMANDATORY}</ODMANDATORY>
                          </Table1>
                      `
          ).join("");

          return `<NewDataSet>${xmlRows}</NewDataSet>`;
        };

        const xmlData = () => {
          if (!formData.XML || !Array.isArray(formData.XML)) {
            console.warn("XML is missing or invalid");
            return "<NewDataSet></NewDataSet>";
          }

          const xmlRows = formData.XML.map(
            (item) => `
                          <Table1>
                              <Priority>${item.Priority}</Priority>
                              <Leave_Type>${item.Leave_Type.toString()}</Leave_Type>
                              <Ded_Bal>${0}</Ded_Bal>
                          </Table1>
                      `
          ).join("");

          return `<NewDataSet>${xmlRows}</NewDataSet>`;
        };

        const xmlBenfit = () => {
          if (!formData.XMLBENIFIT || !Array.isArray(formData.XMLBENIFIT)) {
            console.warn("XMLBENIFIT is missing or invalid");
            return "<NewDataSet></NewDataSet>";
          }

          const xmlRows = formData.XMLBENIFIT.map(
            (item) => `
                          <Table1>
                              <Benift_Type>${item.Benift_Type}</Benift_Type>
                              <OT>${item.OT}</OT>
                              <OT_NORMAL>${item.OT_NORMAL}</OT_NORMAL>
                              <COM>${item.COM}</COM>
                          </Table1>
                      `
          ).join("");

          return `<NewDataSet>${xmlRows}</NewDataSet>`;
        };

        const reqData = {
          ...formData,
          ACTIONUSER: globalValue,
          XML: xmlData(),
          XMLBENIFIT: xmlBenfit(),
          OD_XML: odXmlData(),
          CO_NOTALLOWED_DAY: formData.CO_NOTALLOWED_DAY.toString(),
          OT_NOTALLOWED_DAY: formData.OT_NOTALLOWED_DAY.toString(),
          FULLCOMPOFFHOURS: convertToMinutes.toString(),
          HALFCOMPOFFHOURS: convertToMinutesHalf.toString(),
          ATTENDANCE_CUTOFF_DATE:
            formData.ATTENDANCE_CUTOFF_DATE === "1"
              ? formData.cutOffDaySetValue
              : formData.ATTENDANCE_CUTOFF_DATE,
          DIVIDE_FACTOR:
            formData.DIVIDE_FACTOR === "1"
              ? formData.calculationDaysForSalary
              : formData.DIVIDE_FACTOR,
          AWA_AS_AAA:
            formData.GET_WO_BASED_ON === "W" ? "N" : formData.AWA_AS_AAA,
          AHA_AS_AAA:
            formData.GET_WO_BASED_ON === "W" ? "N" : formData.AHA_AS_AAA,
          GRACEDAY: String(formData.GRACEDAY),
          ALTERNET_DAY: formData.ALTERNET_DAY.toString(),
        };

        const url = editMode
          ? `${config.apiBaseUrl}${config.endpoints.UpdateAttendanceRule}`
          : `${config.apiBaseUrl}${config.endpoints.InsAttendanceRule}`;
        const response = await axios.post(url, reqData, {
          headers: { "Content-Type": "application/json" },
        });

        const results = response.data;
        toast.success("Saved successfully");
        onClickCloseModel();
      } catch (error) {
        console.error("Error:", error);
        toast.error("An error occurred while saving.");
      }
    }
  };

  return (
    <Modal
      size="xl"
      show={showAttendanceModal}
      onHide={() => onClickCloseModel()}
    >
      <form onSubmit={handleSubmit}>
        <Modal.Header closeButton></Modal.Header>
        <Modal.Body style={{ height: "650px", overflow: "auto" }}>
          <div>
            <div
              className="row"
              style={{
                backgroundColor: "#f0f0f0",
                padding: "10px",
                borderRadius: "4px",
              }}
            >
              <h5>Attendance Rule</h5>
            </div>
            <div className="row" style={{ marginTop: "10px" }}>
              <div className="row mb-2 col-sm-6">
                <label className="col-sm-6 col-form-label">
                  Attendance rule name
                </label>
                <div class="col-sm-6">
                  <input
                    class="form-control"
                    type="text"
                    name="POLICYNAME"
                    placeholder="Rule name"
                    value={formData.POLICYNAME}
                    onChange={handleChange}
                    style={{ borderLeft: "2px solid red" }}
                  />
                </div>
              </div>
              <div className="row mb-2 col-sm-6">
                <label className="col-sm-6 col-form-label">
                  Attendance rule description
                </label>
                <div class="col-sm-6">
                  <input
                    class="form-control"
                    type="text"
                    name="POLICYDESCRIPTION"
                    onChange={handleChange}
                    value={formData.POLICYDESCRIPTION}
                    placeholder="Rule description"
                  />
                </div>
              </div>

              <hr />

              <div className="row mb-2 col-sm-6">
                <label className="col-sm-6 col-form-label">
                  Attendance cut off day
                </label>
                <div className="col-sm-4">
                  <select
                    className="form-select"
                    name="ATTENDANCE_CUTOFF_DATE"
                    value={formData.ATTENDANCE_CUTOFF_DATE}
                    onChange={handleChange}
                    style={{ borderLeft: "2px solid red" }}
                  >
                    <option value="0">Calendar Days</option>
                    <option value="1">Set Value</option>
                  </select>
                </div>
                {formData.ATTENDANCE_CUTOFF_DATE === "1" && (
                  <div className="col-sm-2">
                    <input
                      className="form-control"
                      type="text"
                      pattern="\d{1,2}"
                      name="cutOffDaySetValue"
                      maxLength={2}
                      value={formData.cutOffDaySetValue}
                      onChange={handleChange} // restricts non-digits
                    />
                  </div>
                )}
              </div>
              <div className="row mb-2 col-sm-6">
                <label className="col-sm-6 col-form-label">
                  Attendance calculation days for salary
                </label>
                <div className="col-sm-4">
                  <select
                    className="form-select"
                    name="DIVIDE_FACTOR"
                    value={formData.DIVIDE_FACTOR}
                    onChange={handleChange}
                    style={{ borderLeft: "2px solid red" }}
                  >
                    <option value="0">Calendar Days</option>
                    <option value="1">Set Value</option>
                  </select>
                </div>
                {formData.DIVIDE_FACTOR === "1" && (
                  <div className="col-sm-2">
                    <input
                      className="form-control"
                      type="text"
                      pattern="\d{1,2}"
                      maxLength={2}
                      name="calculationDaysForSalary"
                      value={formData.calculationDaysForSalary}
                      onChange={handleChange}
                    />
                  </div>
                )}
              </div>

              <hr />

              <div className="row mb-2 col-sm-6">
                <label className="col-sm-6 col-form-label">
                  Attendance to be considered
                </label>
                <div class="col-sm-6">
                  <select
                    class="form-select"
                    aria-label="Yes or No select"
                    className="form-select"
                    name="ISREVERSAL"
                    value={formData.ISREVERSAL}
                    onChange={handleChange}
                    style={{ borderLeft: "2px solid red" }}
                  >
                    <option value="0">Actual</option>
                    <option value="1">Optimistic</option>
                  </select>
                </div>
              </div>

              <div className="row mb-2 col-sm-6">
                <label
                  className="col-sm-6 col-form-label"
                  style={{ marginTop: "-15px" }}
                >
                  Maximum back days attendance regularize an employee can apply
                </label>
                <div class="row col-sm-6">
                  <div class="col-sm-8">
                    <input
                      class="form-control"
                      type="text"
                      name="BD_AR_APPLY"
                      value={formData.BD_AR_APPLY}
                      onChange={handleChange}
                    />
                  </div>
                  <div class="col-sm-4" style={{ marginTop: "8px" }}>
                    Days
                  </div>
                </div>
              </div>

              <hr />

              <div className="row mb-2 col-sm-6">
                <label
                  class="col-sm-6 col-form-label"
                  style={{ marginTop: "-15px" }}
                >
                  Maximum back days On Duty an employee can apply
                </label>
                <div class="row col-sm-6">
                  <div class="col-sm-8">
                    <input
                      class="form-control"
                      type="text"
                      name="BD_OD_APPLY"
                      placeholder="Rule name"
                      value={formData.BD_OD_APPLY}
                      onChange={handleChange}
                    />
                  </div>
                  <div class="col-sm-4" style={{ marginTop: "8px" }}>
                    Days
                  </div>
                </div>
              </div>
              <div className="row mb-2 col-sm-6">
                <label
                  className="col-sm-6 col-form-label"
                  style={{ marginTop: "-15px" }}
                >
                  Maximum attendance regularize count in a month
                </label>
                <div class="row col-sm-6">
                  <div class="col-sm-8">
                    <input
                      class="form-control"
                      type="text"
                      name="MAX_AR_COUNT"
                      value={formData.MAX_AR_COUNT}
                      onChange={handleChange}
                    />
                  </div>
                  <div class="col-sm-4" style={{ marginTop: "8px" }}>
                    Count
                  </div>
                </div>
              </div>

              <hr />

              <div className="row mb-2 col-sm-6">
                <label
                  className="col-sm-6 col-form-label"
                  style={{ marginTop: "-15px" }}
                >
                  Set minimum working days policy on basis of days per week/
                  month(for inclusion of weekly off /holidays as paid days)
                </label>
                <div class="row col-sm-6">
                  <div class="col-sm-5">
                    <select
                      class="form-select"
                      name="GET_WO_BASED_ON"
                      value={formData.GET_WO_BASED_ON}
                      onChange={handleChange}
                      aria-label="Yes or No select"
                    >
                      <option value="M">Monthly</option>
                      <option value="W">Weekly</option>
                    </select>
                  </div>
                  <div class="col-sm-5">
                    <input
                      class="form-control"
                      type="text"
                      name="WEEKLY_OFF_GAIN_DAYS"
                      value={formData.WEEKLY_OFF_GAIN_DAYS}
                      onChange={handleChange}
                    />
                  </div>
                  <div class="col-sm-2" style={{ marginTop: "8px" }}>
                    Days
                  </div>
                </div>
              </div>
              <div class="row mb-2 col-sm-6">
                <label class="col-sm-6 col-form-label">Arrear upto</label>
                <div class="col-sm-6">
                  <select
                    class="form-select"
                    name="ARREAR_MONTH"
                    aria-label="Yes or No select"
                    value={formData.ARREAR_MONTH}
                    onChange={handleChange}
                    style={{ borderLeft: "2px solid red" }}
                  >
                    <option selected>Select</option>
                    <option value="0">No Arrear</option>
                    <option value="1">1 Month</option>
                    <option value="2">2 Month</option>
                    <option value="3">3 Month</option>
                  </select>
                </div>
              </div>

              <hr />

              <div class="row mb-2 col-sm-6">
                <label
                  class="col-sm-6 col-form-label"
                  style={{ marginTop: "-15px" }}
                >
                  Mark [Absent - Weeklyoff - Absent] as [Absent - Absent -
                  Absent]
                </label>
                <div class="col-sm-6">
                  <select
                    class="form-select"
                    name="AWA_AS_AAA"
                    value={
                      formData.GET_WO_BASED_ON === "W"
                        ? "N"
                        : formData.AWA_AS_AAA
                    }
                    onChange={handleChange}
                    disabled={formData.GET_WO_BASED_ON === "W"}
                    aria-label="Yes or No select"
                    required
                    style={{ borderLeft: "2px solid red" }}
                  >
                    <option>Select</option>
                    <option value="Y">Yes</option>
                    <option value="N">No</option>
                  </select>
                </div>
              </div>
              <div className="row mb-2 col-sm-6">
                <label
                  class="col-sm-6 col-form-label"
                  style={{ marginTop: "-15px" }}
                >
                  Mark [Absent - Holiday - Absent] as [Absent - Absent - Absent]
                </label>
                <div class="col-sm-6">
                  <select
                    class="form-select"
                    aria-label=""
                    required
                    style={{ borderLeft: "2px solid red" }}
                    name="AHA_AS_AAA"
                    value={
                      formData.GET_WO_BASED_ON === "W"
                        ? "N"
                        : formData.AHA_AS_AAA
                    }
                    disabled={formData.GET_WO_BASED_ON === "W"}
                    onChange={handleChange}
                  >
                    <option>Select</option>
                    <option value="Y">Yes</option>
                    <option value="N">No</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div
              className="row"
              style={{
                backgroundColor: "#f0f0f0",
                padding: "10px",
                borderRadius: "4px",
              }}
            >
              <h5>Late Coming and Early Going Deduction Configuration</h5>
            </div>
            <div className="row" style={{ marginTop: "10px" }}>
              <div className="row mb-2 col-sm-6">
                <label
                  class="col-sm-6 col-form-label"
                  style={{ marginTop: "-15px" }}
                >
                  Grace days given to come late as well as to go early
                </label>
                <div class="col-sm-6">
                  <input
                    class="form-control"
                    type="number"
                    maxLength={5}
                    name="GRACEDAY"
                    value={formData.GRACEDAY}
                    onChange={handleChange}
                    style={{ borderLeft: "2px solid red" }}
                  />
                </div>
              </div>
              <div className="row mb-2 col-sm-6">
                <label
                  class="col-sm-6 col-form-label"
                  style={{ marginTop: "-15px" }}
                >
                  Alternate days deduction after completion of grace days to
                  come late as well as to go early
                </label>
                <div class="col-sm-6">
                  <input
                    class="form-control"
                    type="text"
                    name="ALTERNET_DAY"
                    value={formData.ALTERNET_DAY}
                    onChange={handleChange}
                    style={{ borderLeft: "2px solid red" }}
                  />
                </div>
              </div>

              <hr />

              <div className="row mb-2 col-sm-6">
                <label
                  className="col-sm-6 col-form-label"
                  style={{ marginTop: "-15px" }}
                >
                  Late coming and early going deduction is to be done from
                </label>
                <div className="col-sm-6">
                  <select
                    className="form-select"
                    value={formData.DEDUCTION_TYPE}
                    name="DEDUCTION_TYPE"
                    onChange={handleChange}
                    style={{ borderLeft: "2px solid red" }}
                  >
                    <option value="A">Attendance</option>
                    <option value="L">Leave</option>
                  </select>
                </div>
              </div>
              <div className="row mb-2 col-sm-6">
                <label
                  class="col-sm-6 col-form-label"
                  style={{ marginTop: "-15px" }}
                >
                  Late coming and early going deduction type
                </label>
                <div class="col-sm-6">
                  <select
                    class="form-select"
                    aria-label="Yes or No select"
                    name="DEDUCTION_VALUE"
                    value={formData.DEDUCTION_VALUE}
                    onChange={handleChange}
                    style={{ borderLeft: "2px solid red" }}
                  >
                    <option value="0.5">Half Day</option>
                    <option value="1">Full Day</option>
                  </select>
                </div>
              </div>

              <hr />

              {/* Leave Table Section */}
              {formData.DEDUCTION_TYPE === "L" && (
                <div className="row col-sm-12">
                  <div className="col-1">
                    <h5>Leave</h5>
                  </div>
                  <div className="col-10">
                    <table>
                      <thead>
                        <tr>
                          <th>Priority</th>
                          <th>Leave Code</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.XML &&
                          formData.XML.map((row, index) => (
                            <tr key={index}>
                              <td>{row.Priority}</td>
                              <td>
                                <select
                                  className="form-select"
                                  value={row.Leave_Type}
                                  // name="leaveCode"
                                  onChange={(e) =>
                                    handleLeaveCodeChange(
                                      index,
                                      "Leave_Type",
                                      e.target.value
                                    )
                                  }
                                  style={{ borderLeft: "2px solid red" }}
                                >
                                  <option>select</option>
                                  <option value="1">EL</option>
                                  <option value="2">CL</option>
                                  <option value="3">ML</option>
                                  <option value="4">CO</option>
                                  <option value="5">PL</option>
                                  <option value="6">SL</option>
                                  <option value="7">LL</option>
                                  <option value="8">OT</option>
                                  <option value="9">OC</option>
                                  <option value="11">XX</option>
                                </select>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-danger me-1"
                                  onClick={addLateRow}
                                >
                                  +
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-secondary"
                                  onClick={() => removeLateRow(index)}
                                  disabled={formData.XML.length === 1}
                                >
                                  –
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <div
              className="row"
              style={{
                backgroundColor: "#f0f0f0",
                padding: "10px",
                borderRadius: "4px",
              }}
            >
              <h5>Extra Working Benefit</h5>
            </div>
            <div className="row" style={{ marginTop: "10px" }}>
              {/* Top 2 Dropdowns */}
              <div className="row mb-2 col-sm-6">
                <label className="col-sm-6 col-form-label">
                  Do not generate comp off on
                </label>
                <div className="col-sm-6">
                  <Autocomplete
                    multiple
                    options={["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]}
                    value={formData.CO_NOTALLOWED_DAY || []}
                    name="CO_NOTALLOWED_DAY"
                    onChange={(event, newValue) =>
                      setFormData({ ...formData, CO_NOTALLOWED_DAY: newValue })
                    }
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          key={index}
                          label={option}
                          {...getTagProps({ index })}
                          sx={{ mr: 1, mb: 1 }}
                        />
                      ))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        variant="outlined"
                        placeholder="Select Weekdays"
                        size="small"
                      />
                    )}
                  />
                </div>
              </div>
              <div className="row mb-2 col-sm-6">
                <label className="col-sm-6 col-form-label">
                  Do not generate overtime on
                </label>
                <div className="col-sm-6">
                  <Autocomplete
                    multiple
                    options={["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]}
                    value={formData.OT_NOTALLOWED_DAY || []}
                    name="OT_NOTALLOWED_DAY"
                    onChange={(event, newValue) =>
                      setFormData({ ...formData, OT_NOTALLOWED_DAY: newValue })
                    }
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          key={option}
                          label={option}
                          {...getTagProps({ index })}
                          sx={{ mr: 1, mb: 1 }}
                        />
                      ))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        variant="outlined"
                        placeholder="Select Weekdays"
                        size="small"
                      />
                    )}
                  />
                </div>
              </div>

              <hr />

              <div className="row mb-2 col-sm-10 offset-1">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Days</th>
                      <th scope="col">Compensatory off</th>
                      <th scope="col">Over time</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.XMLBENIFIT &&
                      formData.XMLBENIFIT.map((row, index) => (
                        <tr key={index}>
                          <td>
                            <select
                              className="form-select"
                              value={row.Benift_Type}
                              onChange={(e) =>
                                overTimeUpdateRow(
                                  index,
                                  "Benift_Type",
                                  e.target.value
                                )
                              }
                              style={{ borderLeft: "2px solid red" }}
                            >
                              <option value="1">Working Days</option>
                              <option value="2">Holiday</option>
                              <option value="3">Weekly Off</option>
                              <option value="4">National Holiday</option>
                            </select>
                          </td>
                          <td>
                            <input
                              className="form-control"
                              type="text"
                              value={row.COM}
                              placeholder="0"
                              required
                              onChange={(e) => {
                                const val = e.target.value;
                                if (/^\d*$/.test(val)) {
                                  overTimeUpdateRow(index, "COM", val);
                                }
                              }}
                              style={{ borderLeft: "2px solid red" }}

                            // onChange={(e) => overTimeUpdateRow(index, 'COM', e.target.value)}
                            />
                          </td>
                          <td>
                            <input
                              className="form-control"
                              type="text"
                              value={row.OT}
                              placeholder="0"
                              onChange={(e) => {
                                const val = e.target.value;
                                if (/^\d*$/.test(val)) {
                                  overTimeUpdateRow(index, "OT", val);
                                }
                              }}
                              style={{ borderLeft: "2px solid red" }}
                            // onChange={(e) => overTimeUpdateRow(index, 'OT', e.target.value)}
                            />
                            {row.Benift_Type !== "" &&
                              row.Benift_Type !== "1" && (
                                <>
                                  <label>
                                    OT will be calculated after working hours
                                  </label>
                                  <input
                                    type="checkbox"
                                    style={{
                                      marginTop: "8px",
                                      marginLeft: "5px",
                                    }}
                                    id="chkActive"
                                    name="OT_NORMAL"
                                    // value={row.OT_NORMAL}
                                    checked={row.OT_NORMAL}
                                    onChange={(e) =>
                                      overTimeUpdateRow(
                                        index,
                                        "OT_NORMAL",
                                        e.target.checked
                                      )
                                    }
                                  />
                                </>
                              )}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-sm btn-danger me-1"
                              onClick={overTimeAddRow}
                              disabled={formData.XMLBENIFIT.length >= 4}
                            >
                              +
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-secondary"
                              onClick={() => overTimeRemoveRow(index)}
                              disabled={formData.XMLBENIFIT.length === 1}
                            >
                              –
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              <hr />

              <div className="row mb-2 col-sm-6">
                <label
                  className="col-sm-6 col-form-label"
                  style={{ marginTop: "-15px" }}
                >
                  Do you want auto initiate extra working benefit
                </label>
                <div className="col-sm-6">
                  <select
                    className="form-select"
                    style={{ borderLeft: "2px solid red" }}
                    name="AUTO_INITIATE"
                    value={formData.AUTO_INITIATE}
                    onChange={handleChange}
                  >
                    <option>Select</option>
                    <option value="0">No</option>
                    <option value="1">Yes</option>
                  </select>
                </div>
              </div>
              <div className="row mb-2 col-sm-6">
                <label className="col-sm-6 col-form-label ">
                  Over Time Hours Round-Off on
                </label>
                <div className="col-sm-6">
                  <select
                    className="form-select"
                    style={{ borderLeft: "2px solid red" }}
                    name="OT_ROUND_ON"
                    value={formData.OT_ROUND_ON}
                    onChange={handleChange}
                  >
                    <option>Select</option>
                    <option value="E">Exact</option>
                    <option value="D">Daily</option>
                    <option value="M">Monthly</option>
                  </select>
                </div>
              </div>

              <hr />

              <div className="row mb-2 col-sm-6">
                <label
                  className="col-sm-6 col-form-label"
                  style={{ marginTop: "-15px" }}
                >
                  Minimum working hour for full day compensatory off
                </label>
                <div className="col-sm-6">
                  <input
                    className="form-control"
                    type="time"
                    style={{ borderLeft: "2px solid red" }}
                    name="FULLCOMPOFFHOURS"
                    value={formData.FULLCOMPOFFHOURS}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="row mb-2 col-sm-6">
                <label
                  className="col-sm-6 col-form-label"
                  style={{ marginTop: "-15px" }}
                >
                  Minimum working hour for half day compensatory off
                </label>
                <div className="col-sm-6">
                  <input
                    className="form-control"
                    type="time"
                    style={{ borderLeft: "2px solid red" }}
                    name="HALFCOMPOFFHOURS"
                    value={formData.HALFCOMPOFFHOURS}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <hr />

              <div className="row mb-2 col-sm-8">
                <label className="col-sm-4 col-form-label">
                  Comp Off will expire
                </label>
                <div className="row col-sm-8">
                  <div className="col-sm-6">
                    <select
                      className="form-select"
                      style={{ borderLeft: "2px solid red" }}
                      name="ISEXPIRATION"
                      value={formData.ISEXPIRATION}
                      onChange={handleChange}
                    >
                      <option>Select</option>
                      <option value="1">Yes</option>
                      <option value="0">No</option>
                    </select>
                  </div>
                  {formData.ISEXPIRATION === "1" && (
                    <>
                      <div class="col-sm-4">
                        <input
                          className="form-control"
                          type="text"
                          pattern="\d{1,2}"
                          name="NOOFEXPIREDAY"
                          maxLength={2}
                          style={{ borderLeft: "2px solid red" }}
                          value={formData.NOOFEXPIREDAY}
                          onChange={handleChange} // restricts non-digits
                        />
                      </div>
                      <div class="col-sm-2" style={{ marginTop: "8px" }}>
                        Days
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            <div
              className="row"
              style={{
                backgroundColor: "#f0f0f0",
                padding: "10px",
                borderRadius: "4px",
              }}
            >
              <h5>On Duty Type</h5>
            </div>
            <div className="row" style={{ marginTop: "10px" }}>
              <div className="col-sm-10 offset-1">
                <table>
                  <thead>
                    <tr>
                      <th>On Duty type</th>
                      <th>Maximum on duty count in a month</th>
                      <th>Location Required</th>
                      <th>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger me-1"
                          onClick={onDutyAddRow}
                          disabled={formData.OD_XML.length >= 4}
                        >
                          +
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={onDutyRemoveRow}
                          disabled={formData.OD_XML.length === 1}
                        >
                          –
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.OD_XML &&
                      formData.OD_XML.map((row, index) => (
                        <tr key={index}>
                          <td>
                            <input
                              className="form-control"
                              type="text"
                              placeholder="On Duty Type (max. 200 Char.)"
                              value={row.OD_TYPE}
                              onChange={(e) =>
                                onDutyUpdateRow(
                                  index,
                                  "OD_TYPE",
                                  e.target.value
                                )
                              }
                              style={{ borderLeft: "2px solid red" }}
                            />
                          </td>
                          <td>
                            <input
                              className="form-control"
                              type="text"
                              placeholder="Maximum On Duty count"
                              value={row.ALLOW_DAY}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (/^\d*$/.test(val)) {
                                  onDutyUpdateRow(index, "ALLOW_DAY", val);
                                }
                              }}
                              style={{ borderLeft: "2px solid red" }}

                            // onChange={(e) => onDutyUpdateRow(index, 'ALLOW_DAY', e.target.value)}
                            />
                          </td>
                          <td>
                            <select
                              className="form-select"
                              value={row.ODMANDATORY}
                              onChange={(e) =>
                                onDutyUpdateRow(
                                  index,
                                  "ODMANDATORY",
                                  e.target.value
                                )
                              }
                              style={{ borderLeft: "2px solid red" }}
                            >
                              <option value="N">No</option>
                              <option value="Y">Yes</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div>
            <div
              className="row"
              style={{
                backgroundColor: "#f0f0f0",
                padding: "10px",
                borderRadius: "4px",
              }}
            >
              <h5>Shift Allowance</h5>
            </div>
            <div className="row" style={{ marginTop: "10px" }}>
              <div className="row mb-2 col-sm-12">
                <label className="col-sm-3 col-form-label">
                  Allow Shift Allowance
                </label>
                <div className="col-sm-3">
                  <select
                    className="form-select"
                    name="ALLOW_SHIFT_ALLOWANCE"
                    value={formData.ALLOW_SHIFT_ALLOWANCE}
                    onChange={handleChange}
                  >
                    <option value="N">No</option>
                    <option value="Y">Yes</option>
                  </select>
                </div>
              </div>

              {/* Conditionally render fields if "Yes" is selected */}
              {formData.ALLOW_SHIFT_ALLOWANCE === "Y" && (
                <>
                  <div className="row">
                    <div className="row mb-2 col-sm-6">
                      {/* Payout is */}
                      <label className="col-sm-6 col-form-label">
                        Payout is
                      </label>
                      <div className="col-sm-6">
                        <select
                          className="form-select"
                          name="PAYOUT_TYPE"
                          value={formData.PAYOUT_TYPE}
                          onChange={handleChange}
                        >
                          <option value="D">Daily</option>
                          <option value="W">Weekly</option>
                          <option value="M">Monthly</option>
                        </select>
                      </div>
                    </div>

                    {formData.PAYOUT_TYPE !== "D" && (
                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          If Present is greater than
                        </label>
                        <div className="row col-sm-6">
                          <div className="col-sm-8">
                            <input
                              type="text"
                              className="form-control"
                              name="REQUIRED_PAYOUT_DAYS"
                              value={formData.REQUIRED_PAYOUT_DAYS}
                              onChange={handleChange}
                              placeholder="Enter rate"
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            in a{" "}
                            {formData.PAYOUT_TYPE === "W" ? "Week" : "Month"}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Payout rate */}
                  <div className="row mb-2 col-sm-6">
                    <label className="col-sm-6 col-form-label">
                      Payout Rate
                    </label>
                    <div className="row col-sm-6">
                      <div className="col-sm-8">
                        <input
                          type="text"
                          className="form-control"
                          name="PAYOUT_RATE"
                          value={formData.PAYOUT_RATE}
                          onChange={handleChange}
                          placeholder="Enter rate"
                        />
                      </div>
                      <div class="col-sm-4" style={{ marginTop: "8px" }}>
                        Per{" "}
                        {formData.PAYOUT_TYPE === "D"
                          ? "Day"
                          : formData.PAYOUT_TYPE === "M"
                            ? "Month"
                            : "Week"}
                      </div>
                    </div>
                  </div>

                  {/* Max payout days */}
                  {formData.PAYOUT_TYPE !== "M" && (
                    <div className="row mb-2 col-sm-6">
                      <label className="col-sm-6 col-form-label">
                        {" "}
                        Max Payout{" "}
                        {formData.PAYOUT_TYPE === "D" ? "days" : "weeks"} in a
                        Month
                      </label>
                      <div className="col-sm-6">
                        <input
                          type="text"
                          className="form-control"
                          name="MAX_PAYOUT_DAYS"
                          value={formData.MAX_PAYOUT_DAYS}
                          onChange={handleChange}
                          placeholder="e.g. 30"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            className=""
            onClick={() => onClickCloseModel()}
          >
            Cancel
          </Button>
          <Button variant="secondary" className="btn_color" type="submit">
            Save
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
};

export default AddNewAttendanceRule;
