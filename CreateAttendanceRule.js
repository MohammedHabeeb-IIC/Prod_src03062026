import React, { useEffect, useState } from "react";
import { Button } from "@mui/material";
import Modal from "react-bootstrap/Modal";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import { useGlobal } from "./GlobalContext";
import axios from "axios";
import config from "./config";
import { toast } from "react-toastify";

const CreateAttendanceRule = ({
  showCreateModal,
  onClickCloseCreateModel,
  mapedUnmapedData,
  unMappedActionList,
}) => {
  const initialValue = {
    shiftEndTime: "",
    shiftStartTime: "",
    MinForFullDay: "",
    MinForHalfDay: "",
    FirstHalfConsiderUpto: "",
    TimeInConsiderBeforeShiftEnd: "",
    EarlyArrivalMin: "",
    DefaultShift: "",
    GraceLateMin: "",
    GraceEarlyMin: "",
    AfterGraceComeLateMinute: "",
    AfterGraceGoEarlyMin: "",
    OTStartMin: "",
    MaxOTMin: "",
    MinOTMin: "",
    MaxOTonWO: "",
    MaxOTonHLD: "",
    MaxOTonNHLD: "",
    OT_RULE_LISTxml: [{ OTgraterMin: "", OTDeductMin: "" }],
    IsAdditionalOvertimeRule: "",
    ADDITIONAL_OVERTIMExml: [{ OTGenMin: "", FixedOTMin: "", FkDayId: "" }],
  };

  const { globalValue, setGlobalValue } = useGlobal();
  const [shiftAndPolicyId, setShiftAndPolicyId] = useState({
    shiftId: "",
    policyId: "",
  });
  const [shiftName, setShiftName] = useState("");
  const [shiftCode, setShiftCode] = useState("");
  const [selectedUnMappedValue, setSelectedUnMappedValue] = useState(false);
  const [mappedUnMappedDisplay, setMappedUnMappedDisplay] = useState();
  const [selectedMapPolicyId, setSelectedPolicyMapId] = useState();
  const [formData, setFormData] = useState(initialValue);

  useEffect(() => {
    if (mapedUnmapedData) {
      setMappedUnMappedDisplay(mapedUnmapedData);
    }
  }, [mapedUnmapedData]);

  // useEffect(() => {
  //     if(unMappedActionList) {
  //         set
  //     }
  // }, [unMappedActionList]);

  const handleLeaveCodeChange = (index, field, value) => {
    const updated = [...formData.OT_RULE_LISTxml];
    updated[index][field] = value;
    setFormData((prev) => ({ ...prev, OT_RULE_LISTxml: updated }));
  };

  const handleLeaveCodeChangeChecked = (index, field, value) => {
    const updated = [...formData.ADDITIONAL_OVERTIMExml];
    updated[index][field] = value;
    setFormData((prev) => ({ ...prev, ADDITIONAL_OVERTIMExml: updated }));
  };

  const onDutyAddRow = () => {
    setFormData((prev) => ({
      ...prev,
      OT_RULE_LISTxml: [
        ...prev.OT_RULE_LISTxml,
        { OTgraterMin: "", OTDeductMin: "" },
      ],
    }));
  };

  const onDutyRemoveRow = () => {
    setFormData((prev) => ({
      ...prev,
      OT_RULE_LISTxml: prev.OT_RULE_LISTxml.slice(0, -1),
    }));
  };

  const onDutyAddRowChecked = () => {
    setFormData((prev) => ({
      ...prev,
      ADDITIONAL_OVERTIMExml: [
        ...prev.ADDITIONAL_OVERTIMExml,
        { OTGenMin: "", FixedOTMin: "", FkDayId: "" },
      ],
    }));
  };

  const onDutyRemoveRowChecked = () => {
    setFormData((prev) => ({
      ...prev,
      ADDITIONAL_OVERTIMExml: prev.ADDITIONAL_OVERTIMExml.slice(0, -1),
    }));
  };

  const handleClickCloseModel = () => {
    setSelectedUnMappedValue(false);
    onClickCloseCreateModel();
  };

  const handleClickUnMappedChip = async (event) => {
    //  Event Delegation
    setShiftCode("");
    setShiftName("");
    const mappedTimes = await unMappedActionList.filter(
      (item) => item.SHIFT_CODE === event.target.textContent
    );
    setShiftCode(mappedTimes[0].SHIFT_CODE);
    setShiftName(mappedTimes[0].SHIFT_NAME);
    setShiftAndPolicyId((prev) => ({
      shiftId: mappedTimes[0].SHIFTID,
      policyId: mappedTimes[0].PK_ATT_POLICY_ID,
    }));
    setSelectedUnMappedValue(true);
    setFormData({
      ...initialValue,
      shiftStartTime: mappedTimes[0].SHIFT_START_TIME,
      shiftEndTime: mappedTimes[0].SHIFT_END_TIME,
    });
  };

  const handleClickMappedChip = async (event) => {
    setShiftCode("");
    setShiftName("");
    try {
      const unMappedTimes = await unMappedActionList.filter(
        (item) => item.SHIFT_CODE === event.target.textContent
      );
      setShiftCode(unMappedTimes[0].SHIFT_CODE);
      setShiftName(unMappedTimes[0].SHIFT_NAME);
      setShiftAndPolicyId((prev) => ({
        policyId: unMappedTimes[0].PK_ATT_POLICY_ID,
        shiftId: unMappedTimes[0].SHIFTID,
      }));

      const mappedPayload = {
        POLICYID: Number(unMappedTimes[0].PK_ATT_POLICY_ID),
        SHIFTID: Number(unMappedTimes[0].SHIFTID),
        ACTIONUSER: globalValue,
      };

      const url = `${config.apiBaseUrl}${config.endpoints.GetATTENDANCEPOLICYMAPPING}`;
      const response = await axios.post(url, { ...mappedPayload, FLAG: "" });
      const results = response.data;

      const AOTresponse = await axios
        .post(url, { ...mappedPayload, FLAG: "AOT" })
        .catch((error) => {
          console.log(error);
          if (error.response.data.message === "record not found") {
            return [];
          }
        });

      const OTresponse = await axios
        .post(url, { ...mappedPayload, FLAG: "OT" })
        .catch((error) => {
          console.log(error);
          if (error.response.data.message === "record not found") {
            return [];
          }
        });

      const OTresponseData = OTresponse?.data?.map((item) => {
        return {
          OTgraterMin: item.OVERTTIME_GREATER_THAN_MIN,
          OTDeductMin: item.OVERTIME_DEDUCTION_MIN,
        };
      });

      const AOTresponseData =
        AOTresponse &&
        AOTresponse?.data?.map((item) => {
          return {
            OTGenMin: item.OT_MINUTE,
            FixedOTMin: item.SET_OT_MINUTE,
            FkDayId: item.FK_DAY_ID,
          };
        });

      if (results) {
        const mappedData = {
          shiftStartTime: unMappedTimes[0].SHIFT_START_TIME,
          shiftEndTime: unMappedTimes[0].SHIFT_END_TIME,

          MinForFullDay: results[0].MINIMUM_FULL_DAY_PRESENT_MIN,
          MinForHalfDay: results[0].MINIMUM_HALF_DAY_PRESENT_MIN,
          FirstHalfConsiderUpto: results[0].FIRST_HALF_CONSIDER_UPTO,
          TimeInConsiderBeforeShiftEnd:
            results[0].TIMEIN_CONSIDER_BEFORE_SHIFT_END,
          EarlyArrivalMin: results[0].EARLY_ARRIVAL_CONSIDER_MIN,
          DefaultShift: results[0].DEFAULT_SHIFT,
          GraceLateMin: results[0].AFTER_GRACE_COME_LATE_MINUTE,
          GraceEarlyMin: results[0].AFTER_GRACE_GO_EARLY_MIN,
          AfterGraceComeLateMinute: results[0].GRACE_COME_LATE_MINUTE,
          AfterGraceGoEarlyMin: results[0].GRACE_GO_EARLY_MIN,
          OTStartMin: results[0].OT_START_MIN,
          MaxOTMin: results[0].MAX_OT_MIN,
          MinOTMin: results[0].MIN_OT_MIN,
          MaxOTonWO: results[0].MAX_OT_ON_WEEKLY_OFF_MIN,
          MaxOTonHLD: results[0].MAX_OT_ON_HOLIDAY_MIN,
          MaxOTonNHLD: results[0].MAX_OT_ON_NATIONAL_HOLIDAY_MIN,
          OT_RULE_LISTxml:
            OTresponseData && OTresponseData
              ? OTresponseData
              : initialValue.OT_RULE_LISTxml,
          IsAdditionalOvertimeRule:
            AOTresponseData && AOTresponseData.length > 0 ? true : false,
          ADDITIONAL_OVERTIMExml:
            AOTresponseData && AOTresponseData
              ? AOTresponseData
              : initialValue.ADDITIONAL_OVERTIMExml,
        };


        setSelectedPolicyMapId(results[0].PK_ATT_POLICY_MAP_ID);
        setFormData(mappedData);
        setSelectedUnMappedValue(true);
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred while saving.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleChangeChecked = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: e.target.checked }));
  };

  const hoursToMins = (time) => {
    if (!time || typeof time !== "string") return 0;
    const [hours, minutes] = time.split(":").map(Number);
    if (isNaN(hours) || isNaN(minutes)) return 0;
    return hours * 60 + minutes;
  };

  const handleSubmit = async (e, type) => {
    e.preventDefault();
    if (formData.DefaultShift.length === 0) {
      toast.warning("Please select default shift");
    } else {

      const OT_RULE_LISTxml = () => {
        if (
          !formData.OT_RULE_LISTxml ||
          !Array.isArray(formData.OT_RULE_LISTxml)
        ) {
          console.warn("OT_RULE_LISTxml is missing or invalid");
          return "<NewDataSet></NewDataSet>";
        }

        const xmlRows = formData.OT_RULE_LISTxml.map(
          (item) => `
                <OvertimeRule>
                    <OTgraterMin>${hoursToMins(item.OTgraterMin)}</OTgraterMin>
                    <OTDeductMin>${hoursToMins(item.OTDeductMin)}</OTDeductMin>
                </OvertimeRule>
            `
        ).join("");

        return `<NewDataSet>${xmlRows}</NewDataSet>`;
      };

      const ADDITIONAL_OVERTIMExml = () => {
        if (
          !formData.ADDITIONAL_OVERTIMExml ||
          !Array.isArray(formData.ADDITIONAL_OVERTIMExml)
        ) {
          console.warn("ADDITIONAL_OVERTIMExml is missing or invalid");
          return "<NewDataSet></NewDataSet>";
        }

        const xmlRows = formData.ADDITIONAL_OVERTIMExml.map(
          (item) => `
                <AdditionalOvertimeRule>
                    <OTGenMin>${hoursToMins(item.OTGenMin)}</OTGenMin>
                    <FixedOTMin>${hoursToMins(item.FixedOTMin)}</FixedOTMin>
                    <FkDayId>${item.FkDayId}</FkDayId>
                </AdditionalOvertimeRule>
            `
        ).join("");

        return `<NewDataSet>${xmlRows}</NewDataSet>`;
      };

      const reqData = {
        ACTIONUSER: globalValue,

        ATTPOLICYMAPID: selectedMapPolicyId && selectedMapPolicyId,
        ATTPOLICYID: shiftAndPolicyId.policyId,
        SHIFTID: shiftAndPolicyId.shiftId,
        MINIMUM_FULL_DAY_PRESENT_MIN: formData.MinForFullDay.toString(),
        MINIMUM_HALF_DAY_PRESENT_MIN: formData.MinForHalfDay.toString(),
        FIRST_HALF_CONSIDER_UPTO: formData.FirstHalfConsiderUpto.toString(),
        TIMEIN_CONSIDER_BEFORE_SHIFT_END:
          formData.TimeInConsiderBeforeShiftEnd.toString(),
        EARLY_ARRIVAL_CONSIDER_MIN: formData.EarlyArrivalMin.toString(),
        DEFAULTSHIFT: formData.DefaultShift.toString(),

        AFTER_GRACE_COME_LATE_MINUTE: formData.GraceLateMin.toString(),
        GRACE_COME_LATE_MINUTE: formData.AfterGraceComeLateMinute.toString(),
        AFTER_GRACE_GO_EARLY_MIN: formData.GraceEarlyMin.toString(),
        GRACE_GO_EARLY_MIN: formData.AfterGraceGoEarlyMin.toString(),

        OT_START_MIN: formData.OTStartMin.toString(),
        MAX_OT_MIN: formData.MaxOTMin.toString(),
        MIN_OT_MIN: formData.MinOTMin.toString(),
        MAX_OT_ON_WEEKLY_OFF_MIN: formData.MaxOTonWO.toString(),
        MAX_OT_ON_HOLIDAY_MIN: formData.MaxOTonHLD.toString(),
        MAX_OT_ON_NATIONAL_HOLIDAY_MIN: formData.MaxOTonNHLD.toString(),

        OT_RULE_LISTxml: OT_RULE_LISTxml(),

        FIXED_OVERTIME: formData.IsAdditionalOvertimeRule.toString(),
        ADDITIONAL_OVERTIMExml: ADDITIONAL_OVERTIMExml(),

        GRACE_GO_EARLY_DAYS: "0",
        GRACE_COME_LATE_DAYS: "0",
        AWA_AS_AAA: "0",
        WEEKLY_OFF_GAIN_DAYS: "0",
        AHA_AS_AAA: "0",
        HOLIDAY_GAIN_DAYS: "0",
        LUNCH_START_MIN: null,
        LUNCH_DURATION_MIN: null,
        INCLUDE_LUNCH_DURATION_IN_WORKING: "0",
        OT_ROUND_ON_MONTH_BASE: "0",
      };
      try {
        const url = `${config.apiBaseUrl}${config.endpoints.InsAttendanceShiftMapping}`;
        const response = await axios.post(url, reqData, {
          headers: { "Content-Type": "application/json" },
        });

        toast.success("SuccessFully saved");
        fetchMappedAndUnmappedData(shiftAndPolicyId.policyId);
        if (type === "submit") {
          onClickCloseCreateModel();
        } else {
          setSelectedUnMappedValue(false);
        }
      } catch (error) {
        console.error("Error:", error);
        toast.error("An error occurred while saving.");
      }
    }
  };

  const fetchMappedAndUnmappedData = async (policyId) => {
    try {
      const pid = policyId;
      const ptype = "ATT";
      const actionuser = globalValue;
      const response1 = await fetch(
        `${config.apiBaseUrl}${config.endpoints.LoadAttendenaceMappedUnMappedShifts}/${pid}/${ptype}/${actionuser}`
      );
      if (response1.ok) {
        const data = await response1.json();
        const mapedData = {
          ruleName: data[0].POLICY_NAME,
          mappedData: data[0].SHIFT_MAPPED
            ? data[0].SHIFT_MAPPED.split(",").map((item) =>
              item.split("~")[0].trim()
            )
            : [],
          unMappedData: data[0].SHIFT_NOT_MAPPED
            ? data[0].SHIFT_NOT_MAPPED.split(",").map((item) =>
              item.split("~")[0].trim()
            )
            : [],
        };
        setMappedUnMappedDisplay(mapedData);
      }
    } catch (error) {
      toast.error(error);
    }
  };

  return (
    <>
      <Modal
        size="xl"
        show={showCreateModal}
        onHide={() => {
          handleClickCloseModel();
        }}
      >
        <form>
          <Modal.Header closeButton>
            <Modal.Title> Attendance Rule</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <>
              <div className="row">
                <div className="row mb-2 col-sm-4">
                  <h4>Rule Name</h4>
                </div>
                <div className="row mb-2 col-sm-4">
                  <h4>Mapped Shift</h4>
                </div>
                <div className="row mb-2 col-sm-4">
                  <h4>Unmapped Shift</h4>
                </div>
                <hr />

                <div className="row mb-2 col-sm-3">
                  <h5>{mappedUnMappedDisplay?.ruleName}</h5>
                </div>
                <div className="row mb-2 col-sm-4">
                  <Stack
                    direction="row"
                    spacing={1}
                    style={{ display: "block" }}
                    onClick={handleClickMappedChip}
                  >
                    {mappedUnMappedDisplay?.mappedData?.map((item, index) => (
                      <Chip
                        key={index}
                        label={item}
                        style={{ cursor: "pointer", margin: "5px" }}
                      />
                    ))}
                  </Stack>
                </div>

                <div className="row mb-2 col-sm-5">
                  <Stack
                    direction="row"
                    spacing={0.5}
                    style={{ display: "block" }}
                    onClick={handleClickUnMappedChip}
                  >
                    {mappedUnMappedDisplay?.unMappedData?.map((item, index) => (
                      <Chip
                        key={index}
                        label={item}
                        style={{ cursor: "pointer", margin: "5px" }}
                      />
                    ))}
                  </Stack>
                </div>
              </div>
              <hr />

              {selectedUnMappedValue && (
                <div>
                  <div>
                    <div
                      className="row"
                      style={{
                        backgroundColor: "#f0f0f0",
                        padding: "10px",
                        borderRadius: "4px",
                      }}
                    >
                      <h5>Shift Configuration of <span style={{ color: 'red' }}>{shiftName} ({shiftCode})</span></h5>
                    </div>
                    <div className="row" style={{ marginTop: "10px" }}>
                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Shift start time
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="shiftStartTime"
                              value={formData?.shiftStartTime}
                              onChange={handleChange}
                              readOnly
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>
                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Shift end time
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="shiftEndTime"
                              value={formData?.shiftEndTime}
                              onChange={handleChange}
                              readOnly
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>

                      <hr />

                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Minimum hours to mark full day present
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="MinForFullDay"
                              value={formData.MinForFullDay}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>
                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Minimum hours to mark half day present
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="MinForHalfDay"
                              value={formData.MinForHalfDay}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>

                      <hr />

                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Cut off time to consider first half present
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="FirstHalfConsiderUpto"
                              value={formData.FirstHalfConsiderUpto}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>

                      <div className="row mb-2 col-sm-6">
                        <label
                          className="col-sm-6 col-form-label"
                          style={{ marginTop: "-15px" }}
                        >
                          Time before shift end after which punch will not be
                          considered
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="TimeInConsiderBeforeShiftEnd"
                              value={formData.TimeInConsiderBeforeShiftEnd}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>

                      <hr />

                      <div className="row mb-2 col-sm-6">
                        <label
                          class="col-sm-6 col-form-label"
                          style={{ marginTop: "-15px" }}
                        >
                          Time before shift start for which punch will not be
                          considered
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="EarlyArrivalMin"
                              value={formData.EarlyArrivalMin}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>
                      <div className="row mb-2 col-sm-6">
                        <label
                          className="col-sm-6 col-form-label"
                          style={{ marginTop: "-15px" }}
                        >
                          Default Shift
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <select
                              className="form-select"
                              value={formData.DefaultShift}
                              name="DefaultShift"
                              onChange={handleChange}
                              style={{ borderLeft: "2px solid red" }}
                            >
                              <option>Select</option>
                              <option value="Y">Yes</option>
                              <option value="N">No</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <hr />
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
                      <h5>
                        Late Coming and Early Going Deduction Configuration
                      </h5>
                    </div>
                    <div className="row" style={{ marginTop: "10px" }}>
                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Grace time to come late after the shift starts for
                          entire month
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="GraceLateMin"
                              value={formData.GraceLateMin}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>
                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Grace time to go early before the shift ends for
                          entire month
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="GraceEarlyMin"
                              value={formData.GraceEarlyMin}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>

                      <hr />

                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Time after shift start after which employee will be
                          marked absent
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="AfterGraceComeLateMinute"
                              value={formData.AfterGraceComeLateMinute}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>
                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Time before shift end before which employee will be
                          marked absent
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="AfterGraceGoEarlyMin"
                              value={formData.AfterGraceGoEarlyMin}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>

                      <hr />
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
                      <h5>Overtime configuration</h5>
                    </div>
                    <div className="row" style={{ marginTop: "10px" }}>
                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Overtime starts after the shift end
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="OTStartMin"
                              value={formData.OTStartMin}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>
                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Maximum overtime hours allowed on working days
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="MaxOTMin"
                              value={formData.MaxOTMin}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>

                      <hr />

                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Minimum hours required to consider overtime in a day
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="MinOTMin"
                              value={formData.MinOTMin}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>
                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Maximum overtime hours allowed on weekly off
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="MaxOTonWO"
                              value={formData.MaxOTonWO}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>
                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Maximum overtime hours allowed on holiday
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="MaxOTonHLD"
                              value={formData.MaxOTonHLD}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>
                      <div className="row mb-2 col-sm-6">
                        <label className="col-sm-6 col-form-label">
                          Maximum overtime hours allowed on national holiday
                        </label>
                        <div class="row col-sm-6">
                          <div class="col-sm-8">
                            <input
                              type="time"
                              className="form-control"
                              name="MaxOTonNHLD"
                              value={formData.MaxOTonNHLD}
                              onChange={handleChange}
                            // required
                            />
                          </div>
                          <div class="col-sm-4" style={{ marginTop: "8px" }}>
                            Hours
                          </div>
                        </div>
                      </div>

                      <hr />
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
                      <h5>Overtime break deduction rule</h5>
                    </div>
                    <div className="row" style={{ marginTop: "10px" }}>
                      <div className="col-sm-10 offset-1">
                        <table>
                          <tbody>
                            {formData.OT_RULE_LISTxml &&
                              formData.OT_RULE_LISTxml.map((row, index) => (
                                <tr key={index}>
                                  <td colSpan="5">
                                    <div className="d-flex align-items-center gap-2">
                                      <h6 className="mb-0">If overtime &gt;</h6>
                                      <input
                                        type="time"
                                        className="form-control form-control-sm"
                                        name="OTgraterMin"
                                        value={row.OTgraterMin}
                                        onChange={(e) =>
                                          handleLeaveCodeChange(
                                            index,
                                            "OTgraterMin",
                                            e.target.value
                                          )
                                        }
                                        style={{ width: "120px" }}
                                      />
                                      <div className="mb-0">Hours</div>
                                    </div>
                                  </td>

                                  <td colSpan="5">
                                    <div className="d-flex align-items-center gap-2">
                                      <h6 className="mb-0">Then deduct</h6>
                                      <input
                                        type="time"
                                        className="form-control form-control-sm"
                                        name="OTDeductMin"
                                        value={row.OTDeductMin}
                                        onChange={(e) =>
                                          handleLeaveCodeChange(
                                            index,
                                            "OTDeductMin",
                                            e.target.value
                                          )
                                        }
                                        style={{ width: "120px" }}
                                      />
                                      <div className="mb-0">Hours</div>
                                    </div>
                                  </td>
                                  <td>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-danger me-1"
                                      onClick={() => onDutyAddRow()}
                                    >
                                      +
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-secondary"
                                      onClick={() => onDutyRemoveRow()}
                                      disabled={
                                        formData.OT_RULE_LISTxml.length === 1
                                      }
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
                    <hr />
                    <div style={{ marginTop: "10px" }}>
                      <label>
                        Do you want to set overtime configuration for
                        Weekoff/Holiday/National Holiday as Fixed{" "}
                      </label>
                      <input
                        type="checkbox"
                        style={{ marginTop: "8px", marginLeft: "5px" }}
                        id="chkActive"
                        name="IsAdditionalOvertimeRule"
                        checked={formData.IsAdditionalOvertimeRule}
                        onChange={handleChangeChecked}
                      />
                    </div>
                    {formData.IsAdditionalOvertimeRule && (
                      <div className="row" style={{ marginTop: "10px" }}>
                        <div className="col-sm-12 ">
                          <table>
                            <tbody>
                              {formData.ADDITIONAL_OVERTIMExml &&
                                formData.ADDITIONAL_OVERTIMExml.map(
                                  (row, index) => (
                                    <tr key={index}>
                                      <td colSpan="4">
                                        <div className="d-flex align-items-center gap-2">
                                          <h6 className="mb-0">
                                            If overtime &gt;
                                          </h6>
                                          <input
                                            type="time"
                                            className="form-control form-control-sm"
                                            name="OTGenMin"
                                            value={row.OTGenMin}
                                            onChange={(e) =>
                                              handleLeaveCodeChangeChecked(
                                                index,
                                                "OTGenMin",
                                                e.target.value
                                              )
                                            }
                                            style={{ width: "120px" }}
                                          />
                                          <div className="mb-0">Hours</div>
                                        </div>
                                      </td>

                                      <td colSpan="4">
                                        <div className="d-flex align-items-center gap-2">
                                          <h6 className="mb-0">Consider as</h6>
                                          <input
                                            type="time"
                                            className="form-control form-control-sm"
                                            name="FixedOTMin"
                                            value={row.FixedOTMin}
                                            onChange={(e) =>
                                              handleLeaveCodeChangeChecked(
                                                index,
                                                "FixedOTMin",
                                                e.target.value
                                              )
                                            }
                                            style={{ width: "120px" }}
                                          />
                                          <div className="mb-0">Hours</div>
                                        </div>
                                      </td>
                                      <td colSpan="6">
                                        <div className="d-flex align-items-center gap-2">
                                          <h6 className="mb-0">
                                            Applicable for
                                          </h6>
                                          <select
                                            className="form-select"
                                            value={row.FkDayId}
                                            name="DefaultShift"
                                            onChange={(e) =>
                                              handleLeaveCodeChangeChecked(
                                                index,
                                                "FkDayId",
                                                e.target.value
                                              )
                                            }
                                            style={{
                                              borderLeft: "2px solid red",
                                              width: "120px",
                                            }}
                                          >
                                            <option value="2">
                                              Weekly Off
                                            </option>
                                            <option value="3">Holiday</option>
                                            <option value="4">
                                              National Holiday
                                            </option>
                                          </select>
                                        </div>
                                      </td>
                                      <td>
                                        <button
                                          type="button"
                                          className="btn btn-sm btn-danger me-1"
                                          onClick={() => onDutyAddRowChecked()}
                                        >
                                          +
                                        </button>
                                        <button
                                          type="button"
                                          className="btn btn-sm btn-secondary"
                                          onClick={() =>
                                            onDutyRemoveRowChecked()
                                          }
                                          disabled={
                                            formData.ADDITIONAL_OVERTIMExml
                                              .length === 1
                                          }
                                        >
                                          –
                                        </button>
                                      </td>
                                    </tr>
                                  )
                                )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              className="btn_color"
              onClick={() => onClickCloseCreateModel()}
            >
              Cancel
            </Button>
            <Button
              variant="secondary"
              className="btn_color"
              type="submit"
              style={{ marginLeft: "10px" }}
              onClick={(e) => handleSubmit(e, "submitAndNew")}
            >
              Save & Add New
            </Button>
            <Button
              variant="secondary"
              className="btn_color"
              type="submit"
              style={{ marginLeft: "10px" }}
              onClick={(e) => handleSubmit(e, "submit")}
            >
              Save
            </Button>
          </Modal.Footer>
        </form>
      </Modal>
    </>
  );
};
export default CreateAttendanceRule;
