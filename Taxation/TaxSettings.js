import React, { useState } from "react";
import {
    TextField,
    FormControl,
    Select,
    MenuItem,
    Typography,
    Button
} from "@mui/material";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";

import config from "../config"; // adjust path to your config file

const TaxSettings = () => {

    const initialState = {
        CEduadd_Qlimit: "",
        Max_Children: "",
        CEA_Hostel: "",
        HoldITPaid: "",
        HRACLAExmpt: "",
        ChpVIAppr: "",
        NoOfReq: "",
        Senciti: "",
        SSCitizen_Age: "",
        SLTA: "",
        ELTA: "",
        ConvExmpt: "",
        NetTSalR: "",
        SprAnnuLimit: "",
        Add_TTP: "",
        hralmt: "",
        TaxCrLimit: "",
        TaxCredit: "",
        Confirm_Month: "",
        interestPaidonHouseLimit: "",
        lossFromHouseLimit: "",
        StandardExemption: "",

        SQAmount: "",
        sqamountLowerLimit: "",
        SurChrgPer: "",
        sqamountLowerPercet: "",
        marginalrelief_limit: "",
        LimitofMarginalLowerLimit: "",
        TDSPrsntDepd: "",
        CmpEtds: "",
        arrtaxnegative: "",
        HigherTDSSlab: "",
        ECessChrgPer: ""
    };

    const [formData, setFormData] = useState(initialState);
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));

        if (errors[name]) {
            setErrors((prev) => {
                const copy = { ...prev };
                delete copy[name];
                return copy;
            });
        }
    };

    const handleUpdate = async () => {

        // Income Tax Settings validations
        if (!formData.Max_Children) {
            toast.warn("Please enter Children Education Allowance count");
            setErrors({ Max_Children: "Required" });
            return;
        }

        if (!formData.CEduadd_Qlimit) {
            toast.warn("Please enter Maximum Tuition Fees Exemption");
            setErrors({ CEduadd_Qlimit: "Required" });
            return;
        }

        if (!formData.CEA_Hostel) {
            toast.warn("Please enter Maximum Hostel Exemption Amount");
            setErrors({ CEA_Hostel: "Required" });
            return;
        }

        if (!formData.HoldITPaid) {
            toast.warn("Please select Deposit IT of employees whose salary is withheld");
            setErrors({ HoldITPaid: "Required" });
            return;
        }

        if (!formData.HRACLAExmpt) {
            toast.warn("Please select HRA Exemption Calculation");
            setErrors({ HRACLAExmpt: "Required" });
            return;
        }

        if (!formData.ChpVIAppr) {
            toast.warn("Please select Chapter VI-A Approval");
            setErrors({ ChpVIAppr: "Required" });
            return;
        }

        if (!formData.Senciti) {
            toast.warn("Please enter Senior Citizen Age");
            setErrors({ Senciti: "Required" });
            return;
        }

        if (!formData.SSCitizen_Age) {
            toast.warn("Please enter Super Senior Citizen Age");
            setErrors({ SSCitizen_Age: "Required" });
            return;
        }

        if (!formData.ELTA) {
            toast.warn("Please enter LTA Block End Year");
            setErrors({ ELTA: "Required" });
            return;
        }

        if (formData.SLTA && formData.ELTA && Number(formData.ELTA) < Number(formData.SLTA)) {
            toast.warn("LTA End Year must be greater than or equal to Start Year");
            setErrors({ ELTA: "End year must be >= start year" });
            return;
        }

        if (!formData.ConvExmpt) {
            toast.warn("Please select Prorate Conveyance Exemption");
            setErrors({ ConvExmpt: "Required" });
            return;
        }

        if (!formData.NetTSalR) {
            toast.warn("Please select Roundoff Net Taxable Salary");
            setErrors({ NetTSalR: "Required" });
            return;
        }

        if (!formData.SprAnnuLimit) {
            toast.warn("Please enter Superannuation Exemption Limit");
            setErrors({ SprAnnuLimit: "Required" });
            return;
        }

        if (!formData.Add_TTP) {
            toast.warn("Please select Add Tax deducted on Perq. With tax challan");
            setErrors({ Add_TTP: "Required" });
            return;
        }

        if (!formData.hralmt) {
            toast.warn("Please enter Annual Rent Paid Limit for PAN availability");
            setErrors({ hralmt: "Required" });
            return;
        }

        if (!formData.TaxCrLimit) {
            toast.warn("Please enter Maximum Net Taxable Amount to avail Tax Credit");
            setErrors({ TaxCrLimit: "Required" });
            return;
        }

        if (!formData.TaxCredit) {
            toast.warn("Please enter Tax Credit Amount (87A)");
            setErrors({ TaxCredit: "Required" });
            return;
        }

        if (!formData.Confirm_Month) {
            toast.warn("Please select Tax Processing Month");
            setErrors({ Confirm_Month: "Required" });
            return;
        }

        if (!formData.StandardExemption) {
            toast.warn("Please enter Standard Deduction");
            setErrors({ StandardExemption: "Required" });
            return;
        }

        // Tax Deductor Settings validations
        if (!formData.SQAmount) {
            toast.warn("Please enter Surcharge Qualifying Amount (Max Limit)");
            setErrors({ SQAmount: "Required" });
            return;
        }

        if (!formData.sqamountLowerLimit) {
            toast.warn("Please enter Surcharge Qualifying Amount (Min Limit)");
            setErrors({ sqamountLowerLimit: "Required" });
            return;
        }

        if (!formData.SurChrgPer) {
            toast.warn("Please enter Surcharge % (On Max Limit)");
            setErrors({ SurChrgPer: "Required" });
            return;
        }

        if (Number(formData.SurChrgPer) > 100) {
            toast.warn("Surcharge % (On Max Limit) cannot exceed 100");
            setErrors({ SurChrgPer: "Cannot exceed 100" });
            return;
        }

        if (!formData.sqamountLowerPercet) {
            toast.warn("Please enter Surcharge % (On Min Limit)");
            setErrors({ sqamountLowerPercet: "Required" });
            return;
        }

        if (Number(formData.sqamountLowerPercet) > 100) {
            toast.warn("Surcharge % (On Min Limit) cannot exceed 100");
            setErrors({ sqamountLowerPercet: "Cannot exceed 100" });
            return;
        }

        if (!formData.TDSPrsntDepd) {
            toast.warn("Please select Deduct TDS Proportionate");
            setErrors({ TDSPrsntDepd: "Required" });
            return;
        }

        if (!formData.CmpEtds) {
            toast.warn("Please select Generate ETDS Company Wise");
            setErrors({ CmpEtds: "Required" });
            return;
        }

        if (!formData.arrtaxnegative) {
            toast.warn("Please select Deduct whole TDS on Arrear Amount");
            setErrors({ arrtaxnegative: "Required" });
            return;
        }

        if (!formData.HigherTDSSlab) {
            toast.warn("Please select Deduct TDS in higher slab (if PAN not available)");
            setErrors({ HigherTDSSlab: "Required" });
            return;
        }

        if (!formData.ECessChrgPer) {
            toast.warn("Please enter Education Cess Charge %");
            setErrors({ ECessChrgPer: "Required" });
            return;
        }

        if (Number(formData.ECessChrgPer) > 100) {
            toast.warn("Education Cess Charge % cannot exceed 100");
            setErrors({ ECessChrgPer: "Cannot exceed 100" });
            return;
        }

        setErrors({});
        const startYear = formData.SLTA ? `${formData.SLTA}-04-01` : "";
        const endYear = formData.ELTA ? `${formData.ELTA}-03-31` : "";
        const payload = {
            SurChrgPer: Number(formData.SurChrgPer) || 0,
            SQAmount: Number(formData.SQAmount) || 0,
            ECessChrgPer: Number(formData.ECessChrgPer) || 0,
            TaxRate_CasNonInc: 0,
            SDRate_HouseProp: 0,
            Tax_ShortTermGain: 0,
            Tax_LTGain_withIndex: 0,
            CEduadd_Qlimit: Number(formData.CEduadd_Qlimit) || 0,
            Max_Children: parseInt(formData.Max_Children, 10) || 0,
            MarginalRelief_Ind: Number(formData.marginalrelief_limit) || 0,
            MarginalRelief_fem: 0,
            MarginalRelief_SC: Number(formData.LimitofMarginalLowerLimit) || 0,
            conTaxPer: 0,
            SaveUpdate: "UPDATE",
            SFinYear: startYear, //String(formData.SLTA || "")
            EFinYear: endYear, // String(formData.ELTA || "")
            FinancialYearStartDate: startYear, //String(formData.SLTA || "")
            FinancialYearEndDate: endYear, // String(formData.ELTA || "")
            HoldITPaid: String(formData.HoldITPaid || ""),
            TDSPrsntDepd: String(formData.TDSPrsntDepd || ""),
            HRACLAExmpt: String(formData.HRACLAExmpt || ""),
            CEA_Hostel: Number(formData.CEA_Hostel) || 0,
            CmpEtds: String(formData.CmpEtds || ""),
            ChpVIAppr: String(formData.ChpVIAppr || ""),
            NoOfReq: parseInt(formData.NoOfReq, 10) || 0,
            ChpVIADocSTS: "",
            Senciti: Number(formData.Senciti) || 0,
            arrtaxnegative: String(formData.arrtaxnegative || ""),
            SLTA: String(formData.SLTA || ""),
            ELTA: String(formData.ELTA || ""),
            ConvExmpt: String(formData.ConvExmpt || ""),
            NetTSalR: Number(formData.NetTSalR) || 0,
            HigherTDSSlab: String(formData.HigherTDSSlab || ""),
            SprAnnuLimit: Number(formData.SprAnnuLimit) || 0,
            Confirm_Month: parseInt(formData.Confirm_Month, 10) || 0,
            Add_TTP: String(formData.Add_TTP || ""),
            hralmt: Number(formData.hralmt) || 0,
            TaxCrLimit: Number(formData.TaxCrLimit) || 0,
            TaxCrLimitNewRegime: 0,
            TaxCredit: Number(formData.TaxCredit) || 0,
            TaxCreditNewRegime: 0,
            SSCitizen_Age: parseInt(formData.SSCitizen_Age, 10) || 0,
            marginalrelief_limit: Number(formData.marginalrelief_limit) || 0,
            sqamountLowerLimit: Number(formData.sqamountLowerLimit) || 0,
            sqamountLowerPercet: Number(formData.sqamountLowerPercet) || 0,
            interestPaidonHouseLimit: Number(formData.interestPaidonHouseLimit) || 0,
            lossFromHouseLimit: Number(formData.lossFromHouseLimit) || 0,
            LimitofMarginalLowerLimit: Number(formData.LimitofMarginalLowerLimit) || 0,
            StandardExemption: Number(formData.StandardExemption) || 0,
            StandardExemptionNewRegime: 0,
            ActionUser: sessionStorage.getItem("userId") || "ADMIN"
        };

        try {
            const response = await axios.post(
                `${config.apiBaseUrl}${config.endpoints.InsertTaxSettingsParam}`,
                payload
            );

            console.log(response.data);
            toast.success("Tax Settings Updated Successfully");

        } catch (error) {
            toast.error("Failed to update Tax Settings");
            console.error(error);
        }
    };

    const errText = (name) =>
        errors[name] ? (
            <div style={{ color: "red", fontSize: "12px", marginTop: "2px" }}>
                {errors[name]}
            </div>
        ) : null;

    const requiredSx = {
        '& .MuiOutlinedInput-root fieldset': { borderLeft: '2px solid red' }
    };
    const requiredSelectSx = {
        "& fieldset": { borderLeft: "2px solid red" }
    };

    return (
        <>
            <div className="container-fluid-new border rounded p-3 mb-3">

                <div className="row py-2">
                    <div className="col-12">
                        <Typography>
                            <span style={{ fontSize: "18px", fontWeight: 500 }}>
                                Income Tax Settings
                            </span>
                        </Typography>
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">For how many Children Education Allowance would be admissible</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="Max_Children"
                            value={formData.Max_Children}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.Max_Children}
                            sx={requiredSx}
                        />
                        {errText("Max_Children")}
                    </div>

                    <div className="col-3">Maximum tuition fees exemption for children going to school (Annually)</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="CEduadd_Qlimit"
                            value={formData.CEduadd_Qlimit}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.CEduadd_Qlimit}
                            sx={requiredSx}
                        />
                        {errText("CEduadd_Qlimit")}
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Maximum amount exemption for children going to hostel (Annually)</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="CEA_Hostel"
                            value={formData.CEA_Hostel}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.CEA_Hostel}
                            sx={requiredSx}
                        />
                        {errText("CEA_Hostel")}
                    </div>

                    <div className="col-3">Deposit IT of employees whose salary is withheld</div>
                    <div className="col-3">
                        <FormControl fullWidth size="small" error={!!errors.HoldITPaid}>
                            <Select
                                name="HoldITPaid"
                                value={formData.HoldITPaid}
                                onChange={handleChange}
                                displayEmpty
                                sx={requiredSelectSx}
                            >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value="Y">Yes</MenuItem>
                                <MenuItem value="N">No</MenuItem>
                            </Select>
                        </FormControl>
                        {errText("HoldITPaid")}
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">HRA Exemption Calculation</div>
                    <div className="col-3">
                        <FormControl fullWidth size="small" error={!!errors.HRACLAExmpt}>
                            <Select
                                name="HRACLAExmpt"
                                value={formData.HRACLAExmpt}
                                onChange={handleChange}
                                displayEmpty
                                sx={requiredSelectSx}
                            >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value="Y">Prorate with paid days, DOJ, Projected DOL</MenuItem>
                                <MenuItem value="N">Actual rent paid amount</MenuItem>
                            </Select>
                        </FormControl>
                        {errText("HRACLAExmpt")}
                    </div>

                    <div className="col-3">Chapter VI-A Approval</div>
                    <div className="col-3">
                        <FormControl fullWidth size="small" error={!!errors.ChpVIAppr}>
                            <Select
                                name="ChpVIAppr"
                                value={formData.ChpVIAppr}
                                onChange={handleChange}
                                displayEmpty
                                sx={requiredSelectSx}
                            >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value="A">Admin</MenuItem>
                                <MenuItem value="E">Employee Himself</MenuItem>
                            </Select>
                        </FormControl>
                        {errText("ChpVIAppr")}
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Max. no. of request for investment declarations</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="NoOfReq"
                            value={formData.NoOfReq}
                            onChange={handleChange}
                            placeholder="0"
                        />
                    </div>
                    <div className="col-3"></div>
                    <div className="col-3"></div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Senior citizen age for income tax</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="Senciti"
                            value={formData.Senciti}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.Senciti}
                            sx={requiredSx}
                        />
                        {errText("Senciti")}
                    </div>

                    <div className="col-3">Super Senior Citizen Age for income tax</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="SSCitizen_Age"
                            value={formData.SSCitizen_Age}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.SSCitizen_Age}
                            sx={requiredSx}
                        />
                        {errText("SSCitizen_Age")}
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Current LTA Block Period</div>
                    <div className="col-3">
                        <div className="d-flex align-items-center gap-2">
                            <TextField
                                fullWidth size="small" type="number"
                                name="SLTA"
                                value={formData.SLTA}
                                onChange={handleChange}
                                placeholder="From"
                            />
                            <span>-</span>
                            <TextField
                                fullWidth size="small" type="number"
                                name="ELTA"
                                value={formData.ELTA}
                                onChange={handleChange}
                                placeholder="To"
                                error={!!errors.ELTA}
                                sx={requiredSx}
                            />
                        </div>
                        {errText("ELTA")}
                    </div>

                    <div className="col-3">Prorate conveyance exemption</div>
                    <div className="col-3">
                        <FormControl fullWidth size="small" error={!!errors.ConvExmpt}>
                            <Select
                                name="ConvExmpt"
                                value={formData.ConvExmpt}
                                onChange={handleChange}
                                displayEmpty
                                sx={requiredSelectSx}
                            >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value="Y">Yes</MenuItem>
                                <MenuItem value="N">No</MenuItem>
                            </Select>
                        </FormControl>
                        {errText("ConvExmpt")}
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Roundoff Net Taxable Salary</div>
                    <div className="col-3">
                        <FormControl fullWidth size="small" error={!!errors.NetTSalR}>
                            <Select
                                name="NetTSalR"
                                value={formData.NetTSalR}
                                onChange={handleChange}
                                displayEmpty
                                sx={requiredSelectSx}
                            >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value="0">50 Paise</MenuItem>
                                <MenuItem value="-1">5 Rupees</MenuItem>
                            </Select>
                        </FormControl>
                        {errText("NetTSalR")}
                    </div>

                    <div className="col-3">Superannuation Exemption Limit</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="SprAnnuLimit"
                            value={formData.SprAnnuLimit}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.SprAnnuLimit}
                            sx={requiredSx}
                        />
                        {errText("SprAnnuLimit")}
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Add the Tax deducted on Perq. With tax challan</div>
                    <div className="col-3">
                        <FormControl fullWidth size="small" error={!!errors.Add_TTP}>
                            <Select
                                name="Add_TTP"
                                value={formData.Add_TTP}
                                onChange={handleChange}
                                displayEmpty
                                sx={requiredSelectSx}
                            >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value="Y">Yes</MenuItem>
                                <MenuItem value="N">No</MenuItem>
                            </Select>
                        </FormControl>
                        {errText("Add_TTP")}
                    </div>

                    <div className="col-3">Annual Rent Paid Limit to ensure PAN availability of Landlord</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="hralmt"
                            value={formData.hralmt}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.hralmt}
                            sx={requiredSx}
                        />
                        {errText("hralmt")}
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Maximum Net Taxable Amount to avail Tax Credit</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="TaxCrLimit"
                            value={formData.TaxCrLimit}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.TaxCrLimit}
                            sx={requiredSx}
                        />
                        {errText("TaxCrLimit")}
                    </div>

                    <div className="col-3">Tax Credit Amount (87A)</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="TaxCredit"
                            value={formData.TaxCredit}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.TaxCredit}
                            sx={requiredSx}
                        />
                        {errText("TaxCredit")}
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">From which month Tax should be processed considering Confirmed documents</div>
                    <div className="col-3">
                        <FormControl fullWidth size="small" error={!!errors.Confirm_Month}>
                            <Select
                                name="Confirm_Month"
                                value={formData.Confirm_Month}
                                onChange={handleChange}
                                displayEmpty
                                sx={requiredSelectSx}
                            >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value={1}>January</MenuItem>
                                <MenuItem value={2}>February</MenuItem>
                                <MenuItem value={3}>March</MenuItem>
                                <MenuItem value={4}>April</MenuItem>
                                <MenuItem value={5}>May</MenuItem>
                                <MenuItem value={6}>June</MenuItem>
                                <MenuItem value={7}>July</MenuItem>
                                <MenuItem value={8}>August</MenuItem>
                                <MenuItem value={9}>September</MenuItem>
                                <MenuItem value={10}>October</MenuItem>
                                <MenuItem value={11}>November</MenuItem>
                                <MenuItem value={12}>December</MenuItem>

                            </Select>
                        </FormControl>
                        {errText("Confirm_Month")}
                    </div>

                    <div className="col-3">Interest Paid on Housing Loan Exemption Limit</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="interestPaidonHouseLimit"
                            value={formData.interestPaidonHouseLimit}
                            onChange={handleChange}
                            placeholder="0"
                            disabled
                        />
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Loss From House Property Exemption Limit</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="lossFromHouseLimit"
                            value={formData.lossFromHouseLimit}
                            onChange={handleChange}
                            placeholder="0"
                            disabled
                        />
                    </div>

                    <div className="col-3">Standard Deduction</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="StandardExemption"
                            value={formData.StandardExemption}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.StandardExemption}
                            sx={requiredSx}
                        />
                        {errText("StandardExemption")}
                    </div>
                </div>

            </div>

            <div className="container-fluid-new border rounded p-3 mb-3">

                <div className="row py-2">
                    <div className="col-12">
                        <Typography>
                            <span style={{ fontSize: "18px", fontWeight: 500 }}>
                                Tax Deductor Settings
                            </span>
                        </Typography>
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Surcharge Qualifying Amount (Max Limit)</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="SQAmount"
                            value={formData.SQAmount}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.SQAmount}
                            sx={requiredSx}
                        />
                        {errText("SQAmount")}
                    </div>

                    <div className="col-3">Surcharge Qualifying Amount (Min Limit)</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="sqamountLowerLimit"
                            value={formData.sqamountLowerLimit}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.sqamountLowerLimit}
                            sx={requiredSx}
                        />
                        {errText("sqamountLowerLimit")}
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Surcharge (%) (On Max Limit)</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="SurChrgPer"
                            value={formData.SurChrgPer}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.SurChrgPer}
                            sx={requiredSx}
                        />
                        {errText("SurChrgPer")}
                    </div>

                    <div className="col-3">Surcharge (%) (On Min Limit)</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="sqamountLowerPercet"
                            value={formData.sqamountLowerPercet}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.sqamountLowerPercet}
                            sx={requiredSx}
                        />
                        {errText("sqamountLowerPercet")}
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Marginal Relief on Max Surcharge Qualifying Amount</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="marginalrelief_limit"
                            value={formData.marginalrelief_limit}
                            onChange={handleChange}
                            placeholder="0"
                        />
                    </div>

                    <div className="col-3">Marginal Relief on Min Surcharge Qualifying Amount</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="LimitofMarginalLowerLimit"
                            value={formData.LimitofMarginalLowerLimit}
                            onChange={handleChange}
                            placeholder="0"
                        />
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Deduct TDS proportionate</div>
                    <div className="col-3">
                        <FormControl fullWidth size="small" error={!!errors.TDSPrsntDepd}>
                            <Select
                                name="TDSPrsntDepd"
                                value={formData.TDSPrsntDepd}
                                onChange={handleChange}
                                displayEmpty
                                sx={requiredSelectSx}
                            >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value="Y">Yes</MenuItem>
                                <MenuItem value="N">No</MenuItem>
                            </Select>
                        </FormControl>
                        {errText("TDSPrsntDepd")}
                    </div>

                    <div className="col-3">Generate ETDS Company Wise (Sub Company)</div>
                    <div className="col-3">
                        <FormControl fullWidth size="small" error={!!errors.CmpEtds}>
                            <Select
                                name="CmpEtds"
                                value={formData.CmpEtds}
                                onChange={handleChange}
                                displayEmpty
                                sx={requiredSelectSx}
                            >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value="Y">Yes</MenuItem>
                                <MenuItem value="N">No</MenuItem>
                            </Select>
                        </FormControl>
                        {errText("CmpEtds")}
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Deduct whole TDS on Arrear amount (Paymonth)</div>
                    <div className="col-3">
                        <FormControl fullWidth size="small" error={!!errors.arrtaxnegative}>
                            <Select
                                name="arrtaxnegative"
                                value={formData.arrtaxnegative}
                                onChange={handleChange}
                                displayEmpty
                                sx={requiredSelectSx}
                            >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value="N">None</MenuItem>
                                <MenuItem value="P">Only Positive Arrear</MenuItem>
                                <MenuItem value="Y">Both (Positive/Negative)</MenuItem>
                            </Select>
                        </FormControl>
                        {errText("arrtaxnegative")}
                    </div>

                    <div className="col-3">Deduct TDS in higher slab (if PAN not available)</div>
                    <div className="col-3">
                        <FormControl fullWidth size="small" error={!!errors.HigherTDSSlab}>
                            <Select
                                name="HigherTDSSlab"
                                value={formData.HigherTDSSlab}
                                onChange={handleChange}
                                displayEmpty
                                sx={requiredSelectSx}
                            >
                                <MenuItem value="">Select</MenuItem>
                                <MenuItem value="Y">Yes</MenuItem>
                                <MenuItem value="N">No</MenuItem>
                            </Select>
                        </FormControl>
                        {errText("HigherTDSSlab")}
                    </div>
                </div>

                <div className="row align-items-center border-top py-3">
                    <div className="col-3">Education Cess Charge (%)</div>
                    <div className="col-3">
                        <TextField
                            fullWidth size="small" type="number"
                            name="ECessChrgPer"
                            value={formData.ECessChrgPer}
                            onChange={handleChange}
                            placeholder="0"
                            error={!!errors.ECessChrgPer}
                            sx={requiredSx}
                        />
                        {errText("ECessChrgPer")}
                    </div>

                    <div className="col-3"></div>
                    <div className="col-3"></div>
                </div>

                <div className="row border-top py-3">
                    <div className="col-12 d-flex justify-content-end">
                        <Button
                            variant="contained"
                            onClick={handleUpdate}
                            sx={{
                                backgroundColor: "#f0ad4e",
                                color: "#fff",
                                textTransform: "none",
                                fontWeight: 500,
                                px: 4,
                                "&:hover": { backgroundColor: "#ec971f" }
                            }}
                        >
                            Update
                        </Button>
                    </div>
                </div>

            </div>
            <ToastContainer />
        </>
    );
};

export default TaxSettings;