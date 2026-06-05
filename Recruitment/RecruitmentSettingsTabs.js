import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import { Tabs, Tab, Box } from '@mui/material';
import Position from "./Position";
import Interview from "./Interview";
import Skill from "./Skill";

const RecruitmentSettingsTabs = ({ defaultTab = 0 }) => {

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
            <div class="container-fluid-new topbar_margin">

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
                    <Tab label="Position" />
                    <Tab label="Interview" />
                    <Tab label="Skill" />
                    {/* <Tab label="Blank" />
                    <Tab label="Blank" /> */}
                </Tabs>

                <TabPanel value={value} index={0}>
                    <Position />
                </TabPanel>

                <TabPanel value={value} index={1}>
                    <Interview />
                </TabPanel>
                <TabPanel value={value} index={2}>
                    <Skill />
                </TabPanel>
                <TabPanel value={value} index={3}>
                </TabPanel>
                <TabPanel value={value} index={4}>
                </TabPanel>

            </div>

        </>
    );
};

export default RecruitmentSettingsTabs;