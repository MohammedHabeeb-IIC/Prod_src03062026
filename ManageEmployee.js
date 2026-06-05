import React, { useState, useEffect,useMemo } from "react";
import { Box, TextField, Button, Autocomplete, FormControl, MenuItem, InputLabel, Select, Menu,CircularProgress } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DataTable from "react-data-table-component";
import axios from "axios";
import { useGlobal } from "./GlobalContext";
import config from "./config";
import { ToastContainer, toast } from "react-toastify";
import FilterMenu from "./FilterMenu";
import * as XLSX from "xlsx";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


const ManageEmployee = () => {
    const { globalValue, setGlobalValue } = useGlobal();
    const [selectedRows, setSelectedRows] = useState([]);
    const [positionData, setPositionData] = useState([]);
    const [tableData, setTableData] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    const [anchorEl, setAnchorEl] = useState(null);
    const [open, setOpen] = useState(false);

    const [formBasicData, setFormBasicData] = useState({
        reportingManager: null,
        DOC: '',
        fromDate: '',
        toDate: '',
    })

    const navigate = useNavigate();

    const [search, setSearch] = useState("");
        const [options, setOptions] = useState([]);
        const [loading, setLoading] = useState(false);

        const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);  
  const [totalRows, setTotalRows] = useState(0);
  const [columnFilters, setColumnFilters] = useState({});
    
       const fetchEmployees = async (inputValue) => {
            if (inputValue.length < 2) return; // Avoid unnecessary API calls
            setLoading(true);
            setOptions([]);
            const keyValue = encodeURIComponent(inputValue);
            const actionUser = globalValue;
            const dirFlag = "D";
    
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeAutoComplete}/${keyValue}/${actionUser}/${dirFlag}`
                    
                );
                const data = await response.json();
    
                if (Array.isArray(data)) {
                    setOptions(data); // Store full objects for better control
                } else {
                    console.error("Unexpected response format:", data);
                    setOptions([]);
                }
            } catch (error) {
                console.error("Error fetching employees:", error);
                setOptions([]);
            } finally {
                setLoading(false);
            }
        };


    useEffect(() => {
        fetchData();
        fetchTableData();
    }, []);


    const tablecolumns = [
        {
            name: "Code",
            selector: (row) => row['Employee Code'],
            sortable: true,
            wrap: true,
            left: true,
            
            cell: (row) => (
                <Button
                    onClick={() => handleEmployeeEdit(row)}
                    style={{ textDecoration: 'underline', color: 'red', background: 'none', border: 'none', padding: 0 }}
                >
                    {row['Employee Code']}
                </Button>
            ),
        },
        {
            name: "Name",
            selector: (row) => row['Employee Name'],
            sortable: true,
            wrap: true,
            left: true,
            
        },
        {
            name: "Email",
            selector: (row) => row.Email,
            sortable: false,
            wrap: true,
            left: true,
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            
        },
        {
            name: <div>Sub <br/> Company </div>,
            selector: (row) => row['Sub Company'],
            sortable: true,
            wrap: true,
            left: true,
           
        },
        {
            name: "Department",
            selector: (row) => row['Department'],
            sortable: true,
            wrap: true,
            left: true,
           
        },
        {
            name: "Designation",
            selector: (row) => row.Designation,
            sortable: true,
            wrap: true,
            left: true,
            
        },
        {
            name: "Region",
            selector: (row) => row.Region,
            sortable: true,
            wrap: true,
            left: true,
            
        },
        {
            name: "Branch",
            selector: (row) => row.Branch,
            sortable: true,
            wrap: true,
            left: true,
           
        },
        {
            name: <div>Date of <br/> joining</div>,
            selector: (row) => row['Date of joining'],
            sortable: true,
            wrap: true,
            left: true,
            
        },
        {
            name: <div>Reporting <br/> Manager</div>,
            selector: (row) => row['Reporting Manager'],
            sortable: true,
            wrap: true,
            left: true,
            
        },
        {
            name: "Status",
            selector: (row) => row['Employee Status'],
            sortable: true,
            wrap: true,
            left: true,
           
        },
        {
            name: "EssUser",
            selector: (row) => row.EssUser,
            sortable: true,
            wrap: true,
            left: true,
            
        },
    ];


    const fetchData = async () => {
        try {
            const empResponse = await fetch(`${config.apiBaseUrl}${config.endpoints.getEmpPosition}`);
            const empData = await empResponse.json();
            setPositionData(empData[0].emprepmanager);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const fetchTableData = async () => {
        try {
            const reqData = {
                SUBCOMPANYCODE: '',
                DEPARTMENTCODE: '',
                SUBDEPARTMENTCODE: '',
                GRADECODE: '',
                DESIGNATIONCODE: '',
                LEVELCODE: '',
                EMPLOYEECODE: '',
                EMPNAME: '',
                BRANCHCODE: '',
                SUBBRANCHCODE: '',
                ACTIONUSER: globalValue,
                EMPSTATUS: '1,2,3,6',
                EMPTYPE: '',
                ACTION: 'R',
                PAGENUMBER: '0',
                PAGESIZE: '7000',
                FROMDATE: '',
                TODATE: '',
                SEARCHBY: '',
                REPORTING: ''
            };
console.log(reqData);
            const response = await axios.post(`${config.apiBaseUrl}${config.endpoints.GetManageEmployeeSearch}`, reqData);
            //console.log("response", response.data)
            const sortedEmployees = [...response.data].sort((a, b) => new Date(b.dateOfJoining) - new Date(a.dateOfJoining));
            //console.log("DateOfJoining : ", response.data)
            setTableData(sortedEmployees);

        } catch (error) {
            //console.error('Error fetching data:', error);
        }
    };

    const handleRowSelected = (state) => {
        setSelectedRows(state.selectedRows);
    };

    

    const handleEmployeeEdit = async (row) => {
        const employeeCode = row['Employee Code'];
        // navigate(`/AddEmployee/`, { state: { employeeCode, editMode: true } });
        navigate(`/EmployeeProfileTabs/`, { state: { employeeCode, editMode: true } });
    };

    const handleAddClick = () => {
        // navigate('/AddEmployee');
        navigate('/EmployeeProfileTabs');
 
    };

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
        setOpen(true);
    };

    const handleClose = () => {
        setAnchorEl(null);
        setOpen(false);
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.text("Assign Group", 14, 10);

        const tableColumn = tablecolumns.map((col) => col.name);
        const tableRows = filteredData.map((row) => [row['Employee Code'], row['Employee Name'], row.Email, row['Sub Company'], row['Department'], row.Designation,
        row.Region, row.Branch, row['Date of joining'], row['Reporting Manager'], row['Employee Status'], row.EssUser]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
        });

        doc.save('Employees.pdf');
    }

    const handleExportExcel = () => {
        const exportData = selectedRows.length > 0 ? selectedRows : filteredData;

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Assign Group");
        XLSX.writeFile(wb, "Employees.xlsx");
    };

    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
    };

    

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormBasicData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleClickGo = async () => {
        //console.log(formBasicData);
        try {
            const reqData = {
                SUBCOMPANYCODE: '',
                DEPARTMENTCODE: '',
                SUBDEPARTMENTCODE: '',
                GRADECODE: '',
                DESIGNATIONCODE: '',
                LEVELCODE: '',
                EMPLOYEECODE: '',
                EMPNAME: '',
                BRANCHCODE: '',
                SUBBRANCHCODE: '',
                ACTIONUSER: globalValue,
                EMPSTATUS: '',
                EMPTYPE: '',
                ACTION: 'R',
                PAGENUMBER: '0',
                PAGESIZE: '7000',
                FROMDATE: formBasicData.fromDate,
                TODATE: formBasicData.toDate,
                SEARCHBY: formBasicData.DOC,
                REPORTING: formBasicData?.reportingManager ? formBasicData?.reportingManager : '',
            };

            //console.log(reqData);

            const response = await axios.post(`${config.apiBaseUrl}${config.endpoints.GetManageEmployeeSearch}`, reqData);
            //console.log("response", response.data)
            const sortedEmployees = [...response.data].sort((a, b) => new Date(b.dateOfJoining) - new Date(a.dateOfJoining));

            setTableData(response.data);



        } catch (error) {
            //console.error('Error fetching data:', error);
        }
    };

    const handleFiltersState = async (list, emplist) => {
        //console.log(list);
        //console.log(emplist);
        const subComp = list.subCompany.flatMap(desig => desig.scCode).join(',');
        const desig = list.designation.flatMap(desig => desig.dCode).join(',');
        const dep = list.department.flatMap(desig => desig.dCode).join(',');
        const subDep = list.subDepartment.flatMap(desig => desig.deptid).join(',');
        const grd = list.grade.flatMap(desig => desig.lCode).join(',');
        const lvl = list.level.flatMap(desig => desig.lCode).join(',');
        const brch = list.branch.flatMap(desig => desig.bCode).join(',');
        const subBrch = list.subBranch.flatMap(desig => desig.bid).join(',');
        const empSts = list.employestatus.flatMap(desig => desig.wsCode).join(',');
        const empTyp = list.employetype.flatMap(desig => desig.tCode).join(',');

        try {
            const reqData = {
                SUBCOMPANYCODE: subComp,
                DEPARTMENTCODE: dep,
                SUBDEPARTMENTCODE: subDep,
                GRADECODE: grd,
                DESIGNATIONCODE: desig,
                LEVELCODE: lvl,
                EMPLOYEECODE: emplist,
                EMPNAME: '',
                BRANCHCODE: brch,
                SUBBRANCHCODE: subBrch,
                ACTIONUSER: globalValue,
                EMPSTATUS: empSts,
                EMPTYPE: empTyp,
                ACTION: 'R',
                PAGENUMBER: '0',
                PAGESIZE: '7000',
                FROMDATE: formBasicData.fromDate,
                TODATE: formBasicData.toDate,
                SEARCHBY: formBasicData.DOC,
                REPORTING: formBasicData?.reportingManager?.rmngCode ? formBasicData?.reportingManager?.rmngCode : '',
            };

           // console.log(reqData);

            const response = await axios.post(`${config.apiBaseUrl}${config.endpoints.GetManageEmployeeSearch}`, reqData);
            //console.log("response", response.data)
            setTableData(response.data);

        } catch (error) {
            console.error('Error fetching data:', error);
        }

    }

    const filteredData = useMemo(() => {
    // First filter: Global search query across all columns
    const globalFilteredData = tableData.filter(item =>
        Object.values(item).some(value =>
            String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    // Second filter: Column-specific filters
    return globalFilteredData.filter(row =>
        tablecolumns.every(col => {
            const filterValue = columnFilters[col.id];
            if (!filterValue) return true;
            const rowValue = col.selector ? col.selector(row) : '';
            return rowValue?.toString().toLowerCase().includes(filterValue.toLowerCase());
        })
    );
}, [tableData, tablecolumns,columnFilters, searchQuery]);

    useEffect(() => {
        // Update the total rows when filtered data changes
        setTotalRows(filteredData.length);
      }, [filteredData]);
    
      const handleRowSelect = (state) => {
        const selectedRows = state.selectedRows;
        setSelectedRows(selectedRows);
      };
    
      const handleChangePage = (page) => {
        setCurrentPage(page);
      };
    
      const handleChangeRowsPerPage = (newPerPage) => {
        setRowsPerPage(newPerPage);
        setCurrentPage(1); // Reset to page 1 when rows per page is changed
      };
    
      // Slice the filteredData for pagination
      const currentPageData = filteredData.slice(
        (currentPage - 1) * rowsPerPage, 
        currentPage * rowsPerPage
      );

    return (
        <>
            <FilterMenu handleFiltersState={handleFiltersState} />

            <div className="container-fluid-new">
                <div class="row">
                    <div class="col-md-9">
                        <div class="col-md-12">
                            <h5 className='text-center'>Search</h5>
                        </div>
                        <div class="row">
                            <div className="col-md-3 mb-3">
                                <h6 style={{ marginTop: '1rem' }}>Reporting Manager</h6>
                            </div>
                            <div className="col-md-6 mb-3">
                                <FormControl fullWidth>

                                    <Autocomplete

                                        options={options}  // Pass full objects
                                        getOptionLabel={(option) => option.name || ""} // Extract `name`
                                        loading={loading}
                                        onChange={(event, value) => {
                                            if (value) {
                                                const employeeId = value.name.split(" ~ ")[0]; // Extract employee ID
                                                setFormBasicData((prevData) => ({
                                                    ...prevData,
                                                    reportingManager: employeeId || null,
                                                }));
                                            }
                                        }}
                                        onInputChange={(event, value) => {                                            
                                            setSearch(value);
                                            fetchEmployees(value);
                                        }}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Reporting Manager"
                                                variant="outlined"
                                                className="form-select"
                                                fullWidth
                                                InputProps={{
                                                    ...params.InputProps,
                                                    endAdornment: (
                                                        <>
                                                            {loading ? <CircularProgress color="inherit" size={15} /> : null}
                                                            {params.InputProps.endAdornment}
                                                        </>
                                                    ),
                                                }}
                                            />
                                        )}
                                    />
                                </FormControl>
                            </div>
                            <div className="col-md-2 mb-3" style={{ paddingTop: '0.5rem', paddingLeft: '3rem' }}>
                                <Button variant="contained" color="error" onClick={handleClickGo} >
                                    Go
                                </Button>
                            </div>
                            <div className="col-md-4 mb-3">
                                <FormControl fullWidth>
                                    <InputLabel>Date of Confirmation</InputLabel>
                                    <Select
                                        label="Date of Confirmation"
                                        name="DOC"
                                        value={formBasicData.DOC}
                                        onChange={handleChange}
                                    >
                                        <MenuItem value="">
                                            Select a date
                                        </MenuItem>
                                        <MenuItem value="DOC">Date of Confirmation</MenuItem>
                                        <MenuItem value="DOJ">Date of Joining</MenuItem>
                                        <MenuItem value="DOL">Date of Resignation</MenuItem>
                                        <MenuItem value="DOR">Date of Relieving</MenuItem>
                                    </Select>
                                </FormControl>
                            </div>
                            <div className="col-md-4 mb-3" style={{ paddingLeft: '4rem' }}>
                                <TextField
                                    label="From Date"
                                    type="date"
                                    variant="outlined"
                                    name="fromDate"
                                    value={formBasicData.fromDate}
                                    onChange={handleChange}
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                />
                            </div>
                            <div className="col-md-4 mb-3">
                                <TextField
                                    label="To Date"
                                    type="date"
                                    variant="outlined"
                                    name="toDate"
                                    value={formBasicData.toDate}
                                    onChange={handleChange}
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3 border-start">
                        <h5 className='text-center'>Actions</h5>
                        <Button variant="contained" color="error" style={{ marginTop: '2rem', marginLeft: '5.5rem' }} onClick={handleAddClick}>
                            Add
                        </Button>
                    </div>
                </div>
            </div>

            <div className="">
                <div className="row ">
                    <div className="col-md-4">
                        {/* Search Box */}
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchQuery}
                            onChange={handleSearchChange}
                            style={{
                                marginBottom: '10px',
                                marginLeft: '14px',
                                padding: '10px',
                                width: '100%',
                                maxWidth: '200px',
                                border: '1px solid #ccc',
                                borderRadius: '4px',
                            }}
                        />
                    </div>
                    <div className="col-md-8" style={{ paddingLeft: '360px', paddingTop: '5px' }}>
                        <Button
                            onClick={handleClick}
                            color="error"
                        >
                            Export
                        </Button>

                        <Menu
                            anchorEl={anchorEl}
                            open={open}
                            onClose={handleClose}
                        >
                            <MenuItem onClick={handleExportExcel}>
                                Excel
                            </MenuItem>
                            <MenuItem onClick={handleExportPDF}>
                                PDF
                            </MenuItem>
                        </Menu>
                        <Button href="#" color="error">
                            Pending Approval
                        </Button>
                        <Button href="#" color="error">
                            Send Password
                        </Button>
                        <Button href="#" color="error">
                            Send Profile Reminder
                        </Button>
                    </div>
                </div>

                <div className="">
                    <DataTable
                        columns={tablecolumns}
                        data={currentPageData}
                        pagination
                        highlightOnHover
                        striped
                        responsive
                        paginationTotalRows={totalRows}  
                        onChangePage={handleChangePage}
                        onChangeRowsPerPage={handleChangeRowsPerPage}
                        selectableRows
                        selectableRowsHighlight
                        onSelectedRowsChange={handleRowSelected}
                        //clearSelectedRows={selectedRows.length === 0} 
                        paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                        paginationComponentOptions={{
                            rowsPerPageText: 'Rows per page:',
                            rangeSeparatorText: 'of',
                            selectAllRowsItem: true,
                            selectAllRowsItemText: 'All',
                        }}
                        
                    />
                </div>
            </div>
            <ToastContainer />

        </>
    );
};

export default ManageEmployee;
