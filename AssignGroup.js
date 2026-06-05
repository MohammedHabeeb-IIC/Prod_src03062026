import React, { useEffect, useState } from 'react';
import DataTable from "react-data-table-component";
import { Form, Button } from "react-bootstrap";
import * as XLSX from "xlsx"; // For Excel export
import config from "./config";
import axios from "axios";
import { useGlobal } from "./GlobalContext";
import { ToastContainer, toast } from "react-toastify";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Autocomplete, TextField } from "@mui/material";
import { WrapText } from 'lucide-react';

const AssignGroup = () => {

    const { globalValue, setGlobalValue } = useGlobal();
    const [assignGroupData, setAssignGroupData] = useState([]); // Table data 
    const [assignGroupDataDuplicate, setAssignGroupDataDuplicate] = useState([]); // Table data duplicate for search
    const [searchGroupList, setSearchGroupList] = useState([]); // Top dropdown list loading

    const [searchText, setSearchText] = useState("");
    const [searchTerm, setSearchTerm] = useState('');

    const [selectedRows, setSelectedRows] = useState([]);

    const [assignGroupBtns, setAssignGroupBtns] = useState('');
    const [removeGroupBtns, setRemoveGroupBtns] = useState('');

    const [selectedDropdownList, setSelectedDropdownList] = useState([]);

    useEffect(() => {
        fetchSearchGroupList();
        fetchAssignGroupTableList();
    }, []);

    // Fetch search Group Dropdown list from API
    const fetchSearchGroupList = async () => {
        try {
            // const actionuser = globalValue; // 
            const groupid = '0';
            const url = `${config.apiBaseUrl}${config.endpoints.GetUserGroups}`;
            const response = await axios.get(url);
            console.log("grps",response);
            const resp = response.data.sort((a, b) => a.USERGRP_DESC.localeCompare(b.USERGRP_DESC));
            setSearchGroupList(resp);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    // Fetch Assign group table data list from API
    const fetchAssignGroupTableList = async () => {
        try {
            const actionuser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeUserGroupList}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ACTIONUSER: actionuser,
                    SUBCOMPANYCODE: "",
                    DEPARTMENTCODE: "",
                    SUBDEPARTMENTCODE: "",
                    GRADECODE: "",
                    DESIGNATIONCODE: "",
                    LEVELCODE: "",
                    EMPLOYEECODE: "",
                    EMPNAME: "",
                    ROLEID: "",
                    ACTION: "ALL",
                    BRANCHCODE: "",
                    SUBBRANCHCODE: "",
                    EMPSTATUS: "",
                    EMPTYPE: ""
                })
            });

            if (response.ok) {
                const results = await response.json();
                setAssignGroupData(results);
                setAssignGroupDataDuplicate(results);
            }

        } catch (error) {
            console.error("Error:", error);
        }
    };

    // Data table columns
    const columns = [
        { name: "Code", selector: (row) => row['Employee Code'], sortable: true, },
        { name: "Name", selector: (row) => row.Name, sortable: true, },
        { name: "Department", selector: (row) => row.Department, sortable: true, },
        { name: "Designation", selector: (row) => row.Designation, sortable: true,WrapText:true },
        { name: "Grade", selector: (row) => row.Grade, sortable: true, },
        { name: "Group", selector: (row) => row.Group, sortable: true,WrapText:true }
    ]

    // Assign and Remove Group buttons for changing to assing or remove 
    const handleChangeAssignRemoveGroups = (type) => {
        if (type === 'Assign') {
            setAssignGroupBtns(true);
            setRemoveGroupBtns(false);
        } else if (type === 'Remove') {
            setAssignGroupBtns(false);
            setRemoveGroupBtns(true);
        }
    }

    // After changing assing or remove, cancel button
    const handleCancelAssignBtns = () => {
        setAssignGroupBtns('');
        setRemoveGroupBtns('');
    }

    // Search functionality for table data
    const handleSearch = (e) => {
        setSearchText(e.target.value.toLowerCase());
        const filtered = assignGroupDataDuplicate.filter(item =>
            Object.values(item).some(value =>
                String(value).toLowerCase().includes(e.target.value.toLowerCase())
            )
        );
        setAssignGroupData(filtered);
    };



    // Export PDF 
    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.text("Assign Group", 14, 10);

        const tableColumn = columns.map((col) => col.name);
        const tableRows = assignGroupData.map((row) => [row['Employee Code'], row.Name, row.Department, row.Designation, row.Grade, row.Group]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
        });

        doc.save('Assign Group.pdf');
    }

    // Export to excel
    const exportToCSV = () => {
        const exportData = selectedRows.length > 0 ? selectedRows : filteredData;

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Assign Group");
        XLSX.writeFile(wb, "Assign Group.xlsx");
    };

    // When selected checkbox in table
    const handleRowSelected = (state) => {
        if (state && state.selectedRows) {
            setSelectedRows(state.selectedRows);
        } else {
            setSelectedRows([]);
        }
    };

    // Select group dropdown items seelcted
    const handleChangeSelectGroup = (event, values) => {
        const filterData = values.includes(',') ? values.split(',').map((p) => p.trim().toLowerCase()) : values;
        const result = [];
        searchGroupList.filter((obj) => {
            if (filterData.includes(obj.USERGRP_DESC)) {
                result.push(obj)
            }
        });
        const userGroupIds = [];
        result.map((item) => {
            userGroupIds.push(item.PK_USERGRP);
        })
        setSearchText("");
        //GetEmployeeUserGroupList(userGroupIds);
        setSelectedDropdownList(result);

    };

    // when click on export excel if any records filterening
    const filteredData = assignGroupData.filter((item) =>
        Object.values(item).some((val) =>
            val.toLowerCase().includes(searchTerm)
        )
    );

    const GetEmployeeUserGroupList =async(userGroupIds)=>{

    

        if (userGroupIds.length > 0) {
            try {
                const actionuser = globalValue;
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeUserGroupList}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        ACTIONUSER: actionuser,
                        ROLEID: userGroupIds.toString(),
                        ACTION: "ALL",
                        SUBCOMPANYCODE: "",
                        DEPARTMENTCODE: "",
                        SUBDEPARTMENTCODE: "",
                        GRADECODE: "",
                        DESIGNATIONCODE: "",
                        LEVELCODE: "",
                        EMPLOYEECODE: "",
                        EMPNAME: "",
                        BRANCHCODE: "",
                        SUBBRANCHCODE: "",
                        EMPSTATUS: "",
                        EMPTYPE: ""
                    })
                });

                if (response.ok) {
                    const results = await response.json();
                    setAssignGroupData(results);
                    setAssignGroupDataDuplicate(results);
                }

            } catch (error) {
                console.error("Error:", error);
            }
        }

        if (userGroupIds.length === 0) {
            fetchAssignGroupTableList();
        }
    }

    const handleClickGoButton = async () => {
        const userGroupIds = [];
        selectedDropdownList.map((item) => {
            userGroupIds.push(item.PK_USERGRP);
        })
        GetEmployeeUserGroupList(userGroupIds);
    }

    const handleClickAssignButton = async (buttonType) => {
        
        if (selectedRows.length === 0) {
            console.log('Please select any employee');
            toast.warning('Please select any employee');
        } else if (selectedDropdownList.length === 0) {
            toast.warning('Please select any group');
        }


        if (selectedRows.length > 0 && selectedDropdownList.length > 0) {
            const userGroupIds = [];
            selectedDropdownList.map((item) => {
                userGroupIds.push(item.PK_USERGRP);
            });

            const employeeIds = [];
            selectedRows.map((item) => {
                employeeIds.push(item['Employee Code'])
            });

            try {
                const actionuser = globalValue;
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertDeleteEmpUserGroupMap}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        ACTIONUSER: actionuser,
                        ROLECODExml: userGroupIds.toString(),
                        EMPLOYEECODExml: employeeIds.toString(),
                        ACTIONTYPE: buttonType === 'Assign' ? 'ADD' : 'DELETE'
                    })
                });

                if (response.ok) {
                    const results = await response.json();
                    fetchAssignGroupTableList();
                    setSelectedRows([]);
                    setAssignGroupBtns('');
                    setRemoveGroupBtns('');
                    setSearchText("");                    
                    setSelectedDropdownList([]);
                }

            } catch (error) {
                console.error("Error:", error);
            }
        }
    }

    return (
        <>

          <div className='container'>

                <div class="row">
                    <div class="col-md-6 col-sm-12">
                        <h5 className='text-center'>Search</h5>
                    </div>
                    <div class="col-md-3 offset-2 col-sm-12">
                        <h5 className='text-center'>Actions</h5>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-8 col-sm-12" style={{ borderRightStyle: 'groove' }}>
                        <form class="row g-3">
                            <div className="col-sm-4">
                                <label style={{ float: 'right', position: 'relative', top: '4px' }}>Search Group {assignGroupBtns && 'To Assign'} {removeGroupBtns && 'To Remove'}</label>
                            </div>

                            <div class="col-sm-6">
                                <Autocomplete
                                    freeSolo
                                    id="free-solo-2-demo"
                                    multiple
                                    disableClearable
                                    options={searchGroupList.map((option) => option.USERGRP_DESC)}
                                    onChange={handleChangeSelectGroup}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="Search Group"
                                            slotProps={{
                                                input: {
                                                    ...params.InputProps,
                                                    type: 'search',
                                                },
                                            }}
                                        />
                                    )}
                                />
                            </div>
                            <div class="col-sm-1">
                                <Button variant="primary" className="btn_color" onClick={handleClickGoButton}>Go</Button>
                            </div>
                        </form>
                    </div>

                    <div class="col-md-4 col-sm-12 d-flex">
                        {assignGroupBtns === false || removeGroupBtns === false || (
                            <>
                                <div class="col-sm-5 offset-1">
                                    <Button variant="primary" className="btn_color" onClick={() => handleChangeAssignRemoveGroups('Assign')}>Assign Group</Button>
                                </div>
                                <div class="col-sm-5">
                                    <Button variant="secoundary" className="btn_color" onClick={() => handleChangeAssignRemoveGroups('Remove')}>Remove Group</Button>
                                </div>
                            </>
                        )}

                        {assignGroupBtns && (
                            <>
                                <div class="col-sm-5 offset-1">
                                    <Button variant="primary" className="btn_color" onClick={() => handleClickAssignButton('Assign')}>Assign </Button>
                                </div>
                                <div class="col-sm-5">
                                    <Button variant="secoundary" className="btn_color" onClick={() => handleCancelAssignBtns()} >Cancel</Button>
                                </div>
                            </>
                        )}

                        {removeGroupBtns && (
                            <>
                                <div class="col-sm-5 offset-1">
                                    <Button variant="primary" className="btn_color" onClick={() => handleClickAssignButton('Remove')}>Remove</Button>
                                </div>
                                <div class="col-sm-5">
                                    <Button variant="secoundary" className="btn_color" onClick={() => handleCancelAssignBtns()}>Cancel</Button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
           
            <div className="mt-3">
                <div className="d-flex mb-2" style={{ float: 'right', marginRight: '2rem' }}>
                    <Form.Control
                        type="text"
                        placeholder="Search..."
                        value={searchText}
                        onChange={(e) => handleSearch(e)}
                        style={{ width: "200px" }}
                    />
                    <Button
                        variant="success"
                        style={{ marginLeft: "10px" }}
                        onClick={() => exportToCSV()}
                    >
                        Export to Excel
                    </Button>
                    <Button
                        variant="success"
                        style={{ marginLeft: "10px" }}
                        onClick={() => handleExportPDF()}
                    >
                        Export to PDF
                    </Button>
                </div>

              
                    <DataTable
                        columns={columns}
                        data={assignGroupData}
                        pagination
                        highlightOnHover
                        striped
                        selectableRows={assignGroupBtns || removeGroupBtns}
                        onSelectedRowsChange={handleRowSelected}
                        paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                        paginationComponentOptions={{
                            rowsPerPageText: 'Rows per page:',
                            rangeSeparatorText: 'of',
                            selectAllRowsItem: true,
                            selectAllRowsItemText: 'All',
                        }}
                    />
               
            </div>

            <ToastContainer />
            </div>
            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>
        </>
    );
};

export default AssignGroup;
