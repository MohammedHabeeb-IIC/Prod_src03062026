import React, { useEffect, useState } from "react";
import Form from 'react-bootstrap/Form';
import { useGlobal } from "./GlobalContext";
import Button from 'react-bootstrap/Button';
import { List, ListItemButton, ListItemText, Box } from '@mui/material';
import { Paper, Typography, TextField, FormControlLabel, Checkbox } from '@mui/material';
import config from "./config";
import Select from 'react-select';
import { toast } from "react-toastify";

const AssignRolePage = ({ roleId, roleName, employeeList, onClickCancel, onClickPrevious, child }) => {

    const { globalValue, setGlobalValue } = useGlobal();
    const [searchEmployeeText, setsearchEmployeeText] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState();
    const [implementchangeValue, setImplementChangeValue] = useState('No');
    const [checkBoxdropdownlist, setcheckBoxDropdownList] = useState({});
    const [inputValue, setInputValue] = useState('');
    const [sideBarusersList, setSideBarusersList] = useState([]);
    const [selectedEmployees, setSelectedEmployees] = useState([]);
    const [employeeOUSelections, setEmployeeOUSelections] = useState({});
    const [unsavedChanges, setUnsavedChanges] = useState(false);

    useEffect(() => {
        if (roleId) {
            fetchEmployeeDeptDesigLocGrdBranch();
        }
    }, [roleId]);

    useEffect(() => {
        if (Object.keys(checkBoxdropdownlist).length > 0 && roleId) {
            fetchRoleEmployeelist(roleId);
        }
    }, [checkBoxdropdownlist, roleId]);

    useEffect(() => {
        if (selectedEmployee?.value) {
            fetchEmployeeOUMapping(selectedEmployee.value);
        }
    }, [selectedEmployee]);

    const fetchEmployeeDeptDesigLocGrdBranch = async () => {
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETDeptDesigLocGrdBranch}`, {
                method: "GET",
            });

            if (response.ok) {
                const results = await response.json();
                const dropdownsList = {
                    'Sub Company': results[5],
                    'Department': results[0],
                    'Designation': results[1],
                    'Grade': results[2],
                    'Branch': results[3],
                    'Sub Branch': results[4]
                }
                setcheckBoxDropdownList((prev) => {
                    if (JSON.stringify(prev) !== JSON.stringify(dropdownsList)) {
                        return dropdownsList;
                    }
                    return prev;
                });
            }

        } catch (error) {
            console.error("Error:", error);
        }
    }

    const fetchRoleEmployeelist = async (roleid) => {
        try {
            const actionUser = globalValue;
            if (Object.keys(checkBoxdropdownlist).length === 0) {
                return;
            }

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetROLEEMPLOYEELIST}/${roleid}/${actionUser}`);

            if (response.ok) {
                const data = await response.json();

                const employeeSepatedList = data[0]['Employee'].split(',');
                const removedDuplicate = [...new Set(employeeSepatedList)];
                const splittingIds = removedDuplicate.map((item) => {
                    const [value] = item.split('~');
                    if (value.length > 0) {
                        return { label: item, value }
                    };
                });

                if (splittingIds.length > 0) {
                    setSelectedEmployee(splittingIds.length > 0 ? splittingIds[0] : []);
                    setSideBarusersList(splittingIds.length > 0 ? splittingIds : []);
                }
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };

    const fetchEmployeeOUMapping = async (empCode) => {
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetROLEOUMAPPINGEMPWISE}/${roleId}/${globalValue}/${empCode}`);
            if (response.ok) {
                const data = await response.json();
                if (data[0].EMPLOYEELIST && data[0].EMPLOYEELIST.length > 0) {
                    const employeeListData = data[0]?.EMPLOYEELIST ? data[0]?.EMPLOYEELIST.split(',').map(item => {
                        const [value, label] = item.split('~');
                        return { value: value?.trim(), label: value?.trim() };
                    }) : [];
                    setImplementChangeValue('yes');

                    const array1Map = new Map(employeeList.map(item => [item.value, item]));

                    // Map array2 and either get full info from array1 or create placeholder
                    const filteredArray = employeeListData.map(item2 => {
                        if (array1Map.has(item2.value)) {
                            return array1Map.get(item2.value); // Use full info
                        } else {
                            return { value: item2.value, label: item2.value }; // Placeholder
                        }
                    });
                    setSelectedEmployees(filteredArray);
                } else {
                    setImplementChangeValue('No');

                    const parsed = {
                        'Branch': parseCommaSeparated(data[0]?.BRANCHLIST),
                        'Sub Branch': parseCommaSeparated(data[0]?.SUBBRANCHLIST),
                        'Sub Company': parseCommaSeparated(data[0]?.SUBCOMPANYLIST),
                        'Designation': parseCommaSeparated(data[0]?.DESIGNATIONLIST),
                        'Department': parseCommaSeparated(data[0]?.DEPARTMENTLIST),
                        'Grade': parseCommaSeparated(data[0]?.GRADELIST),
                    };

                    setEmployeeOUSelections(prev => ({
                        ...prev,
                        [empCode]: parsed
                    }));
                }
            }
        } catch (err) {
            console.error("Failed to fetch OU mapping", err);
        }
    };

    const parseCommaSeparated = (str) => {
        if (!str) return [];

        const ids = str.split(',');
        if (!Object.keys(checkBoxdropdownlist).length) {
            return [];
        }

        const dropdown = Object.entries(checkBoxdropdownlist).flatMap(([_, opts]) => opts);
        return ids
            .map(id => dropdown.find(item => item.id === id))
            .filter(Boolean);
    };

    const filteredAssignPageDataTable = sideBarusersList && sideBarusersList.filter(item =>
        Object.values(item).some(value =>
            String(value).toLowerCase().includes(searchEmployeeText.toLowerCase())
        )
    );

    const handleChangeImplementPolicy = (event) => {
        const value = event.target.value;
        setImplementChangeValue(value)
    };

    const handleSave = async () => {
        try {
            if (implementchangeValue === 'No') {
                let payload = {};
                for (const empCode in employeeOUSelections) {
                    const selections = employeeOUSelections[empCode];
                    payload = {
                        ROLEID: roleId,
                        ACTIONUSER: globalValue,
                        EMPCODE: empCode,
                        BRANCHCODExml: (selections['Branch'] || []).map(x => x.id).join(','),
                        SUBBRANCHCODExml: (selections['Sub Branch'] || []).map(x => x.id).join(','),
                        SUBCOMPANYCODExml: (selections['Sub Company'] || []).map(x => x.id).join(','),
                        DESIGNATIONCODExml: (selections['Designation'] || []).map(x => x.id).join(','),
                        DEPARTMENTCODExml: (selections['Department'] || []).map(x => x.id).join(','),
                        GRADECODExml: (selections['Grade'] || []).map(x => x.id).join(','),
                    }
                };

                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertRoleNameEmployeeListOUMapping}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                });

                const result = await response.json();
                if (!response.ok || result?.message?.toLowerCase()?.includes("error")) {
                    toast.error(`Failed to map ${payload.EMPCODE}: ${result?.message}`);
                    return false;
                }
                if (response.ok) {
                    toast.success("OU mapping saved successfully.");
                    setTimeout(() => handleClickCancel(), 1000);
                }
            } else {
                if (!selectedEmployees || selectedEmployees.length === 0) {
                    toast.warning("Please select at least one employee.");
                    return false; //  Prevent saving if no employee selected
                }

                const payload = {
                    ROLEID: roleId,
                    ACTIONUSER: globalValue,
                    EMPLOYEECODExml: selectedEmployees.map(emp => emp.value).join(','),
                    EMPCODE: selectedEmployee.value,
                    BRANCHCODExml: '',
                    SUBBRANCHCODExml: '',
                    SUBCOMPANYCODExml: '',
                    DESIGNATIONCODExml: '',
                    DEPARTMENTCODExml: '',
                    GRADECODExml: ''
                };

                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertRoleNameEmployeeListOUMapping}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                });

                const result = await response.json();
                if (!response.ok || result?.message?.toLowerCase()?.includes("error")) {
                    toast.error(`Failed: ${result?.message}`);
                    return false;
                } else {
                    toast.success("Saved successfully.");
                    setTimeout(() => handleClickCancel(), 1000);
                }
            }

            setUnsavedChanges(false);
            return true;
        } catch (err) {
            console.error("Save error:", err);
            toast.error("Something went wrong while saving.");
            return false;
        }
    };

    const handleEmployeeClick = async (employee) => {
        setSelectedEmployees([]);

        if (unsavedChanges) {
            const userChoice = window.confirm("You have unsaved changes. Do you want to save them?");

            if (userChoice) {
                const saveSuccess = await handleSave();
                if (!saveSuccess) {
                    // If save failed, don’t switch
                    return;
                }
            }
            // If user clicked Cancel in a confirm dialog, this would proceed anyway.
            // If you want 3 options (Save / Discard / Cancel), use a modal instead.
        }

        await fetchEmployeeOUMapping(employee.value.trim());
        setSelectedEmployee(employee);
        setUnsavedChanges(false);
    };

    const handleClickCancel = () => {
        onClickCancel();
    }

    const handleClickPrevious = () => {
        onClickPrevious(true);
    }

    const FilterSection = ({ label, options, selected = [], onSelectionChange }) => {
        const [search, setSearch] = useState('');

        // Calculate "Select All" state based on selected items
        const isAllSelected = options.length > 0 && selected.length === options.length;

        const handleToggle = (option) => {
            const alreadySelected = selected.some(item => item.id === option.id);
            let updatedSelection;

            if (alreadySelected) {
                updatedSelection = selected.filter(item => item.id !== option.id);
            } else {
                updatedSelection = [...selected, option];
            }

            onSelectionChange(updatedSelection);
        };

        const handleSelectAll = (e) => {
            if (e.target.checked) {
                onSelectionChange([...options]); // Select all
            } else {
                onSelectionChange([]); // Unselect all
            }
        };

        const filteredOptions = options.filter((option) =>
            option.name.toLowerCase().includes(search.toLowerCase())
        );

        return (
            <Paper elevation={2} sx={{ m: 2, p: 2, width: 250 }}>
                <Typography variant="subtitle1" gutterBottom>
                    {label}
                </Typography>
                <TextField
                    fullWidth
                    size="small"
                    placeholder={`Search ${label}`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    sx={{ mb: 1 }}
                />
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={isAllSelected}
                            onChange={handleSelectAll}
                        />
                    }
                    label="Select All"
                />
                <Box
                    sx={{
                        maxHeight: 250,
                        overflowY: 'auto',
                        border: '1px solid #ccc',
                        borderRadius: 1,
                        p: 1,
                        mt: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start'
                    }}
                >
                    {filteredOptions.map((option) => (
                        <FormControlLabel
                            key={option.id}
                            control={
                                <Checkbox
                                    checked={selected.some(item => item.id === option.id)}
                                    onChange={() => handleToggle(option)}
                                />
                            }
                            label={option.name}
                        />
                    ))}
                    {filteredOptions.length === 0 && (
                        <Typography variant="body2">No options found.</Typography>
                    )}
                </Box>
            </Paper>
        );
    };

    return (
        (
            <>
                <div>
                    <p>Assign {roleName} OU</p>
                </div>
                <hr />
                <div class="row">
                    <div class="col-md-3 col-sm-12">
                        <Form.Control
                            type="text"
                            placeholder="Search..."
                            value={searchEmployeeText}
                            onChange={(e) => setsearchEmployeeText(e.target.value)}
                            style={{ width: "250px" }}
                        />
                        <hr />
                        <div>
                            <List component="nav" aria-label="secondary mailbox folder">
                                {filteredAssignPageDataTable && filteredAssignPageDataTable.map((item, index) => (
                                    <ListItemButton key={index} selected={selectedEmployee === item} onClick={() => handleEmployeeClick(item)}>
                                        <ListItemText primary={`${item.value} (${item.label.split('|')[0].split('~')[1].trim()})`} />
                                    </ListItemButton>
                                ))}
                                {filteredAssignPageDataTable.length === 0 && (<div>No users found</div>)}
                            </List>
                        </div>
                    </div>
                    <div class="col-md-9 col-sm-12">
                        <div className="d-flex">
                            <p style={{ marginTop: '5px' }}>Do you want to implement policy on employee level ?</p>
                            <div style={{ marginLeft: '40px' }}>
                                <select
                                    className="form-select"
                                    value={implementchangeValue}
                                    onChange={handleChangeImplementPolicy}
                                    aria-label="Default select example"
                                >
                                    <option value="No">No</option>
                                    <option value="yes">Yes</option>
                                </select>
                            </div>
                        </div>
                        <hr />

                        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-start' }}>
                            {implementchangeValue === 'No' ? (
                                <>
                                    {Object.keys(employeeOUSelections).length > 0 && Object.entries(checkBoxdropdownlist).map(([label, options]) => (
                                        <FilterSection
                                            key={label}
                                            label={label}
                                            options={options}
                                            selected={employeeOUSelections[selectedEmployee?.value]?.[label] || []}
                                            onSelectionChange={(newSelection) => {
                                                setEmployeeOUSelections(prev => ({
                                                    ...prev,
                                                    [selectedEmployee.value]: {
                                                        ...prev[selectedEmployee.value],
                                                        [label]: newSelection
                                                    }
                                                }));
                                                setUnsavedChanges(true);
                                            }}
                                        />
                                    ))}
                                </>
                            ) : (
                                <div style={{ width: '500px' }}>
                                    <Select
                                        isMulti
                                        isClearable
                                        options={employeeList}
                                        value={selectedEmployees}
                                        onChange={setSelectedEmployees}
                                        onInputChange={(val) => setInputValue(val)}
                                        inputValue={inputValue}
                                        menuIsOpen={inputValue.length >= 1}
                                        placeholder="Type to search and select..."
                                        noOptionsMessage={() =>
                                            inputValue.length === 0 ? 'Start typing...' : 'No results found'
                                        }
                                    />
                                </div>
                            )}

                        </Box>
                    </div>
                </div>
                <hr />
                <div class="d-flex" style={{ justifyContent: 'space-between' }}>
                    <div>
                        <Button variant="secondary" className="btn_color" onClick={handleClickPrevious}>
                            Previous
                        </Button>
                    </div>
                    <div>
                        <Button variant="secondary" className="" style={{ marginRight: '1.5rem' }} onClick={handleClickCancel}>
                            Close
                        </Button>
                        <Button variant="secondary" className="btn_color" onClick={handleSave}>
                            Save
                        </Button>
                    </div>
                </div>
            </>
        )
    )
};

export default AssignRolePage;