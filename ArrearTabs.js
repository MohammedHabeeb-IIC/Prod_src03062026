import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import { Tabs, Tab, Box } from '@mui/material';

const ArrearTabs = () => {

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
      <div className="container form-container_tab mt-5">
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
          <Tab label="Not Processed" />
          <Tab label="Processed" />
        </Tabs>

        <TabPanel value={value} index={0}>

        </TabPanel>

        <TabPanel value={value} index={1}>
          
        </TabPanel>

      </div>

    </>
  );
};

export default ArrearTabs;
