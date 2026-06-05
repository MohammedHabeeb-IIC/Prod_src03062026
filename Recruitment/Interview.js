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
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DataTable from "react-data-table-component";
import axios from "axios";
import config from "../config";
import { useGlobal } from "../GlobalContext";
import { ToastContainer, toast } from "react-toastify";

const Interview = () => {
    const { globalValue } = useGlobal();

    const [expanded, setExpanded] = useState(null);

    const [roundList, setRoundList] = useState([]);
    const [roundSearchText, setRoundSearchText] = useState("");
    const [showRoundSearch, setShowRoundSearch] = useState(false);

    const [openRoundModal, setOpenRoundModal] = useState(false);
    const [positionData, setPositionData] = useState([]);

    const [roundFormData, setRoundFormData] = useState({
        ResourceId: "0",
        FK_DES_CODE_max: [],
        STATUS: "Y",
        rounds: [{ RoundID: "0", RoundName: "" }]
    });

    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState(null);

    const [aggregateList, setAggregateList] = useState([]);

    const handlePanelChange = (panel) => (event, isExpanded) => {
        setExpanded(isExpanded ? panel : null);

        if (isExpanded && panel === "panel1" && roundList.length === 0) {
            fetchRoundDetails();
        }

        if (isExpanded && panel === "panel2" && aggregateList.length === 0) {
            fetchAggregateRating();
        }
    };

    const fetchRoundDetails = async () => {
        try {
            const payload = {
                ROUNDID: null,
                Type: "1",
                logged: globalValue
            };

            const response = await axios.post(
                `${config.apiBaseUrl}${config.endpoints.LoadROUNDDETAILS}`,
                payload
            );

            setRoundList(response.data || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load Rounds");
        }
    };

    const fetchAggregateRating = async () => {
        try {
            const payload = {
                FLAG: "S",
                ROUNDDATA_max: "",
                ACTIONUSER: globalValue
            };

            const response = await axios.post(
                `${config.apiBaseUrl}${config.endpoints.AggregateRattingLoadSave}`,
                payload
            );

            setAggregateList(response.data || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load Aggregate Rating");
        }
    };

    const fetchDesignations = async () => {
        try {
            const empResponse = await fetch(
                `${config.apiBaseUrl}${config.endpoints.GetEmpPositionMasterDataset}`
            );
            const empData = await empResponse.json();
            setPositionData(empData[0]);
            return empData[0];
        } catch (error) {
            console.error("Error fetching data:", error);
            return null;
        }
    };

    const handleAddRound = async () => {
        setRoundFormData({
            ResourceId: "0",
            FK_DES_CODE_max: [],
            STATUS: "Y",
            rounds: [{ RoundID: "0", RoundName: "" }]
        });
        if (positionData.length === 0 || !positionData?.empdesig) {
            await fetchDesignations();
        }
        setOpenRoundModal(true);
    };

    const handleEditRound = async (row) => {
        let designations = positionData;
        if (!designations?.empdesig) {
            designations = await fetchDesignations();
        }

        let resolvedDesigCode = "";

        if (row.Designation && designations?.empdesig) {
            const rowName = String(row.Designation).trim().toLowerCase();
            const matched = designations.empdesig.find(
                (d) => String(d.dname).trim().toLowerCase() === rowName
            );
            if (matched) resolvedDesigCode = matched.dCode;
        }

        setRoundFormData({
            ResourceId: row.ROUND_ID,
            FK_DES_CODE_max: resolvedDesigCode,
            STATUS: row.Status === "Active" ? "Y" : (row.STATUS || row.status || "N"),
            rounds: row.rounds && row.rounds.length > 0
                ? row.rounds
                : [
                    {
                        RoundID: row.RoundID || row.ROUNDID || "0",
                        RoundName: row.Round || row.RoundName || ""
                    }
                ]
        });

        setOpenRoundModal(true);
    };

    const handleDeleteRound = async (Id) => {
        try {
            const payload = {
                ROUNDID: Id,
                Type: "3",
                logged: globalValue
            };

            await axios.post(
                `${config.apiBaseUrl}${config.endpoints.LoadROUNDDETAILS}`,
                payload
            );

            toast.success("Round deleted successfully");
            fetchRoundDetails();
        } catch (error) {
            console.error(error);
            toast.error("Failed to delete Round");
        }
    };

    const handleRoundFieldChange = (index, value) => {
        setRoundFormData((prev) => {
            const updated = [...prev.rounds];
            updated[index] = { ...updated[index], RoundName: value };
            return { ...prev, rounds: updated };
        });
    };

    const handleAddRoundField = () => {
        setRoundFormData((prev) => ({
            ...prev,
            rounds: [...prev.rounds, { RoundID: "0", RoundName: "" }]
        }));
    };

    const handleRemoveRoundField = (index) => {
        setRoundFormData((prev) => {
            if (prev.rounds.length === 1) return prev;
            const updated = prev.rounds.filter((_, i) => i !== index);
            return { ...prev, rounds: updated };
        });
    };

    const buildRoundXml = (rounds) => {
        const items = rounds
            .filter((r) => r.RoundName && r.RoundName.trim())
            .map(
                (r) =>
                    `<ROUNDDESCRPITION><RoundID>${r.RoundID || "0"}</RoundID><RoundName>${r.RoundName.trim()}</RoundName></ROUNDDESCRPITION>`
            )
            .join("");
        return `<NewDataSet>${items}</NewDataSet>`;
    };

    const handleSaveRound = async () => {
        if (!roundFormData.FK_DES_CODE_max) {
            toast.warn("Please select Designation");
            return;
        }

        const validRounds = roundFormData.rounds.filter(
            (r) => r.RoundName && r.RoundName.trim()
        );

        if (validRounds.length === 0) {
            toast.warn("Please enter at least one Round");
            return;
        }

        try {
            const payload = {
                ROUNDDESCRIPTION_max: buildRoundXml(roundFormData.rounds),
                FK_DES_CODE_max: roundFormData.FK_DES_CODE_max,
                STATUS: roundFormData.STATUS === "Y" ? "1" : "0",
                logged: globalValue,
                ResourceId: roundFormData.ResourceId || "0"
            };

            await axios.post(
                `${config.apiBaseUrl}${config.endpoints.ROUNDDETAILSaving}`,
                payload
            );

            toast.success(
                roundFormData.ResourceId === "0"
                    ? "Round saved successfully"
                    : "Round updated successfully"
            );

            setOpenRoundModal(false);
            fetchRoundDetails();
        } catch (error) {
            console.error(error);
            toast.error("Failed to save Round");
        }
    };

    const handleAggregateChange = (index, field, value) => {
        setAggregateList((prev) => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            return updated;
        });
    };

    const buildAggregateXml = (list) => {
        const items = list
            .map((item) => {
                const descr = item.Status || item.status || "";
                const min = item.MinRating || item["Min Rating"] || item.min_rating || "0";
                const max = item.MaxRating || item["Max Rating"] || item.max_rating || "0";
                return `<Table1><DESCR>${descr}</DESCR><MIN_R>${min}</MIN_R><MAX_R>${max}</MAX_R></Table1>`;
            })
            .join("");
        return `<NewDataSet>${items}</NewDataSet>`;
    };

    const handleUpdateAggregate = async () => {
        for (const item of aggregateList) {
            const min = Number(item.MinRating || item["Min Rating"] || 0);
            const max = Number(item.MaxRating || item["Max Rating"] || 0);

            if (max < min) {
                toast.warn(`Max Rating must be greater than Min Rating for ${item.Status || item.status}`);
                return;
            }
        }

        try {
            const payload = {
                FLAG: "I",
                ROUNDDATA_max: buildAggregateXml(aggregateList),
                ACTIONUSER: globalValue
            };

            await axios.post(
                `${config.apiBaseUrl}${config.endpoints.AggregateRattingLoadSave}`,
                payload
            );

            toast.success("Aggregate Rating updated successfully");
            fetchAggregateRating();
        } catch (error) {
            console.error(error);
            toast.error("Failed to update Aggregate Rating");
        }
    };

    const filteredRoundList = roundList.filter((row) => {
        if (!roundSearchText) return true;
        const text = roundSearchText.toLowerCase();
        return (
            String(row.Designation || "").toLowerCase().includes(text) ||
            String(row.Round || "").toLowerCase().includes(text) ||
            String(row.Status || "").toLowerCase().includes(text)
        );
    });

    const roundColumns = [
        {
            name: "Designation",
            selector: (row) => row.Designation,
            sortable: true,
            wrap: true,
            width: "300px"
        },
        {
            name: "Round",
            selector: (row) => row.Round,
            sortable: true,
            wrap: true
        },
        {
            name: "Status",
            selector: (row) => row.Status,
            sortable: true,
            width: "150px"
        },
        {
            name: "Edit",
            cell: (row) => (
                <IconButton size="small" onClick={() => handleEditRound(row)}>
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
                        setDeleteTargetId(row.ROUND_ID);
                        setOpenDeleteDialog(true);
                    }}
                >
                    <DeleteIcon fontSize="small" />
                </IconButton>
            ),
            width: "100px"
        }
    ];

    const aggregateColumns = [
        {
            name: "Status",
            selector: (row) => row.Status || row.status,
            sortable: true,
            width: "300px"
        },
        {
            name: "Min Rating",
            cell: (row, index) => (
                <TextField
                    size="small"
                    type="number"
                    value={row.MinRating || row["Min Rating"] || ""}
                    onChange={(e) => handleAggregateChange(index, "MinRating", e.target.value)}
                    inputProps={{ step: "0.01" }}
                    sx={{ width: "150px" }}
                />
            )
        },
        {
            name: "Max Rating",
            cell: (row, index) => (
                <TextField
                    size="small"
                    type="number"
                    value={row.MaxRating || row["Max Rating"] || ""}
                    onChange={(e) => handleAggregateChange(index, "MaxRating", e.target.value)}
                    inputProps={{ step: "0.01" }}
                    sx={{ width: "150px" }}
                />
            )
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
        <div>

            <Accordion
                expanded={expanded === "panel1"}
                onChange={handlePanelChange("panel1")}
            >
                <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={accordionHoverSx}>
                    <Typography>
                        <span style={{ fontSize: "18px", fontWeight: 500 }}>
                            Round
                        </span>
                    </Typography>
                </AccordionSummary>

                <AccordionDetails>
                    <div className="container-fluid">

                        <div className="row mb-3">
                            <div className="col-12 d-flex justify-content-end align-items-center gap-3">
                                <Button
                                    onClick={handleAddRound}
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
                                {showRoundSearch && (
                                    <TextField
                                        size="small"
                                        placeholder="Search..."
                                        value={roundSearchText}
                                        onChange={(e) => setRoundSearchText(e.target.value)}
                                        sx={{ mr: 1, width: "250px" }}
                                    />
                                )}
                                <IconButton
                                    onClick={() => setShowRoundSearch(!showRoundSearch)}
                                    sx={{ color: "red" }}
                                >
                                    <SearchIcon />
                                </IconButton>
                            </div>
                        </div>

                        <DataTable
                            columns={roundColumns}
                            data={filteredRoundList}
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
                            noDataComponent="No Rounds found"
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
                            Aggregate Rating
                        </span>
                    </Typography>
                </AccordionSummary>

                <AccordionDetails>
                    <div className="container-fluid">

                        <DataTable
                            columns={aggregateColumns}
                            data={aggregateList}
                            highlightOnHover
                            striped
                            responsive
                            customStyles={customStyles}
                            noDataComponent="No Aggregate Ratings found"
                        />

                        <div className="row border-top py-3 mt-3">
                            <div className="col-12 d-flex justify-content-end">
                                <Button
                                    onClick={handleUpdateAggregate}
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
                                    Update
                                </Button>
                            </div>
                        </div>

                    </div>
                </AccordionDetails>
            </Accordion>

            {/* Round Add/Edit Modal */}
            <Dialog
                open={openRoundModal}
                onClose={() => setOpenRoundModal(false)}
                maxWidth="md"
                fullWidth
                PaperProps={{ sx: { borderRadius: 2 } }}
            >
                <DialogTitle sx={{ borderBottom: "1px solid #eee", py: 1.5 }}>
                    <div className="d-flex justify-content-between align-items-center">
                        <Typography sx={{ fontSize: "18px", fontWeight: 500 }}>
                            {roundFormData.ResourceId === "0" ? "Add Round" : "Edit Round"}
                        </Typography>
                        <IconButton size="small" onClick={() => setOpenRoundModal(false)}>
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
                                        value={roundFormData.FK_DES_CODE_max}
                                        onChange={(e) =>
                                            setRoundFormData((prev) => ({
                                                ...prev,
                                                FK_DES_CODE_max: e.target.value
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

                        {roundFormData.rounds.map((round, index) => (
                            <div className="row align-items-center mb-2" key={index}>
                                <div className="col-2">{index === 0 ? "Round" : ""}</div>
                                <div className="col-9">
                                    <TextField
                                        fullWidth
                                        size="small"
                                        placeholder="Round"
                                        value={round.RoundName}
                                        onChange={(e) => handleRoundFieldChange(index, e.target.value)}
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
                                            onClick={handleAddRoundField}
                                            sx={{ color: "#333" }}
                                        >
                                            <AddIcon fontSize="small" />
                                        </IconButton>
                                    ) : (
                                        <IconButton
                                            size="small"
                                            onClick={() => handleRemoveRoundField(index)}
                                            sx={{
                                                color: index === roundFormData.rounds.length - 1 ? "red" : "#333"
                                            }}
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
                                    checked={roundFormData.STATUS === "Y"}
                                    onChange={(e) =>
                                        setRoundFormData((prev) => ({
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
                        onClick={() => setOpenRoundModal(false)}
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
                        onClick={handleSaveRound}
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

            <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <Typography>Are you sure you want to delete this Round?</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
                    <Button
                        onClick={async () => {
                            await handleDeleteRound(deleteTargetId);
                            setOpenDeleteDialog(false);
                            setDeleteTargetId(null);
                        }}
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

export default Interview;