import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import DataTable from "react-data-table-component";
import axios from "axios";
import { useGlobal } from "./GlobalContext";
import config from "./config";
import { ToastContainer, toast } from "react-toastify";
import { Container, Form, Button, Spinner, Modal } from "react-bootstrap";

const ActiveDirectory = () => {
    const [loading, setLoading] = useState(true);
    const { globalValue } = useGlobal();
    const [authType, setauthType] = useState("2");
    const [adConnctString, setadConnctString] = useState("LDAP://172.16.7.24");
    const [adDomainName, setadDomainName] = useState("iic");
    const [data, setData] = useState([]);
    const [selectedRowData, setSelectedRowData] = useState([]);
    const [refreshKey, setRefreshKey] = useState(0);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [modalData, setModalData] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toggleCleared, setToggleCleared] = useState(false);

    const fetchData = async () => {
        const empCode = globalValue;
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetActiveDirectoryEmployees}/${empCode}`);
            const result = await response.json();
            setData(result);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleReload = () => setRefreshKey(prev => prev + 1);

    useEffect(() => {
        fetchData();
    }, [refreshKey]);

    const filteredData = data.filter((item) => {
        const search = searchText.toLowerCase();
        return (
            item.Code?.toLowerCase().includes(search) ||
            item.Name?.toLowerCase().includes(search) ||
            item["Sub Company"]?.toLowerCase().includes(search) ||
            item.Department?.toLowerCase().includes(search) ||
            item.Designation?.toLowerCase().includes(search)
        );
    });

    const SaveEmployeeActiveDirectoryData = async () => {
        setIsSubmitting(true);
        setShowHistoryModal(false);  // Close the modal if already open
        setModalData([]);            // Clear old data before fetch
    
        const xmlData = `<NewDataSet>${selectedRowData.map(row => `
            <SaveDir>
              <EMP_CODE>${row.Code}</EMP_CODE>
              <ACTIVE_DIR>${row["Active Directory User"]}</ACTIVE_DIR>
            </SaveDir>`).join('')}
          </NewDataSet>`;
    
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SaveDirectoryDetails}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    xmldata: xmlData,
                    user: globalValue
                })
            });
    
            const result = await response.json();
    
            if (response.ok) {
                // Clear modal data first to prevent stale merge
                setModalData([]); 
                setTimeout(() => {
                    setModalData(result);     // Load new result
                    setShowHistoryModal(true); // Then open modal
                }, 100); // Small delay ensures modal uses clean data
            } else {
                toast.error("Error: " + (result.message || "Failed to save data"));
            }
        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
        } finally {
            setIsSubmitting(false);
        }
    };
    

    const SaveActiveDirectoryDetails = async () => {
        setIsSubmitting(true);
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SaveCheckDirectory}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ischeck: parseInt(authType),
                    dirpath: adConnctString,
                    domainname: adDomainName
                })
            });

            const result = await response.json();
            if (response.ok) {
                toast.success("Record Submitted Successfully");
            } else {
                toast.error("Error: " + (result.message || "Failed to approve data"));
            }
        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleActiveDirectoryUser = (value, index) => {
        const updatedData = data.map((item, i) =>
            i === index ? { ...item, "Active Directory User": value } : item
        );
        setData(updatedData);
    };

    const handleRowSelect = ({ selectedRows }) => {
        setSelectedRowData(selectedRows);
    };

    const handleSaveActiveDirectory = (e) => {
        e.preventDefault();
        if (!selectedRowData || selectedRowData.length === 0) {
            toast.warn("Please select at least one row.");
            return;
        }
        setModalData([]);
        SaveEmployeeActiveDirectoryData();
    };

    const handleSaveCheckActiveDirectory = (e) => {
        e.preventDefault();
        if (!adConnctString) {
            toast.warn("Please enter active directory connection string.");
            return;
        }
        if (!adDomainName) {
            toast.warn("Please enter active directory domain name");
            return;
        }
        SaveActiveDirectoryDetails();
    };

    const handleClose = () => {
        setShowHistoryModal(false);
        setModalData([]);
        setSelectedRowData([]);
        setToggleCleared(prev => !prev); // This will clear selected rows
        handleReload();
    };
    

    const columns = [
        { name: "Code", selector: row => row.Code, sortable: true, width: "100px" },
        { name: "Name", selector: row => row.Name, sortable: true, width: "210px" },
        { name: "Sub Company", selector: row => row["Sub Company"], sortable: true, width: "200px" },
        { name: "Department", selector: row => row.Department, sortable: true, width: "150px" },
        { name: "Designation", selector: row => row.Designation, sortable: true, width: "190px" },
        {
            name: "Active Directory User",
            cell: (row, index) => (
                <input
                    type="text"
                    className="form-control"
                    value={row["Active Directory User"] || ""}
                    onChange={(e) => handleActiveDirectoryUser(e.target.value, index)}
                    style={{ width: "100%" }}
                />
            ),
            sortable: false,
            width: "150px"
        }
    ];

    const modalColumns = [
        { name: "Name", selector: row => row.Name },
        { name: "Code", selector: row => row.Code },
        { name: "Message", selector: row => row.Message }
    ];

    const customStyles = {
        headCells: {
            style: {
                fontWeight: "bold",
                fontSize: "16px",
                color: "#333",
                wordBreak: "break-word"
            }
        },
        cells: {
            style: {
                whiteSpace: "normal",
                wordBreak: "break-word"
            }
        }
    };

    return (
        <>
            <div className="container-fluid-new topbar_margin">
                <h4 className="text-primary mb-1 text_color" style={{ textDecoration: "underline", color: "red" }}>Active Directory</h4><br />
                <div className="row">
                    <div className="col-sm-6">
                        <div className="row mb-3">
                            <label className="col-sm-6 col-form-label" style={{ textAlign: 'left' }}>Authentication type :</label>
                            <div className="col-sm-6">
                                <select className="form-select" value={authType} onChange={(e) => setauthType(e.target.value)}>
                                    <option value="">Select</option>
                                    <option value="2">Active Directory</option>
                                </select>
                            </div>
                        </div>
                        <div className="row mb-3">
                            <label className="col-sm-6 col-form-label" style={{ textAlign: 'left' }}>AD connection string :</label>
                            <div className="col-sm-6">
                                <input type="text" className="form-control" value={adConnctString} onChange={(e) => setadConnctString(e.target.value)} />
                            </div>
                        </div>
                    </div>
                    <div className="col-sm-6">
                        <div className="row mb-3">
                            <label className="col-sm-6 col-form-label" style={{ textAlign: 'left' }}>AD domain name :</label>
                            <div className="col-sm-6">
                                <input type="text" className="form-control" value={adDomainName} onChange={(e) => setadDomainName(e.target.value)} />
                            </div>
                        </div>
                        <div className="row mb-3">
                            <div className="col-sm-6 offset-sm-6">
                                <Button className="btn btn-primary btn_color" onClick={handleSaveCheckActiveDirectory} disabled={isSubmitting}>
                                    {isSubmitting ? <Spinner size="sm" animation="border" /> : "Save"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container-fluid-new mt-4">
                {filteredData.length > 0 && (
                    <div className="row mb-3">
                        <div className="col-md-12 d-flex justify-content-between">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                style={{ width: "200px", border: '1px solid #f558' }}
                            />
                        </div>
                    </div>
                )}

                <div className="mt-2">
                    {loading ? (
                        <div className="text-center">
                            <Spinner animation="border" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </Spinner>
                        </div>
                    ) : (
                        <DataTable
                            columns={columns}
                            data={filteredData}
                            pagination
                            highlightOnHover
                            striped
                            responsive
                            selectableRows
                            onSelectedRowsChange={handleRowSelect}
                            clearSelectedRows={toggleCleared}
                            customStyles={customStyles}
                            paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                            paginationComponentOptions={{
                                rowsPerPageText: 'Rows per page:',
                                rangeSeparatorText: 'of',
                                selectAllRowsItem: true,
                                selectAllRowsItemText: 'All',
                            }}
                        />
                    )}
                </div>

                <div className="form-footer mt-4 text-end">
                    <Button className="btn btn-primary btn_color" onClick={handleSaveActiveDirectory} disabled={isSubmitting}>
                        {isSubmitting ? <Spinner size="sm" animation="border" /> : "Save"}
                    </Button>
                </div>

                <Modal show={showHistoryModal} onHide={handleClose} size="lg">
                    <Modal.Header closeButton>
                        <Modal.Title>Logs</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <DataTable columns={modalColumns} data={modalData} customStyles={customStyles} />
                    </Modal.Body>
                </Modal>

                <ToastContainer />
            </div>
        </>
    );
};

export default ActiveDirectory;
