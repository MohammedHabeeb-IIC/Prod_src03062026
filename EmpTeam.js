import React, { useState, useEffect } from "react";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { useGlobal, useSelectedEmployee } from "./GlobalContext";
import config from "./config";
import "./EmpTeam.css";
import { useNavigate } from "react-router-dom";

const TeamList = () => {
    const { globalValue } = useGlobal();
    const [items, setItems] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedEmployeeCode, setSelectedEmployeeCode] = useSelectedEmployee();
    const [empName, setEmpName] = useState('');
    const [ecno, setEcno] = useState('');
    const navigate = useNavigate();

    // Load logged-in employee info
    useEffect(() => {
        const loadEmployeeData = async () => {
            try {
                const res = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeDashboardView}/${globalValue}`);
                const data = await res.json();
                setEmpName(data.empname);
                setEcno(data.ecno);
            } catch (error) {
                console.error("Error fetching employee data:", error);
            }
        };
        if (globalValue) loadEmployeeData();
    }, [globalValue]);

    // Load team data
    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SPSELMYTEAM}/${globalValue}`);
                
                // Check HTTP status
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
    
                const data = await response.json();
    
                // Ensure the data is an array
                if (Array.isArray(data)) {
                    setItems(data);
                } else {
                   
                    setItems([]); // fallback to empty array to avoid .find errors
                }
    
            } catch (error) {
                
                setItems([]); // Ensure fallback to prevent breaking UI
            }
        };
    
        if (globalValue) {
            fetchData();
        }
    }, [globalValue]);
    

    const handleNameClick = (code) => {
        setSelectedEmployeeCode(code);
        navigate(`/TeamDetails`);
    };

    // Recursive hierarchy builder
    const buildHierarchy = (supervisorCode) => {
        return items
            .filter(item =>
                item.SUPERVISOR_CODE?.trim().toUpperCase() === supervisorCode?.trim().toUpperCase() &&
                item.EMPCODE?.trim().toUpperCase() !== supervisorCode?.trim().toUpperCase()
            )
            .map(item => ({
                ...item,
                subordinates: buildHierarchy(item.EMPCODE)
            }));
    };

    // Find root user: logged-in user if present in items; otherwise fallback with empName
    const rootUser = items.find(
        emp => emp.EMPCODE?.trim().toUpperCase() === globalValue?.trim().toUpperCase()
    ) || {
        EMPCODE: globalValue,
        NAME: empName , // fallback name
        subordinates: []
    };

    const tree = [{
        ...rootUser,
        subordinates: items.length > 0 ? buildHierarchy(globalValue) : []
    }];
    

    /// Recursive rendering with search filter
const renderHierarchy = (nodes) => {
    return nodes
        .map((node, index) => {
            const nodeId = `collapse-${node.EMPCODE}`;
            const hasChildren = node.subordinates && node.subordinates.length > 0;

            // Recursively filter subordinates based on search term
            const filteredSubordinates = node.subordinates
                ? renderHierarchy(node.subordinates)
                : [];

            const isMatch = node.NAME?.toLowerCase().includes(searchTerm.toLowerCase());
            const show = isMatch || filteredSubordinates.length > 0;

            if (!show) return null;

            return (
                <div key={index} className="ms-2 mb-1">
                    <div
                        className="list-group-item list-group-item-action d-flex align-items-center cursor-pointer"
                        role="button"
                        onClick={() => handleNameClick(node.EMPCODE)}
                    >
                        {hasChildren && (
                            <i
                                className="bi bi-caret-down-fill me-2"
                                data-bs-toggle="collapse"
                                data-bs-target={`#${nodeId}`}
                                onClick={(e) => e.stopPropagation()}
                            ></i>
                        )}

                        {node.EMPIMAGE?.includes("EmployeeMgmt/") ? (
                            <img
                                src={node.EMPIMAGE}
                                
                                className="rounded-circle me-3"
                                style={{ width: "40px", height: "40px", objectFit: "cover" }}
                                alt="employee"
                            />
                        ) : (
                            <img
                                src="/dashboardprofile.png"                               
                                className="rounded-circle me-3"
                                style={{ width: "40px", height: "40px", objectFit: "cover" }}
                                alt="employee"
                            />
                        )}

                        <div>
                            <div className="fw-bold" style={{ color: "rgb(106, 109, 111)" }}>
                                {node.NAME} - {node.EMPCODE}
                            </div>
                        </div>
                    </div>

                    {hasChildren && (
                        <div className="collapse show ms-4" id={nodeId}> {/* 🔥 'show' keeps it open */}
                            <div className="list-group">
                                {filteredSubordinates}
                            </div>
                        </div>
                    )}
                </div>
            );
        });
};




    return (
        <>
        <div className="container-fluid-new topbar_margin">
            <h4 className="text-primary mb-3 text_color" style={{ textDecoration: 'underline' }}>
                Team
            </h4>

            {/* Search input */}
            <div className="input-group mb-3">
                <span className="input-group-text bg-white">
                    <i className="bi bi-search"></i>
                </span>
                <input
                    type="text"
                    className="form-control"
                    placeholder="Search team members..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Render tree or fallback */}
            {tree.length > 0 ? (
                <div className="list-group">
                    {renderHierarchy(tree)}
                </div>
            ) : (
                <p className="text-muted">No team data available.</p>
            )}

             
        </div>
        <div class="footer_height">
                            <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                                &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                            </footer>
                        </div>
        </>
    );
};

export default TeamList;
