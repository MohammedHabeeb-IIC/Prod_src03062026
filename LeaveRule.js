import React, { useState, useRef, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Rolesandpermission.css";
import "./LeaveRequest.css"; // Create a separate CSS file for custom styles
import { Card, CardContent, Typography, LinearProgress, Box, Grid, Avatar, TextField, Select, Autocomplete, MenuItem, FormControl, InputLabel, IconButton, Switch, FormControlLabel } from '@mui/material';
import { ToastContainer, toast } from "react-toastify";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import "./style.css";
import './Footer.css'; // Import the CSS file for styling
import "./general.css";
import "./Timeline.css";
import Stack from '@mui/material/Stack';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import axios from "axios";
import DataTable from "react-data-table-component";
import MapAttendanceRule from "./MapAttendanceRule";
import Chip from '@mui/material/Chip';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

const LeaveRule = () => {

    const [ruledata, setruledata] = useState([]); //ATTLeaveMAPPEDPOLICY
    const [editPopup, setEditPopup] = useState(false);

    const [leaveUnmapped, setleaveUnmapped] = useState([]);
    const [leavemapped, setleavemapped] = useState([]);
    const [ruleid, setruleid] = useState("0");
    const [ruleName, setruleName] = useState("");
    const { globalValue, setGlobalValue } = useGlobal();
    const [leaveruleadd, setleaveruleadd] = useState(false);
    const [leaveruleedit, setleaveruleedit] = useState(false);
    const [leaverulecreate, setleaverulecreate] = useState(false);
    const [leaverulemap, setleaverulemap] = useState(false);
    const [leaveconfigcreate, setleaveconfigcreate] = useState(false);
    const [creditruleat, setcreditruleat] = useState([]);
    const [NoofCreditLeaveLabel, setNoofCreditLeaveLabel] = useState('No. Of Credit Leave');
    const [Leavewillbecreditedatlabel, setLeavewillbecreditedatlabel] = useState('Leave will be credited at:');
    const [showbasedon, setshowbasedon] = useState('');
    const [showdays, setshowdays] = useState("Select");
    const [PresentDayslabel, setPresentDayslabel] = useState("");
    const [Eligibilityrule, setEligibilityrule] = useState([]);
    const [showEligibilityPeriod, setshowEligibilityPeriod] = useState(false);
    const [showEligibilityddl, setshowEligibilityddl] = useState("");
    const [policyid, setpolicyid] = useState("");
    const [Negativebalancelimit, setNegativebalancelimit] = useState("0");
    const [policyId, setPolicyId] = useState();
    const [empstatusdata, setempstatusdata] = useState([]);
    const [PaidDaysDeductiondata, setPaidDaysDeductiondata] = useState([]);
    const [Policydata, setPolicydata] = useState([]);
    const [leaveid, setleaveid] = useState('');
    const [leavepolicyid, setleavepolicyid] = useState("");

    const [salutationData, setSalutationData] = useState([]);


    const currentDate = new Date().toISOString().split('T')[0];

    const initialFormState = {
        ruleCode: '',
        ruledescription: '',
    };

    const [rows, setRows] = useState([{ day: 0, creditLeave: 0 }]);
    const [PaidDaysrows, setPaidDaysrows] = useState([{ leavefrom: 0, leaveTo: 0, SalDeduct: 0 }]);
    const [creditEMPsrows, setCreditEMPsrows] = useState([{ employeeStatus: "", noOfLeave: 0, frequency: "" }]);
    const [leaveEligibilityRows, setLeaveEligibilityRows] = useState([
        {
            id: 1,  // Unique id for each row
            LeaveEligibilityRuleddl: 'Select',
            LeaveEligibilityRuleddl_1: '',
            LeaveEligibilityRuleddl_1val: '',
            LeaveEligibilityRuleddl_1Multi: '',
            LeaveEligibilityRuleddl_2: '',
            LeaveEligibilityRuleVal: '',
            IncludeAbsentDays: false,
            showEligibilityddl: "", // for tracking eligibility rule-specific logic
            Elddlvalues: [], // to store specific rule dropdown options
            showEligibilityPeriod: false // To manage showing eligibility period
        }
    ]);

    const configFormState = {
        leaveCycle: 'CY', HDLAllowed: 'Select',
        MaxYearLimitCount: '0', MaxLRPerMonth: '0',
        MaxLPerMonth: '0', MinLPerReq: "0",
        MaxLPerReq: '0', Priordaysrequired: '0',
        IncWeeklyOffsAsLeave: 'Select', WhenLIsAppliedBefore: '0',
        IncHolyAsLeave: 'Select', WhenLIsAppliedBefore2: '0',
        NegBalAllwd: 'Select', CanAppAsLWithoutPay: 'Select', Negativebalancelimit: "0",
        CarryFwdNxtYear: 'Select', CarryFwdLmt: '0',
        LeaveEncash: 'Select', MaxEncashLmt: '0',
        MinBalLmtAftrEncash: '0', DcsReqWhnLveMorethan: '0',
        AppLTA: 'Select', UnPaidLeav: '0',
        BackDtedLvAllowd: 'Select', BackDtedLvAllowdDays: '0', AllowPartialLvCancellation: '0',
        LveClubbingNotAllowdVth: 'Select', selectedLeaveOptions: [],
        Doyouwanttocreditleave: 'Select', NoOfCreditLeave: '',
        Leavewillbecredited: 'Select', BasedOnddl: 'Select',
        IfPresentDaysddl: "=", IfPresentDaysValue: "", OtherwiseLeavewillbeddl: "L", Leavewillbeavailddl: "N",
        LeaveEligibilityRuleddl: "Select", LeaveEligibilityRuleddl_1: "", LeaveEligibilityRuleddl_2: ">", LeaveEligibilityRuleVal: "",
        LeaveEligibilityRuleddl_1Multi: "", IncludeAbsentDays: "false", IfEmployeestatus: "N",
        //AppLTA: '', AppLTA: '',
        LeaveEligibilityRuleddl_1val: '',
        LeaveEligibilityRuleddl_2: '',
        LeaveEligibilityRuleVal: '',
        
        xml: rows, paidDayXml: PaidDaysrows, creditXml: creditEMPsrows, LeaveXML: leaveEligibilityRows,

    };

    const [mapData, setMapData] = useState();
    const [showMapModal, setShowMapModal] = useState(false);
    const [configformData, setconfigformData] = useState(configFormState);
    const [formData, setFormData] = useState(initialFormState);
    const [errors, setErrors] = useState({});
    const [showLeaveWillbeAvail, setshowLeaveWillbeAvail] = useState("");
    const [leaveTypeError, setLeaveError] = useState("");

    const unmappedLeaves = ['EL', 'CL', 'ML', 'CO', 'PL', 'SL', 'LL', 'OT', 'OC', 'XX'];



    const Rulecolumns = [
        {
            name: "Name", selector: (row) => row.POLICY_NAME, sortable: true, wrap: true, left: true, width: "250px",
        },
        {
            name: "Description",
            selector: (row) => row.POLICY_DESCRIPTION,
            sortable: true,
            wrap: true,
            left: true,
            width: "100px",
        },
        {
            name: "Organization",
            selector: (row) => (
                <a
                    href="#"
                    style={{ textDecoration: 'none', color: 'red' }}
                    onClick={(e) => {
                        handleClickMap(row)

                        // e.preventDefault();
                        // cancelLeaveRequest(row);
                    }}
                >
                    Map
                </a>
            ),
            // selector: (row) => row.PK_ATT_POLICY_ID,
            sortable: false,
            wrap: true,
            left: true,
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            width: "300px",
        },
        {
            name: "Create", selector: (row) => (
                <a
                    href="#"
                    style={{ textDecoration: 'none', color: 'red' }}
                    onClick={(e) => {
                        // e.preventDefault();
                        setruleName(row.POLICY_NAME);
                        fetchMappedUnMappedleaveCode(row);
                        setleaverulecreate(true);
                    }}
                >
                    Create
                </a>
            ), sortable: true, width: "150px"
        },

        {
            name: "Edit",
            cell: (row) => (
                <button style={{ border: "none", background: "transparent" }}
                    onClick={(e) => {
                        setleaveruleedit(true);
                        handleRowEdit(row);
                    }}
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

                <button
                    style={{ border: "none", background: "transparent" }}
                    onClick={(e) => {
                        if (window.confirm("Are you sure you want to delete this record?")) {
                            handleRowDelete(row);
                        }
                    }}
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



    useEffect(() => {
        fetchLeaveRuledata();
        fetchEligibiltyRule();
        fetchData();
    }, []);


    const handleCheckboxChange = (e) => {
        const { checked } = e.target;
        setconfigformData({
            ...configformData,
            IncludeAbsentDays: checked,
        });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };
    const handleClubCheckboxChange = (e) => {
        console.log(e.target);

        const { value, checked } = e.target;
        setconfigformData((prevState) => {
            let updatedLeaveOptions = [...prevState.selectedLeaveOptions];

            if (checked) {
                updatedLeaveOptions.push(value); // Add the value if checked
            } else {
                updatedLeaveOptions = updatedLeaveOptions.filter(item => item !== value); // Remove the value if unchecked
            }

            return {
                ...prevState,
                selectedLeaveOptions: updatedLeaveOptions
            };
        });

    };

    const handleUnnmapedLeave = (lvid) => {
        console.log("policyid", policyid, "lvid", lvid);
        setleaveid(lvid);
        setPolicydata([]); setempstatusdata([]); setPaidDaysDeductiondata([]);
        // EditdataMpped("");
        setconfigformData(configFormState);
        setleaveconfigcreate(true);
    }

    const handlefetchPolicyDataset = async (lvid) => {
        try {
            setPolicydata([]); setempstatusdata([]); setPaidDaysDeductiondata([]);
            console.log("Welcome", policyid, lvid);
            const pid = policyid
            const lvcodeid = lvid;
            const actionuser = globalValue;
            setleaveid(lvid);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetSELLEAVEPOLICY}/${pid}/${lvcodeid}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();

                setPolicydata(data[0]);

                setempstatusdata(data[1]);
                console.log("Rule data", data[0][0]);
                console.log("setempstatusdata", data[1]);

                EditdataMpped(data[0][0]);


            }
            else {
                setPolicydata([]);
                setempstatusdata([]);
            }

            //PaidDays data
            const paidresponse = await fetch(`${config.apiBaseUrl}${config.endpoints.GetPAIDDAYSDEDUCTIONRULE}/${policyid}/${lvcodeid}/${actionuser}`);
            if (paidresponse.ok) {
                const data = await paidresponse.json();
                console.log("PaidDays data", data);
                setPaidDaysDeductiondata(data);
            }
            else { setPaidDaysDeductiondata([]); }

            // EditdataMpped();

        } catch (error) {
            toast.error(error);
        }
    };


    const EditdataMpped = async (data) => {
        // const data = Policydata;
        // console.log(data)
        setconfigformData(configFormState);
        try {

            setleavepolicyid('');
            setleavepolicyid(data.LEAVE_POLICYID);
            const resp = {

                leaveCycle: data.LEAVECYCLE,

                HDLAllowed: data.IS_HALF_DAY_ALLOWED ==="Y" ? "1" : "0",
                MaxYearLimitCount: data.MAX_YEARLY_REQUEST_LIMIT_COUNT,
                MaxLRPerMonth: data.MAX_MONTHLY_REQUEST_LIMIT_COUNT,

                MinLPerReq: data.MIN_LEAVE_REQUEST,
                MaxLPerMonth: data.MAX_MONTHLY_REQUEST_LIMIT_BALANCE,
                MaxLPerReq: data.MAX_LIMIT_PER_REQUEST,
                Priordaysrequired: data.LEAVE_APPLIED_BEFORE_DAYS ? data.LEAVE_APPLIED_BEFORE_DAYS : 0,
                IncWeeklyOffsAsLeave: data.CLUB_WEEKLYOFF === 0 ? '0' : '1',

                WhenLIsAppliedBefore: '',
                Negativebalancelimit: data.NEGATIVE_BALANCE_UPTO,
                IncHolyAsLeave: data.IncHolyAsLeave === 0 ? '0' : '1',
                WhenLIsAppliedBefore2: '',
                NegBalAllwd: data.NEGATIVE_BALANCE_ALLOWED === "N" ? '0' : '1',
                CanAppAsLWithoutPay: data.LEAVE_AS_LOP === "N" ? '0' : '1',

                CarryFwdNxtYear: data.IS_CARRY_FORWARD === "N" ? '0' : '1',
                CarryFwdLmt: data.CARRY_FORWARD_LIMIT,
                LeaveEncash: data.IS_ENCASHABLE === "N" ? '0' : '1',
                MaxEncashLmt: data.MAX_ENCASH_LIMIT,
                MinBalLmtAftrEncash: '',

                DcsReqWhnLveMorethan: data.DOCUMENT_REQUEIRED_WHEN_LEAVE_MORE_THAN_DAYS,
                AppLTA: data.IS_LTA_ALLOW === "N" ? '0' : '1',
                UnPaidLeav: data.IS_PAID,
                BackDtedLvAllowd: data.BACK_DATED_LEAVE_ALLOW === "N" ? '0' : '1',
                BackDtedLvAllowdDays: data.BACK_DATED_LEAVE_DAYS,

                AllowPartialLvCancellation: data.PARTIAL_LEAVE_CANCELLATION === "N" ? '0' : '1',//
                LveClubbingNotAllowdVth: data.LEAVE_DO_NOT_CLUB === "N" ? '0' : '1',

                Doyouwanttocreditleave: data.LEAVE_CREDIT_MONTHLY,                
                NoOfCreditLeave: data.LEAVE_OPENING_BALANCE,
                Leavewillbecredited: data.JOINING_PRORATA_RULE,

                BasedOnddl: data.LEAVE_CREDIT_BASED_OD,
                IfPresentDaysddl: data.LEAVE_CREDIT_WITH_OPERATOR,
                IfPresentDaysValue: data.LEAVE_CREDIT_OPERATOR_VALUE,
                OtherwiseLeavewillbeddl: data.NEXT_YEAR_LEAVE,
                Leavewillbeavailddl: data.NEXT_YEAR_AVAIL,

                LeaveEligibilityRuleddl: data.ESI_APPLICABLE_FOR,
                LeaveEligibilityRuleddl_1: data.MIN_DAYS_TO_AVAIL_LEAVE_CONDITION,
                LeaveEligibilityRuleddl_2: data.MIN_DAYS_TO_AVAIL_LEAVE_OPERATOR,

                LeaveEligibilityRuleVal: data.MIN_DAYS_TO_AVAIL_LEAVE,
                LeaveEligibilityRuleddl_1Multi: '',
                IncludeAbsentDays: data.INCLUDE_ABSENT_DAYS,
                IfEmployeestatus: data.AT_EMP_STATUS,


            }
            fetchCreditLeaveRuledata(data.LEAVE_CREDIT_MONTHLY);
            setconfigformData(resp);
            console.log("resp", resp);
        } catch (error) {
            console.error("Error:", error);
        }
    }

    const fetchData = async () => {
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getSalutation}`);
            const data = await response.json();
            console.log(data[0].empwrkStatus);
            setSalutationData(data[0]);

        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const fetchLeaveRuledata = async () => {
        try {
            const pid = 0;
            const type = 'LEAVE';
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetAttendanceRule}/${pid}/${type}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();

                setruledata(data);
                console.log("Rule data", data);
            }
            else { setruledata([]); }

        } catch (error) {
            toast.error(error);
        }
    };
    const fetchEligibiltyRule = async () => {
        try {

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEligibiltyRule}`);
            if (response.ok) {
                const data = await response.json();

                setEligibilityrule(data);
                console.log("Eligibilityrule data", data);
            }
            else { setEligibilityrule([]); }

        } catch (error) {
            toast.error(error);
        }
    };

    const handleSave = async () => {
        try {

            setLeaveError("");

            // If mode is "Save", validate leaveCode
            if (formData.ruleCode === "") {
                setLeaveError("Please Enter Rule Name.");
                return; // Prevent form submission
            }

            const requestData = {
                POLICYTYPE: "LEAVE",
                POLICYNAME: formData.ruleCode,
                POLICYDESCRIPTION: formData.ruledescription,
                ACTIONUSER: globalValue,

            };

            if (leaveruleedit) {
                const reqData = {
                    ...requestData,
                    POLICYID: ruleid,
                }

                // console.log("req",reqData);
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertUpdateLeavePolicyCode}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(reqData)
                });

                if (response.ok) {
                    const results = await response.json();
                    toast.success("Leave Rule updated successfully");
                    setleaveruleedit(false);
                    fetchLeaveRuledata();
                    setFormData(initialFormState);
                }
            } else {

                const reqData = {
                    ...requestData,
                    SHIFTID: ruleid,
                }

                console.log("req", reqData);
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertUpdateLeavePolicyCode}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(requestData)
                });

                if (response.ok) {
                    const results = await response.json();
                    toast.success("Leave Rule added successfully");
                    setleaveruleadd(false);
                    fetchLeaveRuledata();
                    setFormData(initialFormState);
                }
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }
        // console.log('Button was clicked');
        // console.log('form data', formData);

    };

    const handleRowEdit = async (selectedRowEdit) => {

        setFormData({
            ruleCode: selectedRowEdit.POLICY_NAME,
            ruledescription: selectedRowEdit.POLICY_DESCRIPTION,

        });
        setruleid(selectedRowEdit.PK_ATT_POLICY_ID)
        setleaveruleadd(false);
        setleaveruleedit(true);
    }
    const handleRowDelete = async (selectedRowForDelete) => {
        const flg = "LP"
        const pid = selectedRowForDelete.PK_ATT_POLICY_ID;
        const user = globalValue;

        try {
            const url = `${config.apiBaseUrl}${config.endpoints.DeleteAttendanceRule}/${flg}/${pid}/${user}`;
            const response = await axios.get(url);
            toast.success("Record deleted  successfully");
            fetchLeaveRuledata();

        } catch (error) {
            console.error("Error:", error);
        }
    }

    const fetchMappedUnMappedleaveCode = async (selectedrow) => {
        setleavemapped([]);
        setleaveUnmapped([]);
        setpolicyid("");


        try {
            const lvid = '0';
            const actionuser = globalValue;
            const pid = selectedrow.PK_ATT_POLICY_ID;
            const user = globalValue;
            setpolicyid(pid);
            const result = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadLeaveCode}/${lvid}/${actionuser}`);

            const UMdata = await result.json();
            console.log("codes", UMdata);
            setleaveUnmapped(UMdata);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetLeaveMappedCode}/${pid}/${user}`);

            if (response.ok) {
                const fdata = await response.json();

                const filterUnmapped = UMdata.filter(unmappedItem =>
                    !fdata.some(mappedItem => mappedItem.PK_LEAVE_CODEID === unmappedItem.PK_LEAVE_CODEID)
                );
                setleaveUnmapped([]);
                setleaveUnmapped(filterUnmapped);
                setleavemapped(fdata);

                console.log("Unmapped", filterUnmapped);
                console.log("mapped", fdata);
            } else {
                setleavemapped([]);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };

    const handleConfigInputChange = (e) => {
        // const { name, value } = e.target;
        // setconfigformData((prev) => ({ ...prev, [name]: value }));
        setconfigformData({ ...configformData, [e.target.name]: e.target.value });
        setErrors((prev) => ({ ...prev, [e.target.name]: "" })); // clear error on change
    };


    const HandleValidations = async () => {
        if (configformData.HDLAllowed === "Select") {
            toast.error("Please select if Half Day Leave is allowed.?");
            return;

        }
        if (configformData.LveClubbingNotAllowdVth === "Select") {
            toast.error("Please select leave clubbing option");
            return;
        }
        if (configformData.IncWeeklyOffsAsLeave === "Select") {
            toast.error("Include weekly off as a leave.?");
            return;
        }

        if (configformData.IncHolyAsLeave === "Select") {
            toast.error("Include holiday as a leave");
            return;
        }
        if (configformData.NegBalAllwd === "Select") {
            toast.error("Negative balance allowed.?");
            return;
        }

        if (configformData.CarryFwdNxtYear === "Select") {
            toast.error("Carry forward to next year");
            return;
        }
        if (configformData.LeaveEncash === "Select") {
            toast.error("Leave encashable.?");
            return;
        }

        if (configformData.AppLTA === "Select") {
            toast.error("Applicable for LTA..");
            return;
        }
        if (configformData.BackDtedLvAllowd === "Select") {
            toast.error("Back dated leave allowed ");
            return;
        }

        if (configformData.LveClubbingNotAllowdVth === "Select") {
            toast.error("Leave clubbing not allowed with");
            return;
        }
        // if (configformData.CanAppAsLWithoutPay === "Select") {
        //     toast.error("Can apply as leave without pay :");
        //     return;
        // }
        if (configformData.UnPaidLeav === "Select") {
            toast.error("Unpaid leave");
            return;
        }
        if (configformData.AllowPartialLvCancellation === "Select") {
            toast.error("Allow partial leave cancellation :");
            return;
        }
    }

    const handleMultipleChanges = async (e) => {
        setNegativebalancelimit("");
        handleConfigInputChange(e);
        setNegativebalancelimit(e.target.value);
        console.log("neg", e.target.value)
    };

    const handleConfigSave = async () => {
        HandleValidations();

        console.log(policyid);
        console.log(leaveid);
        const creditLeaveXML = (rows) => {
            if (!rows || rows.length === 0) {
                return '';
            }

            let xml = "<NewDataSet>";
            rows.forEach(row => {
                xml += `
                <WoHoClubingDays>
                    <Days>${row.day || 0}</Days>
                    <LeaveCredit>${row.creditLeave || 0}</LeaveCredit>
                </WoHoClubingDays>`;
            });
            xml += "\n</NewDataSet>";
            return xml;
        };
        const generateLeaveXML = (creditEMPsrows) => {
            if (!creditEMPsrows || creditEMPsrows.length === 0) {
                return '';
            }

            let xml = "<NewDataSet>";
            creditEMPsrows.forEach(row => {
                xml += `
                <PaidDaysDeductionRule>
                    <From_leave_count>${row.employeeStatus || ''}</From_leave_count>
                    <To_leave_count>${row.noOfLeave || 0}</To_leave_count>
                    <Deduction>${row.frequency || ''}</Deduction>
                </PaidDaysDeductionRule>`;
            });
            xml += "\n</NewDataSet>";
            return xml;
        };
        const paidDaysDeductionXML = (PaidDaysrows) => {
            if (!PaidDaysrows || PaidDaysrows.length === 0) {
                return '';
            }

            let xml = "<NewDataSet>";
            PaidDaysrows.forEach(row => {
                xml += `
                <LeaveOnEmployeeStatus>   
                    <StatusId>${row.leavefrom || ''}</StatusId>
                    <LeaveAmount>${row.leaveTo || 0}</LeaveAmount>
                    <CreditFrequency>${row.SalDeduct || ''}</CreditFrequency>
                </LeaveOnEmployeeStatus>`;
            });
            xml += "\n</NewDataSet>";
            return xml;
        };



        try {
            const requestData = {
                LEAVE_POLICYID: '0',
                FK_POLICYID: policyid,
                FK_LEAVE_CODE_ID: leaveid,
                LEAVE_YEAR_START_DATE: currentDate,
                LEAVE_OPENING_BALANCE: configformData.NoOfCreditLeave,
                IS_HALF_DAY_ALLOWED: configformData.HDLAllowed,
                HALF_DAY_TYPE: null,
                MAX_MONTHLY_REQUEST_LIMIT_COUNT: configformData.MaxLRPerMonth,
                MAX_MONTHLY_REQUEST_LIMIT_BALANCE: configformData.MaxLPerMonth,
                MAX_YEARLY_REQUEST_LIMIT_COUNT: configformData.MaxYearLimitCount,
                MAX_YEARLY_REQUEST_LIMIT_BALANCE: "2",
                CLUB_WEEKLYOFF: configformData.IncWeeklyOffsAsLeave,
                CLUB_HOLIDAY: configformData.IncHolyAsLeave,
                MAX_LIMIT_PER_REQUEST: configformData.MaxLPerReq,

                
                NEGATIVE_BALANCE_ALLOWED: configformData.NegBalAllwd,
                NEGATIVE_BALANCE_UPTO: configformData.Negativebalancelimit,
                IS_CARRY_FORWARD: configformData.CarryFwdNxtYear,
                CARRY_FORWARD_LIMIT: configformData.CarryFwdLmt,
                IS_ENCASHABLE: configformData.LeaveEncash,

                MAX_ENCASH_LIMIT: configformData.MaxEncashLmt,
                ENCASH_FORMULA: "",
                DOCUMENT_REQUEIRED_WHEN_LEAVE_MORE_THAN_DAYS: configformData.DcsReqWhnLveMorethan,
                LEAVE_DO_NOT_CLUB: configformData.LveClubbingNotAllowdVth,
                LEAVEAPPLICABLETO_MF: "A",
                LEAVE_CUTOFF_DATE_MONTHLY: "0",

                IS_ENCASHABLE_AT_YEAR_END: "0",
                ENCASHABLE_YEAR_END_LIMIT: '0.00',
                LEAVE_APPLIED_BEFORE_DAYS: configformData.Priordaysrequired,
                MAX_SERVICE_PERIOD_TO_AVAIL_LEAVE_IN_DAYS: "0",
                JOINING_PRORATA_RULE: null,//configformData.Leavewillbecredited

                PRORATA_RULE: configformData.Doyouwanttocreditleave === "Q" || configformData.Doyouwanttocreditleave === "H" ? configformData.Leavewillbecredited : "",
                CLUBLEAVEIDS_xml: "", //xml
                DO_NOT_ALLOW_REQUEST_AFTER_SALARY_PROCESS: "1",
                ACTIONUSER: globalValue,
                LEAVECYCLE: configformData.leaveCycle,
                LEAVE_CREDIT_MONTHLY: configformData.Doyouwanttocreditleave,
                
                LEAVE_CREDIT_AT: configformData.Leavewillbecredited,
                LEAVE_CREDIT_VALUE: configformData.NoOfCreditLeave,

                LEAVE_CREDIT_BASED_OD: configformData.BasedOnddl,
                LEAVE_CREDIT_WITH_OPERATOR: configformData.IfPresentDaysddl,
                LEAVE_CREDIT_OPERATOR_VALUE: (configformData.IfPresentDaysValue !== undefined && configformData.IfPresentDaysValue !== null)
                    ? String(configformData.IfPresentDaysValue)
                    : "0",
                IS_LTA_ALLOW: configformData.AppLTA,
                IS_PAID: configformData.UnPaidLeav === 'N' ? '1' : '0',
                MIN_DAYS_TO_AVAIL_LEAVE: configformData.LeaveEligibilityRuleval,
                ISTENURELEAVE: "0",
                ALLOWINNOTICEPERIOD: "0",

                RELIGION_FOR_AVAIL_LEAVE: configformData.LeaveEligibilityRuleddl_1,
                USERCONTROLLIST: configformData.LeaveEligibilityRuleddl,
                MIN_DAYS_TO_AVAIL_LEAVE_OPERATOR: configformData.LeaveEligibilityRuleddl_2,
                MIN_LEAVE_REQUEST: configformData.MinLPerReq,
                EMP_STATUS_FOR_AVAIL_LEAVE: configformData.LeaveEligibilityRuleddl_1,
                PAIDDEDUCTIONRULEXML: paidDaysDeductionXML(),//xml data
                IS_BENEFIT_PAYOUT: configformData.LeaveEligibilityRuleddl_1,

                MIN_DAYS_TO_AVAIL_LEAVE_CONDITION: configformData.LeaveEligibilityRuleddl_1,
                IS_FUTURE_DATE_ALLOW: "0",
                INCLUDE_ABSENT_DAYS: configformData.IncludeAbsentDays === 'Yes' ? '1' : '0',
                CLUB_WEEKLYOFF_DAYS: '0',
                CLUB_HOLIDAY_DAYS: '0',
                MID_LEAVE_CREDIT_xml: creditLeaveXML(),//xml data
                LEAVE_AS_LOP: configformData.CanAppAsLWithoutPay,
                NEXT_YEAR_AVAIL: configformData.Leavewillbeavailddl,
                NEXT_YEAR_LEAVE: configformData.OtherwiseLeavewillbeddl,

                LEAVE_AVAIL_EMP_STATUS: "",
                AVAIL_FREQUENCY: "M",
                AVAIL_LEAVE_VALUE: "0.0",


                AT_EMP_STATUS: configformData.IfEmployeestatus,
                LEAVE_CREDIT_XML: generateLeaveXML(),//xml data generateLeaveXML(creditEMPsrows)

                ESI_APPLICABLE_FOR: configformData.LeaveEligibilityRuleddl_1,

                BACK_DATED_LEAVE_ALLOW: configformData.BackDtedLvAllowd,
                BACK_DATED_LEAVE_DAYS: configformData.BackDtedLvAllowdDays,
                PARTIAL_LEAVE_CANCELLATION: configformData.AllowPartialLvCancellation,

            };


            // const requestData = {
            //     LEAVE_POLICYID: policyid,
            //     FK_POLICYID: policyid,
            //     FK_LEAVE_CODE_ID: leaveid,
            //     LEAVE_YEAR_START_DATE: currentDate,
            //     LEAVE_OPENING_BALANCE: configformData.NoOfCreditLeave, //parseFloat(configformData.NoOfCreditLeave) || 0
            //     IS_HALF_DAY_ALLOWED: configformData.HDLAllowed === '1' ? true : false,
            //     HALF_DAY_TYPE: null,
            //     MAX_MONTHLY_REQUEST_LIMIT_COUNT: parseInt(configformData.MaxLRPerMonth, 10) || 0,
            //     MAX_MONTHLY_REQUEST_LIMIT_BALANCE: parseFloat(configformData.MaxLPerMonth) || 0,
            //     MAX_YEARLY_REQUEST_LIMIT_COUNT: parseInt(configformData.MaxYearLimitCount, 10) || 0,
            //     MAX_YEARLY_REQUEST_LIMIT_BALANCE: "2",
            //     CLUB_WEEKLYOFF: configformData.IncWeeklyOffsAsLeave === '1' ? true : false,
            //     CLUB_HOLIDAY: configformData.IncHolyAsLeave === '1' ? true : false,
            //     MAX_LIMIT_PER_REQUEST: parseFloat(configformData.MaxLPerReq) || 0,

            //     NEGATIVE_BALANCE_ALLOWED: configformData.NegBalAllwd === '1' ? true : false,
            //     NEGATIVE_BALANCE_UPTO: parseFloat(configformData.Negativebalancelimit) || 0,
            //     IS_CARRY_FORWARD: configformData.CarryFwdNxtYear === '1' ? true : false,
            //     CARRY_FORWARD_LIMIT: parseFloat(configformData.CarryFwdLmt) || 0,
            //     IS_ENCASHABLE: configformData.LeaveEncash === '1' ? true : false,

            //     MAX_ENCASH_LIMIT: parseFloat(configformData.MaxEncashLmt) || 0,
            //     ENCASH_FORMULA: "",
            //     DOCUMENT_REQUEIRED_WHEN_LEAVE_MORE_THAN_DAYS: parseInt(configformData.DcsReqWhnLveMorethan, 10) || 0,
            //     LEAVE_DO_NOT_CLUB: configformData.LveClubbingNotAllowdVth === '1' ? true : false, 
            //     LEAVEAPPLICABLETO_MF: "A",
            //     LEAVE_CUTOFF_DATE_MONTHLY: "0", 

            //     IS_ENCASHABLE_AT_YEAR_END: "0", 
            //     ENCASHABLE_YEAR_END_LIMIT: '0.00', 
            //     LEAVE_APPLIED_BEFORE_DAYS: parseInt(configformData.Priordaysrequired, 10) || 0, 
            //     MAX_SERVICE_PERIOD_TO_AVAIL_LEAVE_IN_DAYS: "0",
            //     JOINING_PRORATA_RULE: null, 

            //     PRORATA_RULE: (configformData.Doyouwanttocreditleave === "Q" || configformData.Doyouwanttocreditleave === "H")
            //         ? configformData.Leavewillbecredited
            //         : "",
            //     CLUBLEAVEIDS_xml: "",
            //     DO_NOT_ALLOW_REQUEST_AFTER_SALARY_PROCESS: "1", 
            //     ACTIONUSER: globalValue, 
            //     LEAVECYCLE: configformData.leaveCycle, 
            //     LEAVE_CREDIT_MONTHLY: configformData.Doyouwanttocreditleave, 
            //     LEAVE_CREDIT_AT: configformData.Leavewillbecredited, 
            //     LEAVE_CREDIT_VALUE: parseFloat(configformData.NoOfCreditLeave) || 0, 

            //     LEAVE_CREDIT_BASED_OD: configformData.BasedOnddl, 
            //     LEAVE_CREDIT_WITH_OPERATOR: configformData.IfPresentDaysddl, 
            //     LEAVE_CREDIT_OPERATOR_VALUE: (configformData.IfPresentDaysValue !== undefined && configformData.IfPresentDaysValue !== null)
            //         ? String(configformData.IfPresentDaysValue)
            //         : "0", 
            //     IS_LTA_ALLOW: configformData.AppLTA === '1' ? true : false, 
            //     IS_PAID: configformData.UnPaidLeav === 'N' ? '1' : '0', 
            //     MIN_DAYS_TO_AVAIL_LEAVE: parseInt(configformData.LeaveEligibilityRuleval, 10) || 0, 
            //     ISTENURELEAVE: "0", 
            //     ALLOWINNOTICEPERIOD: "0", 

            //     RELIGION_FOR_AVAIL_LEAVE: configformData.LeaveEligibilityRuleddl_1, 
            //     USERCONTROLLIST: configformData.LeaveEligibilityRuleddl, 
            //     MIN_DAYS_TO_AVAIL_LEAVE_OPERATOR: configformData.LeaveEligibilityRuleddl_2, 
            //     MIN_LEAVE_REQUEST: parseFloat(configformData.MinLPerReq) || 0,
            //     EMP_STATUS_FOR_AVAIL_LEAVE: configformData.LeaveEligibilityRuleddl_1, 
            //     PAIDDEDUCTIONRULEXML: paidDaysDeductionXML(), 
            //     IS_BENEFIT_PAYOUT: configformData.LeaveEligibilityRuleddl_1, 

            //     MIN_DAYS_TO_AVAIL_LEAVE_CONDITION: configformData.LeaveEligibilityRuleddl_1, 
            //     IS_FUTURE_DATE_ALLOW: "0", 
            //     INCLUDE_ABSENT_DAYS: configformData.IncludeAbsentDays === 'Yes' ? '1' : '0', 
            //     CLUB_WEEKLYOFF_DAYS: "0", 
            //     CLUB_HOLIDAY_DAYS: "0", 
            //     MID_LEAVE_CREDIT_xml: creditLeaveXML(), 
            //     LEAVE_AS_LOP: configformData.CanAppAsLWithoutPay, 
            //     NEXT_YEAR_AVAIL: configformData.Leavewillbeavailddl, 
            //     NEXT_YEAR_LEAVE: configformData.OtherwiseLeavewillbeddl, 

            //     LEAVE_AVAIL_EMP_STATUS: "", 
            //     AVAIL_FREQUENCY: "M",
            //     AVAIL_LEAVE_VALUE: "0.0", 

            //     AT_EMP_STATUS: configformData.IfEmployeestatus, 
            //     LEAVE_CREDIT_XML: generateLeaveXML(), 

            //     ESI_APPLICABLE_FOR: configformData.LeaveEligibilityRuleddl_1, 

            //     BACK_DATED_LEAVE_ALLOW: configformData.BackDtedLvAllowd, 
            //     BACK_DATED_LEAVE_DAYS: configformData.BackDtedLvAllowdDays, 
            //     PARTIAL_LEAVE_CANCELLATION: configformData.AllowPartialLvCancellation, 
            // };

            const reqData = {
                ...requestData,
                LEAVE_POLICYID: '0',
            }

            console.log("req", reqData);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertUpdateLeavePolicyRule}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const results = await response.json();
                setleaveconfigcreate(false);
                setleaverulecreate(false);
                toast.success("Data added successfully");
                alert("Saved successfully!");

            }

        }

        catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }

    };

    const LeavewillbecreditedChange = (e) => {
        setshowbasedon("");
        setshowdays("");
        setconfigformData({
            ...configformData,
            Leavewillbecredited: e.target.value
        });

        configformData.BasedOnddl = "Select";
        setshowdays("Select");
        setshowbasedon(e.target.value);
        //console.log('Selected Leavewillbecredited:', e.target.value,showbasedon);  
    };

    const handleOtherwiseLeavewillbeddlChange = (e) => {
        setshowLeaveWillbeAvail("");
        setconfigformData({
            ...configformData,
            OtherwiseLeavewillbeddl: e.target.value
        });
        setshowLeaveWillbeAvail(e.target.value);
    }

    const handleBasedOnChange = (e) => {
        setPresentDayslabel("");
        setshowdays("");
        setconfigformData({
            ...configformData,
            BasedOnddl: e.target.value
        });
        setshowdays(e.target.value);
        const selectedOptionText = e.target.selectedOptions[0].text;
        setPresentDayslabel(selectedOptionText);
    }

    const handleCreditLeaveTypeChange = (e) => {
        const { name, value } = e.target;

        // Update form data
        setconfigformData((prev) => ({
            ...prev,
            [name]: value
        }));
        setcreditLeaveddlVal("");
        setcreditLeaveddlVal(value);
        setcreditruleat([]);
        fetchCreditLeaveRuledata(value);
        setshowbasedon("Select");
        setshowdays("Select");
        setshowLeaveWillbeAvail("L");
    };

    const [creditLeaveddlVal, setcreditLeaveddlVal] = useState("");
    const fetchCreditLeaveRuledata = async (type) => {
        try {

            if (type === 'N') {
                setNoofCreditLeaveLabel('Leave opening balance:');
                setLeavewillbecreditedatlabel('Leave credit at time of joining');
            } else {
                setNoofCreditLeaveLabel('No. Of Credit Leave:');
                setLeavewillbecreditedatlabel('Leave will be credited at :');
            }
            //const type = 'LEAVE';
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETCREDITLEAVERULE}/${type}`);
            if (response.ok) {
                const data = await response.json();

                setcreditruleat(data);
                console.log("Credit Rule data", data);
            }
            else { setcreditruleat([]); }

        } catch (error) {
            toast.error(error);
        }
    };

    const CreditLeaveaddRow = () => {
        setRows([...rows, { day: 0, creditLeave: 0 }]); // Add a new row with default values
    };

    const CreditLeavehandleChange = (e, index, field) => {
        const value = e.target.value;
        if (/^\d*$/.test(value) && (parseInt(value) < 1000)) {
            const updatedRows = [...rows];
            updatedRows[index][field] = e.target.value;
            setRows(updatedRows);
        }
    };

    const PaidDaysAddRow = () => {
        setPaidDaysrows([...PaidDaysrows, { leavefrom: 0, leaveTo: 0, SalDeduct: 0 }]); // Add a new row with default values
    };
    const PaidDayshandleChange = (e, index, field) => {

        const value = e.target.value;
        if (/^\d*$/.test(value) && (parseInt(value) < 1000)) {
            const updatedRows = [...PaidDaysrows];
            updatedRows[index][field] = e.target.value;
            setPaidDaysrows(updatedRows);
        }
    };
    const PaidDaysremoveRow = (index) => {
        if (index !== 0) {
            const updatedRows = PaidDaysrows.filter((_, i) => i !== index);
            setPaidDaysrows(updatedRows);
        }
    };

    const creditEMPsAddRow = () => {
        setCreditEMPsrows([...creditEMPsrows, { employeeStatus: "", noOfLeave: 0, frequency: "" }]);
    };

    const creditEMPShandleChange = (e, index, field) => {
        const value = e.target.value;
        const updatedRows = [...creditEMPsrows];
        updatedRows[index][field] = value;
        setCreditEMPsrows(updatedRows);
    };

    const creditEMPsremoveRow = (index) => {
        if (index !== 0) {
            const updatedRows = creditEMPsrows.filter((_, i) => i !== index);
            setCreditEMPsrows(updatedRows);
        }
    };



    const [Elddlvalues, setElddlvalues] = useState([]);
    const Elperiod = [
        { VALUE: 'DOJ', TEXT: 'Date of joining' },
        { VALUE: 'DOC', TEXT: 'Date of confirmation' }
    ];
    const ElPeriodOpertr = [
        { VALUE: '>', TEXT: 'Greater than' },
        { VALUE: '>=', TEXT: 'Greater than and equal to' }
    ];
    const Elesinonesi = [
        { VALUE: 'B', TEXT: 'Both' },
        { VALUE: 'Y', TEXT: 'ESI' },
        { VALUE: 'N', TEXT: 'Non ESI' }
    ];
    const Elpayout = [
        { VALUE: 'Select', TEXT: 'Select' },
        { VALUE: 'Y', TEXT: 'Yes' },
        { VALUE: 'N', TEXT: 'No' }
    ];
    const Elgender = [
        { VALUE: 'Select', TEXT: 'Select' },
        { VALUE: 'A', TEXT: 'Both' },
        { VALUE: 'M', TEXT: 'Male' },
        { VALUE: 'F', TEXT: 'Female' }
    ];
    const Elreligion = [
        { VALUE: '1', TEXT: 'Hindu' },
        { VALUE: '2', TEXT: 'Muslim' },
        { VALUE: '3', TEXT: 'Sikh' },
        { VALUE: '4', TEXT: 'Christian' }
    ];
    const ElempStatus = [
        { VALUE: '1', TEXT: 'Apprentice' },
        { VALUE: '2', TEXT: 'Confirmed' },
        { VALUE: '3', TEXT: 'Probation' },
        { VALUE: '4', TEXT: 'Resigned' }
    ];

    // const LeaveEligibilityRuleddlhandleChange = (id, e) => {
    //     const value = e.target.value;

    //     const newRows = leaveEligibilityRows.map(row => {
    //         if (row.id === id) {
    //             // Reset row specific state
    //             let updatedRow = {
    //                 ...row,
    //                 LeaveEligibilityRuleddl: value,
    //                 LeaveEligibilityRuleddl_1: '',
    //                 LeaveEligibilityRuleddl_1val: '',
    //                 LeaveEligibilityRuleddl_1Multi: '',
    //                 LeaveEligibilityRuleddl_2: '',
    //                 LeaveEligibilityRuleVal: '',
    //                 IncludeAbsentDays: false,
    //                 Elddlvalues: [],  // Reset Elddlvalues
    //                 showEligibilityPeriod: false, // Reset eligibility period flag
    //                 showEligibilityddl: value // Track the selected eligibility rule
    //             };

    //             // Set the dropdown values and eligibility period logic based on selection
    //             if (value === "EMP_STATUS_FOR_AVAIL_LEAVE") {
    //                 updatedRow.showEligibilityddl = "EMP_STATUS_FOR_AVAIL_LEAVE"; // Set condition for showing fields
    //                 updatedRow.Elddlvalues = ElempStatus;
    //             } else if (value === "ESI_APPLICABLE_FOR") {
    //                 updatedRow.showEligibilityddl = "ESI_APPLICABLE_FOR";
    //                 updatedRow.Elddlvalues = Elesinonesi;
    //             } else if (value === "IS_BENEFIT_PAYOUT") {
    //                 updatedRow.showEligibilityddl = "IS_BENEFIT_PAYOUT";  // Specifically for Benefit Payout
    //                 updatedRow.Elddlvalues = Elpayout;
    //             } else if (value === "IS_FUTURE_DATE_ALLOW") {
    //                 updatedRow.showEligibilityddl = "IS_FUTURE_DATE_ALLOW";  // Specifically for Future Date Allow
    //                 updatedRow.Elddlvalues = Elpayout;  // Or use different set of fields here if needed
    //             } else if (value === "LEAVE_APPLICABLE_TO_MF") {
    //                 updatedRow.showEligibilityddl = "LEAVE_APPLICABLE_TO_MF";
    //                 updatedRow.Elddlvalues = Elgender;
    //             } else if (value === "MIN_DAYS_TO_AVAIL_LEAVE") {
    //                 updatedRow.showEligibilityddl = "MIN_DAYS_TO_AVAIL_LEAVE";
    //                 updatedRow.showEligibilityPeriod = true;
    //                 updatedRow.Elddlvalues = Elperiod;
    //             } else if (value === "RELIGION_FOR_AVAIL_LEAVE") {
    //                 updatedRow.showEligibilityddl = "RELIGION_FOR_AVAIL_LEAVE";
    //                 updatedRow.Elddlvalues = Elreligion;
    //             }
    //             return updatedRow;
    //         }
    //         return row;
    //     });

    //     setLeaveEligibilityRows(newRows);
    // };

    const LeaveEligibilityRuleddlhandleChange = (e) => {

        const value = e.target.value;
        setconfigformData({
            ...configformData,
            LeaveEligibilityRuleddl: value // Update the state for LeaveEligibilityRuleddl
        });
        console.log("relig", value);
        setshowEligibilityddl("");
        setElddlvalues([]);
        setshowEligibilityPeriod(false);

        if (value === "EMP_STATUS_FOR_AVAIL_LEAVE") {
            setElddlvalues(ElempStatus);
            setshowEligibilityddl(value);
        }
        else if (value === "ESI_APPLICABLE_FOR") {
            setElddlvalues(Elesinonesi);
            setshowEligibilityddl(value);
        }
        else if (value === "IS_BENEFIT_PAYOUT" || value === "IS_FUTURE_DATE_ALLOW") {
            setElddlvalues(Elpayout);
            setshowEligibilityddl(value);
        }
        else if (value === "LEAVE_APPLICABLE_TO_MF") {
            setElddlvalues(Elgender);
            setshowEligibilityddl(value);
        }
        else if (value === "MIN_DAYS_TO_AVAIL_LEAVE") {
            setshowEligibilityPeriod(true);
            setElddlvalues(Elperiod);
            setshowEligibilityddl(value);
        }
        else if (value === "RELIGION_FOR_AVAIL_LEAVE") {
            setElddlvalues(Elreligion);
            setshowEligibilityddl(value);
        }
    };
    
    // Handle changes for fields in each row
    const handleLeaveEligibilityRowChange = (id, e) => {
        const { name, value, type, checked } = e.target;

        const newRows = leaveEligibilityRows.map(row => {
            if (row.id === id) {
                return {
                    ...row,
                    [name]: type === 'checkbox' ? checked : value
                };
            }
            return row;
        });

        setLeaveEligibilityRows(newRows);
    };

    // Handle adding a new row
    const handleAddLeaveEligibilityRow = () => {
        const newId = leaveEligibilityRows.length + 1; // Increment ID for new row
        const newRow = {
            id: newId,
            LeaveEligibilityRuleddl: 'Select',
            LeaveEligibilityRuleddl_1: '',
            LeaveEligibilityRuleddl_1val: '',
            LeaveEligibilityRuleddl_1Multi: '',
            LeaveEligibilityRuleddl_2: '',
            LeaveEligibilityRuleVal: '',
            IncludeAbsentDays: false,
            showEligibilityddl: "",
            Elddlvalues: [],
            showEligibilityPeriod: false
        };

        setLeaveEligibilityRows([...leaveEligibilityRows, newRow]);
    };
    const handleRemoveLeaveEligibilityRow = (id) => {
        const newRows = leaveEligibilityRows.filter(row => row.id !== id);
        setLeaveEligibilityRows(newRows);
    };

    const handleChangeMulti = (e) => {
        const selectedValues = Array.from(e.target.selectedOptions, option => option.value);
        setconfigformData({
            ...configformData,
            LeaveEligibilityRuleddl_1Multi: selectedValues
        });
    };

    //Mapping
    const handleClickMap = async (row) => {
        setMapData([]);

        try {
            console.log(row);
            const pid = row.PK_ATT_POLICY_ID;
            setPolicyId({ policyId: pid, policyName: row.POLICY_NAME });
            const ACTIONUSER = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadATTENDANCEPOLICYOUSETTING}/${pid}/${ACTIONUSER}`);
            if (response.ok) {
                const data = await response.json();
                console.log("LoadMap Data", data);
                setMapData(data);
            } else {
                console.log(response);
                setMapData([]);
            }
            setShowMapModal(true);
        } catch (error) {
            toast.error(error);
        }
    }
    const handleClickCloseMapModel = () => {
        setShowMapModal(false);
        setPolicyId('');
    }
    const PaidDaysDeductionRuleXML = () => {
        if (!PaidDaysrows || PaidDaysrows.length === 0) {
            return ''; // or return an empty string, or throw an error based on your use case
        }
        //{ leavefrom: 0, leaveTo: 0, SalDeduct: 0 }
        let xml = "<NewDataSet>";
        PaidDaysrows.forEach(child => {
            xml += `
        <PaidDaysDeductionRule>
            <From_leave_count>${child.leavefrom}</From_leave_count>
            <To_leave_count>${child.leaveTo}</To_leave_count>
            <Deduction>${child.SalDeduct}</Deduction>
        </PaidDaysDeductionRule>`;
        });
        xml += "\n</NewDataSet>";
        return xml;
    };


    return (
        <>
            <div className="d-flex justify-content-end align-items-center">
                <input
                    type="text"
                    className="form-control me-2"
                    placeholder="Search..."
                    style={{ width: '200px' }}
                />
                <a href="#" className="text-danger" onClick={() => { setleaveruleadd(true); setFormData(initialFormState); }}>
                    Add
                </a>
            </div>
            <DataTable
                columns={Rulecolumns}
                data={ruledata}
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

            {/*Leave Rule Add add Modal  */}
            <Modal size="sm" show={leaveruleadd} onHide={() =>
                setleaveruleadd(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Leave Rule Add</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <form>
                        <div class="col-sm-12">
                            <div class="row mb-3">
                                <label class="col-sm-5 col-form-label text-end">Name :</label>
                                <div class="col-sm-7">
                                    <input
                                        type="text"
                                        name="ruleCode"
                                        className="form-control"
                                        value={formData.ruleCode}
                                        onChange={handleInputChange}
                                        required
                                    />
                                    {leaveTypeError && (
                                        <small style={{ color: "red" }}>{leaveTypeError}</small>
                                    )}
                                </div>
                            </div>
                            <div class="row mb-3">
                                <label class="col-sm-5 col-form-label text-end">Description :</label>
                                <div class="col-sm-7">
                                    <input
                                        type="text"
                                        name="ruledescription"
                                        className="form-control"
                                        value={formData.ruledescription}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" className="btn_color" onClick={() => setleaveruleadd(false)}>Cancel</Button>
                    <Button variant="secondary" className="btn_color" onClick={() => handleSave()} >Save</Button>
                </Modal.Footer>
            </Modal>

            {/*Leave Rule Edit add Modal  */}
            <Modal size="sm" show={leaveruleedit} onHide={() =>
                setleaveruleedit(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Leave Rule Update</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <form>
                        <div class="col-sm-12">
                            <div class="row mb-3">
                                <label class="col-sm-5 col-form-label text-end">Name :</label>
                                <div class="col-sm-7">
                                    <input
                                        type="text"
                                        name="ruleCode"
                                        className="form-control"
                                        value={formData.ruleCode}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </div>
                            <div class="row mb-3">
                                <label class="col-sm-5 col-form-label text-end">Description :</label>
                                <div class="col-sm-7">
                                    <input
                                        type="text"
                                        name="ruledescription"
                                        className="form-control"
                                        value={formData.ruledescription}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    </form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" className="btn_color" onClick={() => setleaveruleedit(false)}>Cancel</Button>
                    <Button variant="secondary" className="btn_color" onClick={() => handleSave()}>Update</Button>
                </Modal.Footer>
            </Modal>

            {/*Leave Rule Create  Modal  */}
            <Modal size="xl" show={leaverulecreate} onHide={() => {
                setleaverulecreate(false); setleaveconfigcreate(false)
            }}>
                <Modal.Header closeButton>
                    <Modal.Title> Create</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <table >
                        <thead >
                            <tr>
                                <th style={{ width: '20%' }}>Rule Name</th>
                                <th style={{ width: '40%' }}>Mapped Leave</th>
                                <th style={{ width: '40%' }}>Unmapped Leave</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>{ruleName}</td>
                                <td>
                                    <Stack direction="row" spacing={1} style={{ display: 'block' }}>
                                        {leavemapped?.map((item, index) => (
                                            <Chip key={index}
                                                label={item?.LEAVE_CODE}
                                                value={item?.PK_LEAVE_CODEID} // Set value to PK_LEAVE_CODEID
                                                onClick={() => {
                                                    handlefetchPolicyDataset(item?.PK_LEAVE_CODEID);
                                                    setleaveconfigcreate(true);
                                                }}
                                                style={{ cursor: 'pointer', margin: '5px' }} />
                                        ))}
                                    </Stack>

                                </td>
                                <td>
                                    {leaveUnmapped.map((leaveType) => (
                                        <button
                                            key={leaveType.PK_LEAVE_CODEID}
                                            onClick={() => handleUnnmapedLeave(leaveType.PK_LEAVE_CODEID)}
                                            type="button"
                                            className="btn btn-sm btn-secondary me-1 mb-1" >
                                            {leaveType.LEAVE_CODE}
                                        </button>
                                    ))}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    {leaveconfigcreate && (
                        <form >
                            <div className="row">
                                <h5 style={{ textDecoration: "underline", marginTop: "20px" }}>Leave Configuration</h5>
                                <div className="col-sm-6">
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Leave Cycle :</label>
                                        <div class="col-sm-6">
                                            <select
                                                name="leaveCycle"
                                                className="form-control"
                                                value={configformData.leaveCycle}
                                                onChange={handleConfigInputChange}
                                                style={{ borderLeft: "2px solid red" }}
                                            >

                                                <option value="CY">Calendar Year</option>
                                                <option value="FY">Financial Year</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Max leave request per year :</label>
                                        <div class="col-sm-6">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="MaxYearLimitCount"
                                                value={configformData.MaxYearLimitCount}
                                                onChange={handleConfigInputChange}
                                                placeholder="0"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Max leaves per month :</label>
                                        <div class="col-sm-6">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="MaxLPerMonth"
                                                value={configformData.MaxLPerMonth}
                                                onChange={handleConfigInputChange}
                                                placeholder="0"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Max leave per request :</label>
                                        <div class="col-sm-6">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="MaxLPerReq"
                                                value={configformData.MaxLPerReq}
                                                onChange={handleConfigInputChange}
                                                placeholder="0"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Include weekly off as a leave :</label>
                                        <div class="col-sm-6">
                                            <select
                                                name="IncWeeklyOffsAsLeave"
                                                className="form-control"
                                                value={configformData.IncWeeklyOffsAsLeave}
                                                onChange={handleConfigInputChange}
                                                style={{ borderLeft: "2px solid red" }}
                                            >
                                                <option value="Select">Select</option>
                                                <option value="0">No</option>
                                                <option value="1">Yes</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Include holiday as a leave:</label>
                                        <div class="col-sm-6">
                                            <select
                                                name="IncHolyAsLeave"
                                                className="form-control"
                                                value={configformData.IncHolyAsLeave}
                                                onChange={handleConfigInputChange}
                                                style={{ borderLeft: "2px solid red" }}
                                            >
                                                <option value="Select">Select</option>
                                                <option value="0">No</option>
                                                <option value="1">Yes</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Negative balance allowed :</label>
                                        <div class="col-sm-6">
                                            <select
                                                name="NegBalAllwd"
                                                className="form-control"
                                                value={configformData.NegBalAllwd}
                                                onChange={handleMultipleChanges}
                                                style={{ borderLeft: "2px solid red" }}
                                            >
                                                <option value="Select">Select</option>
                                                <option value="0">No</option>
                                                <option value="1">Yes</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Carry forward to next year :</label>
                                        <div class="col-sm-6">
                                            <select
                                                name="CarryFwdNxtYear"
                                                className="form-control"
                                                value={configformData.CarryFwdNxtYear}
                                                onChange={handleConfigInputChange}
                                                style={{ borderLeft: "2px solid red" }}
                                            >
                                                <option value="Select">Select</option>
                                                <option value="0">No</option>
                                                <option value="1">Yes</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Leave encashable:</label>
                                        <div class="col-sm-6">
                                            <select
                                                name="LeaveEncash"
                                                className="form-control"
                                                value={configformData.LeaveEncash}
                                                onChange={handleConfigInputChange}
                                                style={{ borderLeft: "2px solid red" }}
                                            >
                                                <option value="Select">Select</option>
                                                <option value="0">No</option>
                                                <option value="1">Yes</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Min balance limit after encash :</label>
                                        <div class="col-sm-6">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="MinBalLmtAftrEncash"
                                                value={configformData.MinBalLmtAftrEncash}
                                                onChange={handleConfigInputChange}
                                                disabled={configformData.LeaveEncash !== "1"}
                                                placeholder="0"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Applicable for LTA:</label>
                                        <div class="col-sm-6">
                                            <select
                                                name="AppLTA"
                                                className="form-control"
                                                value={configformData.AppLTA}
                                                onChange={handleConfigInputChange}
                                                style={{ borderLeft: "2px solid red" }}
                                            >
                                                <option value="Select">Select</option>
                                                <option value="0">No</option>
                                                <option value="1">Yes</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Back dated leave allowed :</label>
                                        <div class="col-sm-6">
                                            <div className="row">
                                                <div class="col-sm-6">
                                                    <select
                                                        name="BackDtedLvAllowd"
                                                        className="form-control"
                                                        value={configformData.BackDtedLvAllowd}
                                                        onChange={handleConfigInputChange}
                                                        style={{ borderLeft: "2px solid red" }}
                                                    >
                                                        <option value="Select">Select</option>
                                                        <option value="0">No</option>
                                                        <option value="1">Yes</option>
                                                    </select>

                                                </div>
                                                <div class="col-sm-4">
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        name="BackDtedLvAllowdDays"
                                                        value={configformData.BackDtedLvAllowdDays}
                                                        onChange={handleConfigInputChange}
                                                        required
                                                    />
                                                </div>
                                                <div className="col-sm-2">
                                                    <span>Days</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Leave clubbing not allowed with :</label>
                                        <div class="col-sm-6">
                                            <select
                                                name="LveClubbingNotAllowdVth"
                                                className="form-control"
                                                value={configformData.LveClubbingNotAllowdVth}
                                                onChange={handleConfigInputChange}
                                                style={{ borderLeft: "2px solid red" }}
                                            >
                                                <option value="Select">Select</option>
                                                <option value="0">No</option>
                                                <option value="1">Yes</option>
                                            </select>
                                        </div>
                                    </div>

                                </div>
                                <div className="col-sm-6">
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Half day leave allowed :</label>
                                        <div class="col-sm-6">
                                            <select
                                                name="HDLAllowed"
                                                className="form-control"
                                                value={configformData.HDLAllowed}
                                                onChange={handleConfigInputChange}
                                                style={{ borderLeft: "2px solid red" }}

                                            >
                                                <option value="Select">Select</option>
                                                <option value="0">No</option>
                                                <option value="1">Yes</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Max leave request per month :</label>
                                        <div class="col-sm-6">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="MaxLRPerMonth"
                                                value={configformData.MaxLRPerMonth}
                                                onChange={handleConfigInputChange}
                                                placeholder="0"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Min leave per request :</label>
                                        <div class="col-sm-6">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="MinLPerReq"
                                                value={configformData.MinLPerReq}
                                                onChange={handleConfigInputChange}
                                                placeholder="0"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Prior days required to request leave:</label>
                                        <div class="col-sm-6">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="Priordaysrequired"
                                                value={configformData.Priordaysrequired}
                                                onChange={handleConfigInputChange}
                                                placeholder="0"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">When leave is applied before :</label>
                                        <div class="col-sm-6">
                                            <div className="row">
                                                <div class="col-sm-8">
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        name="WhenLIsAppliedBefore"
                                                        value={configformData.WhenLIsAppliedBefore}
                                                        onChange={handleConfigInputChange}
                                                        placeholder="0"
                                                        required
                                                        disabled={configformData.IncWeeklyOffsAsLeave !== "1"}
                                                    />
                                                </div>
                                                <div class="col-sm-4">
                                                    Days
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">When leave is applied before :</label>
                                        <div class="col-sm-6">
                                            <div className="row">
                                                <div class="col-sm-8">
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        name="WhenLIsAppliedBefore2"
                                                        value={configformData.WhenLIsAppliedBefore2}
                                                        onChange={handleConfigInputChange}
                                                        disabled={configformData.IncHolyAsLeave !== "1"}
                                                        placeholder="0"
                                                        required
                                                    />
                                                </div>
                                                <div class="col-sm-4">
                                                    Days
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        {Negativebalancelimit !== "1" && (
                                            <>
                                                <label class="col-sm-6 col-form-label text-end">Can apply as leave without pay :</label>
                                                <div class="col-sm-6">
                                                    <select
                                                        name="CanAppAsLWithoutPay"
                                                        className="form-control"
                                                        value={configformData.CanAppAsLWithoutPay}
                                                        onChange={handleConfigInputChange}
                                                        style={{ borderLeft: "2px solid red" }}
                                                    >
                                                        <option value="Select">Select</option>
                                                        <option value="0">No</option>
                                                        <option value="1">Yes</option>
                                                    </select>
                                                </div>
                                            </>
                                        )}
                                        {Negativebalancelimit === "1" && (
                                            <>
                                                <label class="col-sm-6 col-form-label text-end">Negative balance limit :</label>
                                                <div class="col-sm-6">
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        name="Negativebalancelimit"
                                                        value={configformData.Negativebalancelimit}
                                                        placeholder="0"
                                                        onChange={handleConfigInputChange}
                                                    />
                                                </div>
                                            </>
                                        )}



                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Carry forward limit :</label>
                                        <div class="col-sm-6">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="CarryFwdLmt"
                                                value={configformData.CarryFwdLmt}
                                                onChange={handleConfigInputChange}
                                                disabled={configformData.CarryFwdNxtYear !== "1"}
                                                placeholder="0"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Max encashment limit :</label>
                                        <div class="col-sm-6">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="MaxEncashLmt"
                                                value={configformData.MaxEncashLmt}
                                                onChange={handleConfigInputChange}
                                                disabled={configformData.LeaveEncash !== "1"}
                                                placeholder="0"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Docs required when leve morethan:</label>
                                        <div class="col-sm-6">
                                            <div className="row">
                                                <div class="col-sm-8">
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        name="DcsReqWhnLveMorethan"
                                                        value={configformData.DcsReqWhnLveMorethan}
                                                        onChange={handleConfigInputChange}
                                                        placeholder="0"
                                                        required
                                                    />
                                                </div>
                                                <div class="col-sm-4">
                                                    Days
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Unpaid leave :</label>
                                        <div class="col-sm-6">
                                            <select
                                                name="UnPaidLeav"
                                                className="form-control"
                                                value={configformData.UnPaidLeav}
                                                onChange={handleConfigInputChange}
                                                style={{ borderLeft: "2px solid red" }}
                                            >
                                                <option value="0">No</option>
                                                <option value="1">Yes</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Allow partial leave cancellation :</label>
                                        <div class="col-sm-6">
                                            <select
                                                name="AllowPartialLvCancellation"
                                                className="form-control"
                                                value={configformData.AllowPartialLvCancellation}
                                                onChange={handleConfigInputChange}
                                                style={{ borderLeft: "2px solid red" }}
                                            >
                                                <option value="0">No</option>
                                                <option value="1">Yes</option>
                                            </select>
                                        </div>
                                    </div>
                                    {configformData.LveClubbingNotAllowdVth === '1' && (
                                        <div className="col-sm-7 mt-3">
                                            <input
                                                type="checkbox"
                                                id="CL"
                                                name="leaveOptions"
                                                value="CL"
                                                onChange={handleClubCheckboxChange}
                                                checked={configformData.selectedLeaveOptions?.includes('CL')}
                                            />
                                            <label htmlFor="CL" style={{ marginLeft: "3px", marginRight: "3px" }}>CL</label>

                                            <input
                                                type="checkbox"
                                                id="CO"
                                                name="leaveOptions"
                                                value="CO"
                                                onChange={handleClubCheckboxChange}
                                                checked={configformData.selectedLeaveOptions?.includes('CO')}
                                            />
                                            <label htmlFor="CO" style={{ marginLeft: "3px", marginRight: "3px" }}>CO</label>

                                            <input
                                                type="checkbox"
                                                id="LL"
                                                name="leaveOptions"
                                                value="LL"
                                                onChange={handleClubCheckboxChange}
                                                checked={configformData.selectedLeaveOptions?.includes('LL')}
                                            />
                                            <label htmlFor="LL" style={{ marginLeft: "3px", marginRight: "3px" }}>LL</label>

                                            <input
                                                type="checkbox"
                                                id="ML"
                                                name="leaveOptions"
                                                value="ML"
                                                onChange={handleClubCheckboxChange}
                                                checked={configformData.selectedLeaveOptions?.includes('ML')}
                                            />
                                            <label htmlFor="ML" style={{ marginLeft: "3px", marginRight: "3px" }}>ML</label>

                                            <input
                                                type="checkbox"
                                                id="OC"
                                                name="leaveOptions"
                                                value="OC"
                                                onChange={handleClubCheckboxChange}
                                                checked={configformData.selectedLeaveOptions?.includes('OC')}
                                            />
                                            <label htmlFor="OC" style={{ marginLeft: "3px", marginRight: "3px" }}>OC</label>

                                            <input
                                                type="checkbox"
                                                id="OT"
                                                name="leaveOptions"
                                                value="OT"
                                                onChange={handleClubCheckboxChange}
                                                checked={configformData.selectedLeaveOptions?.includes('OT')}
                                            />
                                            <label htmlFor="OT" style={{ marginLeft: "3px", marginRight: "3px" }}>OT</label>

                                            <input
                                                type="checkbox"
                                                id="PL"
                                                name="leaveOptions"
                                                value="PL"
                                                onChange={handleClubCheckboxChange}
                                                checked={configformData.selectedLeaveOptions?.includes('PL')}
                                            />
                                            <label htmlFor="PL" style={{ marginLeft: "3px", marginRight: "3px" }}>PL</label>

                                            <input
                                                type="checkbox"
                                                id="SL"
                                                name="leaveOptions"
                                                value="SL"
                                                onChange={handleClubCheckboxChange}
                                                checked={configformData.selectedLeaveOptions?.includes('SL')}
                                            />
                                            <label htmlFor="SL" style={{ marginLeft: "3px", marginRight: "3px" }}>SL</label>

                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="row">
                                <h5 style={{ textDecoration: "underline", marginBottom: "20px" }}>Leave Balance Credit Rule</h5>
                                <div className="col-sm-6">
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Do you want to credit leave :</label>
                                        <div class="col-sm-4">
                                            <select
                                                name="Doyouwanttocreditleave"
                                                className="form-control"
                                                value={configformData.Doyouwanttocreditleave}
                                                onChange={handleCreditLeaveTypeChange}
                                                style={{ borderLeft: "2px solid red" }}
                                            >
                                                <option value="Select">Select</option>
                                                <option value="Y">Monthly</option>
                                                <option value="Q">Quarterly</option>
                                                <option value="H">Half Yearly</option>
                                                <option value="N">Yearly</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">{Leavewillbecreditedatlabel}</label>
                                        <div class="col-sm-4">
                                            <select
                                                name="Leavewillbecredited"
                                                className="form-control"
                                                value={configformData.Leavewillbecredited}
                                                onChange={LeavewillbecreditedChange}
                                                style={{ borderLeft: "2px solid red" }}
                                            >
                                                <option value="Select">Select</option>
                                                {creditruleat.map((rule) => (
                                                    <option key={rule.CREDITAT_CODE} value={rule.CREDITAT_CODE}>
                                                        {rule.CREDITAT}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-6">
                                    <div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">{NoofCreditLeaveLabel}</label>
                                        <div class="col-sm-4">
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="NoOfCreditLeave"
                                                value={configformData.NoOfCreditLeave}
                                                onChange={handleConfigInputChange}
                                                required
                                            />
                                        </div>
                                    </div>
                                    {showbasedon === 'AP' && (<div class="row mb-3">
                                        <label class="col-sm-6 col-form-label text-end">Based On </label>
                                        <div class="col-sm-4">
                                            <select
                                                name="BasedOnddl"
                                                className="form-control"
                                                value={configformData.BasedOnddl}
                                                onChange={handleBasedOnChange}
                                            >
                                                <option value="Select">Select</option>
                                                <option value="A">Paid Days</option>
                                                <option value="P">Present Days</option>
                                                <option value="L">LWP</option>
                                                <option value="D">Per Day</option>
                                            </select>
                                        </div>
                                    </div>
                                    )}

                                </div>
                            </div>

                            {showdays !== 'D' && showdays !== 'Select' && (
                                <div className="row">
                                    <label class="col-sm-1 text-end" style={{ width: "15%" }} >If {PresentDayslabel}:</label>
                                    <div class="col-sm-2" style={{ marginLeft: "-16px" }}>
                                        <select
                                            name="IfPresentDays"
                                            className="form-control"
                                            value={configformData.IfPresentDaysddl}
                                            onChange={handleInputChange}
                                        >
                                            <option value="=">=</option>
                                            <option value="&lt;">&lt;</option>
                                            <option value="&lt;=">&lt;=</option>
                                            <option value="&gt;">&gt;</option>
                                            <option value="&gt;=">&gt;=</option>
                                        </select>
                                    </div>
                                    <div class="col-sm-1" style={{ marginLeft: "-13px" }}>
                                        <input type="text" className="form-control"
                                            name="IfPresentDaysValue"
                                            value={configformData.IfPresentDaysValue}
                                            onChange={handleConfigInputChange}
                                        />
                                    </div>
                                    <label class="col-sm-3 text-end" style={{ marginLeft: "-13px" }}>Otherwise Leave will be:</label>
                                    <div class="col-sm-1" style={{ marginLeft: "-13px" }}>
                                        <select style={{ width: "75px" }}
                                            name="OtherwiseLeavewillbeddl"
                                            className="form-control"
                                            value={configformData.OtherwiseLeavewillbeddl}
                                            onChange={handleOtherwiseLeavewillbeddlChange}
                                        >
                                            <option value="L">Lapse</option>
                                            <option value="F">Forward</option>
                                            <option value="P">Prorate</option>
                                        </select>
                                    </div>
                                    {showLeaveWillbeAvail !== 'L' && (
                                        <>
                                            <label class="col-sm-2 text-end" >and Leave will be avail:</label>
                                            <div class="col-sm-2" style={{ marginLeft: "-13px" }}>
                                                <select
                                                    name="Leavewillbeavail"
                                                    className="form-control"
                                                    value={configformData.Leavewillbeavailddl}
                                                    onChange={handleInputChange}
                                                >
                                                    <option value="N">Current Year</option>
                                                    <option value="Y">Next Year</option>
                                                </select>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {showbasedon === 'MD' && (
                                <div className="row">
                                    <table id="creditLeaveTable">
                                        <thead>
                                            <tr>
                                                <th>Day</th>
                                                <th>No. of credit leave</th>
                                                <th>
                                                    <i
                                                        className="fas fa-plus add-row-btn"
                                                        onClick={CreditLeaveaddRow}
                                                        style={{ cursor: 'pointer', fontSize: '20px', color: 'green' }}
                                                    ></i>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {rows.map((row, index) => (
                                                <tr key={index}>
                                                    <td>
                                                        <input
                                                            type="text"
                                                            value={row.day}
                                                            className="day-input"
                                                            onChange={(e) => CreditLeavehandleChange(e, index, 'day')}
                                                        />
                                                    </td>
                                                    <td>
                                                        <input
                                                            type="number"
                                                            value={row.creditLeave}
                                                            className="credit-leave-input"
                                                            onChange={(e) => CreditLeavehandleChange(e, index, 'creditLeave')}
                                                        />
                                                    </td>
                                                    <td></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                            {(configformData.Leavewillbecredited === "QS" || configformData.Leavewillbecredited === "HS") && (
                                <div className="row">
                                    <div className="col-sm-12 d-flex align-items-center">
                                        <label style={{ color: 'green', fontSize: '16px', marginRight: '10px' }}>
                                            Do you want to apply credit rule based on Employee status:
                                        </label>

                                        <div style={{ width: '100px' }}>
                                            <select
                                                name="IfEmployeestatus"
                                                className="form-control"
                                                value={configformData.IfEmployeestatus}
                                                onChange={handleConfigInputChange}
                                            >
                                                <option value="N">No</option>
                                                <option value="Y">Yes</option>
                                            </select>
                                        </div>
                                    </div>
                                    <hr />
                                </div>

                            )}
                            {((configformData.Leavewillbecredited === "QS" || configformData.Leavewillbecredited === "HS") && configformData.IfEmployeestatus === "Y") && (<>
                                {creditEMPsrows.map((row, index) => (
                                    <div key={index} className="row" style={{ marginBottom: '10px' }}>
                                        {/* Employee Status */}
                                        {/* <div className="col-sm-3">
                                            <FormControl fullWidth>
                                                <InputLabel>Employee Status</InputLabel>
                                                <Select
                                                    name={`employeeStatus-${index}`}
                                                    value={row.employeeStatus}
                                                    onChange={(e) => creditEMPShandleChange(e, index, 'employeeStatus')}
                                                    sx={{
                                                        "& .MuiOutlinedInput-notchedOutline": {
                                                            borderLeftColor: "red",
                                                            borderLeftWidth: 2,
                                                        },
                                                        "&:hover .MuiOutlinedInput-notchedOutline": {
                                                            borderLeftColor: "black",
                                                        },
                                                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                            borderLeftColor: "none",
                                                        },
                                                    }}
                                                >
                                                    {salutationData?.empwrkStatus?.map((Item) => (
                                                        <MenuItem key={Item.wsCode} value={Item.wsCode}>
                                                            {Item.wSname}
                                                        </MenuItem>
                                                    ))}
                                                </Select>

                                            </FormControl>
                                        </div> */}
                                        <div className="col-sm-3">
                                            <label class="col-sm-6 col-form-label text-end">Employee Status</label>
                                            <select
                                                className="form-control"
                                                name={`employeeStatus-${index}`}
                                                value={row.employeeStatus}
                                                onChange={(e) => creditEMPShandleChange(e, index, 'employeeStatus')}
                                                style={{ borderLeft: "2px solid red" }}
                                            >
                                                <option value="Select">Select</option>
                                                {salutationData?.empwrkStatus?.map((rule) => (
                                                    <option key={rule.wsCode} value={rule.wsCode}>
                                                        {rule.wSname}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>


                                        {/* No. of Leave  */}
                                        <div className="col-sm-3">
                                            <label class="col-sm-6 col-form-label text-end">No. of Leave</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                name={`noOfLeave-${index}`}
                                                value={row.noOfLeave}
                                                style={{ borderLeft: "2px solid red" }}
                                                onChange={(e) => creditEMPShandleChange(e, index, 'noOfLeave')}
                                            />
                                        </div>

                                        {/* Frequency */}
                                        {(configformData.Leavewillbecredited === "QS" && configformData.IfEmployeestatus === "Y") && (<div className="col-sm-3">
                                            <label class="col-sm-6 col-form-label text-end">Frequency</label>
                                            <select
                                                name={`frequency-${index}`}
                                                className="form-control"
                                                value={row.frequency}
                                                style={{ borderLeft: "2px solid red" }}
                                                onChange={(e) => creditEMPShandleChange(e, index, 'frequency')}
                                            >
                                                <option value="Q">Quarterly</option>
                                                <option value="M">Monthly</option>
                                            </select>
                                        </div>)}

                                        {(configformData.Leavewillbecredited === "HS" && configformData.IfEmployeestatus === "Y") && (<div className="col-sm-3">
                                            <label class="col-sm-6 col-form-label text-end">Frequency</label>
                                            <select
                                                name={`frequency-${index}`}
                                                className="form-control"
                                                value={row.frequency}
                                                style={{ borderLeft: "2px solid red" }}
                                                onChange={(e) => creditEMPShandleChange(e, index, 'frequency')}
                                            >
                                                <option value="H">Half Yearly</option>
                                                <option value="M">Monthly</option>
                                            </select>
                                        </div>)}



                                        {/* Remove Row Button (not for the default row) */}
                                        <div className="col-sm-1">
                                            {index !== 0 && (
                                                <IconButton
                                                    color="error"
                                                    style={{ marginTop: '34px' }}
                                                    onClick={() => creditEMPsremoveRow(index)} // your remove function
                                                >
                                                    <RemoveIcon />
                                                </IconButton>
                                            )}
                                        </div>
                                        <div className="col-sm-1">
                                            <IconButton
                                                color="error"
                                                style={{ marginTop: '34px' }}
                                                onClick={creditEMPsAddRow} // your add function
                                            >
                                                <AddIcon />
                                            </IconButton>
                                        </div>
                                    </div>
                                ))}

                                {/* Add Row Button */}

                            </>)}
                            {/* Leave Eligibility Rules */}

                            <div className="row">
                                <div className="col-sm-12">
                                    <h5 style={{ textDecoration: "underline", marginBottom: "20px" }}> Leave Eligibility Rule</h5>
                                    <div class="d-flex align-items-center">

                                        <div class="me-2">
                                            <select
                                                name="LeaveEligibilityRuleddl"
                                                className="form-control"
                                                value={configformData.LeaveEligibilityRuleddl}
                                                onChange={LeaveEligibilityRuleddlhandleChange}
                                            >
                                                <option value="Select">Select</option>
                                                {Eligibilityrule.map((rule) => (
                                                    <option key={rule.VALUE} value={rule.VALUE}>
                                                        {rule.TEXT}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        {(showEligibilityddl !== "RELIGION_FOR_AVAIL_LEAVE" && showEligibilityddl !== "IS_TENURE_LEAVE") && (
                                            <div class="me-2">
                                                <select style={{ width: "165px" }}
                                                    name="LeaveEligibilityRuleddl_1"
                                                    className="form-control"
                                                    value={configformData.LeaveEligibilityRuleddl_1}
                                                    onChange={(e) =>
                                                        setconfigformData({ ...configformData, LeaveEligibilityRuleddl_1: e.target.value })}
                                                >

                                                    {Elddlvalues.map((rule) => (
                                                        <option key={rule.VALUE} value={rule.VALUE}>
                                                            {rule.TEXT}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                        {showEligibilityddl === "IS_TENURE_LEAVE" && (
                                            <div class="me-2">
                                                <input
                                                    type="text"
                                                    name="LeaveEligibilityRuleddl_1val"
                                                    className="form-control"
                                                    value={configformData.LeaveEligibilityRuleddl_1val}
                                                    onChange={(e) =>
                                                        setconfigformData({ ...configformData, LeaveEligibilityRuleddl_1val: e.target.value })
                                                    }
                                                />
                                            </div>
                                        )}
                                        {showEligibilityddl === "EMP_STATUS_FOR_AVAIL_LEAVE" || showEligibilityddl === "RELIGION_FOR_AVAIL_LEAVE" && (
                                            <div class="me-2">
                                                <select
                                                    style={{ width: "165px" }}
                                                    name="LeaveEligibilityRuleddl_1Multi"
                                                    className="form-control"
                                                    value={configformData.LeaveEligibilityRuleddl_1Multi}
                                                    onChange={(e) =>
                                                        setconfigformData({ ...configformData, LeaveEligibilityRuleddl_1Multi: e.target.value })}

                                                // onChange={handleChangeMulti}
                                                //multiple
                                                >
                                                    {Elddlvalues.map((rule) => (
                                                        <option key={rule.VALUE} value={rule.VALUE}>
                                                            {rule.TEXT}
                                                        </option>
                                                    )
                                                    )}
                                                </select>
                                            </div>
                                        )}
                                        {showEligibilityPeriod && (
                                            <>
                                                <div class="me-2">
                                                    <select
                                                        name="LeaveEligibilityRuleddl_2"
                                                        className="form-control"
                                                        value={configformData.LeaveEligibilityRuleddl_2}
                                                        onChange={(e) =>
                                                            setconfigformData({ ...configformData, LeaveEligibilityRuleddl_2: e.target.value })}
                                                    >

                                                        {ElPeriodOpertr.map((rule) => (
                                                            <option key={rule.VALUE} value={rule.VALUE}>
                                                                {rule.TEXT}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div class="me-2">
                                                    <input
                                                        type="text"
                                                        name="LeaveEligibilityRuleval"
                                                        className="form-control"
                                                        value={configformData.LeaveEligibilityRuleVal}
                                                        onChange={(e) =>
                                                            setconfigformData({ ...configformData, LeaveEligibilityRuleVal: e.target.value })}
                                                    />
                                                </div>
                                                <div className="me-2">
                                                    <label>
                                                        <input
                                                            type="checkbox"
                                                            name="IncludeAbsentDays"
                                                            checked={configformData.IncludeAbsentDays}
                                                            onChange={handleCheckboxChange} // Calls handleCheckboxChange for checkbox change
                                                        />
                                                        Include absent days
                                                    </label>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                           
                            
                            <div className="row">
                                <div className="col-sm-12">
                                    <h5 style={{ textDecoration: "underline", marginTop: "20px" }}>  Paid Days Deduction Rule</h5>
                                    <table id="PaidDaysDeductRule">
                                        <thead>
                                            <tr>
                                                <th>Leave range from</th>
                                                <th scope="col">Leave range to</th>
                                                <th scope="col">Salary deduction(%)</th>
                                                <th>
                                                    <i
                                                        className="fas fa-plus add-row-btn"
                                                        onClick={PaidDaysAddRow}
                                                        style={{ cursor: 'pointer', fontSize: '20px', color: 'green' }}
                                                    ></i>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {PaidDaysrows.map((row, index) => (
                                                <tr key={index}>
                                                    <td>
                                                        <input
                                                            type="text"
                                                            value={row.leavefrom}
                                                            className="day-input"
                                                            onChange={(e) => PaidDayshandleChange(e, index, 'leavefrom')}
                                                        />
                                                    </td>
                                                    <td>
                                                        <input
                                                            type="text"
                                                            value={row.leaveTo}
                                                            className="credit-leave-input"
                                                            onChange={(e) => PaidDayshandleChange(e, index, 'leaveTo')}
                                                        />
                                                    </td>
                                                    <td>
                                                        <input
                                                            type="text"
                                                            value={row.SalDeduct}
                                                            className="day-input"
                                                            onChange={(e) => PaidDayshandleChange(e, index, 'SalDeduct')}
                                                        />
                                                    </td>
                                                    <td>
                                                        {index !== 0 && (
                                                            <i
                                                                className="fas fa-minus"
                                                                onClick={() => PaidDaysremoveRow(index)}
                                                                style={{ cursor: 'pointer', fontSize: '20px', color: 'green' }}
                                                            ></i>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </form>
                    )}

                </Modal.Body>
                {leaveconfigcreate && (
                    <Modal.Footer>
                        <Button variant="secondary" className="btn_color" onClick={() => { setleaverulecreate(false); setleaveconfigcreate(false) }}>Cancel</Button>
                        <Button variant="secondary" className="btn_color" onClick={() => handleConfigSave()} >Save</Button>
                    </Modal.Footer>)}
            </Modal>



            <ToastContainer />
            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>
            {showMapModal && (
                <MapAttendanceRule
                    showMapModal={showMapModal}
                    onClickCloseMapModel={handleClickCloseMapModel}
                    selectedPolicyId={policyId}
                    existingApplicableData={mapData}
                    formname="LeaveRule"
                />
            )}

        </>
    );
};
export default LeaveRule;