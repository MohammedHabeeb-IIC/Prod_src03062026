import React, { useState, useEffect } from "react";
import config from "./config";
import axios from "axios";
import "./style.css";
import "./Footer.css";
import DataTable from "react-data-table-component";
import { ToastContainer, toast } from "react-toastify";
import { useGlobal } from "./GlobalContext";
import { Box, TextField, Button, Autocomplete, FormControl, MenuItem, InputLabel, Select, Menu, CircularProgress } from '@mui/material';

const Retirement = () => {
    const [isProcessing, setIsProcessing] = useState(false);
    const { globalValue, setGlobalValue } = useGlobal();
    const [showRetSearch, setShowRetSearch] = useState(false);
    const [retSearchText, setRetSearchText] = useState("");
    const [retirementEmplst, setRetirementEmplst] = useState([]);
    const [selectedRows, setSelectedRows] = useState([]);  // State to store selected rows
    const [toggleCleared, setToggleCleared] = useState(false);
    const GetRetirementEmpData = async () => {
        setRetirementEmplst([]);
        setIsProcessing(true);
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetRetirementEmployeeList}`);

            if (response.ok) {
                const data = await response.json();
                setRetirementEmplst(data);
                setIsProcessing(false);
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
            return [];
        }
    }
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        GetRetirementEmpData();
    }, [refreshKey])

    const retirementCol = [
        {
            name: "Name",
            selector: (row) => row.Name,
            sortable: true,
            wrap: true
        },
        {
            name: "Designation",
            selector: (row) => row.Designation,
            sortable: true,
            wrap: true
        },
        {
            name: "Department",
            selector: (row) => row.Department,
            sortable: true,
            wrap: true
        },
        {
            name: "Location",
            selector: (row) => row.Location,
            sortable: true,
            wrap: true
        },
        {
            name: "DOB",
            selector: (row) => row.DOB,
            sortable: true,
            wrap: true
        },
        {
            name: "Age",
            selector: (row) => row.Age,
            sortable: true,
            wrap: true
        },
        {
            name: "Remarks",
            cell: (row, index) => (
                <input
                    type="text"
                    className="form-control mandatory"
                    value={row.Remarks || ''}
                    onChange={(e) => handleRemarkChange(index, e.target.value)}
                />
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            wrap: true,
        }
    ];

    const handleRemarkChange = (index, value) => {
        const updated = [...retirementEmplst];
        updated[index].Remarks = value;
        setRetirementEmplst(updated);
    };

    const filterretirementEmpData = retirementEmplst.filter((item) => {
        const name = item.Name ? item.Name.toLowerCase() : "";
        const des = item.Designation ? item.Designation.toLowerCase() : "";
        const dep = item.Department ? item.Department.toLowerCase() : "";
        const dob = item.DOB ? item.DOB.toLowerCase() : "";
        const loc = item.Location ? item.Location.toLowerCase() : "";
        const age = item.Age ? item.Age.toLowerCase() : "";
        return (
            name.includes(retSearchText.toLowerCase()) ||
            des.includes(retSearchText.toLowerCase()) ||
            dep.includes(retSearchText.toLowerCase()) ||
            dob.includes(retSearchText.toLowerCase()) ||
            loc.includes(retSearchText.toLowerCase()) ||
            age.includes(retSearchText.toLowerCase())
        );
    });

    const handleRowSelectConfirm = ({ selectedRows }) => {

        setSelectedRows(selectedRows);
    };

    const convertToXML = (data) => {
        let xml = `<NewDataSet>`;
        data.forEach((item) => {
            xml += `<Table1>`;
            xml += `<EMP_CODE>${item.Code}</EMP_CODE>`;
            xml += `<LOCATION>${item.Location}</LOCATION>`;
            xml += `<DEPARTMENT>${item.Department}</DEPARTMENT>`;
            xml += `<DESIGNATION>${item.Designation}</DESIGNATION>`;
            xml += `<REMARKS>${item.Remarks}</REMARKS>`;
            xml += `</Table1>`;
        });
        xml += `</NewDataSet>`;
        return xml;
    };

    const handleSave = async () => {
        
        if (selectedRows.length === 0) {
            toast.error("Please select at least one row.");
            return;
        }

       
        const emptyRemarksRow = selectedRows.find(row => !row.Remarks || row.Remarks.trim() === "");
        if (emptyRemarksRow) {
            toast.error(`Remarks are required for employee ${emptyRemarksRow.Name }`);
            return;
        }
        
        const xmlData = convertToXML(selectedRows);
        //console.log(xmlData);
        try {
            const requestData = {
                xmlData: xmlData,
                actionUser: globalValue

            };
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SaveRetirementData}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const data = await response.json();               
                setSelectedRows([]);  
                setRetirementEmplst([]) ;   
                setToggleCleared(!toggleCleared);                     
                GetRetirementEmpData();
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }
    }

    return (
        <>
            {isProcessing && (
                <div className="page-overlay">
                    <div className="processing-box">
                        Processing...
                    </div>
                </div>
            )}

            <div>
                <div className="d-flex justify-content-end align-items-center position-relative mb-3">
                    <div className={`search-box ${showRetSearch ? "open" : ""}`}>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Search..."
                            value={retSearchText}
                            onChange={(e) => setRetSearchText(e.target.value)}
                        />
                    </div>
                    <a
                        href="#"
                        className="fa fa-search text-danger ms-4"
                        onClick={(e) => {
                            e.preventDefault();
                            setShowRetSearch((prev) => !prev);
                            setRetSearchText("");
                        }}
                    ></a>
                </div>

                <DataTable
                    columns={retirementCol}
                    data={filterretirementEmpData}
                    pagination
                    highlightOnHover
                    striped
                    responsive
                    selectableRows
                    onSelectedRowsChange={handleRowSelectConfirm} 
                    clearSelectedRows={toggleCleared}
                    paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                    paginationComponentOptions={{
                        rowsPerPageText: 'Rows per page:',
                        rangeSeparatorText: 'of',
                        selectAllRowsItem: true,
                        selectAllRowsItemText: 'All',
                    }}
                />

                <div className="form-footer mt-4 text-end">
                    <Button className="btn btn-secondary btn_color" type="button" onClick={handleSave}>Save</Button>
                </div>
            </div>
 <ToastContainer />
            <div className="footer_height">
                <footer className="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by{" "}
                    <a href="http://www.iictechnologies.com/" className="acolor" target="_blank" rel="noopener noreferrer">
                        IIC Technologies.
                    </a>{" "}
                    All Rights Reserved.
                </footer>
            </div>
        </>
    );
};

export default Retirement;
