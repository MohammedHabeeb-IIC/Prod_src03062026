import React, { useEffect, useState } from "react";
import {
    Drawer, IconButton, Divider,
    Checkbox, ListItemText, TextField, Select,
    Autocomplete, MenuItem, FormControl, InputLabel, Button,
    Box, Chip
} from '@mui/material';
import config from "./config";
import { useGlobal } from "./GlobalContext";

import MenuIcon from '@mui/icons-material/Menu';

const FilterMenu = ({ handleFiltersState }) => {
    const [open, setOpen] = useState(false);

    const { globalValue, setGlobalValue } = useGlobal();

    const [employeeSearch, setEmployeeSearch] = useState("");
    const [empSuggestions, setEmpSuggestions] = useState([]);
    const [showEmpSuggestions, setShowEmpSuggestions] = useState(false);
    const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(0);

    const [positionData, setPositionData] = useState([]);
    const [optSubDepartment, setoptSubDepartment] = useState([]);
    const [optSubBranch, setoptSubBranch] = useState([]);
    const [salutationData, setSalutationData] = useState([]);

    const [formBasicData, setFormBasicData] = useState({
        subCompany: [],
        designation: [],
        grade: [],
        department: [],
        branch: [],
        level: [],
        subDepartment: [],
        subBranch: [],
        employetype: [],
        employestatus: [],
    });

    useEffect(() => {
        fetchData();
    }, []);

    const toggleDrawer = () => {
        setOpen(!open);
    };

    const fetchData = async () => {
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getSalutation}`);
            const data = await response.json();
            setSalutationData(data[0]);
            console.log("data", data);


            const empResponse = await fetch(`${config.apiBaseUrl}${config.endpoints.getEmpPosition}`);
            const empData = await empResponse.json();
            setPositionData(empData[0]);
            console.log("empData", empData);

        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const handleChange = (event, newValue, label) => {
        if (label === 'department') {

            setoptSubDepartment([]);
            setFormBasicData({ ...formBasicData, subDepartment: [] });

            newValue.forEach((item) => {
                fetchSubDepartment(item.dCode);
            });
        };

        if (label === 'branch') {
            setoptSubBranch([]);
            setFormBasicData({ ...formBasicData, subBranch: [] });

            console.log(newValue);

            newValue.forEach((item) => {
                fetchSubBranch(item.bCode);
            });
        }

        setFormBasicData((prevData) => ({
            ...prevData,
            [label]: newValue,
        }));
    };

    const fetchSubBranch = async (branchID) => {
        try {
            const subBranchRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getSubBranchData}/${branchID}`);
            const data = await subBranchRes.json();
            setoptSubBranch((prev) => [...prev, ...data]);

        } catch (error) {
            console.error("Error fetching SubBranch:", error);
            setoptSubBranch([]);;
        }
    };

    const fetchSubDepartment = async (deptID) => {
        try {
            const subRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getSubdepartments}/${deptID}`);
            const data = await subRes.json();

            setoptSubDepartment((prev) => [...prev, ...data]);
        } catch (error) {
            console.error("Error fetching SubDept:", error);
            setoptSubDepartment([]);;
        }
    };

    const handleSuggestionSelect = (suggestion) => {
        const empCode = suggestion.name.split(" ~ ")[0].trim();

        const value = employeeSearch || "";
        const endsWithComma = value.trim().endsWith(",");
        let values = value.split(",").map(v => v.trim()).filter(Boolean);

        if (endsWithComma || values.length === 0) {
            values.push(empCode);
        } else {
            values[values.length - 1] = empCode;
        }

        const uniqueList = [...new Set(values)];

        const updatedText = uniqueList.join(", ") + ", ";

        setEmployeeSearch(updatedText);
        setShowEmpSuggestions(false);
        setActiveSuggestionIndex(0);
    };

    const getLastTypedValue = (text) => {
        const parts = text.split(",");
        return parts[parts.length - 1].trim();
    };

    const fetchEmployees = async (inputValue) => {
        if (inputValue.length < 2) return [];
        const keyValue = inputValue;
        const actionUser = globalValue;
        const dirFlag = "D";

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeAutoComplete}/${keyValue}/${actionUser}/${dirFlag}`);
            const data = await response.json();
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Error fetching employees:", error);
            return [];
        }
    };

    const handleEmployeeSearchChange = async (e) => {
        const value = e.target.value;

        setEmployeeSearch(value);

        const lastTerm = getLastTypedValue(value);
        if (lastTerm.length >= 2) {
            const results = await fetchEmployees(lastTerm);
            setEmpSuggestions(results);
            setShowEmpSuggestions(true);
        } else {
            setEmpSuggestions([]);
            setShowEmpSuggestions(false);
        }
    };

    const handleClear = () => {
        setFormBasicData({
            subCompany: [],
            designation: [],
            grade: [],
            department: [],
            branch: [],
            level: [],
            subDepartment: [],
            subBranch: [],
            employetype: [],
            employestatus: [],
        });
        setEmployeeSearch('');

    };

    const handleSearch = (e) => {
        e.preventDefault();
        const cleanedValue = (employeeSearch || '')
            .replace(/\s*,\s*/g, ',')  
            .replace(/,+$/, '')        
            .trim();
        console.log("employeeSearch", cleanedValue);
        handleFiltersState(formBasicData, cleanedValue);
        setOpen(false);
    };

    return (
        <>
            <div>
                {/* Burger Icon */}
                <IconButton
                    edge="start"
                    aria-label="menu"
                    onClick={toggleDrawer}
                    sx={{
                        fontSize: '40px', // Increase size of the burger icon
                        backgroundColor: 'red', // Red background for the icon
                        color: '#fff', // White color for the icon
                        borderRadius: '50%', // Round shape for the background
                        float: 'right',
                        '&:hover': {
                            backgroundColor: 'red'
                        },
                    }}
                >
                    <MenuIcon />
                </IconButton>

                {/* Drawer (Menu) */}
                <Drawer
                    anchor="right"
                    open={open}
                    onClose={toggleDrawer}
                    sx={{
                        width: 400,
                        flexShrink: 0,
                        '& .MuiDrawer-paper': {
                            width: 400,
                            backgroundColor: '#fff', // White background for the drawer
                        },
                    }}
                >
                    <div
                        style={{
                            backgroundColor: '#fff', // White background for the drawer
                            color: '#000', // Black text for the menu items
                            padding: '20px'
                        }}
                    >
                        <form onSubmit={handleSearch}>

                            <div className="colmn">
                                <div className="mb-3" style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Button variant="contained" color="error" type="submit">
                                        Search
                                    </Button>
                                    <Button variant="contained" color="error" onClick={handleClear} >
                                        Clear Filter
                                    </Button>
                                </div>

                                <div style={{ position: "relative", left: '5px', bottom: '5px' }}>
                                    <textarea
                                        className="form-control"
                                        rows="4"
                                        placeholder="Employee Code (Separated by comma)"
                                        value={employeeSearch}
                                        onChange={handleEmployeeSearchChange}
                                        onKeyDown={(e) => {
                                            if (!showEmpSuggestions) return;

                                            if (e.key === "ArrowDown") {
                                                e.preventDefault();
                                                setActiveSuggestionIndex((prev) => (prev + 1) % empSuggestions.length);
                                            } else if (e.key === "ArrowUp") {
                                                e.preventDefault();
                                                setActiveSuggestionIndex((prev) => (prev === 0 ? empSuggestions.length - 1 : prev - 1));
                                            } else if (e.key === "Enter") {
                                                e.preventDefault();
                                                handleSuggestionSelect(empSuggestions[activeSuggestionIndex]);
                                            }
                                        }}
                                    />
                                    {showEmpSuggestions && empSuggestions.length > 0 && (
                                        <ul
                                            className="list-group"
                                            style={{
                                                position: "absolute",
                                                zIndex: 999,
                                                width: "100%",
                                                maxHeight: "150px",
                                                overflowY: "auto",
                                                top: "100%",
                                            }}
                                        >
                                            {empSuggestions.map((emp, index) => (
                                                <li
                                                    key={index}
                                                    className={`list-group-item list-group-item-action ${index === activeSuggestionIndex ? "active" : ""}`}
                                                    onClick={() => handleSuggestionSelect(emp)}
                                                    style={{ cursor: "pointer" }}
                                                >
                                                    {emp.name}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <div style={{ padding: '5px' }}>
                                    <FormControl fullWidth>
                                        <Autocomplete
                                            sx={{ width: 350 }}
                                            options={positionData?.empsubcompany}
                                            multiple
                                            autoHighlight
                                            name="subCompany"
                                            onChange={(e, newValue) => handleChange(e, newValue, 'subCompany')}
                                            value={formBasicData?.subCompany}
                                            getOptionLabel={(option) => option.scname}
                                            renderOption={(props, option) => {
                                                const { key, ...optionProps } = props;
                                                return (
                                                    <Box
                                                        key={key}
                                                        component="li"
                                                        sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                                                        {...optionProps}
                                                    >
                                                        {option.scname}
                                                    </Box>
                                                );
                                            }}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label="Sub Company"
                                                />
                                            )}
                                        />
                                    </FormControl>
                                </div>

                                <div style={{ padding: '5px' }}>
                                    <FormControl fullWidth>
                                        <Autocomplete
                                            sx={{ width: 350 }}
                                            options={positionData?.empdesig}
                                            multiple
                                            autoHighlight
                                            name="designation"
                                            onChange={(e, newValue) => handleChange(e, newValue, 'designation')}
                                            value={formBasicData?.designation}
                                            getOptionLabel={(option) => option.dname}
                                            renderOption={(props, option) => {
                                                const { key, ...optionProps } = props;
                                                return (
                                                    <Box
                                                        key={key}
                                                        component="li"
                                                        sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                                                        {...optionProps}
                                                    >
                                                        {option.dname}
                                                    </Box>
                                                );
                                            }}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label="Designation"
                                                />
                                            )}
                                        />

                                    </FormControl>
                                </div>

                                <div style={{ padding: '5px' }}>
                                    <FormControl fullWidth>
                                        <Autocomplete
                                            sx={{ width: 350 }}
                                            options={positionData?.empdept}
                                            multiple
                                            autoHighlight
                                            name="department"
                                            onChange={(e, newValue) => handleChange(e, newValue, 'department')}
                                            value={formBasicData?.department}
                                            getOptionLabel={(option) => option.dname}
                                            renderOption={(props, option) => {
                                                const { key, ...optionProps } = props;
                                                return (
                                                    <Box
                                                        key={key}
                                                        component="li"
                                                        sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                                                        {...optionProps}
                                                    >
                                                        {option.dname}
                                                    </Box>
                                                );
                                            }}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label="Department"
                                                />
                                            )}
                                        />

                                    </FormControl>
                                </div>

                                <div style={{ padding: '5px' }}>
                                    <FormControl fullWidth>
                                        <Autocomplete
                                            sx={{ width: 350 }}
                                            options={optSubDepartment}
                                            multiple
                                            autoHighlight
                                            name="subDepartment"
                                            onChange={(e, newValue) => handleChange(e, newValue, 'subDepartment')}
                                            value={formBasicData?.subDepartment}
                                            getOptionLabel={(option) => option.deptName}
                                            renderOption={(props, option) => {
                                                const { key, ...optionProps } = props;
                                                return (
                                                    <Box
                                                        key={key}
                                                        component="li"
                                                        sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                                                        {...optionProps}
                                                    >
                                                        {option.deptName}
                                                    </Box>
                                                );
                                            }}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label="Sub Department"
                                                />
                                            )}
                                        />

                                    </FormControl>
                                </div>

                                <div style={{ padding: '5px' }}>
                                    <FormControl fullWidth>
                                        <Autocomplete
                                            sx={{ width: 350 }}
                                            options={positionData?.empgrade}
                                            multiple
                                            autoHighlight
                                            name="grade"
                                            onChange={(e, newValue) => handleChange(e, newValue, 'grade')}
                                            value={formBasicData?.grade}
                                            getOptionLabel={(option) => option.lname}
                                            renderOption={(props, option) => {
                                                const { key, ...optionProps } = props;
                                                return (
                                                    <Box
                                                        key={key}
                                                        component="li"
                                                        sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                                                        {...optionProps}
                                                    >
                                                        {option.lname}
                                                    </Box>
                                                );
                                            }}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label="Grade"
                                                />
                                            )}
                                        />
                                    </FormControl>
                                </div>

                                <div style={{ padding: '5px' }}>
                                    <FormControl fullWidth>
                                        <Autocomplete
                                            sx={{ width: 350 }}
                                            options={positionData?.emplevel}
                                            multiple
                                            autoHighlight
                                            name="level"
                                            onChange={(e, newValue) => handleChange(e, newValue, 'level')}
                                            value={formBasicData?.level}
                                            getOptionLabel={(option) => option.lname}
                                            renderOption={(props, option) => {
                                                const { key, ...optionProps } = props;
                                                return (
                                                    <Box
                                                        key={key}
                                                        component="li"
                                                        sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                                                        {...optionProps}
                                                    >
                                                        {option.lname}
                                                    </Box>
                                                );
                                            }}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label="Level"
                                                />
                                            )}
                                        />
                                    </FormControl>
                                </div>

                                <div style={{ padding: '5px' }}>
                                    <FormControl fullWidth>
                                        <Autocomplete
                                            sx={{ width: 350 }}
                                            options={positionData?.empbranch}
                                            multiple
                                            autoHighlight
                                            name="branch"
                                            onChange={(e, newValue) => handleChange(e, newValue, 'branch')}
                                            value={formBasicData?.branch}
                                            getOptionLabel={(option) => option.bname}
                                            renderOption={(props, option) => {
                                                const { key, ...optionProps } = props;
                                                return (
                                                    <Box
                                                        key={key}
                                                        component="li"
                                                        sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                                                        {...optionProps}
                                                    >
                                                        {option.bname}
                                                    </Box>
                                                );
                                            }}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label="Branch"
                                                />
                                            )}
                                        />
                                    </FormControl>
                                </div>

                                <div style={{ padding: '5px' }}>
                                    <FormControl fullWidth>
                                        <Autocomplete
                                            sx={{ width: 350 }}
                                            options={optSubBranch}
                                            multiple
                                            autoHighlight
                                            name="subBranch"
                                            onChange={(e, newValue) => handleChange(e, newValue, 'subBranch')}
                                            value={formBasicData?.subBranch}
                                            getOptionLabel={(option) => option.bName}
                                            renderOption={(props, option) => {
                                                const { key, ...optionProps } = props;
                                                return (
                                                    <Box
                                                        key={key}
                                                        component="li"
                                                        sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                                                        {...optionProps}
                                                    >
                                                        {option.bName}
                                                    </Box>
                                                );
                                            }}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label="Sub Branch"
                                                />
                                            )}
                                        />
                                    </FormControl>
                                </div>

                                <div style={{ padding: '5px' }}>
                                    <FormControl fullWidth>
                                        <Autocomplete
                                            sx={{ width: 350 }}
                                            options={salutationData?.empwrkStatus}
                                            multiple
                                            autoHighlight
                                            name="employestatus"
                                            onChange={(e, newValue) => handleChange(e, newValue, 'employestatus')}
                                            value={formBasicData?.employestatus}
                                            getOptionLabel={(option) => option.wSname}
                                            renderOption={(props, option) => {
                                                const { key, ...optionProps } = props;
                                                return (
                                                    <Box
                                                        key={key}
                                                        component="li"
                                                        sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                                                        {...optionProps}
                                                    >
                                                        {option.wSname}
                                                    </Box>
                                                );
                                            }}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label="Employee Status"
                                                />
                                            )}
                                        />
                                    </FormControl>
                                </div>

                                <div style={{ padding: '5px' }}>
                                    <FormControl fullWidth>
                                        <Autocomplete
                                            sx={{ width: 350 }}
                                            options={salutationData?.emptype}
                                            multiple
                                            autoHighlight
                                            name="employetype"
                                            onChange={(e, newValue) => handleChange(e, newValue, 'employetype')}
                                            value={formBasicData?.employetype}
                                            getOptionLabel={(option) => option.tname}
                                            renderOption={(props, option) => {
                                                const { key, ...optionProps } = props;
                                                return (
                                                    <Box
                                                        key={key}
                                                        component="li"
                                                        sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                                                        {...optionProps}
                                                    >
                                                        {option.tname}
                                                    </Box>
                                                );
                                            }}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label="Employee Type"
                                                />
                                            )}
                                        />
                                    </FormControl>
                                </div>

                                <div className="mt-3" style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Button variant="contained" color="error" type="submit">
                                        Search
                                    </Button>
                                    <Button variant="contained" color="error" onClick={handleClear}>
                                        Clear Filter
                                    </Button>
                                </div>

                            </div>
                        </form>
                        <Divider />
                    </div>
                </Drawer>
            </div >
        </>
    );
};

export default FilterMenu;
