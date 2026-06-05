import React, { useState, useRef, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./LeaveRequest.css"; // Create a separate CSS file for custom styles
import { ToastContainer, toast } from "react-toastify";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import "./style.css";
import './Footer.css'; // Import the CSS file for styling
import "./general.css";
import "./Timeline.css";
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import DataTable from "react-data-table-component";
import Form from 'react-bootstrap/Form';
import Select from 'react-select';
import AssignRolePage from "./AssignRolePage";

const ManageRole = () => {

    const { globalValue, setGlobalValue } = useGlobal();

    const [searchRollData, setSearchRollData] = useState("");
    const [manageRoledata, setmanageRoledata] = useState([]);
    const [roleNameEditAddModal, setroleNameEditAddModal] = useState(false);
    const [assignRoleModal, setAssignRoleModal] = useState(false);
    const [roleName, setRoleName] = useState('');
    const [roleId, setRoleId] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);
    const [emplist, setemplist] = useState([]);
    const [roleemplist, setroleemplist] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [navigateAssignPage, setNavigateAssignPage] = useState(false);
    const [refresh, setRefresh] = useState(0);

    const [showRoleDelete, setShowRoleDelete] = useState(false);
    const [deleteRoleID, setDeleteRoleID] = useState("");

    useEffect(() => {
        fetchRoledata();
        fetchEmployeelist();
    }, [refreshKey]);

    //Managerole table columns
    const columns = [
        { name: "Role Name", selector: (row) => row.AUTHORITY_ROLE_NAME, sortable: true },
        { name: "Status", selector: (row) => row.ISACTIVE, sortable: true, wrap: "true" },
        { name: "Allow Delete", selector: (row) => row.ISDELETETABLESTR, sortable: true },
        {
            name: "Assign",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleViewAction(row.AUTHORITY_ROLE_ID, row)}
                >
                    <i className="fa fa-link no-bg" aria-hidden="true" style={{ fontSize: "12px", color: "#676a6c" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },
        {
            name: "Delete",
            cell: (row) =>
                row.ISDELETETABLESTR ? (
                    <button
                        className="btn btn-outline-secondary"
                        style={{ border: "none", background: "transparent" }}
                        onClick={() => handleDeletePopUp(row.AUTHORITY_ROLE_ID)}
                    >
                        <i
                            className="fa fa-trash" aria-hidden="true"
                            style={{ fontSize: "12px", color: "#676a6c" }}
                        ></i>
                    </button>
                ) : null, // return nothing if ISDELETETABLESTR is falsy
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },
        {
            name: "Edit",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleRoleNamepopup(row, 'Edit')}
                >
                    <i className="fa fa-pencil" aria-hidden="true" style={{ fontSize: "12px", color: "#676a6c" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },

    ];

    const fetchEmployeelist = async () => {
        setemplist([]);
        try {
            const actionUser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetemployeeslistAssignRole}/${actionUser}`);
            if (response.ok) {
                const data = await response.json();
                const formattedOptions1 = data.map(opt => ({
                    value: opt.ID,
                    label: opt.EMPNAME
                }));
                setemplist(formattedOptions1);
            } else {
                setemplist([]);
            }
        } catch (error) {
            console.error("Error:", error);
        }
    };

    const fetchRoleEmployeelist = async (roleid) => {
        setroleemplist([]);
        try {
            const actionUser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetROLEEMPLOYEELIST}/${roleid}/${actionUser}`);
            if (response.ok) {
                const data = await response.json();
                const employeeSepatedList = data[0]['Employee'].split(',');
                const result = employeeSepatedList.map((item) => {
                    const [value] = item.split('~');
                    if (value.length > 0) {
                        return { label: item, value }
                    };
                });
                const duplicate = Array.from(
                    new Map(result.map(obj => [obj.value, obj])).values()
                );
                setroleemplist(duplicate);
            } else {
                setroleemplist([]);
            }
        } catch (error) {
            console.error("Error:", error);
        }
    };

    const fetchRoledata = async () => {
        setmanageRoledata([]);
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETAUTHORITYROLE}`);
            if (response.ok) {
                const data = await response.json();
                setmanageRoledata(data);
            }
            else { setmanageRoledata([]); }
        } catch (error) {
            console.error("Error fetching role data:", error);
        }
    };

    //Data table filter
    const filteredDataTable = manageRoledata.filter(item =>
        Object.values(item).some(value =>
            String(value).toLowerCase().includes(searchRollData.toLowerCase())
        )
    );

    const handleRoleNamepopup = async (row, text) => {
        setroleNameEditAddModal(true);
        setRoleId(row.AUTHORITY_ROLE_ID);
        setRoleName(row.AUTHORITY_ROLE_NAME);
    }

    const handleAuthorityRoleName = async () => {

        const employeeIds = [];
        const cleanedArray = roleemplist.filter(item => item != null); // filters out both null and undefined

        cleanedArray.length > 0 && roleemplist.map((item) => {
            employeeIds.push(item.value.trim())
        });

        if (employeeIds.length === 0) {
            toast.warning('Please select any employee');
        }
        if (employeeIds.length > 0) {
            try {
                const actionuser = globalValue;
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertUpdateAuthorityRoleName}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        ACTIONUSER: actionuser,
                        roleid: roleId.toString(),
                        empnamexml: employeeIds.toString()
                    })
                });

                if (response.ok) {
                    const results = await response.json();
                    setRefresh((prev) => {
                        const newValue = prev + 1;
                        return newValue
                    })
                    setAssignRoleModal(false);
                    setNavigateAssignPage(true);
                }
            } catch (error) {
                console.error("Error:", error);
            }
        }
    };

    const handleDeletePopUp = (row) => {
        setDeleteRoleID("");
        setShowRoleDelete(true);
        setDeleteRoleID(row);

    }

    const handleDeleteAction = async () => {
        console.log(deleteRoleID);
        try {
            const roleId = parseInt(deleteRoleID) || 0;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.DELETEAUTHORITYROLEMAPPEDDATAMODFI}/${roleId}`);
            if (response.ok) {
                const results = await response.json();
                toast.success("Role Name Deleted successfully");
                fetchRoledata();
                setShowRoleDelete(false);

            }
            if (response.status === 400) {
                toast.error('This role is mapped with other statements');
                setShowRoleDelete(false);
            }
        } catch (error) {
            console.error("Error:", error);
        }
    }

    const handleViewAction = async (roleid, row) => {
        setAssignRoleModal(true);
        fetchRoleEmployeelist(roleid)
        setRoleName(row.AUTHORITY_ROLE_NAME);
        setRoleId(row.AUTHORITY_ROLE_ID);
    }

    const handleSaveRoleName = async (varroleid) => {
        try {
            const requestData = {
                roleid: roleId,
                rolename: roleName,
                ACTIONUSER: globalValue
            };
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertUpdateRoleName}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const results = await response.json();
                toast.success("Role Name Saved successfully");
                setRoleName('');
                setroleNameEditAddModal(false);
                fetchRoledata();
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }
    }

    const handleChange = (selected) => {
        const newList = [];
        selected.map((emp) => {
            const exists = newList.some((e) => e.value === emp.value);
            if (!exists) {
                newList.push(emp);
            }
        });

        const filterItems = roleemplist.filter((item) => !newList.includes(item));
        setroleemplist(newList);
    };

    const handleCancelModel = () => {
        setAssignRoleModal(false);
        setNavigateAssignPage(false);
    }

    const handleClickPrevious = (value) => {
        setAssignRoleModal(true);
    }

    return (
        <>
            <div className="container-fluid-new mt-5">
                {!navigateAssignPage && (
                    <>
                        <div className="row" style={{ float: 'right', marginRight: '0.2rem' }}>
                            <Form.Control
                                type="text"
                                placeholder="Search..."
                                value={searchRollData}
                                onChange={(e) => setSearchRollData(e.target.value)}
                                style={{ width: "200px" }}
                            />
                            <Button variant="secondary" style={{ width: '70px', marginLeft: '10px' }} className="btn_color" onClick={() => handleRoleNamepopup('', 'Add')}>
                                Add
                            </Button>
                        </div>

                        <div className="row mt-5">
                            <DataTable
                                columns={columns}
                                data={filteredDataTable}
                                pagination
                                highlightOnHover
                                striped
                                paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                                paginationComponentOptions={{
                                    rowsPerPageText: 'Rows per page:',
                                    rangeSeparatorText: 'of',
                                    selectAllRowsItem: true,
                                    selectAllRowsItemText: 'All',
                                }}
                            />
                        </div>
                    </>
                )}

                {/* Role name */}
                <Modal size="lg" show={roleNameEditAddModal} onHide={() => setroleNameEditAddModal(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title style={{ color: "#f23c3c" }}>Role Name</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div className="container mt-2">
                            <div className="row">
                                <div className="col-md-6 d-flex align-items-center">
                                    {/* Label */}
                                    <label htmlFor="txtRoleName" className="me-2 mb-0" style={{ width: "100px" }}>
                                        Role Name
                                    </label>

                                    {/* Input */}
                                    <input
                                        className="form-control"
                                        id="txtRoleName"
                                        name="RoleName"
                                        placeholder="Enter Role Name"
                                        type="text"
                                        value={roleName}
                                        onChange={(e) => setRoleName(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" className="" onClick={() => setroleNameEditAddModal(false)}>Cancel</Button>
                        <Button variant="secondary" onClick={() => handleSaveRoleName('0')} className="btn_color" >Save</Button>

                    </Modal.Footer>
                </Modal>

                {/* Assign Model */}
                <Modal size="lg" show={assignRoleModal} onHide={() => setAssignRoleModal(false)}>
                    <Modal.Header closeButton>
                        <Modal.Title style={{ color: "#f23c3c" }}>Assign {roleName} Role to Employee</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <div className="container mt-2">
                            <div className="row">
                                <div className="col-md-8 d-flex align-items-center">
                                    {/* Label */}
                                    <label htmlFor="txtRoleName" className="me-2 mb-0" style={{ width: "130px" }}>
                                        Employee List
                                    </label>

                                    {/* Input */}
                                    <div style={{ width: '500px' }}>
                                        <label className="form-label">Select Employees</label>
                                        <Select
                                            isMulti
                                            isClearable
                                            options={emplist}
                                            value={roleemplist}
                                            onChange={handleChange}
                                            onInputChange={(val) => setInputValue(val)}
                                            inputValue={inputValue}
                                            menuIsOpen={inputValue.length >= 1} // 👈 only show menu if user typed
                                            placeholder="Type to search and select..."
                                            noOptionsMessage={() => inputValue.length === 0 ? 'Start typing...' : 'No results found'}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" className="btn_color" onClick={() => handleAuthorityRoleName()} >Next</Button>
                        <Button variant="secondary" className="" onClick={() => handleCancelModel()}>Cancel</Button>
                    </Modal.Footer>
                </Modal>

                <Modal show={showRoleDelete} onHide={() => setShowRoleDelete(false)} >
                    <Modal.Header closeButton>
                        <Modal.Title> Delete</Modal.Title>
                    </Modal.Header>
                    <Modal.Body style={{ width: "300px" }}>
                        This record will be deleted. Are you sure?
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" className="btn_color" onClick={() => setShowRoleDelete(false)}>Cancel</Button>
                        <Button variant="secondary" className="btn_color" onClick={handleDeleteAction}>Delete</Button>

                    </Modal.Footer>
                </Modal>

                {navigateAssignPage && (<AssignRolePage roleName={roleName} roleId={roleId} employeeList={emplist} onClickCancel={handleCancelModel} onClickPrevious={handleClickPrevious} />)}

            </div>

            <ToastContainer />

            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>

        </>
    );
}

export default ManageRole;