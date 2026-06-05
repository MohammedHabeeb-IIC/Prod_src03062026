import React, { useState, useRef, useEffect } from "react";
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
import DataTable from "react-data-table-component";
import axios from "axios";
import config from "../config";
import { useGlobal } from "../GlobalContext";
import { ToastContainer, toast } from "react-toastify";


const Position = () => {
    const { globalValue } = useGlobal();
    const fileInputRef = useRef(null);

    const [expanded, setExpanded] = useState([]);

    const [jobList, setJobList] = useState([]);
    const [jobSearchText, setJobSearchText] = useState("");
    const [showJobSearch, setShowJobSearch] = useState(false);

    const [holdReasonList, setHoldReasonList] = useState([]);
    const [holdSearchText, setHoldSearchText] = useState("");
    const [showHoldSearch, setShowHoldSearch] = useState(false);

    const [openHoldModal, setOpenHoldModal] = useState(false);
    const [holdFormData, setHoldFormData] = useState({
        REASON_ID: "0",
        REASON_DESC: "",
        ACTION: "INSERT"
    });

    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState(null);

    const [openJobModal, setOpenJobModal] = useState(false);
    const [positionData, setPositionData] = useState([]);
    const [uploadedFileName, setUploadedFileName] = useState("");
    const [jobFormData, setJobFormData] = useState({
        JDID: "0",
        FK_DESIG: "",
        JOB_DESC: "",
        STATUS: "Y",
        JDFILE: ""
    });

    const handlePanelChange = (panel) => (event, isExpanded) => {
        setExpanded((prev) =>
            isExpanded ? [...prev, panel] : prev.filter((p) => p !== panel)
        );

        if (isExpanded && panel === "panel1" && jobList.length === 0) {
            fetchJobDescriptions();
        }

        if (isExpanded && panel === "panel2" && holdReasonList.length === 0) {
            fetchHoldReasons();
        }
    };

    const fetchJobDescriptions = async () => {
        try {
            const payload = {
                JDID: "",
                Type: "1",//3 delet
                logged: globalValue
            };

            const response = await axios.post(
                `${config.apiBaseUrl}${config.endpoints.LoadJobDetails}`,
                payload
            );

            setJobList(response.data || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load Job Descriptions");
        }
    };

    const fetchHoldReasons = async () => {
        try {
            const payload = {
                REASON_ID: null,
                REASON_DESC: "",
                ACTIONUSER: globalValue,
                ACTION: "SELECT"
            };

            const response = await axios.post(
                `${config.apiBaseUrl}${config.endpoints.HoldReasonList}`,
                payload
            );

            setHoldReasonList(response.data || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load Hold Reasons");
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

    const handleAddJobDescription = async () => {
        setJobFormData({
            JDID: "0",
            FK_DESIG: "",
            JOB_DESC: "",
            STATUS: "Y",
            JDFILE: ""
        });
        setUploadedFileName("");
        if (positionData.length === 0 || !positionData?.empdesig) {
            await fetchDesignations();
        }
        setOpenJobModal(true);
    };

    const handleEditJobDescription = async (row) => {
        let designations = positionData;
        if (!designations?.empdesig) {
            designations = await fetchDesignations();
        }

        let resolvedDesigCode = row.FK_DESIG || row.fk_desig || row.DesignationCode || "";

        if (!resolvedDesigCode && row.Designation && designations?.empdesig) {
            const matched = designations.empdesig.find((d) => d.dname === row.Designation);
            if (matched) resolvedDesigCode = matched.dCode;
        }

        setJobFormData({
            JDID: row.PK_JDID,
            FK_DESIG: resolvedDesigCode,
            JOB_DESC: row["Job Description"] || "",
            STATUS: row.Status === "Active" ? "Y" : (row.STATUS || row.status || "N"),
            JDFILE: ""
        });
        setUploadedFileName(row.File || "");
        setOpenJobModal(true);
    };

    const handleDeleteJobDescription = async (Id) => {
        try {
            const payload = {
                JDID: Id,
                Type: "3",//3 delet
                logged: globalValue
            };

            const response = await axios.post(
                `${config.apiBaseUrl}${config.endpoints.LoadJobDetails}`,
                payload
            );
            fetchJobDescriptions();
        } catch (error) {
            console.error(error);
            toast.error("Failed to Delete Job Descriptions");
        }
    };

    const handleJobFormChange = (field, value) => {
        setJobFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const allowedTypes = [
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "application/pdf"
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.warn("Only Word, Excel, and PDF files are allowed");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.warn("File size must be less than 5 MB");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            const base64 = reader.result.split(",")[1];
            setJobFormData((prev) => ({ ...prev, JDFILE: base64 }));
            setUploadedFileName(file.name);
        };
        reader.readAsDataURL(file);
    };

    const handleSaveJobDescription = async () => {
        if (!jobFormData.FK_DESIG) {
            toast.warn("Please select Designation");
            return;
        }

        if (!jobFormData.JOB_DESC || !jobFormData.JOB_DESC.trim()) {
            toast.warn("Please enter Job Description");
            return;
        }

        try {
            const payload = {
                JDID: jobFormData.JDID || "0",
                JOB_DESC: jobFormData.JOB_DESC,
                FK_DESIG: jobFormData.FK_DESIG,
                JDFILE: jobFormData.JDFILE || "",
                STATUS: jobFormData.STATUS === "Y" ? "1" : "0",
                logged: globalValue
            };

            await axios.post(
                `${config.apiBaseUrl}${config.endpoints.JobDetailsSaving}`,
                payload
            );

            toast.success(
                jobFormData.JDID === "0"
                    ? "Job Description saved successfully"
                    : "Job Description updated successfully"
            );

            setOpenJobModal(false);
            fetchJobDescriptions();
        } catch (error) {
            console.error(error);
            toast.error("Failed to save Job Description");
        }
    };

    const handleAddHoldReason = () => {
        setHoldFormData({
            REASON_ID: null,
            REASON_DESC: "",
            ACTION: "INSERT"
        });
        setOpenHoldModal(true);
    };

    const handleEditHoldReason = (row) => {
        setHoldFormData({
            REASON_ID: row.ReasonId,
            REASON_DESC: row.Reason,
            ACTION: "UPDATE"
        });
        setOpenHoldModal(true);
    };

    const handleSaveHoldReason = async () => {
        if (!holdFormData.REASON_DESC) {
            toast.warn("Please enter Hold Reason");
            return;
        }

        try {
            const payload = {
                REASON_ID: holdFormData.REASON_ID,
                REASON_DESC: holdFormData.REASON_DESC,
                ACTIONUSER: globalValue,
                ACTION: holdFormData.ACTION
            };

            await axios.post(
                `${config.apiBaseUrl}${config.endpoints.HoldReasonList}`,
                payload
            );

            toast.success(
                holdFormData.ACTION === "INSERT"
                    ? "Hold Reason added successfully"
                    : "Hold Reason updated successfully"
            );

            setOpenHoldModal(false);
            fetchHoldReasons();
        } catch (error) {
            console.error(error);
            toast.error("Failed to save Hold Reason");
        }
    };

    const handleDeleteHoldReason = (row) => {
        setDeleteTargetId(row.ReasonId);
        setOpenDeleteDialog(true);
    };

    const confirmDeleteHoldReason = async () => {
        try {
            const payload = {
                REASON_ID: String(deleteTargetId),
                REASON_DESC: "",
                ACTIONUSER: globalValue,
                ACTION: "DELETE"
            };

            await axios.post(
                `${config.apiBaseUrl}${config.endpoints.HoldReasonList}`,
                payload
            );

            toast.success("Hold Reason deleted successfully");
            setOpenDeleteDialog(false);
            setDeleteTargetId(null);
            fetchHoldReasons();
        } catch (error) {
            console.error(error);
            toast.error("Failed to delete Hold Reason");
        }
    };

    const filteredJobList = jobList.filter((row) => {
        if (!jobSearchText) return true;
        const text = jobSearchText.toLowerCase();
        return (
            String(row.Designation || "").toLowerCase().includes(text) ||
            String(row["Job Description"] || "").toLowerCase().includes(text) ||
            String(row.Status || "").toLowerCase().includes(text)
        );
    });

    const filteredHoldList = holdReasonList.filter((row) => {
        if (!holdSearchText) return true;
        return String(row.REASON_DESC || row.reason_desc || "")
            .toLowerCase()
            .includes(holdSearchText.toLowerCase());
    });

    const jobColumns = [
        {
            name: "Designation",
            selector: (row) => row.Designation,
            sortable: true,
            wrap: true,
            width: "250px"
        },
        {
            name: "Job Description",
            selector: (row) => row["Job Description"],
            sortable: true,
            wrap: true,
            cell: (row) => {
                const desc = row["Job Description"] || "";
                return desc.length > 40 ? desc.substring(0, 40) + "..." : desc;
            }
        },
        {
            name: "Status",
            selector: (row) => row.Status,
            sortable: true,
            width: "150px"
        },
        {
            name: "File",
            selector: (row) => row.File,
            width: "100px"
        },
        {
            name: "Edit",
            cell: (row) => (
                <IconButton size="small" onClick={() => handleEditJobDescription(row)}>
                    <EditIcon fontSize="small" />
                </IconButton>
            ),
            width: "100px"
        },
        {
            name: "Delete",
            cell: (row) => (
                <IconButton size="small" onClick={() => handleDeleteJobDescription(row.PK_JDID)}>
                    <DeleteIcon fontSize="small" />
                </IconButton>
            ),
            width: "100px"
        }
    ];

    const holdColumns = [
        {
            name: "Hold Reason",
            selector: (row) => row.Reason,
            sortable: true,
            wrap: true
        },
        {
            name: "Edit",
            cell: (row) => (
                <IconButton size="small" onClick={() => handleEditHoldReason(row)}>
                    <EditIcon fontSize="small" />
                </IconButton>
            ),
            width: "120px"
        },
        {
            name: "Delete",
            cell: (row) => (
                <IconButton size="small" onClick={() => handleDeleteHoldReason(row)}>
                    <DeleteIcon fontSize="small" />
                </IconButton>
            ),
            width: "120px"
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

    return (

        
        <div className="container-fluid">

            <Accordion
                expanded={expanded.includes("panel1")}
                onChange={handlePanelChange("panel1")}
            >
                <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{
                    transition: "all 0.2s ease",
                    "&:hover": {
                        color: "red",
                        "& .MuiTypography-root": {
                            color: "red"
                        },
                        "& .MuiSvgIcon-root": {
                            color: "red"
                        }
                    }
                }}>
                    <Typography>
                        <span style={{ fontSize: "18px", fontWeight: 500 }}>
                            Job Description
                        </span>
                    </Typography>
                </AccordionSummary>

                <AccordionDetails>
                    <div className="container-fluid">

                        <div className="row mb-3">
                            <div className="col-12 d-flex justify-content-end align-items-center gap-3">
                                <Button
                                    onClick={handleAddJobDescription}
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
                                {showJobSearch && (
                                    <TextField
                                        size="small"
                                        placeholder="Search..."
                                        value={jobSearchText}
                                        onChange={(e) => setJobSearchText(e.target.value)}
                                        sx={{ mr: 1, width: "250px" }}
                                    />
                                )}
                                <IconButton
                                    onClick={() => setShowJobSearch(!showJobSearch)}
                                    sx={{ color: "red" }}
                                >
                                    <SearchIcon />
                                </IconButton>
                            </div>
                        </div>

                        <DataTable
                            columns={jobColumns}
                            data={filteredJobList}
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
                            noDataComponent="No Job Descriptions found"
                        />

                    </div>
                </AccordionDetails>
            </Accordion>

            <Accordion
                expanded={expanded.includes("panel2")}
                onChange={handlePanelChange("panel2")}
                sx={{ mt: 2 }}
            >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}
                    sx={{
                        transition: "all 0.2s ease",
                        "&:hover": {
                            color: "red",
                            "& .MuiTypography-root": {
                                color: "red"
                            },
                            "& .MuiSvgIcon-root": {
                                color: "red"
                            }
                        }
                    }}>
                    <Typography>
                        <span style={{ fontSize: "18px", fontWeight: 500 }}>
                            Hold Reason
                        </span>
                    </Typography>
                </AccordionSummary>

                <AccordionDetails>
                    <div className="container-fluid">

                        <div className="row mb-3">
                            <div className="col-12 d-flex justify-content-end align-items-center gap-2">
                                <IconButton
                                    onClick={() => setShowHoldSearch(!showHoldSearch)}
                                    sx={{ color: "red" }}
                                >
                                    <SearchIcon />
                                </IconButton>
                                <Button
                                    onClick={handleAddHoldReason}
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

                        {showHoldSearch && (
                            <div className="row mb-2">
                                <div className="col-12 d-flex justify-content-end">
                                    <TextField
                                        size="small"
                                        placeholder="Search..."
                                        value={holdSearchText}
                                        onChange={(e) => setHoldSearchText(e.target.value)}
                                        sx={{ width: "250px" }}
                                    />
                                </div>
                            </div>
                        )}

                        <DataTable
                            columns={holdColumns}
                            data={filteredHoldList}
                            pagination
                            highlightOnHover
                            striped
                            responsive
                            paginationRowsPerPageOptions={[10, 20, 50, 100]}
                            paginationComponentOptions={{
                                rowsPerPageText: "Row count:",
                                rangeSeparatorText: "of"
                            }}
                            customStyles={customStyles}
                            noDataComponent="No Hold Reasons found"
                        />

                    </div>
                </AccordionDetails>
            </Accordion>

            {/* Job Description Add/Edit Modal */}
            <Dialog
                open={openJobModal}
                onClose={() => setOpenJobModal(false)}
                maxWidth="lg"
                fullWidth
                PaperProps={{ sx: { borderRadius: 2 } }}
            >
                <DialogTitle sx={{ borderBottom: "1px solid #eee", py: 1.5 }}>
                    <div className="d-flex justify-content-between align-items-center">
                        <Typography sx={{ fontSize: "18px", fontWeight: 500 }}>
                            {jobFormData.JDID === "0" ? "Add Job Description" : "Edit Job Description"}
                        </Typography>
                        <IconButton size="small" onClick={() => setOpenJobModal(false)}>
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
                                        value={jobFormData.FK_DESIG}
                                        onChange={(e) => handleJobFormChange("FK_DESIG", e.target.value)}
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

                        <div className="row mb-3">
                            <div className="col-2 pt-2">Job Description</div>
                            <div className="col-10">
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={8}
                                    size="small"
                                    value={jobFormData.JOB_DESC}
                                    onChange={(e) => handleJobFormChange("JOB_DESC", e.target.value)}
                                    placeholder="Enter the job description here..."
                                    sx={{
                                        "& .MuiOutlinedInput-root fieldset": {
                                            borderLeft: "2px solid red"
                                        }
                                    }}
                                />
                            </div>
                        </div>

                        <div className="row align-items-center mb-3">
                            <div className="col-2">Status</div>
                            <div className="col-10">
                                <Checkbox
                                    checked={jobFormData.STATUS === "Y"}
                                    onChange={(e) =>
                                        handleJobFormChange("STATUS", e.target.checked ? "Y" : "N")
                                    }
                                    sx={{ p: 0 }}
                                />
                            </div>
                        </div>

                        <div className="row align-items-center mb-3">
                            <div className="col-2">Upload File (Word, Excel & Pdf)</div>
                            <div className="col-10 d-flex align-items-center gap-3">
                                <Button
                                    variant="outlined"
                                    onClick={() => fileInputRef.current?.click()}
                                    sx={{
                                        textTransform: "none",
                                        color: "#333",
                                        borderColor: "#ccc",
                                        "&:hover": {
                                            borderColor: "#999",
                                            backgroundColor: "#f5f5f5"
                                        }
                                    }}
                                >
                                    Upload
                                </Button>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".doc,.docx,.xls,.xlsx,.pdf"
                                    hidden
                                    onChange={handleFileUpload}
                                />

                                {uploadedFileName && (
                                    <Typography sx={{ fontSize: "13px", color: "#555" }}>
                                        {uploadedFileName}
                                    </Typography>
                                )}
                            </div>
                        </div>

                    </div>
                </DialogContent>

                <DialogActions sx={{ borderTop: "1px solid #eee", px: 3, py: 2 }}>
                    <Button
                        onClick={() => setOpenJobModal(false)}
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
                        onClick={handleSaveJobDescription}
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

            {/* Hold Reason Add/Edit Modal */}
            <Dialog
                open={openHoldModal}
                onClose={() => setOpenHoldModal(false)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle>
                    {holdFormData.ACTION === "INSERT" ? "Add Hold Reason" : "Edit Hold Reason"}
                </DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Hold Reason"
                        fullWidth
                        size="small"
                        value={holdFormData.REASON_DESC}
                        onChange={(e) =>
                            setHoldFormData((prev) => ({
                                ...prev,
                                REASON_DESC: e.target.value
                            }))
                        }
                        sx={{
                            mt: 2,
                            "& .MuiOutlinedInput-root fieldset": {
                                borderLeft: "2px solid red"
                            }
                        }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenHoldModal(false)}>Cancel</Button>
                    <Button
                        onClick={handleSaveHoldReason}
                        variant="contained"
                        sx={{
                            backgroundColor: "#f0ad4e",
                            "&:hover": { backgroundColor: "#ec971f" }
                        }}
                    >
                        Save
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <Typography>Are you sure you want to delete this Hold Reason?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
                    <Button
                        onClick={confirmDeleteHoldReason}
                        variant="contained"
                        color="error"
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
            <ToastContainer />
        </div>
    );
};

export default Position;