import React, { useEffect, useState } from "react";
import {
    Box,
    Button,
    Grid,
    Card,
    CardContent,
    Typography,
    IconButton,
    ToggleButton,
    ToggleButtonGroup,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,

} from "@mui/material";
import { useGlobal } from "./GlobalContext";
import { useNavigate } from 'react-router-dom';
import DataTable from "react-data-table-component";
import config from "./config";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import EditIcon from "@mui/icons-material/Edit";
import DownloadIcon from "@mui/icons-material/Download";
import CloseIcon from "@mui/icons-material/Close";
import GridViewIcon from "@mui/icons-material/GridView";
import ViewListIcon from "@mui/icons-material/ViewList";
import axios from "axios";

import { ToastContainer, toast } from "react-toastify";


const Documents = ({ employeeCode, editMode }) => {


    const { globalValue, setGlobalValue } = useGlobal();
    const navigate = useNavigate();

    const [documents, setDocuments] = useState([]);
    const [showDocSearch, setShowDocSearch] = useState(false);
    const [docSearchText, setDocSearchText] = useState("");
    const [docFilterData, setDocFilterData] = useState([]);

    const [filter, setFilter] = useState("ALL");
    const [isEditMode, setIsEditMode] = useState(false);

    const [view, setView] = useState("grid");
    const [selectedRows, setSelectedRows] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [addDocRows, setAddDocRows] = useState([
        {
            id: 1,
            PK_DOC_ID: "",
            DOC_NAME: "",
            file: null
        }
    ]);
    const resetRows = () => {
        setAddDocRows([
            {
                id: 1,
                PK_DOC_ID: "",
                DOC_NAME: "",
                file: null
            }
        ]);
    };
    const [uploadedFiles, setUploadedFiles] = useState({});

    const tablecolumns = [

        {
            name: "Document Name ",
            selector: (row) => row.DOC_NAME,
            sortable: true,
            wrap: true,
            left: true,
            width: "400px",
        },
        {
            name: "Upload",
            sortable: true,
            wrap: true,
            left: true,
            width: "400px",
            cell: (row) => {

                const handleFileChange = (event) => {
                    const file = event.target.files[0];
                    if (file) {
                        setUploadedFiles((prev) => ({
                            ...prev,
                            [row.PK_DOC_ID]: {
                                FILE_NAME: file.name,
                                file: file
                            },
                        }));
                    }
                };

                return (
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                        <Button
                            component="label"
                            sx={{
                                backgroundColor: "#fff",
                                color: "#000",
                                border: "1px solid #000",
                                textTransform: "none",
                                padding: "4px 12px",
                                "&:hover": {
                                    backgroundColor: "#f2f2f2",
                                    border: "1px solid #000",
                                },
                            }}
                        >
                            Upload
                            <input
                                type="file"
                                hidden
                                onChange={handleFileChange}
                            />
                        </Button>

                        {uploadedFiles[row.PK_DOC_ID]?.FILE_NAME && (
                            <span style={{ fontSize: "12px", color: "#555" }}>
                                {uploadedFiles[row.PK_DOC_ID].FILE_NAME}
                            </span>
                        )}
                    </div>
                );
            },
        },
        {
            name: "Attachment",
            sortable: true,
            wrap: true,
            left: true,
            width: "400px",
            cell: (row) => {
                const canDownload = row.FILE_PATH && row.FILE_NAME;

                return (
                    canDownload && (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <IconButton
                                size="small"
                                onClick={() => handleDownload(row.FILE_PATH)}
                                sx={{
                                    transition: "color 0.3s ease",
                                    "&:hover": {
                                        color: "red",
                                    },
                                }}
                            >
                                <DownloadIcon fontSize="small" />
                            </IconButton>

                            <span style={{ fontSize: "13px" }}>
                                {row.FILE_NAME}
                            </span>
                        </Box>
                    )
                );
            },
        }

    ];

    useEffect(() => {
        fetchDocuments("A");
    }, []);

    const handleFilterClick = (item) => {
        setFilter(item);

        let type = "";

        if (item === "ALL") type = "A";
        if (item === "PENDING") type = "P";
        if (item === "RECENTLY ADDED") type = "R";

        fetchDocuments(type);
    };

    const fetchDocuments = async (docType) => {
        console.log("EmpCode", employeeCode);
        console.log("EditMode", editMode);
        try {
            const empCode = employeeCode;     
            const isProfile = false;         
            const type = docType;             
            const actionUser = globalValue;   

            const response = await axios.get(
                `${config.apiBaseUrl}/GetEmployeeDocsDetails/${empCode}/${isProfile}/${type}/${actionUser}`
            );

            setDocuments(response.data);
        } catch (error) {
            console.error("Error fetching documents:", error);
        }
    };

    const handleSearch = (e) => {
        const searchText = e.target.value;
        setDocSearchText(searchText);

        const filtered = documents.filter(item =>
            Object.values(item).some(value =>
                String(value).toLowerCase().includes(searchText.toLowerCase())
            )
        );

        setDocFilterData(filtered);
    };

    const filteredDocList = docSearchText ? docFilterData : documents;

    const handleViewChange = (event, newView) => {
        if (newView !== null) {
            setView(newView);
        }
    };

    const handleCloseModal = () => {
        setOpenModal(false);
        setIsEditMode(false);
        resetRows();
    };

    const selectedDocs = addDocRows.map((row) => row.PK_DOC_ID);

    const getAvailableOptions = (currentValue) => {
        return documents.filter(
            (doc) =>
                !selectedDocs.includes(doc.PK_DOC_ID) ||
                doc.PK_DOC_ID === currentValue
        );
    };

    const handleAddDocRow = () => {
        const lastRow = addDocRows[addDocRows.length - 1];

        if (!lastRow.PK_DOC_ID) {
            toast.error("Please select a document before adding a new one.");
            return;
        }
        setAddDocRows([
            ...addDocRows,
            {
                id: Date.now(),
                PK_DOC_ID: "",
                DOC_NAME: "",
                file: null
            }
        ]);
    };

    const handleRemoveDocRow = (id) => {
        setAddDocRows(addDocRows.filter((row) => row.id !== id));
    };

    const handleDocChange = (rowId, selectedId) => {
        const selectedDoc = documents.find(
            (doc) => doc.PK_DOC_ID === selectedId
        );

        setAddDocRows((prev) =>
            prev.map((row) =>
                row.id === rowId
                    ? {
                        ...row,
                        PK_DOC_ID: selectedDoc.PK_DOC_ID,
                        DOC_NAME: selectedDoc.DOC_NAME
                    }
                    : row
            )
        );
    };

    const handleFileChange = (rowId, file) => {
        setAddDocRows((prev) =>
            prev.map((row) =>
                row.id === rowId
                    ? { ...row, file: file }
                    : row
            )
        );
    };

    const handleEditDocument = (docId, docName) => {
        setIsEditMode(true);

        setAddDocRows([
            {
                id: Date.now(),
                PK_DOC_ID: docId,
                DOC_NAME: docName,
                file: null,
            },
        ]);

        setOpenModal(true);
    };

    const handleRowSelect = (state) => {
        setSelectedRows(state.selectedRows);
        console.log("Selected Data:", state.selectedRows);
    };

    const handleDownload = async (filepath) => {

        if (!filepath) {
            alert('File path is missing!');
            return;
        }

        try {
            const params = new URLSearchParams({
                fileName: filepath
            });

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.DownloadFileToClient}?${params}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            if (!response.ok) {
                toast.error('File not found or failed to download');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            // Trigger download
            const link = document.createElement('a');
            link.href = url;
            link.download = filepath.split('/').pop(); // Use the last part of the file path as the download name
            link.click();

            // Clean up the URL after the download
            setTimeout(() => window.URL.revokeObjectURL(url), 100);
        } catch (error) {
            toast.error(error.message);
        }

    };

    const handleSubmit = async (e) => {
        e?.preventDefault();

        let finalRows = [];

        if (view === "grid") {
            finalRows = addDocRows.filter(i => i.PK_DOC_ID && i.file);
        }

        if (view === "list") {
            finalRows = selectedRows
                .filter(row => uploadedFiles[row.PK_DOC_ID])
                .map(row => ({
                    PK_DOC_ID: row.PK_DOC_ID,
                    DOC_NAME: row.DOC_NAME,
                    file: uploadedFiles[row.PK_DOC_ID].file
                }));
        }

        if (finalRows.length === 0) {
            toast.warning("Please upload at least one document");
            return;
        }

        let xml = "<NewDataSet>";

        finalRows.forEach(i => {
            const fileName = i.file.name;
            const filePath = `Employee Documents/${employeeCode}/${fileName}`;

            xml += `
            <UploadDoc>
                <PK_DOC_ID>${i.PK_DOC_ID}</PK_DOC_ID>
                <DOC_NAME>${i.DOC_NAME}</DOC_NAME>
                <FILE_PATH>${filePath}</FILE_PATH>
                <FILE_NAME>${fileName}</FILE_NAME>
            </UploadDoc>`;
        });

        xml += "\n</NewDataSet>";

        const reqData = {
            empcode: employeeCode,
            xmlData: xml,
            ActionUser: globalValue,
        };

        console.log("Final Payload:", reqData);

        try {
            await axios.post(
                `${config.apiBaseUrl}${config.endpoints.SaveUploadedDocumentByHR}`,
                reqData,
                {
                    headers: { "Content-Type": "application/json" },
                }
            );

            toast.success("Employee Document Upload Successfully");
            handleCloseModal();

        } catch (error) {
            console.error("Upload failed:", error);
            toast.error("Upload failed");
        }
    };

    return (
        <>
            <Box p={4}>
                {/* Top Section */}
                <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={4}
                >
                    {/* Left Filter Buttons */}
                    <Box display="flex" gap={2}>
                        {["ALL", "PENDING", "RECENTLY ADDED"].map((item) => (
                            <Button
                                key={item}
                                variant={filter === item ? "contained" : "outlined"}
                                onClick={() => handleFilterClick(item)}
                                sx={{
                                    borderRadius: "25px",
                                    px: 3,
                                    textTransform: "none",
                                    backgroundColor:
                                        filter === item ? "#555" : "transparent",
                                    color: filter === item ? "#fff" : "#555",
                                    "&:hover": {
                                        backgroundColor: "#444",
                                    },
                                }}
                            >
                                {item}
                            </Button>
                        ))}
                    </Box>

                    {/* Right Section */}
                    <Box display="flex" alignItems="center" gap={2}>
                        <Button
                            variant="contained"
                            sx={{
                                backgroundColor: "#f4b400",
                                color: "#fff",
                                textTransform: "none",
                                px: 3,
                                "&:hover": { backgroundColor: "#e0a800" },
                            }}
                            onClick={() => setOpenModal(true)}
                        >
                            Upload New
                        </Button>

                        <ToggleButtonGroup
                            value={view}
                            exclusive
                            size="small"
                            onChange={handleViewChange}
                        >
                            <ToggleButton
                                value="grid"
                                sx={{
                                    "&.Mui-selected": {
                                        backgroundColor: "green",
                                        color: "white",
                                    },
                                    "&.Mui-selected:hover": {
                                        backgroundColor: "darkgreen",
                                    },
                                }}
                            >
                                <GridViewIcon />
                            </ToggleButton>

                            <ToggleButton
                                value="list"
                                sx={{
                                    "&.Mui-selected": {
                                        backgroundColor: "green",
                                        color: "white",
                                    },
                                    "&.Mui-selected:hover": {
                                        backgroundColor: "darkgreen",
                                    },
                                }}
                            >
                                <ViewListIcon />
                            </ToggleButton>
                        </ToggleButtonGroup>

                    </Box>
                </Box>
                {view === "grid" && (
                    <Grid
                        sx={{
                            display: "grid",
                            gridTemplateColumns: "repeat(4, 1fr)",
                            gap: 3,
                        }}
                    >
                        {documents.map((doc) => {
                            const hasDate = !!doc.LAST_UPDATEDATE;
                            const formattedDate = hasDate
                                ? doc.LAST_UPDATEDATE.split(" ")[0]
                                : null;

                            return (
                                <Grid key={doc.PK_DOC_ID}>
                                    <Card
                                        data-docid={doc.PK_DOC_ID}
                                        sx={{
                                            height: 120,
                                            position: "relative",
                                            p: 2,
                                            cursor: "pointer",
                                            "&:hover .actionIcons": {
                                                opacity: 1,
                                            }, "&:hover .actionIcons .MuiIconButton-root": {
                                                color: "red",
                                            },
                                        }}
                                    >

                                        {/* Action Icons Container */}
                                        <Box
                                            className="actionIcons"
                                            sx={{
                                                position: "absolute",
                                                top: 8,
                                                right: 8,
                                                display: "flex",
                                                gap: 1,
                                                opacity: 0,
                                                transition: "0.3s",
                                            }}
                                        >

                                            {/* Download Icon (only if file exists) */}
                                            {doc.FILE_PATH && doc.FILE_NAME && (
                                                <IconButton
                                                    size="small"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDownload(doc.FILE_PATH);
                                                    }}
                                                >
                                                    <DownloadIcon fontSize="small" />
                                                </IconButton>
                                            )}

                                            {/* Edit Icon */}
                                            <IconButton
                                                size="small"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleEditDocument(doc.PK_DOC_ID, doc.DOC_NAME);
                                                }}
                                            >
                                                <EditIcon fontSize="small" />
                                            </IconButton>

                                        </Box>

                                        <CardContent sx={{ p: 0 }}>
                                            <Typography
                                                variant="subtitle1"
                                                noWrap
                                                sx={{ fontWeight: 500 }}
                                            >
                                                {doc.DOC_NAME}
                                            </Typography>

                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    color: doc.LAST_UPDATEDATE ? "green" : "red",
                                                }}
                                            >
                                                {doc.LAST_UPDATEDATE
                                                    ? `Last Updated on : ${doc.LAST_UPDATEDATE.split(" ")[0]}`
                                                    : "Pending"}
                                            </Typography>
                                        </CardContent>

                                    </Card>
                                </Grid>

                            );
                        })}
                    </Grid>
                )}

                {view === "list" && (
                    <div >
                        <div className="d-flex justify-content-end align-items-center position-relative">
                            <div className={`search-box ${showDocSearch ? "open" : ""}`}>
                                <input
                                    type="text"
                                    className="form-control"
                                    style={{ marginBottom: '14px' }}
                                    placeholder="Search..."
                                    value={docSearchText}
                                    onChange={handleSearch}
                                />
                            </div>

                            {/* Search Icon */}
                            {!showDocSearch && (
                                <a
                                    href="#"
                                    className="fa fa-search text-danger ms-4"
                                    style={{ marginBottom: '24px' }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setShowDocSearch(true);
                                        setDocSearchText("");
                                    }}
                                ></a>
                            )}

                            {/* Close Icon */}
                            {showDocSearch && (
                                <a
                                    href="#"
                                    className="fa fa-times text-danger ms-4"
                                    style={{ marginBottom: '24px' }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setShowDocSearch(false);
                                        setDocSearchText("");
                                        setDocFilterData([]);
                                    }}
                                ></a>
                            )}
                        </div>

                        <DataTable
                            columns={tablecolumns}
                            data={filteredDocList}                            
                            highlightOnHover
                            striped
                            selectableRows
                            selectableRowsHighlight
                            selectableRowsVisibleOnly={false}                            
                            onSelectedRowsChange={handleRowSelect}
                            
                        />

                        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                            <Button variant="contained" color="error" onClick={() => navigate(`/ManageEmployeeTabs`)}>
                                Close
                            </Button>

                            <Button
                                variant="contained"
                                onClick={(handleSubmit)}
                                sx={{
                                    marginLeft: "10px",
                                    backgroundColor: "#f4b400",
                                    textTransform: "none",
                                    "&:hover": {
                                        backgroundColor: "#e0a800",
                                    },
                                }}
                            >
                                Done
                            </Button>
                        </Box>
                    </div>
                )}
            </Box>

            <>
                <Dialog
                    open={openModal}
                    onClose={handleCloseModal}
                    fullWidth
                    maxWidth="md"
                >
                    <DialogTitle
                        sx={{
                            textAlign: "center",
                            fontSize: 32,
                            fontWeight: 500
                        }}
                    >
                        Documents
                        <IconButton
                            onClick={handleCloseModal}
                            sx={{
                                position: "absolute",
                                right: 12,
                                top: 12,
                                color: "#555",
                            }}
                        >
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>

                    <DialogContent dividers>
                        {addDocRows.map((row, index) => (
                            <Grid
                                container
                                spacing={2}
                                alignItems="center"
                                key={row.id}
                                sx={{ mb: 2 }}
                            >
                                {/* Dropdown */}
                                <Grid item xs={6}>
                                    <Typography sx={{ mb: 1 }}>
                                        Document type
                                    </Typography>

                                    <TextField
                                        select
                                        fullWidth
                                        sx={{ width: "300px" }}
                                        size="small"
                                        value={row.PK_DOC_ID}
                                        disabled={isEditMode || index !== addDocRows.length - 1}
                                        onChange={(e) =>
                                            handleDocChange(
                                                row.id,
                                                e.target.value
                                            )
                                        }
                                    >
                                        {getAvailableOptions(
                                            row.PK_DOC_ID
                                        ).map((doc) => (
                                            <MenuItem
                                                key={doc.PK_DOC_ID}
                                                value={doc.PK_DOC_ID}
                                            >
                                                {doc.DOC_NAME}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Grid>

                                {/* Upload */}
                                <Grid item xs={4}>
                                    <Typography sx={{ mb: 1 }}>
                                        Upload
                                    </Typography>

                                    <Button
                                        component="label"
                                        variant="outlined"
                                        sx={{

                                            backgroundColor: "#fff",
                                            border: "1px solid #ccc",
                                            color: "#555",
                                            textTransform: "none",
                                            "&:hover": {
                                                backgroundColor: "#f5f5f5",
                                            },
                                        }}
                                    >
                                        Upload
                                        <input
                                            type="file"
                                            hidden
                                            onChange={(e) =>
                                                handleFileChange(
                                                    row.id,
                                                    e.target.files[0]
                                                )
                                            }
                                        />
                                    </Button>

                                    {row.file && (
                                        <Typography
                                            variant="caption"
                                            display="block"
                                        >
                                            {row.file.name}
                                        </Typography>
                                    )}
                                </Grid>

                                {/* Add / Remove */}
                                <Grid item xs={2}>
                                    {index === 0 ? (
                                        <IconButton
                                            onClick={handleAddDocRow}
                                            disabled={isEditMode}
                                            sx={{
                                                marginTop: "30px"
                                            }}
                                        >
                                            <AddIcon />
                                        </IconButton>
                                    ) : (
                                        <IconButton
                                            onClick={() =>
                                                handleRemoveDocRow(
                                                    row.id
                                                )
                                            }
                                            sx={{
                                                marginTop: "30px"
                                            }}
                                        >
                                            <RemoveIcon />
                                        </IconButton>
                                    )}
                                </Grid>
                            </Grid>
                        ))}
                    </DialogContent>

                    <DialogActions sx={{ p: 3 }}>
                        <Button
                            onClick={handleCloseModal}
                            sx={{
                                border: "1px solid #ccc",
                                color: "#555",
                                textTransform: "none",
                            }}
                        >
                            Close
                        </Button>

                        <Button
                            variant="contained"
                            onClick={(handleSubmit)}
                            sx={{
                                backgroundColor: "#f4b400",
                                textTransform: "none",
                                "&:hover": {
                                    backgroundColor: "#e0a800",
                                },
                            }}
                        >
                            Done
                        </Button>
                    </DialogActions>
                </Dialog>
            </>
            <ToastContainer />
        </>
    );
};

export default Documents;
