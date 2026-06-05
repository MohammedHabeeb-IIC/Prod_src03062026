import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import { Tabs, Tab, Box } from '@mui/material';
import TaxSlab from "./TaxSlab";
import DeductorInformation from "./DeductorInformation";
import TaxSettings from "./TaxSettings";

const TaxationTabs = ({ defaultTab = 0 }) => {

    const [value, setValue] = useState(defaultTab);

    useEffect(() => {
        setValue(defaultTab);
    }, [defaultTab]);

    function TabPanel(props) {
        const { children, value, index } = props;
        return value === index && (
            <Box sx={{ p: 3 }}>
                {children}
            </Box>
        );
    }

    const handleTabChange = (event, newValue) => {
        setValue(newValue);
    };

    return (
        <>
        <div className="container-fluid-new topbar_margin">
            <div className=" mt-8" style={{ marginTop: '50px' }}>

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
                            color: 'inherit', // Default color for non-selected tabs
                        },
                        '& .Mui-selected': {
                            color: 'red', // Set the text color to red for the selected tab
                        },
                    }}

                >
                    <Tab label="Tax Slab" />
                    {/* <Tab label="Perquisites" /> */}
                    <Tab label="Deductor Information" />
                    <Tab label="Tax Settings" />
                    {/* <Tab label="Chapter VI A" /> */}
                </Tabs>

                <TabPanel value={value} index={0}>
                    <TaxSlab />
                </TabPanel>
                {/* <TabPanel value={value} index={1}>
                </TabPanel> */}
                <TabPanel value={value} index={1}>
                    <DeductorInformation />
                </TabPanel>
                <TabPanel value={value} index={2}>
                    <TaxSettings />
                </TabPanel>
                {/* <TabPanel value={value} index={4}>
                </TabPanel> */}

            </div>
        </div>
        </>
    );
};

export default TaxationTabs;