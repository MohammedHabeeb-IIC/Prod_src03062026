import React, { useState, useRef } from "react";
import {
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Typography,
    Button,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    Select,
    MenuItem,
    Checkbox
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DataTable from "react-data-table-component";
import axios from "axios";
import config from "../config";
import { useGlobal } from "../GlobalContext";
import { ToastContainer, toast } from "react-toastify";

const Skill = () => {
    const { globalValue } = useGlobal();

    const [expanded, setExpanded] = useState(null);

    const [skillList, setSkillList] = useState([]);
    const [skillSearchText, setSkillSearchText] = useState("");
    const [showSkillSearch, setShowSkillSearch] = useState(false);

    const [openSkillModal, setOpenSkillModal] = useState(false);
    const [positionData, setPositionData] = useState([]);
    const [skillFormData, setSkillFormData] = useState({
        ResourceId: "0",
        FK_DES_CODE: "",
        STATUS: "Y",
        skills: [{ SkillID: "0", SkillName: "", Description: "" }]
    });

    const [ratingList, setRatingList] = useState([]);
    const [ratingSearchText, setRatingSearchText] = useState("");
    const [showRatingSearch, setShowRatingSearch] = useState(false);

    const [openRatingModal, setOpenRatingModal] = useState(false);
    const [ratingFormData, setRatingFormData] = useState({
        PK_RATING_ID: "0",
        ratings: [{ RatingID: "0", RatingName: "", MinValue: "", MaxValue: "" }]
    });

    const [openDeleteSkillDialog, setOpenDeleteSkillDialog] = useState(false);
    const [deleteSkillId, setDeleteSkillId] = useState(null);

    const [openDeleteRatingDialog, setOpenDeleteRatingDialog] = useState(false);
    const [deleteRatingId, setDeleteRatingId] = useState(null);

    const handlePanelChange = (panel) => (event, isExpanded) => {
        setExpanded(isExpanded ? panel : null);

        if (isExpanded && panel === "panel1" && skillList.length === 0) {
            fetchSkills();
        }

        if (isExpanded && panel === "panel2" && ratingList.length === 0) {
            fetchRatings();
        }
    };

    const fetchSkills = async () => {
        try {
            const payload = {
                SKILLID: null,
                Type: "1",
                logged: globalValue
            };

            const response = await axios.post(
                `${config.apiBaseUrl}${config.endpoints.GetSKILLMASTER}`,
                payload
            );

            setSkillList(response.data || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load Skills");
        }
    };

    const fetchRatings = async () => {
        try {
            const payload = {
                PK_RATING_ID: null,
                ACTIONUSER: globalValue,
                FLAG: ""
            };

            const response = await axios.post(
                `${config.apiBaseUrl}${config.endpoints.GetRATING_MASTER}`,
                payload
            );

            setRatingList(response.data || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load Rating Scale");
        }
    };

    const fetchDesignations = async () => {
        try {
            const empResponse = await fetch(
                `${config.apiBaseUrl}${config.endpoints.getEmpPosition}`
            );
            const empData = await empResponse.json();
            setPositionData(empData[0]);
            return empData[0];
        } catch (error) {
            console.error("Error fetching data:", error);
            return null;
        }
    };

    const handleAddSkill = async () => {
        setSkillFormData({
            ResourceId: "0",
            FK_DES_CODE: "",
            STATUS: "Y",
            skills: [{ SkillID: "0", SkillName: "", Description: "" }]
        });
        if (positionData.length === 0 || !positionData?.empdesig) {
            await fetchDesignations();
        }
        setOpenSkillModal(true);
    };

    const handleEditSkill = async (row) => {
        let designations = positionData;
        if (!designations?.empdesig) {
            designations = await fetchDesignations();
        }

        let resolvedDesigCode = row.FK_DES_CODE || row.fk_des_code || row.DesignationCode || "";

        if (!resolvedDesigCode && row.Designation && designations?.empdesig) {
            const matched = designations.empdesig.find(
                (d) => String(d.dname).trim().toLowerCase() === String(row.Designation).trim().toLowerCase()
            );
            if (matched) resolvedDesigCode = matched.dCode;
        }

        setSkillFormData({
            ResourceId: row.ResourceId || row.SKILLID || "0",
            FK_DES_CODE: resolvedDesigCode,
            STATUS: row.Status === "Active" ? "Y" : (row.STATUS || row.status || "N"),
            skills: row.skills && row.skills.length > 0
                ? row.skills
                : [
                    {
                        SkillID: row.SkillID || row.SKILLID || "0",
                        SkillName: row["Skills/Parameters"] || row.SkillName || "",
                        Description: row["Skill Description"] || row.Description || ""
                    }
                ]
        });

        setOpenSkillModal(true);
    };

    const handleSkillFieldChange = (index, field, value) => {
        setSkillFormData((prev) => {
            const updated = [...prev.skills];
            updated[index] = { ...updated[index], [field]: value };
            return { ...prev, skills: updated };
        });
    };

    const handleAddSkillRow = () => {
        if (skillFormData.skills.length >= 10) {
            toast.warn("You can add a maximum of 10 skills");
            return;
        }
        setSkillFormData((prev) => ({
            ...prev,
            skills: [...prev.skills, { SkillID: "0", SkillName: "", Description: "" }]
        }));
    };

    const handleRemoveSkillRow = (index) => {
        setSkillFormData((prev) => {
            if (prev.skills.length === 1) return prev;
            const updated = prev.skills.filter((_, i) => i !== index);
            return { ...prev, skills: updated };
        });
    };


    const buildSkillXml = (skills) => {
        const items = skills
            .filter((s) => s.SkillName && s.SkillName.trim())
            .map(
                (s) =>
                    `<SKILLDESCRPITION><SkillID>${s.SkillID || "0"}</SkillID><SkillName>${s.SkillName.trim()}</SkillName><SkillDescription>${(s.Description || "").trim()}</SkillDescription></SKILLDESCRPITION>`
            )
            .join("");
        return `<NewDataSet>${items}</NewDataSet>`;
    };

    const handleSaveSkill = async () => {
        if (!skillFormData.FK_DES_CODE) {
            toast.warn("Please select Designation");
            return;
        }

        const validSkills = skillFormData.skills.filter(
            (s) => s.SkillName && s.SkillName.trim()
        );

        if (validSkills.length === 0) {
            toast.warn("Please enter at least one Skill");
            return;
        }

        try {
            const payload = {
                SKILLDESCRIPTION_xml: buildSkillXml(skillFormData.skills),
                FK_DES_CODE_xml: skillFormData.FK_DES_CODE,
                STATUS: skillFormData.STATUS === "Y" ? "1" : "0",
                logged: globalValue,
                ResourceId: skillFormData.ResourceId || "0"
            };

            await axios.post(
                `${config.apiBaseUrl}${config.endpoints.SKILLMASTERSave}`,
                payload
            );

            toast.success(
                skillFormData.ResourceId === "0"
                    ? "Skill saved successfully"
                    : "Skill updated successfully"
            );

            setOpenSkillModal(false);
            fetchSkills();
        } catch (error) {
            console.error(error);
            toast.error("Failed to save Skill");
        }
    };

    const confirmDeleteSkill = async () => {
        try {
            const payload = {
                SKILLID: deleteSkillId,
                Type: "3",
                logged: globalValue
            };

            await axios.post(
                `${config.apiBaseUrl}${config.endpoints.GetSKILLMASTER}`,
                payload
            );

            toast.success("Skill deleted successfully");
            setOpenDeleteSkillDialog(false);
            setDeleteSkillId(null);
            fetchSkills();
        } catch (error) {
            console.error(error);
            toast.error("Failed to delete Skill");
        }
    };

    const handleAddRating = () => {
        setRatingFormData({
            PK_RATING_ID: "0",
            ratings: [{ RatingID: "0", RatingName: "", MinValue: "", MaxValue: "" }]
        });
        setOpenRatingModal(true);
    };

    const handleEditRating = (row) => {
        setRatingFormData({
            PK_RATING_ID: row.PKID,
            ratings: [
                {
                    RatingID: row.PKID,
                    RatingName: row.Name,
                    MinValue: row["Min Value"],
                    MaxValue: row["Max Value"]
                }
            ]
        });
        setOpenRatingModal(true);
    };

    const handleRatingFieldChange = (index, field, value) => {
        setRatingFormData((prev) => {
            const updated = [...prev.ratings];
            updated[index] = { ...updated[index], [field]: value };
            return { ...prev, ratings: updated };
        });
    };

    const handleAddRatingRow = () => {
        setRatingFormData((prev) => ({
            ...prev,
            ratings: [
                ...prev.ratings,
                { RatingID: "0", RatingName: "", MinValue: "", MaxValue: "" }
            ]
        }));
    };

    const handleRemoveRatingRow = (index) => {
        setRatingFormData((prev) => {
            if (prev.ratings.length === 1) return prev;
            const updated = prev.ratings.filter((_, i) => i !== index);
            return { ...prev, ratings: updated };
        });
    };

    const buildRatingXml = (ratings) => {
        const items = ratings
            .filter((r) => r.RatingName && r.RatingName.trim())
            .map(
                (r) =>
                    `<Table1><RATING_NAME>${r.RatingName.trim()}</RATING_NAME><MIN_RATING>${r.MinValue || 0}</MIN_RATING><MAX_RATING>${r.MaxValue || 0}</MAX_RATING></Table1>`
            )
            .join("");
        return `<NewDataSet>${items}</NewDataSet>`;
    };

    const handleSaveRating = async () => {
        for (let i = 0; i < ratingFormData.ratings.length; i++) {
            const r = ratingFormData.ratings[i];
            if (!r.RatingName || !r.RatingName.trim()) {
                toast.warn(`Please enter Rating Name for row ${i + 1}`);
                return;
            }
            if (r.MinValue === "" || r.MinValue === null) {
                toast.warn(`Please enter Min Value for row ${i + 1}`);
                return;
            }
            if (r.MaxValue === "" || r.MaxValue === null) {
                toast.warn(`Please enter Max Value for row ${i + 1}`);
                return;
            }
            if (Number(r.MaxValue) < Number(r.MinValue)) {
                toast.warn(`Max Value must be greater than Min Value for row ${i + 1}`);
                return;
            }
        }

        try {
            const payload = {
                XMLDATA: buildRatingXml(ratingFormData.ratings),
                PK_RATING_ID: ratingFormData.PK_RATING_ID || "0",
                ACTIONUSER: globalValue
            };

            await axios.post(
                `${config.apiBaseUrl}${config.endpoints.SaveRATING_MASTER}`,
                payload
            );

            toast.success(
                ratingFormData.PK_RATING_ID === "0"
                    ? "Rating saved successfully"
                    : "Rating updated successfully"
            );

            setOpenRatingModal(false);
            fetchRatings();
        } catch (error) {
            console.error(error);
            toast.error("Failed to save Rating");
        }
    };

    const confirmDeleteRating = async () => {
        try {
            const payload = {
                PK_RATING_ID: String(deleteRatingId),
                ACTIONUSER: globalValue,
                FLAG: "D"
            };

            await axios.post(
                `${config.apiBaseUrl}${config.endpoints.GetRATING_MASTER}`,
                payload
            );

            toast.success("Rating deleted successfully");
            setOpenDeleteRatingDialog(false);
            setDeleteRatingId(null);
            fetchRatings();
        } catch (error) {
            console.error(error);
            toast.error("Failed to delete Rating");
        }
    };

    const filteredSkillList = skillList.filter((row) => {
        if (!skillSearchText) return true;
        const text = skillSearchText.toLowerCase();
        return (
            String(row.Designation || "").toLowerCase().includes(text) ||
            String(row["Skills/Parameters"] || "").toLowerCase().includes(text) ||
            String(row["Skill Description"] || "").toLowerCase().includes(text) ||
            String(row.Status || "").toLowerCase().includes(text)
        );
    });

    const filteredRatingList = ratingList.filter((row) => {
        if (!ratingSearchText) return true;
        return String(row.Name || row.RatingName || "")
            .toLowerCase()
            .includes(ratingSearchText.toLowerCase());
    });

    const skillColumns = [
        {
            name: "Designation",
            selector: (row) => row.Designation,
            sortable: true,
            wrap: true,
            width: "250px"
        },
        {
            name: "Skills/Parameters",
            selector: (row) => row["Skills/Parameters"],
            sortable: true,
            wrap: true
        },
        {
            name: "Skill Description",
            selector: (row) => row["Skill Description"],
            sortable: true,
            wrap: true,
            cell: (row) => {
                const desc = row["Skill Description"] || "";
                return desc.length > 40 ? desc.substring(0, 40) + "..." : desc;
            }
        },
        {
            name: "Status",
            selector: (row) => row.Status,
            sortable: true,
            width: "120px"
        },
        {
            name: "Edit",
            cell: (row) => (
                <IconButton size="small" onClick={() => handleEditSkill(row)}>
                    <EditIcon fontSize="small" />
                </IconButton>
            ),
            width: "100px"
        },
        {
            name: "Delete",
            cell: (row) => (
                <IconButton
                    size="small"
                    onClick={() => {
                        setDeleteSkillId(row.ResourceId || row.SKILLID);
                        setOpenDeleteSkillDialog(true);
                    }}
                >
                    <DeleteIcon fontSize="small" />
                </IconButton>
            ),
            width: "100px"
        }
    ];

    const ratingColumns = [
        {
            name: "Name",
            selector: (row) => row.Name || row.RatingName,
            sortable: true,
            wrap: true
        },
        {
            name: "Min Value",
            selector: (row) => row["Min Value"] || row.MinValue,
            sortable: true,
            width: "180px"
        },
        {
            name: "Max Value",
            selector: (row) => row["Max Value"] || row.MaxValue,
            sortable: true,
            width: "180px"
        },
        {
            name: "Edit",
            cell: (row) => (
                <IconButton size="small" onClick={() => handleEditRating(row)}>
                    <EditIcon fontSize="small" />
                </IconButton>
            ),
            width: "100px"
        },
        {
            name: "Delete",
            cell: (row) => (
                <IconButton
                    size="small"
                    onClick={() => {
                        setDeleteRatingId(row.PKID);
                        setOpenDeleteRatingDialog(true);
                    }}
                >
                    <DeleteIcon fontSize="small" />
                </IconButton>
            ),
            width: "100px"
        }
    ];

    const customStyles = {
        headCells: {
            style: {
                fontWeight: 600,
                fontSize: "14px",
                color: "#333"
            }
        },
        rows: {
            style: { fontSize: "14px" }
        }
    };

    const accordionHoverSx = {
        transition: "all 0.2s ease",
        "&:hover": {
            color: "red",
            "& .MuiTypography-root": { color: "red" },
            "& .MuiSvgIcon-root": { color: "red" }
        }
    };

    return (
        <div className="container-fluid">

            <Accordion
                expanded={expanded === "panel1"}
                onChange={handlePanelChange("panel1")}
            >
                <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={accordionHoverSx}>
                    <Typography>
                        <span style={{ fontSize: "18px", fontWeight: 500 }}>
                            Skill / Parameters
                        </span>
                    </Typography>
                </AccordionSummary>

                <AccordionDetails>
                    <div className="container-fluid">

                        <div className="row mb-3">
                            <div className="col-12 d-flex justify-content-end align-items-center gap-3">
                                <Button
                                    onClick={handleAddSkill}
                                    sx={{
                                        color: "red",
                                        textTransform: "none",
                                        fontWeight: 500
                                    }}
                                >
                                    Add
                                </Button>
                            </div>
                        </div>

                        <div className="row mb-2">
                            <div className="col-12 d-flex justify-content-end align-items-center">
                                {showSkillSearch && (
                                    <TextField
                                        size="small"
                                        placeholder="Search..."
                                        value={skillSearchText}
                                        onChange={(e) => setSkillSearchText(e.target.value)}
                                        sx={{ mr: 1, width: "250px" }}
                                    />
                                )}
                                <IconButton
                                    onClick={() => setShowSkillSearch(!showSkillSearch)}
                                    sx={{ color: "red" }}
                                >
                                    <SearchIcon />
                                </IconButton>
                            </div>
                        </div>

                        <DataTable
                            columns={skillColumns}
                            data={filteredSkillList}
                            pagination
                            highlightOnHover
                            striped
                            responsive
                            paginationRowsPerPageOptions={[10, 20, 50, 100]}
                            paginationComponentOptions={{
                                rowsPerPageText: "Show",
                                rangeSeparatorText: "of"
                            }}
                            customStyles={customStyles}
                            noDataComponent="No Skills found"
                        />

                    </div>
                </AccordionDetails>
            </Accordion>

            <Accordion
                expanded={expanded === "panel2"}
                onChange={handlePanelChange("panel2")}
                sx={{ mt: 2 }}
            >
                <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={accordionHoverSx}>
                    <Typography>
                        <span style={{ fontSize: "18px", fontWeight: 500 }}>
                            Rating Scale
                        </span>
                    </Typography>
                </AccordionSummary>

                <AccordionDetails>
                    <div className="container-fluid">

                        <div className="row mb-3">
                            <div className="col-12 d-flex justify-content-end align-items-center gap-3">
                                <Button
                                    onClick={handleAddRating}
                                    sx={{
                                        color: "red",
                                        textTransform: "none",
                                        fontWeight: 500
                                    }}
                                >
                                    Add
                                </Button>
                            </div>
                        </div>

                        <div className="row mb-2">
                            <div className="col-12 d-flex justify-content-end align-items-center">
                                {showRatingSearch && (
                                    <TextField
                                        size="small"
                                        placeholder="Search..."
                                        value={ratingSearchText}
                                        onChange={(e) => setRatingSearchText(e.target.value)}
                                        sx={{ mr: 1, width: "250px" }}
                                    />
                                )}
                                <IconButton
                                    onClick={() => setShowRatingSearch(!showRatingSearch)}
                                    sx={{ color: "red" }}
                                >
                                    <SearchIcon />
                                </IconButton>
                            </div>
                        </div>

                        <DataTable
                            columns={ratingColumns}
                            data={filteredRatingList}
                            pagination
                            highlightOnHover
                            striped
                            responsive
                            paginationRowsPerPageOptions={[10, 20, 50, 100]}
                            paginationComponentOptions={{
                                rowsPerPageText: "Show",
                                rangeSeparatorText: "of"
                            }}
                            customStyles={customStyles}
                            noDataComponent="No Ratings found"
                        />

                    </div>
                </AccordionDetails>
            </Accordion>

            {/* Skill Add/Edit Modal */}
            <Dialog
                open={openSkillModal}
                onClose={() => setOpenSkillModal(false)}
                maxWidth="lg"
                fullWidth
                PaperProps={{ sx: { borderRadius: 2 } }}
            >
                <DialogTitle sx={{ borderBottom: "1px solid #eee", py: 1.5 }}>
                    <div className="d-flex justify-content-between align-items-center">
                        <Typography sx={{ fontSize: "18px", fontWeight: 500 }}>
                            {skillFormData.ResourceId === "0" ? "Add Skill" : "Edit Skill"}
                        </Typography>
                        <IconButton size="small" onClick={() => setOpenSkillModal(false)}>
                            <CloseIcon />
                        </IconButton>
                    </div>
                </DialogTitle>

                <DialogContent sx={{ marginTop: "10px", py: 3 }}>
                    <div>

                        <div className="row align-items-center mb-3">
                            <div className="col-2">Designation</div>
                            <div className="col-10">
                                <FormControl fullWidth size="small">
                                    <Select
                                        value={skillFormData.FK_DES_CODE}
                                        onChange={(e) =>
                                            setSkillFormData((prev) => ({
                                                ...prev,
                                                FK_DES_CODE: e.target.value
                                            }))
                                        }
                                        displayEmpty
                                        sx={{
                                            "& fieldset": { borderLeft: "2px solid red" }
                                        }}
                                    >
                                        <MenuItem value="">Select Designation</MenuItem>
                                        {positionData?.empdesig?.map((Item) => (
                                            <MenuItem key={Item.dCode} value={Item.dCode}>
                                                {Item.dname}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </div>
                        </div>

                        {skillFormData.skills.map((skill, index) => (
                            <div className="row align-items-center mb-2" key={index}>
                                <div className="col-2">
                                    {index === 0 ? "Skills/Parameters" : ""}
                                </div>
                                <div className="col-4">
                                    <TextField
                                        fullWidth
                                        size="small"
                                        placeholder="Skills/Parameters"
                                        value={skill.SkillName}
                                        onChange={(e) =>
                                            handleSkillFieldChange(index, "SkillName", e.target.value)
                                        }
                                        sx={{
                                            "& .MuiOutlinedInput-root fieldset": {
                                                borderLeft: "2px solid red"
                                            }
                                        }}
                                    />
                                </div>
                                <div className="col-1 text-center">
                                    {index === 0 ? "Description" : ""}
                                </div>
                                <div className="col-4">
                                    <TextField
                                        fullWidth
                                        size="small"
                                        placeholder="Description"
                                        value={skill.Description}
                                        onChange={(e) =>
                                            handleSkillFieldChange(index, "Description", e.target.value)
                                        }
                                        sx={{
                                            "& .MuiOutlinedInput-root fieldset": {
                                                borderLeft: "2px solid red"
                                            }
                                        }}
                                    />
                                </div>
                                <div className="col-1 d-flex align-items-center">
                                    {index === 0 ? (
                                        <IconButton
                                            size="small"
                                            onClick={handleAddSkillRow}
                                            sx={{ color: "#333" }}
                                        >
                                            <AddIcon fontSize="small" />
                                        </IconButton>
                                    ) : (
                                        <IconButton
                                            size="small"
                                            onClick={() => handleRemoveSkillRow(index)}
                                            sx={{ color: "#333" }}
                                        >
                                            <RemoveIcon fontSize="small" />
                                        </IconButton>
                                    )}
                                </div>
                            </div>
                        ))}

                        <div className="row align-items-center mb-3 mt-3">
                            <div className="col-2">Status</div>
                            <div className="col-10">
                                <Checkbox
                                    checked={skillFormData.STATUS === "Y"}
                                    onChange={(e) =>
                                        setSkillFormData((prev) => ({
                                            ...prev,
                                            STATUS: e.target.checked ? "Y" : "N"
                                        }))
                                    }
                                    sx={{ p: 0 }}
                                />
                            </div>
                        </div>

                    </div>
                </DialogContent>

                <DialogActions sx={{ borderTop: "1px solid #eee", px: 3, py: 2 }}>
                    <Button
                        onClick={() => setOpenSkillModal(false)}
                        variant="outlined"
                        sx={{
                            textTransform: "none",
                            color: "#333",
                            borderColor: "#ccc",
                            "&:hover": { borderColor: "#999", backgroundColor: "#f5f5f5" }
                        }}
                    >
                        Close
                    </Button>
                    <Button
                        onClick={handleSaveSkill}
                        variant="contained"
                        sx={{
                            backgroundColor: "#f0ad4e",
                            color: "#fff",
                            textTransform: "none",
                            fontWeight: 500,
                            px: 4,
                            "&:hover": { backgroundColor: "#ec971f" }
                        }}
                    >
                        Save
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Rating Add/Edit Modal */}
            <Dialog
                open={openRatingModal}
                onClose={() => setOpenRatingModal(false)}
                maxWidth="md"
                fullWidth
                PaperProps={{ sx: { borderRadius: 2 } }}
            >
                <DialogTitle sx={{ borderBottom: "1px solid #eee", py: 2, textAlign: "center" }}>
                    <div className="d-flex justify-content-between align-items-center">
                        <div style={{ width: "24px" }}></div>
                        <Typography sx={{ fontSize: "20px", fontWeight: 500 }}>
                            Add New
                        </Typography>
                        <IconButton size="small" onClick={() => setOpenRatingModal(false)}>
                            <CloseIcon />
                        </IconButton>
                    </div>
                </DialogTitle>

                <DialogContent sx={{ py: 3 }}>
                    <div className="container-fluid">

                        <div className="row mb-2">
                            <div className="col-3"><strong>Rating Name</strong></div>
                            <div className="col-3"><strong>Min Value</strong></div>
                            <div className="col-3"><strong>Max Value</strong></div>
                            <div className="col-3"></div>
                        </div>

                        {ratingFormData.ratings.map((rating, index) => (
                            <div className="row align-items-center mb-2" key={index}>
                                <div className="col-3">
                                    <TextField
                                        fullWidth
                                        size="small"
                                        placeholder="Name"
                                        value={rating.RatingName}
                                        onChange={(e) =>
                                            handleRatingFieldChange(index, "RatingName", e.target.value)
                                        }
                                        sx={{
                                            "& .MuiOutlinedInput-root fieldset": {
                                                borderLeft: "2px solid red"
                                            }
                                        }}
                                    />
                                </div>
                                <div className="col-3">
                                    <TextField
                                        fullWidth
                                        size="small"
                                        type="number"
                                        placeholder="Min Value"
                                        value={rating.MinValue}
                                        onChange={(e) =>
                                            handleRatingFieldChange(index, "MinValue", e.target.value)
                                        }
                                        inputProps={{ step: "0.01" }}
                                        sx={{
                                            "& .MuiOutlinedInput-root fieldset": {
                                                borderLeft: "2px solid red"
                                            }
                                        }}
                                    />
                                </div>
                                <div className="col-3">
                                    <TextField
                                        fullWidth
                                        size="small"
                                        type="number"
                                        placeholder="Max Value"
                                        value={rating.MaxValue}
                                        onChange={(e) =>
                                            handleRatingFieldChange(index, "MaxValue", e.target.value)
                                        }
                                        inputProps={{ step: "0.01" }}
                                        sx={{
                                            "& .MuiOutlinedInput-root fieldset": {
                                                borderLeft: "2px solid red"
                                            }
                                        }}
                                    />
                                </div>
                                <div className="col-3 d-flex align-items-center">
                                    {index === 0 ? (
                                        <Button
                                            variant="outlined"
                                            onClick={handleAddRatingRow}
                                            sx={{
                                                minWidth: "40px",
                                                width: "40px",
                                                height: "40px",
                                                p: 0,
                                                color: "#333",
                                                borderColor: "#ccc",
                                                backgroundColor: "#f5f5f5",
                                                "&:hover": {
                                                    borderColor: "#999",
                                                    backgroundColor: "#e9e9e9"
                                                }
                                            }}
                                        >
                                            +
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="outlined"
                                            onClick={() => handleRemoveRatingRow(index)}
                                            sx={{
                                                minWidth: "40px",
                                                width: "40px",
                                                height: "40px",
                                                p: 0,
                                                color: "#333",
                                                borderColor: "#ccc",
                                                "&:hover": {
                                                    borderColor: "#999",
                                                    backgroundColor: "#f5f5f5"
                                                }
                                            }}
                                        >
                                            -
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}

                    </div>
                </DialogContent>

                <DialogActions sx={{ borderTop: "1px solid #eee", px: 3, py: 2 }}>
                    <Button
                        onClick={() => setOpenRatingModal(false)}
                        variant="outlined"
                        sx={{
                            textTransform: "none",
                            color: "#333",
                            borderColor: "#ccc",
                            "&:hover": { borderColor: "#999", backgroundColor: "#f5f5f5" }
                        }}
                    >
                        Close
                    </Button>
                    <Button
                        onClick={handleSaveRating}
                        variant="contained"
                        sx={{
                            backgroundColor: "#f0ad4e",
                            color: "#fff",
                            textTransform: "none",
                            fontWeight: 500,
                            px: 4,
                            "&:hover": { backgroundColor: "#ec971f" }
                        }}
                    >
                        Submit
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Skill Confirmation */}
            <Dialog
                open={openDeleteSkillDialog}
                onClose={() => setOpenDeleteSkillDialog(false)}
            >
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <Typography>Are you sure you want to delete this Skill?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDeleteSkillDialog(false)}>Cancel</Button>
                    <Button
                        onClick={confirmDeleteSkill}
                        variant="contained"
                        color="error"
                    >
                        OK
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Rating Confirmation */}
            <Dialog
                open={openDeleteRatingDialog}
                onClose={() => setOpenDeleteRatingDialog(false)}
            >
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <Typography>Are you sure you want to delete this Rating?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDeleteRatingDialog(false)}>Cancel</Button>
                    <Button
                        onClick={confirmDeleteRating}
                        variant="contained"
                        color="error"
                    >
                        OK
                    </Button>
                </DialogActions>
            </Dialog>

            <ToastContainer />
        </div>
    );
};

export default Skill;