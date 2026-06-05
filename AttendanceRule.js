import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import DataTable from "react-data-table-component";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import axios from "axios";
import AddNewAttendanceRule from "./AddNewAttendanceRule";
import CreateAttendanceRule from "./CreateAttendanceRule";
import MapAttendanceRule from "./MapAttendanceRule";
import { Button, Modal, } from "react-bootstrap";

const AttendanceRule = () => {

    const { globalValue, setGlobalValue } = useGlobal();
    const [tableData, setTableData] = useState([]);
    const [showAttendanceModal, setShowAttendanceModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showMapModal, setShowMapModal] = useState(false);
    const [mapedUnmapedData, setMapedUnmapedData] = useState();
    const [unMappedActionList, setUnMappedActionList] = useState();
    const [policyId, setPolicyId] = useState();
    const [mapData, setMapData] = useState();
    const [showRuleDelete, setShowRuleDelete] = useState(false);
    const [ruleID, setRuleID] = useState("");
    const [ruleName, setRuleName] = useState("");
    const [edit, setEdit] = useState(false);
    const [editResponse, setEditResponse] = useState();

    useEffect(() => {
        fetchTableData();
    }, []);

    const shiftColumns = [
        {
            name: "Name",
            selector: (row) => row.POLICY_NAME,
            sortable: true, wrap: true, left: true,
        },
        {
            name: "Description",
            selector: (row) => row.POLICY_DESCRIPTION,
            sortable: true,
            wrap: true,
            left: true,
        },
        {
            name: "Organization",
            cell: (row) => (
                <button style={{ border: "none", background: "transparent", color: 'red' }} onClick={(e) => handleClickMap(row)}>
                    <i style={{ transition: "color 0.1s" }} onMouseOver={e => e.currentTarget.style.color = "red"} onMouseOut={e => e.currentTarget.style.color = ""}>
                        Map
                    </i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },
        {
            name: "Policy",
            cell: (row) => (
                <button style={{ border: "none", background: "transparent", color: 'red' }} onClick={() => handleClickCreate(row)}>
                    <i style={{ transition: "color 0.1s" }} onMouseOver={e => e.currentTarget.style.color = "red"} onMouseOut={e => e.currentTarget.style.color = ""}>
                        Create
                    </i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },
        {
            name: "Edit",
            cell: (row) => (
                <button style={{ border: "none", background: "transparent" }} onClick={(e) => handleRowEdit(row)}>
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
                <button style={{ border: "none", background: "transparent" }} onClick={(e) => handleRuleDeleteModal(row)}>
                    <i className="fa fa-trash" style={{ fontSize: "14px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },
    ];

    const fetchTableData = async () => {
        try {
            const pid = 0;
            const ptype = 'ATT';
            const actionuser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetAttendanceRule}/${pid}/${ptype}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();
                setTableData(data);
            }
            else { setTableData([]); }
        } catch (error) {
            toast.error(error);
        }
    };

    const handleClickAddRule = () => {
        setShowAttendanceModal(true);
        setEdit(false);
        setEditResponse({})
    };

    const handleClickMap = async (row) => {
        setMapData([]);
        try {
            const pid = row.PK_ATT_POLICY_ID;
            setPolicyId({ policyId: pid, policyName: row.POLICY_NAME });
            const ACTIONUSER = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadATTENDANCEPOLICYOUSETTING}/${pid}/${ACTIONUSER}`);
            if (response.ok) {
                const data = await response.json();
                setMapData(data);
            } else {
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

    const handleClickCloseModel = () => {
        setShowAttendanceModal(false);
        setEdit(false);
        fetchTableData();
    }

    const handleClickCloseCreateModel = () => {
        setShowCreateModal(false);
        fetchTableData();
    }

    function minutesToHHmm(totalMinutes) {
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }

    const handleClickCreate = async (row) => {
        try {
            const pid = row.PK_ATT_POLICY_ID;
            const ptype = 'ATT';
            const actionuser = globalValue;
            const unMappedShifts = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadAttendenaceMappedUnMappedShifts}/${pid}/${ptype}/${actionuser}`);
            const shiftData = await fetch(`${config.apiBaseUrl}${config.endpoints.GetSHIFTMASTER}/${'0'}/${actionuser}`);
            const [response1, response2] = await Promise.all([unMappedShifts, shiftData]);
            const result1 = await response1.json();
            const result2 = await response2.json();
            if (result1 && result2) {
                const mapedData = {
                    ruleName: result1[0].POLICY_NAME,
                    mappedData: result1[0].SHIFT_MAPPED ? result1[0].SHIFT_MAPPED.split(',').map((item) => item.split('~')[0].trim()) : [],
                    unMappedData: result1[0].SHIFT_NOT_MAPPED ? result1[0].SHIFT_NOT_MAPPED.split(',').map((item) => item.split('~')[0].trim()) : [],
                };
                setMapedUnmapedData(mapedData);
                const unMappdedList = [];
                result2.map((item) => {
                    unMappdedList.push({
                        SHIFT_CODE: item.SHIFT_CODE,
                        SHIFT_START_TIME: item.SHIFT_START_TIME,
                        SHIFT_END_TIME: item.SHIFT_END_TIME,
                        SHIFT_NAME: item.SHIFT_NAME,
                        ruleName: row.POLICY_NAME,
                        SHIFTID: item.SHIFTID,
                        PK_ATT_POLICY_ID: row.PK_ATT_POLICY_ID,
                    })
                });
                setUnMappedActionList(unMappdedList);
                setShowCreateModal(true);
            }
        } catch (error) {
            toast.error(error);
        }
    };

    const handleRuleDeleteModal = (row) => {
        setRuleName("");
        setRuleName(row.POLICY_NAME)
        setRuleID("");
        setShowRuleDelete(true);
        setRuleID(row.PK_ATT_POLICY_ID);
    };

    const handleRowDelete = async (row) => {
        try {
            const flag = 'AT';  // AT
            const actionuser = globalValue;
            const deleteRuleId = ruleID;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.DeleteAttendanceRule}/${flag}/${deleteRuleId}/${actionuser}`, {
                method: "GET",
                headers: { "Content-Type": "application/json" },
            });
            if (response.ok) {
                const results = await response.json();
                toast.success(" Deleted successfully");
                setShowRuleDelete(false);
                fetchTableData();
            }
        } catch (error) {
            console.error("Error:", error);
        }
    }

    const handleRowEdit = async (selectedRow) => {
        if (!selectedRow || !selectedRow.PK_ATT_POLICY_ID) {
            console.error("Invalid row selected:", selectedRow);
            toast.error("Invalid data selected for editing.");
            return;
        }
        setShowAttendanceModal(true);
        const policyid = selectedRow.PK_ATT_POLICY_ID;
        const ptype = 'ATT';  // AT
        const actionuser = globalValue;
        const url = `${config.apiBaseUrl}${config.endpoints.LoadAttendenaceMappedUnMappedShifts}/${policyid}/${ptype}/${actionuser}`;
        const xmlurl = `${config.apiBaseUrl}${config.endpoints.LoadMappedLEAVEDEDMASTER}/${policyid}/${actionuser}`;
        const xmlbenifiturl = `${config.apiBaseUrl}${config.endpoints.LoadMappedEXTRABENIFIT}/${policyid}/${actionuser}`;
        const odxmlurl = `${config.apiBaseUrl}${config.endpoints.LoadMappedODTYPE}/${policyid}`;  //POLICY_ID
        try {
            const response = await axios.get(url);
            const xmlres = await axios.get(xmlurl);
            const xmlbenifitres = await axios.get(xmlbenifiturl);
            const odxmlres = await axios.get(odxmlurl);

            const data = response.data[0];
            const xmlResData = xmlres.data[1].map((item, index) => {
                return {
                    Priority: index + 1, Leave_Type: item.LeaveId.toString(), Ded_Bal: 0
                }
            });

            const xmlBenefitData = xmlbenifitres.data.map((item) => {
                return {
                    Benift_Type: item.Benifitid, OT: item.OTVALUE, OT_NORMAL: Boolean(item.OTAsNormal), COM: item.COValue
                }
            });

            const odXmlData = odxmlres.data.map((item) => {
                return {
                    OD_TYPE: item.OD_TYPE, ALLOW_DAY: item.NO_OF_ALLOW_IN_MONTH, ODMANDATORY: item.LOCATION_MANDATORY
                }
            });

            const resp = {
                //1st
                POLICYNAME: data.POLICY_NAME,
                POLICYDESCRIPTION: data.POLICY_DESCRIPTION,
                POLICYTYPE: data.POLICY_TYPE,
                POLICYID: data.PK_ATT_POLICY_ID,
                ATTENDANCE_CUTOFF_DATE: data.ATTENDANCE_CUTOFF_DATE === '0' ? '0' : '1',
                cutOffDaySetValue: data.ATTENDANCE_CUTOFF_DATE === '0' ? '0' : data.ATTENDANCE_CUTOFF_DATE,
                DIVIDE_FACTOR: data.DIVIDE_FACTOR === '0' ? '0' : '1',
                calculationDaysForSalary: data.DIVIDE_FACTOR === '0' ? '0' : data.DIVIDE_FACTOR,
                ISREVERSAL: data.ISREVERSAL,
                BD_AR_APPLY: data.BD_AR_APPLY,
                BD_OD_APPLY: data.BD_OD_APPLY,
                MAX_AR_COUNT: data.MAX_AR_COUNT,
                GET_WO_BASED_ON: data.GET_WO_BASED_ON,
                WEEKLY_OFF_GAIN_DAYS: data.WEEKLY_OFF_GAIN_DAYS,
                ARREAR_MONTH: data.ARREAR_MONTH,
                AWA_AS_AAA: data.AWA_AS_AAA,
                AHA_AS_AAA: data.AHA_AS_AAA,
                // 2nd
                GRACEDAY: xmlres.data[0][0].GRACEDAYS_COMELATE_GOEARLY,
                ALTERNET_DAY: xmlres.data[0][0].ALTERNET_DAY,
                DEDUCTION_TYPE: xmlres.data[0][0].DEDUCTION_TYPE === 'Leave' ? 'L' : 'A',
                DEDUCTION_VALUE: xmlres.data[0][0].DEDUCTION_VALUE === 'Half Day' ? '0.5' : '1',
                XML: xmlResData,
                // 3rd
                CO_NOTALLOWED_DAY: data.CO_NOTALLOWED_DAY.split(','),
                OT_NOTALLOWED_DAY: data.OT_NOTALLOWED_DAY.split(','),
                XMLBENIFIT: xmlBenefitData,
                AUTO_INITIATE: data.AUTO_INITIATE === 'Y' ? '1' : '0',
                OT_ROUND_ON: data.OT_ROUND_ON,
                FULLCOMPOFFHOURS: minutesToHHmm(data.FULLCOMPOFF_HOURS),
                HALFCOMPOFFHOURS: minutesToHHmm(data.HALFCOMPOFF_HOURS),
                ISEXPIRATION: data.IS_EXPIRATION === 'True' ? '1' : '0',
                NOOFEXPIREDAY: data.IS_EXPIRATION === 'True' ? data.NO_OF_EXPIRE_DAY : '0',
                //4th
                OD_XML: odXmlData,
                //5th 
                ALLOW_SHIFT_ALLOWANCE: data.ALLOW_SHIFT_ALLOWANCE,
                PAYOUT_TYPE: data.PAYOUT_TYPE,
                REQUIRED_PAYOUT_DAYS: data.REQUIRED_PAYOUT_DAYS,
                PAYOUT_RATE: data.PAYOUT_RATE,
                MAX_PAYOUT_DAYS: data.MAX_PAYOUT_DAYS,
            }
            setEdit(true);
            setEditResponse(resp);
        } catch (error) {
            console.error("Error:", error);
        }
    }

    return (
        <>
            <div className="d-flex justify-content-end align-items-center position-relative">
                <a href="#" className="text-danger ms-3" onClick={handleClickAddRule}>
                    Add
                </a>
            </div>

            <DataTable
                columns={shiftColumns}
                data={tableData}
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

            <Modal
                show={showRuleDelete}
                onHide={() => setShowRuleDelete(false)}
            >
                <Modal.Header closeButton>
                    <Modal.Title> Delete</Modal.Title>
                </Modal.Header>
                <Modal.Body style={{ width: "300px" }}>
                    <h6>{ruleName}</h6> <span>Rule will be deleted. Are you sure?</span>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        className="btn_color"
                        onClick={() => setShowRuleDelete(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="secondary"
                        className="btn_color"
                        onClick={handleRowDelete}
                    >
                        Delete
                    </Button>
                </Modal.Footer>
            </Modal>

            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>
            
            {showAttendanceModal && (
                <AddNewAttendanceRule
                    showAttendanceModal={showAttendanceModal}
                    onClickCloseModel={handleClickCloseModel}
                    editResponse={editResponse}
                    editMode={edit}
                />
            )}

            {showCreateModal && (
                <CreateAttendanceRule
                    showCreateModal={showCreateModal}
                    onClickCloseCreateModel={handleClickCloseCreateModel}
                    mapedUnmapedData={mapedUnmapedData} // Just displaying shift name
                    unMappedActionList={unMappedActionList} // when click on unmapped shift name display times
                />
            )}

            {showMapModal && (
                <MapAttendanceRule
                    showMapModal={showMapModal}
                    onClickCloseMapModel={handleClickCloseMapModel}
                    selectedPolicyId={policyId}
                    existingApplicableData={mapData}
                    formname="AttendanceRule"
                />
            )}

        </>

    );
};

export default AttendanceRule;
