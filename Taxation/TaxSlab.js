import React, { useState, useEffect } from "react";
import DataTable from "react-data-table-component";
import axios from "axios";
import config from "../config";
import { useGlobal } from "../GlobalContext";
import { ToastContainer, toast } from "react-toastify";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    IconButton,
    TextField,
    MenuItem
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import { IdCardIcon } from "lucide-react";


const TaxSlab = () => {
    const { globalValue, setGlobalValue } = useGlobal();

    const [tableData, setTableData] = useState([]);
    const [openDeleteModal, setOpenDeleteModal] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [openAddModal, setOpenAddModal] = useState(false);
    const [addFormData, setAddFormData] = useState({
        slabType: "",
        serialNumber: 0,
        startYear: "2026-04-01",
        endYear: "2027-03-31",
        lowerLimit: 0,
        upperLimit: 0,
        taxPercentage: 0
    });
    const [taxSlabSearchText, setTaxSlabSearchText] = useState("");
    const [taxSlabData, setTaxSlabData] = useState([]);
    const [showTaxSlabSearch, setShowTaxSlabSearch] = useState(false);

    const tablecolumns = [
        {
            name: "Slab Type",
            selector: (row) => row["Slab Type"],
            sortable: true,
            wrap: true,
            left: true,
            width: "200px",

        },
        {
            name: "Tax Percentage",
            selector: (row) => row["Tax Percentage"],
            sortable: true,
            wrap: true,
            left: true,
            width: "200px",
        },
        {
            name: "Financial Year",
            selector: (row) => row["Financial Year"],
            sortable: false,
            wrap: true,
            left: true,
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            width: "300px",
        },
        {
            name: "Lower Limit",
            selector: (row) => row["Lower Limit"],
            sortable: true,
            wrap: true,
            left: true,
            width: "200px",
        },

        {
            name: "Upper Limit",
            selector: (row) => row["Upper Limit"],
            sortable: true,
            wrap: true,
            left: true,
            width: "200px",
        },
        {
            name: "Tax Regime",
            selector: (row) => row["Tax Regime"],
            sortable: true,
            wrap: true,
            left: true,
            width: "200px",
        },
        {
            name: "Salary Detail",
            cell: (row) => (
                <IconButton
                    onClick={() => openDeletePopup(row.ID)}
                    sx={{
                        color: "grey",
                        "&:hover": {
                            color: "red",
                        }
                    }}
                >
                    <DeleteIcon />
                </IconButton>
            ),
            width: "100px",
        }

    ];

    useEffect(() => {
        fetchIncomeTaxSlab();
    }, []);

    const openDeletePopup = (taxId) => {
        console.log("id",taxId)
        setSelectedId(taxId);
        setOpenDeleteModal(true);
    };

    const closeDeletePopup = () => {
        setOpenDeleteModal(false);
        setSelectedId(null);
    };

    const handleAddChange = (e) => {
        const { name, value } = e.target;

        setAddFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const fetchIncomeTaxSlab = async () => {
        try {
            const response = await axios.get(
                `${config.apiBaseUrl}${config.endpoints.GetIncomeTaxSlab}`
            );

            console.log("Income Tax Slab:", response.data);
            setTableData(response.data);

        } catch (error) {
            toast.error("Failed to fetch income tax slab.");
            console.error(error);
        }
    };

    const handleSearch = (e) => {
        const searchText = e.target.value;
        setTaxSlabSearchText(searchText);

        const filtered = tableData.filter(item =>
            Object.values(item).some(value =>
                String(value).toLowerCase().includes(searchText.toLowerCase())
            )
        );

        setTaxSlabData(filtered);
    };

    const taxSlabList = taxSlabSearchText ? taxSlabData : tableData;

    const handleDelete = async () => {
        try {
            await axios.get(
                `${config.apiBaseUrl}${config.endpoints.DeleteIncomeTaxSlab}/${selectedId}/${globalValue}`
            );

            toast.success("Record deleted successfully");

            fetchIncomeTaxSlab();

            closeDeletePopup();

        } catch (error) {
            toast.error("Failed to delete record");
            console.error(error);
        }
    };

    const handleSaveAddModal = async () => {
        if (!addFormData.slabType) {
            toast.warn("Please select Slab Type");
            return;
        }

        if (!addFormData.serialNumber || addFormData.serialNumber === 0) {
            toast.warn("Please enter Serial Number");
            return;
        }

        if (!addFormData.startYear) {
            toast.warn("Please select Start Financial Year");
            return;
        }

        if (!addFormData.endYear) {
            toast.warn("Please select End Financial Year");
            return;
        }

        if (!addFormData.lowerLimit) {
            toast.warn("Please enter Lower Limit");
            return;
        }

        if (!addFormData.upperLimit) {
            toast.warn("Please enter Upper Limit");
            return;
        }

        if (!addFormData.taxPercentage && addFormData.taxPercentage !== 0) {
            toast.warn("Please enter Tax Percentage");
            return;
        }
        const payload = {
            SNo: addFormData.serialNumber,
            LowerLimit: addFormData.lowerLimit || "0",
            UpperLimit: addFormData.upperLimit || "0",
            Tax_Percent: addFormData.taxPercentage || "0",
            slabtype: addFormData.slabType,
            SFinYear: addFormData.startYear,
            EFinYear: addFormData.endYear,
            pk_id: "0",
            ActionUser: globalValue,
            TaxRegime: "NEW"
        };

        try {
            const response = await axios.post(
                `${config.apiBaseUrl}${config.endpoints.InsertUpdateIncomeTaxSlab}`,
                payload
            );

            console.log(response.data);
            toast.success("Income Tax Slab Saved Successfully");
            setOpenAddModal(false);
            fetchIncomeTaxSlab();
            setAddFormData({
                slabType: "",
                serialNumber: 0,
                startYear: "2025-04-01",
                endYear: "2026-03-31",
                lowerLimit: 0,
                upperLimit: 0,
                taxPercentage: 0
            });

        } catch (error) {
            toast.error("Failed to save Income Tax Slab");
            console.error(error);
        }
    };

    return (<>
        <div className="container-fluid-new mt-5 mb-4">
            <div style={{ display: "flex", justifyContent: "flex-end" }}>

                <div className={`search-box ${showTaxSlabSearch ? "open" : ""}`}>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search TaxSlab..."
                        value={taxSlabSearchText}
                        onChange={handleSearch}
                    />
                </div>

                {!showTaxSlabSearch && (
                    <a
                        href="#"
                        className="fa fa-search text-danger ms-4"
                        style={{ marginTop: "10px" }}
                        onClick={(e) => {
                            e.preventDefault();
                            setShowTaxSlabSearch(true);
                            setTaxSlabSearchText("");
                        }}
                    ></a>
                )}

                {showTaxSlabSearch && (
                    <a
                        href="#"
                        className="fa fa-times text-danger ms-4"
                        style={{ marginTop: "10px" }}
                        onClick={(e) => {
                            e.preventDefault();
                            setShowTaxSlabSearch(false);
                            setTaxSlabSearchText("");
                            setTaxSlabData([]);
                        }}
                    ></a>
                )}

                <Button href="#" color="error" onClick={() => setOpenAddModal(true)}>
                    Add
                </Button>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>


            </div>

            <DataTable
                columns={tablecolumns}
                data={taxSlabList}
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
            <ToastContainer />
        </div>
        <Dialog
            open={openDeleteModal}
            onClose={closeDeletePopup}
            maxWidth="xs"
            fullWidth
            PaperProps={{
                sx: {
                    width: "380px",
                    borderRadius: "8px"
                }
            }}
        >
            <DialogTitle
                sx={{
                    fontWeight: 600,
                    fontSize: "20px",
                    pb: 1
                }}
            >
                Alert

                <IconButton
                    onClick={closeDeletePopup}
                    sx={{
                        position: "absolute",
                        right: 8,
                        top: 8
                    }}
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>

            <DialogContent
                dividers
                sx={{
                    fontSize: "16px",
                    padding: "24px"
                }}
            >
                Are you sure to delete this record?
            </DialogContent>

            <DialogActions sx={{ padding: "16px" }}>
                <Button
                    variant="outlined"
                    onClick={closeDeletePopup}
                    size="small"
                >
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    onClick={handleDelete}
                    size="small"
                    sx={{
                        backgroundColor: "#f4c21f",
                        color: "#fff",
                        "&:hover": {
                            backgroundColor: "#d9a800"
                        }
                    }}
                >
                    OK
                </Button>
            </DialogActions>
        </Dialog>

        <Dialog
            open={openAddModal}
            onClose={() => setOpenAddModal(false)}
            maxWidth="lg"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: "8px"
                }
            }}
        >
            {/* Header */}
            <DialogTitle
                sx={{
                    textAlign: "center",
                    fontSize: "34px",
                    fontWeight: 600,
                    color: "#666",
                    py: 3
                }}
            >
                Income Tax Slab

                <IconButton
                    onClick={() => setOpenAddModal(false)}
                    sx={{
                        position: "absolute",
                        right: 15,
                        top: 15
                    }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent dividers>

                <div className="container-fluid">

                    {/* Row 1 */}
                    <div className="row mb-3 align-items-center">

                        <div className="col-2">
                            <label>Slab Type</label>
                        </div>

                        <div className="col-4">
                            <TextField
                                select
                                fullWidth
                                size="small"
                                name="slabType"
                                value={addFormData.slabType}
                                onChange={handleAddChange}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderLeft: "2px solid red"
                                    }
                                }}
                            >
                                {/* <MenuItem value="">Slab Type</MenuItem> */}
                                <MenuItem value="I">Individual</MenuItem>
                                <MenuItem value="F">Female</MenuItem>
                                <MenuItem value="S">Senior Citizen</MenuItem>
                                <MenuItem value="O">Super Senior Citizen</MenuItem>
                            </TextField>
                        </div>

                        <div className="col-2">
                            <label>Serial Number</label>
                        </div>

                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="serialNumber"
                                value={addFormData.serialNumber}
                                onChange={handleAddChange}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderLeft: "2px solid red"
                                    }
                                }}
                            />
                        </div>
                    </div>

                    {/* Row 2 */}
                    <div className="row mb-3 align-items-center">

                        <div className="col-2">
                            <label>Start Financial Year</label>
                        </div>

                        <div className="col-4">
                            <TextField
                                type="date"
                                fullWidth
                                size="small"
                                name="startYear"
                                value={addFormData.startYear}
                                onChange={handleAddChange}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderLeft: "2px solid red"
                                    }
                                }}
                            />
                        </div>

                        <div className="col-2">
                            <label>End Financial Year</label>
                        </div>

                        <div className="col-4">
                            <TextField
                                type="date"
                                fullWidth
                                size="small"
                                name="endYear"
                                value={addFormData.endYear}
                                onChange={handleAddChange}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderLeft: "2px solid red"
                                    }
                                }}
                            />
                        </div>
                    </div>

                    {/* Row 3 */}
                    <div className="row mb-3 align-items-center">

                        <div className="col-2">
                            <label>Lower Limit</label>
                        </div>

                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="lowerLimit"
                                value={addFormData.lowerLimit}
                                onChange={handleAddChange}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderLeft: "2px solid red"
                                    }
                                }}
                            />
                        </div>

                        <div className="col-2">
                            <label>Upper Limit</label>
                        </div>

                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="upperLimit"
                                value={addFormData.upperLimit}
                                onChange={handleAddChange}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderLeft: "2px solid red"
                                    }
                                }}
                            />
                        </div>
                    </div>

                    {/* Row 4 */}
                    <div className="row mb-2 align-items-center">

                        <div className="col-2">
                            <label>Tax Percentage(%)</label>
                        </div>

                        <div className="col-4">
                            <TextField
                                fullWidth
                                size="small"
                                name="taxPercentage"
                                value={addFormData.taxPercentage}
                                onChange={handleAddChange}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        borderLeft: "2px solid red"
                                    }
                                }}
                            />
                        </div>

                    </div>

                </div>

            </DialogContent>

            {/* Footer */}
            <DialogActions sx={{ p: 3 }}>
                <Button
                    variant="outlined"
                    onClick={() => setOpenAddModal(false)}
                >
                    Close
                </Button>

                <Button
                    variant="contained"
                    onClick={() => handleSaveAddModal()}
                    sx={{
                        backgroundColor: "#f2c11c",
                        color: "#fff",
                        "&:hover": {
                            backgroundColor: "#d8a900"
                        }
                    }}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    </>
    );

};

export default TaxSlab;