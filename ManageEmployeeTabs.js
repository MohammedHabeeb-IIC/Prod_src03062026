import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import DataTable from "react-data-table-component";
import axios from "axios";
import { useGlobal } from "./GlobalContext";
import config from "./config";
import { ToastContainer, toast } from "react-toastify";
import { Tabs, Tab, Box, TextField, Button } from '@mui/material';
import $ from 'jquery';
import "./ManageEmployee.css";
import ManageEmployee from "./ManageEmployee";
import HRSeperation from "./HRSeperation";
import HRConfirmation from "./HRConfirmation";
import Retirement from "./Retirement";

const ManageEmployeeTabs = () => {

  const [value, setValue] = useState(0);


  function TabPanel(props) {
    const { children, value, index } = props;
    return value === index && (
      <Box sx={{ p: 3 }}>
        {children}
      </Box>
    );
  }

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <>
      <div class="container-fluid-new topbar_margin">
        <Tabs
          value={value}
          onChange={handleChange}
          indicatorColor="error"
          textColor="error"
          aria-label="Employee Management Tabs"
          sx={{
            '& .MuiTabs-indicator': {
              backgroundColor: 'red',
            },
            '& .MuiTab-root': {
              color: 'inherit', // Default color for non-selected tabs
            },
            '& .Mui-selected': {
              color: 'red', // Set the text color to red for the selected tab
            },
          }}

        >
          <Tab label="Manage Employee" />
          <Tab label="Confirmation" />
          <Tab label="Separation" />
          <Tab label="Retirement" />
          <Tab label="Contract" />
        </Tabs>

        <TabPanel value={value} index={0}>
          <ManageEmployee />
        </TabPanel>

        <TabPanel value={value} index={1}>
          <HRConfirmation/>
        </TabPanel>

        <TabPanel value={value} index={2}>
          <HRSeperation/>
        </TabPanel>

        <TabPanel value={value} index={3}>
          <Retirement/>
          
        </TabPanel>

        <TabPanel value={value} index={4}>
          <h3>Contract</h3>
          <p>Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.</p>
        </TabPanel>
      </div>

    </>
  );
};

export default ManageEmployeeTabs;
