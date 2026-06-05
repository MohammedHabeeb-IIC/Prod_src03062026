import React, { useState, useEffect } from "react";
import { Card, CardContent, Typography, LinearProgress, Box, Grid, Avatar, Accordion, AccordionSummary, AccordionDetails, TextField, Select, Autocomplete, MenuItem, FormControl, InputLabel, Button, IconButton, Switch, FormControlLabel } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useGlobal } from "../GlobalContext";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import config from "../config";


const DeductorInformation = () => {
    const { globalValue, setGlobalValue } = useGlobal();

    const [expanded, setExpanded] = useState([
        "panel1",
        "panel2",
        "panel3",
        "panel4"
    ]);
    const [incomeStateData, setIncomeStateData] = useState([]);
    const [incomeCityData, setIncomeCityData] = useState([]);

    const [respStateData, setRespStateData] = useState([]);
    const [respCityData, setRespCityData] = useState([]);

    const [itGroupOwner, setItGroupOwner] = useState("");
    const [empSuggestions, setEmpSuggestions] = useState([]);
    const [showEmpSuggestions, setShowEmpSuggestions] = useState(false);
    const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(0);
    const [positionData, setPositionData] = useState([]);


    const [formData, setFormData] = useState({
        // Income Tax Deductor Details
        itName: "",
        itBranch: "",
        itFlatNo: "",
        itBuildingName: "",
        itStreet: "",
        itArea: "",
        itState: "",
        itCity: "",
        itPinCode: "",
        itAddressChange: "",
        itStdCode: "",
        itFax: "",
        itTelephone: "",
        itEmail: "",
        itTransferDeductor: "",
        itGroupOwner: "",

        // Responsible Person Details
        rpName: "",
        rpDesignation: "",
        rpFatherName: "",
        rpGender: "",
        rpFlatNo: "",
        rpBuildingName: "",
        rpStreet: "",
        rpArea: "",
        rpState: "",
        rpCity: "",
        rpPinCode: "",
        rpAddressChange: "",
        rpStdCode: "",
        rpTelephone: "",
        rpFax: "",
        rpMobileNo: "",
        rpPanNumber: "",
        rpEmail: "",

        // Corporate Income Tax Details
        corpCity: "",
        corpPin: "",
        corpAddress: "",

        // Others Details
        finYearFrom: "",
        finYearTo: "",
        assYearFrom: "",
        assYearTo: "",
        otherPan: "",
        tanNumber: "",
        existingTds: "",
        returnType: "",
        otherStatus: "",
        approvedOfficer: "",
        officerCode: "",
        tdsRange: "",
        deductionFor: "",
        gstNumber: "",
    });

    useEffect(() => {
        fetchStates(91, "income");
        fetchStates(91, "responsible");
        fetchEmployees();
        fetchData();
    }, []);

    const fetchStates = async (countryID, type) => {
        try {
            const res = await fetch(
                `${config.apiBaseUrl}${config.endpoints.getStateData}/${countryID}`
            );

            const data = await res.json();

            if (type === "income") {
                setIncomeStateData(data);
            } else if (type === "responsible") {
                setRespStateData(data);
            }
        } catch (error) {
            console.error("Error fetching states:", error);
        }
    };

    const fetchCities = async (stateID, type) => {
        try {
            const res = await fetch(
                `${config.apiBaseUrl}${config.endpoints.getCityData}/${stateID}`
            );

            const data = await res.json();

            if (type === "income") {
                setIncomeCityData(data);
            } else if (type === "responsible") {
                setRespCityData(data);
            }
        } catch (error) {
            console.error("Error fetching cities:", error);
        }
    };

    const fetchEmployees = async (inputValue = "") => {

        const searchValue = inputValue?.trim() || "";

        if (searchValue.length < 2) return [];

        const keyValue = searchValue;
        const actionUser = globalValue || "";
        const dirFlag = "D";

        try {
            const response = await fetch(
                `${config.apiBaseUrl}${config.endpoints.GetEmployeeAutoComplete}/${keyValue}/${actionUser}/${dirFlag}`
            );

            const data = await response.json();

            return Array.isArray(data) ? data : [];

        } catch (error) {
            console.error("Error fetching employees:", error);
            return [];
        }
    };

    const fetchData = async () => {
        try {
            const empResponse = await fetch(`${config.apiBaseUrl}${config.endpoints.getEmpPosition}`);
            const empData = await empResponse.json();
            setPositionData(empData[0]);

        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const handlePanelChange = (panel) => (event, isExpanded) => {
        setExpanded((prevExpanded) => {
            if (isExpanded) {
                return [...prevExpanded, panel];
            } else {
                return prevExpanded.filter((item) => item !== panel);
            }
        });
    };
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        /* Income Tax Deductor */
        if (name === "itState") {
            setFormData((prev) => ({
                ...prev,
                itState: value,
                itCity: ""
            }));

            fetchCities(value, "income");
        }

        /* Responsible Person */
        if (name === "rpState") {
            setFormData((prev) => ({
                ...prev,
                rpState: value,
                rpCity: ""
            }));

            fetchCities(value, "responsible");
        }
    };

    const getLastTypedValue = (value) => {
        const parts = value.split(",");
        return parts[parts.length - 1].trim();
    };
    const handleItGroupOwnerChange = async (e) => {
        const value = e.target.value;

        setItGroupOwner(value);

        setFormData((prev) => ({
            ...prev,
            itGroupOwner: value
        }));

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

    const handleSuggestionSelect = (emp) => {


        const fullText = emp.name || "";

        const empCode = fullText.split("~")[0].trim();

        const values = itGroupOwner.split(",");

        values[values.length - 1] = ` ${empCode}`;

        const updated = values.join(",").trimStart();

        setItGroupOwner(updated + ", ");

        setFormData((prev) => ({
            ...prev,
            itGroupOwner: updated + ", "
        }));

        setShowEmpSuggestions(false);
    };


    const isValidEmail = (email) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const isValidPAN = (pan) =>
        /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test((pan || "").toUpperCase());

    const handleSaveTaxDeductor = async () => {

        // Deductor Details
        if (!formData.itName.trim())
            return toast.warn("Please enter Name of Deductor");

        if (!formData.itBranch.trim())
            return toast.warn("Please enter Branch of Deductor");

        if (!formData.itFlatNo.trim())
            return toast.warn("Please enter Flat/Door/Block no. of Deductor");

        if (!formData.itState)
            return toast.warn("Please select State of Deductor");

        if (!formData.itCity)
            return toast.warn("Please select City of Deductor");

        if (!formData.itPinCode.trim())
            return toast.warn("Please enter Pin code of Deductor");

        if (!formData.itAddressChange)
            return toast.warn("Please select Address Change of Deductor");

        if (!formData.itTransferDeductor)
            return toast.warn("Please select Transfer Deductor Details option");

        if (!formData.itEmail.trim())
            return toast.warn("Please enter Email Id of Deductor");

        if (!isValidEmail(formData.itEmail))
            return toast.warn("Please enter valid Email Id of Deductor");


        // Responsible Person
        if (!formData.rpName.trim())
            return toast.warn("Please enter Name of Person Details");

        if (!formData.rpDesignation)
            return toast.warn("Please select Designation of Person Details");

        if (!formData.rpFatherName.trim())
            return toast.warn("Please enter Father's Name of Person Details");

        if (!formData.rpGender)
            return toast.warn("Please select Gender of Person Details");

        if (!formData.rpFlatNo.trim())
            return toast.warn("Please enter Flat/Door/Block no. of Person Details");

        if (!formData.rpState)
            return toast.warn("Please select State of Person Details");

        if (!formData.rpCity)
            return toast.warn("Please select City of Person Details");

        if (!formData.rpPinCode.trim())
            return toast.warn("Please enter Pin code of Person Details");

        if (!formData.rpAddressChange)
            return toast.warn("Please select Address Change of Person Details");

        if (formData.rpEmail && !isValidEmail(formData.rpEmail))
            return toast.warn("Please enter valid Email Id of Person Details");


        // Others Details
        if (!formData.finYearFrom)
            return toast.warn("Please select Financial Year From");

        if (!formData.finYearTo)
            return toast.warn("Please select Financial Year To");

        if (!formData.assYearFrom)
            return toast.warn("Please select Assessment Year From");

        if (!formData.assYearTo)
            return toast.warn("Please select Assessment Year To");

        if (!formData.deductionFor)
            return toast.warn("Please select Deduction For");

        if (!formData.rpPanNumber)
            return toast.warn("Please enter PAN no in Personal Details");

        if (!isValidPAN(formData.rpPanNumber))
            return toast.warn("Please enter valid PAN no in Personal Details");

        if (!formData.otherPan)
            return toast.warn("Please enter PAN no in Others Details");

        if (!isValidPAN(formData.otherPan))
            return toast.warn("Please enter valid PAN no in Others Details");

        if (!formData.tanNumber)
            return toast.warn("Please enter TAN no");

        if (!formData.existingTds)
            return toast.warn("Please select Existing TDS Assessee");

        if (!formData.returnType)
            return toast.warn("Please select Return Type");

        if (!formData.otherStatus)
            return toast.warn("Please select Status");

        if (!formData.approvedOfficer)
            return toast.warn("Please select Approved Officer option");

        if (!formData.officerCode.trim())
            return toast.warn("Please enter Assessing Officer Code");


        const payload = {
            Name_DD: formData.itName,
            Branch_DD: formData.itBranch,
            Flt_No_DD: formData.itFlatNo,
            Name_Of_building_DD: formData.itBuildingName,
            Street_DD: formData.itStreet,
            Area_DD: formData.itArea,
            Fk_State_code_DD: formData.itState,
            Fk_City_code_DD: formData.itCity,
            PinCode_DD: formData.itPinCode,
            ChngAddress_DD: formData.itAddressChange,
            PHNo_DD: formData.itTelephone,
            Std_Code_DD: formData.itStdCode,
            Fx_No_DD: formData.itFax,
            Email_DD: formData.itEmail,

            Sex_RP: formData.rpGender,
            Name_RP: formData.rpName,
            Desig_RP: formData.rpDesignation,
            FatherName_RP: formData.rpFatherName,
            Flat_No_RP: formData.rpFlatNo,
            Name_Of_building_RP: formData.rpBuildingName,
            Street_RP: formData.rpStreet,
            Area_RP: formData.rpArea,
            Fk_City_code_RP: formData.rpCity,
            Fk_State_code_RP: formData.rpState,
            PinCode_RP: formData.rpPinCode,
            ChngAddress_RP: formData.rpAddressChange,
            PHNo_RP: formData.rpTelephone,
            Std_Code_RP: formData.rpStdCode,
            MobileNo_Rp: formData.rpMobileNo,
            Fx_No_RP: formData.rpFax,
            Email_RP: formData.rpEmail,

            Pan: formData.otherPan,
            ExistingTdAccess: formData.existingTds,
            FinancialYear_Str: formData.finYearFrom,
            FinancialYear_end: formData.finYearTo,
            Tan: formData.tanNumber,
            RetunrType: formData.returnType,
            AsstYear_Str: formData.assYearFrom,
            AsstYear_End: formData.assYearTo,
            AccessingOfApprov: formData.approvedOfficer,
            AccessingOfApprovOffCode: formData.officerCode,
            Status: formData.otherStatus,
            TaxDeducetdFrom: formData.deductionFor,

            Fk_CostCenter_Code: "",
            TDS_Range: formData.tdsRange,
            CIT_Add: formData.corpAddress,
            City_Des: formData.corpCity,
            PIN_CIT: formData.corpPin,

            PAN_RP: formData.rpPanNumber,
            GSTNumber: formData.gstNumber,
            ActionUser: globalValue,
            OwnerList: formData.itGroupOwner
        };


        try {
            const response = await axios.post(
                `${config.apiBaseUrl}${config.endpoints.SaveTaxDeductorSetup}`,
                payload
            );

            toast.success("Saved Successfully");
            console.log(response.data);

        } catch (error) {
            toast.error("Failed to save data");
            console.error(error);
        }
    };

    return (<>

        {/* Income Tax Deductor Details */}

        <Accordion
            expanded={expanded.includes("panel1")}
            onChange={handlePanelChange("panel1")}
        >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>
                    <span style={{ fontSize: "18px", fontWeight: 500 }}>
                        Income Tax Deductor Details
                    </span>
                </Typography>
            </AccordionSummary>

            <AccordionDetails>

                <div className="container-fluid">

                    {/* Row 1 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">Name</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="itName"
                                value={formData.itName}
                                onChange={handleChange}
                                sx={{
                                    '& .MuiOutlinedInput-root fieldset': {
                                        borderLeft: '2px solid red'
                                    }
                                }}
                            />
                        </div>

                        <div className="col-2">Branch</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="itBranch"
                                value={formData.itBranch}
                                onChange={handleChange}
                                sx={{
                                    '& .MuiOutlinedInput-root fieldset': {
                                        borderLeft: '2px solid red'
                                    }
                                }}
                            />
                        </div>

                    </div>

                    {/* Row 2 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">Flat / Door / Block No</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="itFlatNo"
                                value={formData.itFlatNo}
                                onChange={handleChange}
                                sx={{
                                    '& .MuiOutlinedInput-root fieldset': {
                                        borderLeft: '2px solid red'
                                    }
                                }}
                            />
                        </div>

                        <div className="col-2">Name of Building</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="itBuildingName"
                                value={formData.itBuildingName}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    {/* Row 3 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">Street / Road Name</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="itStreet"
                                value={formData.itStreet}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-2">Area</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="itArea"
                                value={formData.itArea}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    {/* Row 4 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">State</div>
                        <div className="col-4">
                            <FormControl fullWidth size="small">
                                <Select
                                    name="itState"
                                    value={formData.itState}
                                    onChange={handleChange}
                                    displayEmpty
                                    sx={{ "& fieldset": { borderLeft: "2px solid red" } }}
                                >
                                    <MenuItem value="">Select</MenuItem>

                                    {incomeStateData.map((item) => (
                                        <MenuItem
                                            key={item.stateid}
                                            value={item.stateid}
                                        >
                                            {item.stateName}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>

                        <div className="col-2">City</div>
                        <div className="col-4">
                            <FormControl fullWidth size="small">
                                <Select
                                    name="itCity"
                                    value={formData.itCity}
                                    onChange={handleChange}
                                    displayEmpty
                                    disabled={!formData.itState}
                                    sx={{ "& fieldset": { borderLeft: "2px solid red" } }}
                                >
                                    <MenuItem value="">Select</MenuItem>

                                    {incomeCityData.map((item) => (
                                        <MenuItem
                                            key={item.cityid}
                                            value={item.cityid}
                                        >
                                            {item.cityname}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>

                    </div>

                    {/* Row 5 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">Pin Code</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="itPinCode"
                                value={formData.itPinCode}
                                onChange={handleChange}
                                sx={{
                                    '& .MuiOutlinedInput-root fieldset': {
                                        borderLeft: '2px solid red'
                                    }
                                }}
                            />
                        </div>

                        <div className="col-2">Address Change</div>
                        <div className="col-4">
                            <FormControl fullWidth size="small">
                                <Select
                                    name="itAddressChange"
                                    value={formData.itAddressChange}
                                    onChange={handleChange}
                                    displayEmpty
                                    sx={{
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderLeft: '2px solid red'
                                        }
                                    }}
                                >
                                    <MenuItem value="">Select</MenuItem>
                                    <MenuItem value="Y">Yes</MenuItem>
                                    <MenuItem value="N">No</MenuItem>
                                </Select>
                            </FormControl>
                        </div>

                    </div>

                    {/* Row 6 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">STD Code</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="itStdCode"
                                value={formData.itStdCode}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-2">Fax</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="itFax"
                                value={formData.itFax}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    {/* Row 7 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">Telephone</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="itTelephone"
                                value={formData.itTelephone}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-2">E-Mail</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="itEmail"
                                value={formData.itEmail}
                                onChange={handleChange}
                                sx={{
                                    '& .MuiOutlinedInput-root fieldset': {
                                        borderLeft: '2px solid red'
                                    }
                                }}
                            />
                        </div>

                    </div>

                    {/* Row 8 */}
                    <div className="row border-top py-3">

                        <div className="col-2">
                            Transfer Deductor Details To Responsible Person Details
                        </div>

                        <div className="col-4">
                            <FormControl fullWidth size="small">
                                <Select
                                    name="itTransferDeductor"
                                    value={formData.itTransferDeductor}
                                    onChange={handleChange}
                                    displayEmpty
                                    sx={{
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderLeft: '2px solid red'
                                        }
                                    }}
                                >
                                    <MenuItem value="">Select</MenuItem>
                                    <MenuItem value="Y">Yes</MenuItem>
                                    <MenuItem value="N">No</MenuItem>
                                </Select>
                            </FormControl>
                        </div>

                        <div className="col-2">Group Owner</div>

                        <div className="col-4 position-relative">
                            <textarea
                                className="form-control"
                                rows="4"
                                name="itGroupOwner"
                                placeholder="Employee Code (Separated by comma)"
                                value={itGroupOwner}
                                onChange={handleItGroupOwnerChange}
                                onKeyDown={(e) => {
                                    if (!showEmpSuggestions) return;

                                    if (e.key === "ArrowDown") {
                                        e.preventDefault();
                                        setActiveSuggestionIndex((prev) =>
                                            (prev + 1) % empSuggestions.length
                                        );
                                    }

                                    else if (e.key === "ArrowUp") {
                                        e.preventDefault();
                                        setActiveSuggestionIndex((prev) =>
                                            prev === 0
                                                ? empSuggestions.length - 1
                                                : prev - 1
                                        );
                                    }

                                    else if (e.key === "Enter") {
                                        e.preventDefault();

                                        handleSuggestionSelect(
                                            empSuggestions[activeSuggestionIndex]
                                        );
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
                                        left: 0
                                    }}
                                >
                                    {empSuggestions.map((emp, index) => (
                                        <li
                                            key={index}
                                            className={`list-group-item list-group-item-action ${index === activeSuggestionIndex
                                                ? "active"
                                                : ""
                                                }`}
                                            style={{ cursor: "pointer" }}
                                            onClick={() =>
                                                handleSuggestionSelect(emp)
                                            }
                                        >
                                            {emp.name}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                    </div>

                </div>

            </AccordionDetails>
        </Accordion>

        {/* Responsible Person Details */}

        <Accordion
            expanded={expanded.includes("panel2")}
            onChange={handlePanelChange("panel2")}
        >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>
                    <span style={{ fontSize: "18px", fontWeight: 500 }}>
                        Responsible Person Details
                    </span>
                </Typography>
            </AccordionSummary>

            <AccordionDetails>

                <div className="container-fluid">

                    {/* Row 1 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">Name</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="rpName"
                                value={formData.rpName}
                                onChange={handleChange}
                                sx={{
                                    '& .MuiOutlinedInput-root fieldset': {
                                        borderLeft: '2px solid red'
                                    }
                                }}
                            />
                        </div>

                        <div className="col-2">Designation</div>
                        <div className="col-4">
                            <FormControl fullWidth>
                                <Select
                                    name="rpDesignation"
                                    value={formData.rpDesignation}
                                    onChange={handleChange}
                                    size="small"
                                    required
                                    sx={{
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderLeft: '2px solid red'
                                        }
                                    }}
                                >
                                    {positionData?.empdesig?.map((Item) => (
                                        <MenuItem key={Item.dCode} value={Item.dCode}>
                                            {Item.dname}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>

                    </div>

                    {/* Row 2 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">Father's Name</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="rpFatherName"
                                value={formData.rpFatherName}
                                onChange={handleChange}
                                sx={{
                                    '& .MuiOutlinedInput-root fieldset': {
                                        borderLeft: '2px solid red'
                                    }
                                }}
                            />
                        </div>

                        <div className="col-2">Gender</div>
                        <div className="col-4">
                            <FormControl fullWidth size="small">
                                <Select
                                    name="rpGender"
                                    value={formData.rpGender}
                                    onChange={handleChange}
                                    displayEmpty
                                    sx={{
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderLeft: '2px solid red'
                                        }
                                    }}
                                >
                                    <MenuItem value="">Select</MenuItem>
                                    <MenuItem value="M">Male</MenuItem>
                                    <MenuItem value="F">Female</MenuItem>
                                </Select>
                            </FormControl>
                        </div>

                    </div>

                    {/* Row 3 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">Flat / Door / Block No</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="rpFlatNo"
                                value={formData.rpFlatNo}
                                onChange={handleChange}
                                sx={{
                                    '& .MuiOutlinedInput-root fieldset': {
                                        borderLeft: '2px solid red'
                                    }
                                }}
                            />
                        </div>

                        <div className="col-2">Name of Building</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="rpBuildingName"
                                value={formData.rpBuildingName}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    {/* Row 4 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">Street / Road Name</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="rpStreet"
                                value={formData.rpStreet}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-2">Area</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="rpArea"
                                value={formData.rpArea}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    {/* Row 5 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">State</div>
                        <div className="col-4">
                            <FormControl fullWidth size="small">
                                <Select
                                    name="rpState"
                                    value={formData.rpState}
                                    onChange={handleChange}
                                    displayEmpty
                                    sx={{ "& fieldset": { borderLeft: "2px solid red" } }}
                                >
                                    <MenuItem value="">Select</MenuItem>

                                    {respStateData.map((item) => (
                                        <MenuItem
                                            key={item.stateid}
                                            value={item.stateid}
                                        >
                                            {item.stateName}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>

                        <div className="col-2">City</div>
                        <div className="col-4">
                            <FormControl fullWidth size="small">
                                <Select
                                    name="rpCity"
                                    value={formData.rpCity}
                                    onChange={handleChange}
                                    displayEmpty
                                    disabled={!formData.rpState}
                                    sx={{ "& fieldset": { borderLeft: "2px solid red" } }}
                                >
                                    <MenuItem value="">Select</MenuItem>

                                    {respCityData.map((item) => (
                                        <MenuItem
                                            key={item.cityid}
                                            value={item.cityid}
                                        >
                                            {item.cityname}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </div>

                    </div>

                    {/* Row 6 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">Pin Code</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="rpPinCode"
                                value={formData.rpPinCode}
                                onChange={handleChange}
                                sx={{
                                    '& .MuiOutlinedInput-root fieldset': {
                                        borderLeft: '2px solid red'
                                    }
                                }}
                            />
                        </div>

                        <div className="col-2">Address Change</div>
                        <div className="col-4">
                            <FormControl fullWidth size="small">
                                <Select
                                    name="rpAddressChange"
                                    value={formData.rpAddressChange}
                                    onChange={handleChange}
                                    displayEmpty
                                    sx={{
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderLeft: '2px solid red'
                                        }
                                    }}
                                >
                                    <MenuItem value="">Select</MenuItem>
                                    <MenuItem value="Y">Yes</MenuItem>
                                    <MenuItem value="N">No</MenuItem>
                                </Select>
                            </FormControl>
                        </div>

                    </div>

                    {/* Row 7 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">STD Code</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="rpStdCode"
                                value={formData.rpStdCode}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-2">Telephone</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="rpTelephone"
                                value={formData.rpTelephone}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    {/* Row 8 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">Fax</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="rpFax"
                                value={formData.rpFax}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-2">Mobile No</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="rpMobileNo"
                                value={formData.rpMobileNo}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    {/* Row 9 */}
                    <div className="row align-items-center border-top py-3">

                        <div className="col-2">PAN Number</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="rpPanNumber"
                                value={formData.rpPanNumber}
                                onChange={handleChange}
                                sx={{
                                    '& .MuiOutlinedInput-root fieldset': {
                                        borderLeft: '2px solid red'
                                    }
                                }}
                            />
                        </div>

                        <div className="col-2">E-Mail</div>
                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="rpEmail"
                                value={formData.rpEmail}
                                onChange={handleChange}
                                sx={{
                                    '& .MuiOutlinedInput-root fieldset': {
                                        borderLeft: '2px solid red'
                                    }
                                }}
                            />
                        </div>

                    </div>

                </div>

            </AccordionDetails>
        </Accordion>

        {/* Corporate Income Tax Details */}
        <Accordion
            expanded={expanded.includes("panel3")}
            onChange={handlePanelChange("panel3")}
        >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography sx={{ fontSize: "18px", fontWeight: 600 }}>
                    Corporate Income Tax Details
                </Typography>
            </AccordionSummary>

            <AccordionDetails>
                <div className="container-fluid">
                    <div className="row border-top pt-3">

                        {/* City */}
                        <div className="col-md-2 mb-3 d-flex align-items-center">
                            <span>City</span>
                        </div>
                        <div className="col-md-4 mb-3">
                            <TextField
                                fullWidth
                                size="small"
                                name="corpCity"
                                value={formData.corpCity}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Pin */}
                        <div className="col-md-2 mb-3 d-flex align-items-center">
                            <span>Pin</span>
                        </div>
                        <div className="col-md-4 mb-3">
                            <TextField
                                fullWidth
                                size="small"
                                name="corpPin"
                                value={formData.corpPin}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Address */}
                        <div className="col-md-2 mb-3 d-flex align-items-center">
                            <span>Address</span>
                        </div>
                        <div className="col-md-10 mb-3">
                            <TextField
                                fullWidth
                                size="small"
                                name="corpAddress"
                                value={formData.corpAddress}
                                onChange={handleChange}
                            />
                        </div>

                    </div>
                </div>
            </AccordionDetails>
        </Accordion>

        {/* Others Details */}
        <Accordion
            expanded={expanded.includes("panel4")}
            onChange={handlePanelChange("panel4")}
        >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography sx={{ fontSize: "18px", fontWeight: 600 }}>
                    Others Details
                </Typography>
            </AccordionSummary>

            <AccordionDetails>
                <div className="container-fluid">
                    <div className="row border-top pt-3">

                        {/* Financial Year */}
                        <div className="col-2 mb-3">
                            <label className="form-label">Financial Year</label>
                        </div>

                        <div className="col-2 mb-3">
                            <TextField
                                fullWidth
                                size="small"
                                type="date"
                                name="finYearFrom"
                                value={formData.finYearFrom}
                                onChange={handleChange}
                                InputLabelProps={{ shrink: true }}
                                sx={{
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderLeft: "2px solid red"
                                    }
                                }}
                            />
                        </div>

                        <div className="col-2 mb-3">
                            <TextField
                                fullWidth
                                size="small"
                                type="date"
                                name="finYearTo"
                                value={formData.finYearTo}
                                onChange={handleChange}
                                InputLabelProps={{ shrink: true }}
                                sx={{
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderLeft: "2px solid red"
                                    }
                                }}
                            />
                        </div>


                        {/* Assessment Year */}
                        <div className="col-2 mb-3">
                            <label className="form-label">Assessment Year</label>
                        </div>

                        <div className="col-2 mb-3">
                            <TextField
                                fullWidth
                                size="small"
                                type="date"
                                name="assYearFrom"
                                value={formData.assYearFrom}
                                onChange={handleChange}
                                InputLabelProps={{ shrink: true }}
                                sx={{
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderLeft: "2px solid red"
                                    }
                                }}
                            />
                        </div>

                        <div className="col-2 mb-3">
                            <TextField
                                fullWidth
                                size="small"
                                type="date"
                                name="assYearTo"
                                value={formData.assYearTo}
                                onChange={handleChange}
                                InputLabelProps={{ shrink: true }}
                                sx={{
                                    "& .MuiOutlinedInput-notchedOutline": {
                                        borderLeft: "2px solid red"
                                    }
                                }}
                            />
                        </div>

                        {/* PAN */}
                        <div className="col-md-2 mb-3 d-flex align-items-center">
                            <span>PAN Number</span>
                        </div>
                        <div className="col-md-4 mb-3">
                            <TextField
                                fullWidth
                                size="small"
                                name="otherPan"
                                value={formData.otherPan}
                                onChange={handleChange}
                                sx={{ "& fieldset": { borderLeft: "2px solid red" } }}
                            />
                        </div>

                        {/* TAN */}
                        <div className="col-md-2 mb-3 d-flex align-items-center">
                            <span>TAN Number</span>
                        </div>
                        <div className="col-md-4 mb-3">
                            <TextField
                                fullWidth
                                size="small"
                                name="tanNumber"
                                value={formData.tanNumber}
                                onChange={handleChange}
                                sx={{ "& fieldset": { borderLeft: "2px solid red" } }}
                            />
                        </div>

                        {/* Existing TDS */}
                        <div className="col-md-2 mb-3 d-flex align-items-center">
                            <span>Existing TDS Assessee</span>
                        </div>
                        <div className="col-md-4 mb-3">
                            <FormControl fullWidth size="small">
                                <Select
                                    name="existingTds"
                                    value={formData.existingTds}
                                    onChange={handleChange}
                                    displayEmpty
                                    sx={{ "& fieldset": { borderLeft: "2px solid red" } }}
                                >
                                    <MenuItem value="">Select</MenuItem>
                                    <MenuItem value="Y">Yes</MenuItem>
                                    <MenuItem value="N">No</MenuItem>
                                </Select>
                            </FormControl>
                        </div>

                        {/* Return Type */}
                        <div className="col-md-2 mb-3 d-flex align-items-center">
                            <span>Return Type</span>
                        </div>
                        <div className="col-md-4 mb-3">
                            <FormControl fullWidth size="small">
                                <Select
                                    name="returnType"
                                    value={formData.returnType}
                                    onChange={handleChange}
                                    displayEmpty
                                    sx={{ "& fieldset": { borderLeft: "2px solid red" } }}
                                >
                                    <MenuItem value="">Select</MenuItem>
                                    <MenuItem value="D">Digital</MenuItem>
                                    <MenuItem value="E">Electronic</MenuItem>
                                </Select>
                            </FormControl>
                        </div>

                        {/* Status */}
                        <div className="col-md-2 mb-3 d-flex align-items-center">
                            <span>Status</span>
                        </div>
                        <div className="col-md-4 mb-3">
                            <FormControl fullWidth size="small">
                                <Select
                                    name="otherStatus"
                                    value={formData.otherStatus}
                                    onChange={handleChange}
                                    displayEmpty
                                    sx={{ "& fieldset": { borderLeft: "2px solid red" } }}
                                >
                                    <MenuItem value="">Select</MenuItem>

                                    <MenuItem value="K">Company</MenuItem>
                                    <MenuItem value="A">Central Government</MenuItem>
                                    <MenuItem value="S">State Government</MenuItem>
                                    <MenuItem value="D">Statutory body (Central Govt.)</MenuItem>
                                    <MenuItem value="E">Statutory body (State Govt.)</MenuItem>
                                    <MenuItem value="G">Autonomous body (Central Govt.)</MenuItem>
                                    <MenuItem value="H">Autonomous body (State Govt.)</MenuItem>
                                    <MenuItem value="L">Local Authority (Central Govt.)</MenuItem>
                                    <MenuItem value="N">Local Authority (State Govt.)</MenuItem>
                                    <MenuItem value="M">Branch / Division of Company</MenuItem>
                                    <MenuItem value="P">Association of Person (AOP)</MenuItem>
                                    <MenuItem value="T">Association of Person (Trust)</MenuItem>
                                    <MenuItem value="J">Artificial Juridical Person</MenuItem>
                                    <MenuItem value="B">Body of Individuals</MenuItem>
                                    <MenuItem value="Q">Individual / HUF</MenuItem>
                                    <MenuItem value="F">Firm</MenuItem>
                                </Select>
                            </FormControl>
                        </div>

                        {/* Approved By */}
                        <div className="col-md-2 mb-3 d-flex align-items-center">
                            <span>Approved by Assessing Officer's</span>
                        </div>
                        <div className="col-md-4 mb-3">
                            <FormControl fullWidth size="small">
                                <Select
                                    name="approvedOfficer"
                                    value={formData.approvedOfficer}
                                    onChange={handleChange}
                                    displayEmpty
                                    sx={{ "& fieldset": { borderLeft: "2px solid red" } }}
                                >
                                    <MenuItem value="">Select</MenuItem>
                                    <MenuItem value="Y">Yes</MenuItem>
                                    <MenuItem value="N">No</MenuItem>
                                </Select>
                            </FormControl>
                        </div>

                        {/* Officer Code */}
                        <div className="col-md-2 mb-3 d-flex align-items-center">
                            <span>Assessing Officer's Code</span>
                        </div>
                        <div className="col-md-4 mb-3">
                            <TextField
                                fullWidth
                                size="small"
                                name="officerCode"
                                value={formData.officerCode}
                                onChange={handleChange}
                                sx={{ "& fieldset": { borderLeft: "2px solid red" } }}
                            />
                        </div>

                        {/* TDS Range */}
                        <div className="col-md-2 mb-3 d-flex align-items-center">
                            <span>TDS Range</span>
                        </div>
                        <div className="col-md-4 mb-3">
                            <TextField
                                fullWidth
                                size="small"
                                name="tdsRange"
                                value={formData.tdsRange}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Deduction For */}
                        <div className="col-md-2 mb-3 d-flex align-items-center">
                            <span>Deduction For</span>
                        </div>
                        <div className="col-md-4 mb-3">
                            <FormControl fullWidth size="small">
                                <Select
                                    name="deductionFor"
                                    value={formData.deductionFor}
                                    onChange={handleChange}
                                    displayEmpty
                                    sx={{ "& fieldset": { borderLeft: "2px solid red" } }}
                                >
                                    <MenuItem value="">Select</MenuItem>
                                    <MenuItem value="C">Companies</MenuItem>
                                    <MenuItem value="N">Non Companies</MenuItem>
                                </Select>
                            </FormControl>
                        </div>

                        {/* GST */}
                        <div className="col-md-2 mb-3 d-flex align-items-center">
                            <span>Goods And Services Tax Number</span>
                        </div>
                        <div className="col-md-4 mb-3">
                            <TextField
                                fullWidth
                                size="small"
                                name="gstNumber"
                                value={formData.gstNumber}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    {/* Bottom Buttons */}
                    <div className="d-flex justify-content-end gap-2 mt-4 border-top pt-3">
                        <Button
                            variant="outlined"
                            color="inherit"
                        // onClick={handleClose}
                        >
                            Close
                        </Button>

                        <Button
                            variant="contained"
                            color="warning"
                            onClick={handleSaveTaxDeductor}
                        >
                            Save
                        </Button>
                    </div>
                </div>
            </AccordionDetails>
        </Accordion>


        <ToastContainer />
    </>);
};

export default DeductorInformation;