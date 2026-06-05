import React, { useEffect, useState, useMemo } from "react";
import { Button, Modal } from "react-bootstrap";
import DataTable from "react-data-table-component";

import "bootstrap/dist/css/bootstrap.min.css";
import { ToastContainer, toast } from "react-toastify";
import config from "./config";
import axios from "axios";
import { useGlobal } from "./GlobalContext";

// Import toastify css file
import "react-toastify/dist/ReactToastify.css";
import './Footer.css'; // Import the CSS file for styling
import { format } from 'date-fns';

const LogsTracking = () => {
    const { globalValue, setGlobalValue } = useGlobal();
    const [refreshKey, setRefreshKey] = useState(0);
    const [logsdata, setlogsData] = useState([]);
    const [loading, setLoading] = useState(false);


    useEffect(() => {
        const fetchLogsData = async () => {
            setLoading(true);
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadLogsdata}`);
                const data = await response.json();
                setlogsData(data);
            } catch (error) {
                console.error("Error fetching data:", error);
                toast.error("Failed to load data.");
            } finally {
                setLoading(false);
            }
        };
        fetchLogsData();
    }, []);


    const columns = [

        { name: <div>Employee <br /> Code</div>, selector: (row) => row.created_by, sortable: true, wrap: true },
        { name: "Form Name", selector: (row) => row.form_name, sortable: true, wrap: true },
        { name: "URL", selector: (row) => row.page_url, sortable: true, wrap: true },
        { name: <div>System <br />Name</div>, selector: (row) => row.sys_name, sortable: true, wrap: true },
        { name: "IP Address", selector: (row) => row.ip_address, sortable: true, wrap: true },
        { name: <div>Action <br />method</div>, selector: (row) => row.action_method, sortable: true, wrap: true },
        { name: <div>Action <br /> status</div>, selector: (row) => row.action_status, sortable: true, wrap: true },
        { name: <div>Action start<br /> time</div>, selector: (row) => row.action_start, sortable: true, wrap: true },
        { name: <div>Action end <br />time</div>, selector: (row) => row.action_end, sortable: true, wrap: true },
        { name: "Remarks", selector: (row) => row.remarks, sortable: true, wrap: true },
        { name: "Date", selector: (row) => row.create_date, sortable: true, wrap: true }   

    ];

    return (
        <>
            <div className="container-fluid-new topbar_margin">
                <h4>HRConnect Logs Tracking</h4>
                <DataTable
                    columns={columns}
                    data={logsdata}
                    pagination
                    highlightOnHover
                    responsive
                />
                <div className="footer_height">
                    <footer className="bg-dark footer_bg text-light text-center py-2 fixed-bottom">
                        &copy; Copyright 2025 by <a href="http://www.iictechnologies.com/" className="a_color" target="_blank">IIC Technologies.</a> All Rights Reserved.
                    </footer>
                </div>
            </div>
        </>
    );
};
export default LogsTracking;