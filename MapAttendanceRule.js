import React, { useEffect, useState } from "react";
import { Button, Box } from '@mui/material';
import Modal from 'react-bootstrap/Modal';
import { useGlobal } from "./GlobalContext";
import axios from "axios";
import config from "./config";
import { toast } from "react-toastify";
import Select from 'react-select';

const MapAttendanceRule = ({ showMapModal, onClickCloseMapModel, selectedPolicyId, existingApplicableData, formname }) => {

    const { globalValue, setGlobalValue } = useGlobal();

    const [applicableToData, setApplicableToData] = useState([]);
    const [applicableSelectAll, setApplicableSelectAll] = useState(false);
    const [branchAndSubBranchSelectAll, setBranchAndSubBranchSelectAll] = useState(false);
    const [applicableSelectedData, setApplicableSelectedData] = useState([]);
    const [branchAndsubBranchData, setBranchAndsubBranchData] = useState([]);
    const [selectedApplicableTo, setSelectedApplicableTo] = useState({ id: '', name: '' });
    const [implementchangeValue, setImplementChangeValue] = useState();
    const [branchType, setBranchType] = useState({ id: '1', name: 'Branch' });
    const [inputValue, setInputValue] = useState('');
    const [emplist, setemplist] = useState([]);
    const [roleemplist, setroleemplist] = useState([]);

    useEffect(() => {
        if (selectedPolicyId && selectedPolicyId.policyId) {
            LoadApplicableTo();
        }
    }, [selectedPolicyId]);

    useEffect(() => {
        if (selectedApplicableTo && selectedApplicableTo.id) {
            LoadWorkFlowApplyDropDowns(selectedApplicableTo.id);
        }
    }, [selectedApplicableTo]);

    useEffect(() => {
        if (existingApplicableData && existingApplicableData.length > 0) {
            const firstApplicable = existingApplicableData[0];
            setSelectedApplicableTo({ id: firstApplicable.ORGANIZATION_PRIORITY_ID, name: firstApplicable.ORGANIZATION_KEY });
            setImplementChangeValue((firstApplicable?.BRANCH_PRIORITY_ID === 0 || firstApplicable?.BRANCH_PRIORITY_ID === "") ? '0' : '1');
            setBranchType({ id: firstApplicable.BRANCH_PRIORITY_ID, name: firstApplicable.BRANCH_KEY });
            LoadBranchOrSubBranchData(firstApplicable.BRANCH_KEY === 'Branch' ? '1' : '2');
            if (firstApplicable.ORGANIZATION_PRIORITY_ID === '5') {
                const emp = firstApplicable.OULISTID.split(',');
                const empList = emp.map((item) => {
                    return { label: item, value: item }
                })
                setroleemplist(empList);
                fetchEmployeelist();
            }
            else {
                LoadWorkFlowApplyDropDowns(firstApplicable.ORGANIZATION_PRIORITY_ID);
            }
        }
    }, [existingApplicableData]);

    const handleClickCloseMapModel = () => {
        setSelectedApplicableTo({ id: '0', name: '' });
        setApplicableSelectAll(false);
        setBranchAndSubBranchSelectAll(false);
        setBranchAndsubBranchData([]);
        setApplicableSelectedData([]);
        onClickCloseMapModel();
    };

    const handleChangeApplicableDropdown = (e) => {
        const select = e.target;
        const selectedOption = select.options[select.selectedIndex];
        setSelectedApplicableTo({ id: select.value, name: selectedOption.text });
        if (select.value === '5') {
            fetchEmployeelist();
        }
    }

    const handleChangeBranchDropdown = (e) => {
        const select = e.target;
        const selectedOption = select.options[select.selectedIndex];
        setBranchType({ id: select.value, name: selectedOption.text });
        LoadBranchOrSubBranchData(select.value);
    }

    const handleChangeImplementPolicy = (event) => {
        const value = event.target.value;
        if (value === '1') {
            setBranchType({ id: value, name: 'Branch' });
            LoadBranchOrSubBranchData(value);
        } else {
            setBranchType({ id: '', name: '' });
        }
        setImplementChangeValue(value);
    };

    const LoadApplicableTo = async () => {
        try {
            const flagid = formname === "Clearance" ? 0 : 1;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadApplicableTo}/${flagid}`);
            if (response.ok) {
                const data = await response.json();
                const sorted = [
                    ...data.filter(item => item.ORGANIZATION_KEY === 'Company'),
                    ...data.filter(item => item.ORGANIZATION_KEY !== 'Company')
                ];
                setApplicableToData(sorted);
                if (existingApplicableData?.length === 0) {
                    setImplementChangeValue('0');
                    setSelectedApplicableTo({ id: sorted[0]?.PK_ORGID || '', name: sorted[0]?.ORGANIZATION_KEY || '' }); // Set initial selectedis CoMpany
                }
            }
        } catch (error) {
            toast.error(error);
        }
    };

    const LoadWorkFlowApplyDropDowns = async (id) => {
        try {
            const applicableid = parseInt(id);
            let response;
            switch (applicableid) {
                case 1:
                    response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadWorkFlowApplyDropDowns}/${applicableid}`);
                    break;
                case 2:
                    response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadWorkFlowApplyDropDowns}/${applicableid}`);
                    break;
                case 3:
                    response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadWorkFlowApplyDropDowns}/${applicableid}`);
                    break;
                case 4:
                    response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadWorkFlowApplyDropDowns}/${applicableid}`);
                    break;
                case 6:
                    response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadWorkFlowApplyDropDowns}/${applicableid}`);
                    break;
                default:
                    console.error('Unknown ID:', applicableid);
                    return;
            }

            if (response.ok) {
                const data = await response.json();
                const mapData = data.map((item) => {
                    return { ...item, checked: false }
                })
                if (existingApplicableData && existingApplicableData.length > 0) {
                    const ids = existingApplicableData[0].OULISTID.split(',');
                    const checkedData = mapData.map((item) => {
                        return {
                            ...item,
                            checked: ids.includes(item.id) ? true : false,
                        };
                    })
                    setApplicableSelectedData(checkedData);
                } else {
                    setApplicableSelectedData(mapData); // Set the data for checkboxes
                }
            }

        } catch (error) {
            toast.error(error);
        }
    };

    const fetchEmployeelist = async () => {
        setemplist([]);
        try {
            const actionUser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetemployeeslistAssignRole}/${actionUser}`);
            if (response.ok) {
                const data = await response.json();
                const formattedOptions1 = data.map(opt => ({
                    value: opt.ID,
                    label: opt.EMPNAME
                }));
                setemplist(formattedOptions1);
            } else {
                setemplist([]);
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };

    const handleChangeEmp = (selected) => {
        const newList = [];
        selected.map((emp) => {
            const exists = newList.some((e) => e.value === emp.value);
            if (!exists) {
                newList.push(emp);
            }
        });
        const filterItems = roleemplist.filter((item) => !newList.includes(item));
        setroleemplist(newList);
    };

    const LoadBranchOrSubBranchData = async (id) => {
        try {
            const branchOrSubBranchId = id === '1' ? 10 : 20;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadWorkFlowApplyDropDowns}/${branchOrSubBranchId}`);
            if (response.ok) {
                const data = await response.json();
                const fillterdata = data.filter(item => item.id !== null && item.id !== ''); //filter Null value
                const mapData = fillterdata.map((item) => {
                    return { ...item, checked: false }
                })
                if (existingApplicableData && existingApplicableData.length > 0) {
                    const ids = existingApplicableData[0].BRANCHLIST.split(',');
                    const checkedData = mapData.map((item) => {
                        return {
                            ...item,
                            checked: ids.includes(item.id) ? true : false,
                        };
                    })
                    setBranchAndsubBranchData(checkedData);
                } else {
                    setBranchAndsubBranchData(mapData); // Set the data for checkboxes
                }
            }
        } catch (error) {
            toast.error(error);
        }
    };

    const handleChangeApplicableCheckbox = (id) => (e) => {
        const newItems = applicableSelectedData.map((item) =>
            item.id === id ? { ...item, checked: e.target.checked } : item
        );
        if (newItems.every((item) => item.checked)) {
            setApplicableSelectAll(true);
        } else {
            setApplicableSelectAll(false);
        }
        setApplicableSelectedData(newItems);
    }

    const handleChangeBranchAndSubBranchCheckbox = (id) => (e) => {
        const newItems = branchAndsubBranchData.map((item) =>
            item.id === id ? { ...item, checked: e.target.checked } : item
        );
        if (newItems.every((item) => item.checked)) {
            setBranchAndSubBranchSelectAll(true);
        } else {
            setBranchAndSubBranchSelectAll(false);
        }
        setBranchAndsubBranchData(newItems);
    }

    const handleSelectAll = (e) => {
        const checked = e.target.checked;
        const newItems = applicableSelectedData.map((item) => ({
            ...item,
            checked: checked,
        }));
        setApplicableSelectedData(newItems);
        setApplicableSelectAll(checked);
    };

    const handleSelectAllBranchAndSubBranch = (e) => {
        const checked = e.target.checked;
        const newItems = branchAndsubBranchData.map((item) => ({
            ...item,
            checked: checked,
        }));
        setBranchAndsubBranchData(newItems);
        setBranchAndSubBranchSelectAll(checked);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const ouListIds = applicableSelectedData.filter((item) => item.checked).map((x) => x.id);
        const branchAndSubBranachIds = branchAndsubBranchData.filter((item) => item.checked).map((x) => x.id);

        const employeeIds = [];
        const cleanedArray = roleemplist.filter(item => item != null); // filters out both null and undefined

        cleanedArray.length > 0 && roleemplist.map((item) => {
            employeeIds.push(item.value.trim())
        });

        let apiname = "";
        if (formname === "Clearance") { apiname = "InsertClearanceOUSetting"; } else { apiname = "InsertATTENDANCEPOLICYOUSETTING"; }

        try {

            const reqData = {
                POLICYID: selectedPolicyId.policyId,
                ORGANIZATION_PRIORITY_ID: selectedApplicableTo.id,
                BRANCH_PRIORITY_ID: implementchangeValue === 0 ? '0' : branchType.id,
                OULISTIDxml: selectedApplicableTo.id === '5' ? employeeIds.toString() : ouListIds.toString(),
                BRANCHLISTxml: branchAndSubBranachIds.toString(),
                ACTIONUSER: globalValue,
            }
            const url = `${config.apiBaseUrl}${config.endpoints[apiname]}`;
            const response = await axios.post(url, reqData);
            toast.success("Record Saved Successfully");
            onClickCloseMapModel();

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while saving.");
        }
    };

    return (
        <Modal
            size="lg"
            show={showMapModal}
            onHide={() => handleClickCloseMapModel()}
        >
            <form onSubmit={handleSubmit}>
                <Modal.Header closeButton>
                    <Modal.Title> Attendance Policy Applicable to</Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <div className="row">
                        <div className="row mb-2 col-sm-4">
                            <h6>Name</h6>
                        </div>
                        <div className="row mb-2 col-sm-8">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Selected rule name"
                                value={selectedPolicyId && selectedPolicyId.policyName}
                                style={{ background: "gainsboro" }}
                                readOnly
                            />
                        </div>
                        <hr />

                        <div className="row mb-2 col-sm-4">
                            <h6>Applicable To</h6>
                        </div>
                        <div className="row mb-2 col-sm-8">
                            <select value={selectedApplicableTo.id} onChange={(e) => handleChangeApplicableDropdown(e)}>
                                {applicableToData.map(({ PK_ORGID, ORGANIZATION_KEY }) => (
                                    <option key={PK_ORGID} value={PK_ORGID}>
                                        {ORGANIZATION_KEY}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <hr />

                        {/* Dynamically render checkbox data */}
                        <div className="row mb-2 col-sm-4">
                            <h6>{selectedApplicableTo.name}</h6>
                        </div>
                        <div className="row mb-2 col-sm-8">
                            {
                                // Employee Search Box 
                                selectedApplicableTo.id === '5' ? (
                                    <div style={{ height: '70px' }}>
                                        {/* <label className="form-label">Select Employees</label> */}
                                        <Select
                                            isMulti
                                            isClearable
                                            options={emplist}
                                            value={roleemplist}
                                            onChange={handleChangeEmp}
                                            onInputChange={(val) => setInputValue(val)}
                                            inputValue={inputValue}
                                            menuIsOpen={inputValue.length >= 1}
                                            placeholder="Type to search and select..."
                                            noOptionsMessage={() => inputValue.length === 0 ? 'Start typing...' : 'No results found'}
                                        />
                                    </div>
                                ) : (
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            maxHeight: '200px',
                                            overflowY: 'auto',
                                            padding: '10px',
                                        }}
                                    >
                                        {applicableSelectedData.length > 0 ? (
                                            <div>
                                                <label>
                                                    <input
                                                        type="checkbox"
                                                        checked={applicableSelectAll}
                                                        onChange={(e) => handleSelectAll(e)}
                                                    />{" "}
                                                    <strong>Select All</strong>
                                                </label>
                                                {applicableSelectedData.map((option, index) => (
                                                    <div key={option.id} style={{ marginBottom: '8px' }}>
                                                        <label>
                                                            <input
                                                                type="checkbox"
                                                                checked={option.checked}
                                                                onChange={handleChangeApplicableCheckbox(option.id)}
                                                            />{" "}
                                                            {option.name}
                                                        </label>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p>No options available</p>
                                        )}
                                    </Box>
                                )
                            }

                        </div>
                        <hr />

                        <div className="row mb-2 col-sm-4">
                            <h6>Do You Want to Set Policy at Branch or Sub Branch?</h6>
                        </div>
                        <div className="row mb-2 col-sm-8">
                            <select
                                className="form-select"
                                name="Applicable_T0"
                                value={implementchangeValue}
                                onChange={handleChangeImplementPolicy}
                            >
                                <option value="0">No</option>
                                <option value="1">Yes</option>
                            </select>
                        </div>
                        <hr />

                        {implementchangeValue === '1' && (
                            <div>
                                <div className="row">
                                    <div className="row mb-2 col-sm-4">
                                        <h6>Branch</h6>
                                    </div>
                                    <div className="row mb-2 col-sm-8">
                                        <select
                                            className="form-select"
                                            name="BranchType"
                                            value={branchType.id}
                                            onChange={(e) => handleChangeBranchDropdown(e)}
                                        >
                                            <option value="1">Branch</option>
                                            <option value="2">Sub Branch</option>
                                        </select>
                                    </div>
                                </div>
                                <hr />

                                <div className="row">
                                    <div className="row mb-2 col-sm-4">
                                        <h6>{branchType.name}</h6>
                                    </div>
                                    <div className="row mb-2 col-sm-8">
                                        <Box sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            maxHeight: '200px',
                                            overflowY: 'auto',
                                            padding: '10px',
                                        }}>
                                            {branchAndsubBranchData.length > 0 ? (
                                                <div>
                                                    <label>
                                                        <input
                                                            type="checkbox"
                                                            checked={branchAndSubBranchSelectAll}
                                                            onChange={(e) => handleSelectAllBranchAndSubBranch(e)}
                                                        />{" "}
                                                        <strong>Select All</strong>
                                                    </label>
                                                    {branchAndsubBranchData.map((option, index) => (
                                                        <div key={option.id} style={{ marginBottom: '8px' }}>
                                                            <label>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={option.checked}
                                                                    onChange={handleChangeBranchAndSubBranchCheckbox(option.id)}
                                                                />{" "}
                                                                {option.name}
                                                            </label>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p>No options available</p>
                                            )}
                                        </Box>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" className="btn_color" onClick={() => handleClickCloseMapModel()}>Cancel</Button>
                    <Button variant="secondary" className="btn_color" type="submit" style={{ marginLeft: '5px' }}>Save</Button>
                </Modal.Footer>
            </form>
        </Modal >
    );
};

export default MapAttendanceRule;
