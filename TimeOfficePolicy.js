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
import CreateShiftMaster from './CreateShiftMaster';
import AttendanceRule from './AttendanceRule';
import LeaveCode from './LeaveCode';
import LeaveRule from './LeaveRule';
import Holiday from './Holiday';
import { Accordion } from "react-bootstrap";

const TimeOfficePolicy = () => {
    const location = useLocation();

    // Tab title to eventKey mapping
    const tabMap = {
        "Attendance": "Attendance",
        "Leave": "Leave",
        "Holiday": "Holiday",
    };

    const [activeTab, setActiveTab] = useState("Attendance");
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
                <h4 className="text-primary mb-2 text_color" style={{ textDecoration: "None", color: "red" }}>
                    Time Office Policy
                </h4>

                <div className="row mt-4">
                    <Tabs
                        id="roles-permission-tabs"
                        activeKey={activeTab}
                        onSelect={handleTabSelect}
                        className="mb-3"
                    >
                        <Tab eventKey="Attendance" title="Attendance">
                            <Accordion>
                                <Accordion.Item eventKey="0">
                                    <Accordion.Header style={{ fontSize: "inherit" }}>Create Shift</Accordion.Header>
                                    <Accordion.Body>
                                        <CreateShiftMaster key={`Attendance-${tabRefreshKey}`} />
                                    </Accordion.Body>
                                </Accordion.Item>
                                <Accordion.Item eventKey="1">
                                    <Accordion.Header style={{ fontSize: "inherit" }}>Attendance Rule</Accordion.Header>
                                    <Accordion.Body>
                                        <AttendanceRule key={`Attendance-${tabRefreshKey}`} />
                                    </Accordion.Body>
                                </Accordion.Item>
                            </Accordion>
                        </Tab>
                        <Tab eventKey="Leave" title="Leave">
                            <Accordion>
                                <Accordion.Item eventKey="0">
                                    <Accordion.Header style={{ fontSize: "inherit" }}>Leave Code</Accordion.Header>
                                    <Accordion.Body>
                                        <LeaveCode key={`Leave-${tabRefreshKey}`} />
                                    </Accordion.Body>
                                </Accordion.Item>
                                <Accordion.Item eventKey="1">
                                    <Accordion.Header style={{ fontSize: "inherit" }}>Leave Rule</Accordion.Header>
                                    <Accordion.Body>
                                        <LeaveRule key={`Leave-${tabRefreshKey}`} />
                                    </Accordion.Body>
                                </Accordion.Item>
                            </Accordion>
                        </Tab>
                        <Tab eventKey="Holiday" title="Holiday">
                            <Holiday key={`Holiday-${tabRefreshKey}`} />
                        </Tab>
                    </Tabs>
                </div>
            </div>

            <ToastContainer /> {/* Ensure this is inside the component tree to display toasts */}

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

export default TimeOfficePolicy;
