import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { Tabs, Tab, Box } from '@mui/material';
import AddEmployee from "./AddEmployee";
import Documents from "./Documents";

const EmployeeProfileTabs = () => {

    const navigate = useNavigate();
    const location = useLocation();

    // const editMode = location.state?.editMode;
    // const employeeCode = location.state?.empCode;
    const { employeeCode, editMode } = location.state || {};

    console.log("EmpCode", employeeCode);
    console.log("EditMode", editMode);

    const [tabValue, setTabValue] = useState(0);
    function TabPanel(props) {
        const { children, tabValue, index } = props;
        return tabValue === index && (
            <Box sx={{ p: 3 }}>
                {children}
            </Box>
        );
    }

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };
    

    return (
        <div className="container-fluid-new mt-5">
            <Tabs
                value={tabValue}
                onChange={handleTabChange}
                indicatorColor="error"
                textColor="error"
                aria-label="Employee Tabs"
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
                <Tab label="Employee Profile" />
                <Tab label="Documents" />
                <Tab label="History" />
            </Tabs>

            <TabPanel tabValue={tabValue} index={0}>
                <AddEmployee />
            </TabPanel>

            <TabPanel tabValue={tabValue} index={1}>
                <Documents
                    employeeCode={employeeCode}
                    editMode={editMode}
                />
            </TabPanel>

            <TabPanel tabValue={tabValue} index={2}>
            </TabPanel>
        </div>
    );


};

export default EmployeeProfileTabs;
