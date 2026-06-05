import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import {Tabs, Tab, Box, TextField, Button,Autocomplete, FormControl, MenuItem, InputLabel, Select} from '@mui/material';
import { ToastContainer, toast } from "react-toastify";
import axios from "axios";
import * as XLSX from "xlsx";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import UnprocessedEmployee from "./UnprocessedEmployee";
import ProcessedEmployee from "./ProcessedEmployee";
import { useGlobal } from "./GlobalContext";
import config from "./config";
import FilterMenu from './FilterMenu';

const Payments = () => {

  const { globalValue, setGlobalValue } = useGlobal();

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  const banks = [
    { value: '1', label: 'SBI' },
    { value: '2', label: 'HDFC' },
    { value: '3', label: 'SBH' },
  ];

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth(); // 1 = January, 12 = December

  const years = Array.from({ length: 10 }, (_, index) => currentYear - index);

  let previousMonth = currentMonth === 0 ? 11 : currentMonth; // If January, set to December (12)
  let previousYear = currentMonth === 0 ? currentYear - 1 : currentYear; // If January, subtract 1 from the year

  const [value, setValue] = useState(0); // Tabvalue
  const [tableData, setTableData] = useState([]);
  const [processTableData, setProcessTableData] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null); //For Generate button
  const [open, setOpen] = useState(false);  //For Generate button
  const [openPopup, setOpenPopup] = useState(false);  // Modal visibility state
  const [formData, setFormData] = useState({
    month: previousMonth,
    year: currentYear,
    payType: 'N',
    payMode: 'B',
    bank: '1',
  });

  let unprocessEmpList = [];
  let processSelectedList = [];

  useEffect(() => {
    hadleSubmitAPI(formData);
  }, []);

  useEffect(() => {
    if (value === 0 || value === 1) {
      hadleSubmitAPI(formData);
    }
  }, [value]);

  useEffect(() => {
    setFormData((prevData) => ({
      ...prevData,
      month: previousMonth,
      year: previousYear,
    }));
  }, [previousMonth, previousYear]);

  const TabPanel = (props) => {
    const { children, value, index } = props;
    return value === index && (
      <Box sx={{ p: 0, mt: 3 }}>
        {children}
      </Box>
    );
  }

  const handleTabChange = (event, newValue) => {
    setValue(newValue);
  };

  //for Generete Button
  // const handleGenerateClick = (event) => {
  //   setAnchorEl(event.currentTarget);
  //   setOpen(true);
  // };
  // const handleClose = () => {
  //   setAnchorEl(null);
  //   setOpen(false);
  // };
  // const handleExportPDF = () => {
  //   const doc = new jsPDF();
  //   doc.text("Assign Group", 14, 10);

  //   // const tableColumn = tablecolumns.map((col) => col.name);
  //   // const tableRows = filteredData.map((row) => [row['Employee Code'], row['Employee Name'], row.Email, row['Sub Company'], row['Department'], row.Designation,
  //   // row.Region, row.Branch, row['Date of joining'], row['Reporting Manager'], row['Employee Status'], row.EssUser]);

  //   // autoTable(doc, {
  //   //     head: [tableColumn],
  //   //     body: tableRows,
  //   // });

  //   // doc.save('Employees.pdf');
  // }
  // const handleExportExcel = () => {
  //   // const exportData = selectedRows.length > 0 ? selectedRows : filteredData;

  //   // const ws = XLSX.utils.json_to_sheet(exportData);
  //   // const wb = XLSX.utils.book_new();
  //   // XLSX.utils.book_append_sheet(wb, ws, "Assign Group");
  //   // XLSX.writeFile(wb, "Employees.xlsx");
  // };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const hadleSubmitAPI = async (formData) => {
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
        MONTH: formData?.month ? formData?.month.toString() : null,
        YEAR: formData ? formData?.year.toString() : null,
        PAYMODE: formData ? formData.payMode : null,
        PAYTYPE: formData ? formData.payType : null,
        BANKCODE: formData ? formData.bank : null,
        ACTIONUSER: globalValue,
        FLAG: '',
        EMPSTATUS: '',
        EMPTYPE: '',
        MOSALNO: '',
        IPADDR: '',
      };


      if (value === 0) {
        const unprocess = await axios.post(`${config.apiBaseUrl}${config.endpoints.GetManagePaymentUnProcessedEmp}`, reqData);
        setTableData(unprocess.data);

      } else if (value === 1) {
        const process = await axios.post(`${config.apiBaseUrl}${config.endpoints.GetManagePaymentProcessedEmp}`, reqData);
        setProcessTableData(process.data);
      }

    } catch (error) {
      console.error('Error fetching data:', error);
      setTableData([]);
      setProcessTableData([]);
    }
  }

  const handleClickGo = async () => {
    hadleSubmitAPI(formData);
  }

  const handleUnprocessedSelectedItem = (items) => {
    unprocessEmpList = items;
  };

  const handleProcessedSelectedItem = (items) => {
    processSelectedList = items;
  };

  const handleClickProcess = () => {
    if (unprocessEmpList.length === 0) {
      toast.warn('Please select at least one employee');
    } else {
      // setOpenPopup(true);
      processingEmp();
    }
  };

  const processingEmp = async () => {
    try {
      const reqData = {
        SUBCOMPANYCODE: '',
        DEPARTMENTCODE: '',
        SUBDEPARTMENTCODE: '',
        GRADECODE: '',
        DESIGNATIONCODE: '',
        LEVELCODE: '',
        EMPLOYEECODE: unprocessEmpList.toString(),
        EMPNAME: '',
        BRANCHCODE: '',
        SUBBRANCHCODE: '',
        MONTH: formData?.month ? formData?.month.toString() : null,
        YEAR: formData ? formData?.year.toString() : null,
        PAYMODE: formData ? formData.payMode : null,
        PAYTYPE: formData ? formData.payType : null,
        BANKCODE: formData ? formData.bank : null,
        ACTIONUSER: globalValue,
        FLAG: 'E',
        EMPSTATUS: '',
        EMPTYPE: '',
        MOSALNO: '',
        IPADDR: '',
      };

      const unprocess = await axios.post(`${config.apiBaseUrl}${config.endpoints.GetManagePaymentUnProcessedEmp}`, reqData);
      hadleSubmitAPI(formData);
      setOpenPopup(false);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }

  const handleClickUnlock = () => {
    if (processSelectedList.length === 0) {
      toast.warn('Please select at least one employee');
    } else {
      // setOpenPopup(true);
      unlockingEmp();
    }
  };

  const unlockingEmp = async () => {
    try {
      const reqData = {
        SUBCOMPANYCODE: '',
        DEPARTMENTCODE: '',
        SUBDEPARTMENTCODE: '',
        GRADECODE: '',
        DESIGNATIONCODE: '',
        LEVELCODE: '',
        EMPLOYEECODE: processSelectedList.toString(),
        EMPNAME: '',
        BRANCHCODE: '',
        SUBBRANCHCODE: '',
        MONTH: formData?.month ? formData?.month.toString() : null,
        YEAR: formData ? formData?.year.toString() : null,
        PAYMODE: formData ? formData.payMode : null,
        PAYTYPE: formData ? formData.payType : null,
        BANKCODE: formData ? formData.bank : null,
        ACTIONUSER: globalValue,
        FLAG: 'D',
        EMPSTATUS: '',
        EMPTYPE: '',
        MOSALNO: '',
        IPADDR: '',
      };
      const unprocess = await axios.post(`${config.apiBaseUrl}${config.endpoints.GetManagePaymentProcessedEmp}`, reqData);
      hadleSubmitAPI(formData);
      setOpenPopup(false);
    } catch (error) {
      console.error('Error fetching data:', error);
    }

  }

  const handleFiltersState = async (list, emplist) => {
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
        MONTH: formData?.month ? formData?.month.toString() : null,
        YEAR: formData ? formData?.year.toString() : null,
        PAYMODE: formData ? formData.payMode : null,
        PAYTYPE: formData ? formData.payType : null,
        BANKCODE: formData ? formData.bank : null,
        ACTIONUSER: globalValue,
        FLAG: '',
        EMPSTATUS: empSts,
        EMPTYPE: empTyp,
        MOSALNO: '',
        IPADDR: '',
      };

      if (value === 0) {
        const unprocess = await axios.post(`${config.apiBaseUrl}${config.endpoints.GetManagePaymentUnProcessedEmp}`, reqData);
        setTableData(unprocess.data);

      } else if (value === 1) {
        const process = await axios.post(`${config.apiBaseUrl}${config.endpoints.GetManagePaymentProcessedEmp}`, reqData);
        setProcessTableData(process.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setTableData([]);
      setProcessTableData([]);
    }

}

  return (
    <div className="container-fluid-new mt-5">
      <Tabs
        value={value}
        onChange={handleTabChange}
        indicatorColor="error"
        textColor="error"
        aria-label="Employee Management Tabs"
        sx={{
          '& .MuiTabs-indicator': {
            backgroundColor: 'red',
          },
          '& .MuiTab-root': {
            color: 'inherit',
          },
          '& .Mui-selected': {
            color: 'red',
          },
        }}

      >
        <Tab label="Unprocessed Employee" />
        <Tab label="Processed Employee" />
      </Tabs>

      <FilterMenu
      handleFiltersState ={handleFiltersState}
      />

      <div className="container-fluid-new mt-5">
        <div class="row">
          <div class="col-9">
            <div class="col-12 mb-3">
              <h5 className='text-center'>Search</h5>
            </div>

            <div class="row">
              <div className="col-2 mb-3" >
                <h6 style={{ marginTop: '1rem' }}>Month/Year</h6>
              </div>
              <div className="col-2 mb-3">
                <FormControl fullWidth>
                  <InputLabel>Month</InputLabel>
                  <Select
                    label="Month"
                    name="month"
                    value={formData.month}
                    onChange={handleChange}
                  >
                    {months.map((month, index) => (
                      <MenuItem key={index} value={(index + 1)}>
                        {month}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </div>
              <div className="col-2 mb-3">
                <FormControl fullWidth>
                  <InputLabel>Year</InputLabel>
                  <Select
                    label="Year"
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                  >
                    {years.map((year) => (
                      <MenuItem key={year} value={year}>
                        {year}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

              </div>
              <div className="col-2 mb-3">
                <h6 style={{ marginTop: '1rem' }}>Pay Type</h6>
              </div>
              <div className="col-2 mb-3">
                <FormControl fullWidth>
                  <InputLabel>Pay Type</InputLabel>
                  <Select
                    label="Pay Type"
                    name="payType"
                    value={formData.payType}
                    onChange={handleChange}
                  >
                    <MenuItem value="N">Net Salary</MenuItem>
                    <MenuItem value="E">Reimbursement (After Process)</MenuItem>
                  </Select>
                </FormControl>
              </div>

              <div className="col-2 mb-3" style={{ paddingTop: '0.5rem', paddingLeft: '3rem' }}>
                <Button variant="contained" color="error" onClick={handleClickGo}>
                  Go
                </Button>
              </div>
              <div className="col-2 mb-3">
                <h6 style={{ marginTop: '1rem' }}>Pay Mode</h6>
              </div>
              <div className="col-4 mb-3">
                <FormControl fullWidth>
                  <InputLabel>Pay Mode</InputLabel>
                  <Select
                    label="Pay Mode"
                    name="payMode"
                    value={formData.payMode}
                    onChange={handleChange}
                  >
                    <MenuItem value="C">Cash</MenuItem>
                    <MenuItem value="Q">Cheque</MenuItem>
                    <MenuItem value="B">Bank</MenuItem>
                    <MenuItem value="D">Draft</MenuItem>
                    <MenuItem value="F">Neft</MenuItem>
                  </Select>
                </FormControl>
              </div>

              {(formData.payMode === 'B' || formData.payMode === 'F') && (
                <>
                  <div className="col-2 mb-3">
                    <h6 style={{ marginTop: '1rem' }}>Bank</h6>
                  </div>

                  <div className="col-4 mb-3">
                    <FormControl fullWidth>
                      <Autocomplete
                        multiple
                        id="bank"
                        options={banks}
                        getOptionLabel={(option) => option.label}
                        value={banks.filter((bank) => formData.bank.split(',').includes(bank.value))}
                        onChange={(event, newValue) => {
                          const selectedBanks = newValue.map((item) => item.value).join(',');
                          setFormData((prevData) => ({
                            ...prevData,
                            bank: selectedBanks,
                          }));
                        }}
                        isOptionEqualToValue={(option, value) => option.value === value.value}
                        renderInput={(params) => <TextField {...params} label="Bank" />}
                      />
                    </FormControl>
                  </div>
                </>)
              }

            </div>

          </div>
          <div class="col-3 border-start">
            <h5 className='text-center'>Actions</h5>
            <h6 className='text-center' style={{ marginTop: '2rem' }}>Payments</h6>
            {value === 0
              ? (<Button variant="contained" color="error" style={{ marginLeft: '5.1rem' }} onClick={handleClickProcess}>
                Process
              </Button>)
              : (<>
                <Button variant="contained" color="error" style={{ marginLeft: '5.3rem' }} onClick={handleClickUnlock}>
                  Unlock
                </Button>


                {/* //Generate button
                  <Button color="error" style={{ border: '1px solid #ff0000' }}
                    onClick={handleGenerateClick}
                  >
                    Generate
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
                  </Menu> */}
              </>
              )}

          </div>
        </div>
      </div>

      <TabPanel value={value} index={0}>
        <UnprocessedEmployee
          tableData={tableData}
          handlesendSelectedItem={handleUnprocessedSelectedItem}
        />
      </TabPanel>

      <TabPanel value={value} index={1}>
        <ProcessedEmployee
          processTableData={processTableData}
          handlesendSelectedItem={handleProcessedSelectedItem}
        />
      </TabPanel>

      <ToastContainer />

      {/* <Modal size="sm" show={openPopup} onHide={() => setOpenPopup(false)}>
        <Modal.Header closeButton>
          <Modal.Title> Alert</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="col-sm-12">
            <div class="bootbox-body">{value === 0 ? (
              <>Are you sure to process payments for selected employees?</>
            ) : (
              <>Are you sure you want to unlock the selected employees?</>
            )}</div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" className="btn_color" onClick={() => setOpenPopup(false)}>Cancel</Button>
          <Button variant="secondary" className="btn_color" onClick={value === 0 ? () => processingEmp(unprocessSelectedList) : unlockingEmp}>Ok</Button>
        </Modal.Footer>
      </Modal> */}
      
    </div>
  );
};

export default Payments;
