import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./LeaveRequest.css";
import { ToastContainer } from "react-toastify";
import { useLocation } from "react-router-dom";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import "./style.css";
import "./Footer.css";
import "./general.css";
import "./Timeline.css";

import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';

import ManageGroup from './ManageGroup';
import AssignGroup from './AssignGroup';
import ManageRole from './ManageRole';
import DataAccessRights from './DataAccessRights';

const Rolesandpermission = () => {
    const location = useLocation();

    // Tab title to eventKey mapping
    const tabMap = {
        "Manage Group": "manage_group",
        "Assign Group": "assign_group",
        "Manage Role": "manage_role",
        "Data Access Rights": "data_access_rights",
    };

    const [activeTab, setActiveTab] = useState("manage_group");
    const [tabRefreshKey, setTabRefreshKey] = useState(0);

    const handleTabSelect = (k) => {
        setActiveTab(k);
        setTabRefreshKey(prev => prev + 1); // Increment key to force re-render
    };

    // Update active tab from navigation state
    useEffect(() => {
        if (location.state?.activeTab && tabMap[location.state.activeTab]) {
            setActiveTab(tabMap[location.state.activeTab]);
        }
    }, [location.state]);

    return (
        <>
            <div className="container-fluid-new topbar_margin">
                <h4 className="text-primary mb-2 text_color" style={{ textDecoration: "underline", color: "red" }}>
                    Roles and Permission
                </h4>

                <div className="row mt-4">
                    <Tabs
                        id="roles-permission-tabs"
                        activeKey={activeTab}
                        onSelect={handleTabSelect}
                        className="mb-3"
                    >
                        <Tab eventKey="manage_group" title="Manage Group">
                            <ManageGroup key={`manage_group-${tabRefreshKey}`} />
                        </Tab>
                        <Tab eventKey="assign_group" title="Assign Group">
                            <AssignGroup key={`assign_group-${tabRefreshKey}`} />
                        </Tab>
                        <Tab eventKey="manage_role" title="Manage Role">
                            <ManageRole key={`manage_role-${tabRefreshKey}`} />
                        </Tab>
                        <Tab eventKey="data_access_rights" title="Data Access Rights">
                            <DataAccessRights key={`data_access_rights-${tabRefreshKey}`} />
                        </Tab>
                    </Tabs>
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

export default Rolesandpermission;
