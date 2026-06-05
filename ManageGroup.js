import React, { useState, useRef, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./LeaveRequest.css"; // Create a separate CSS file for custom styles
import CustomAlert from "./CustomAlert";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import "./style.css";
import { useAuth } from "./AuthContext";
import './Footer.css'; // Import the CSS file for styling
import "./general.css";
import "./Timeline.css";
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import Accordion from 'react-bootstrap/Accordion';
import DataTable from "react-data-table-component";
import "./SearchToggle.css";



const ManageGroup = () => {

    const [checkedMap, setCheckedMap] = useState({});
    const [topMenus, setTopMenus] = useState([]);
    const [expandedMap, setExpandedMap] = useState({});
    const [childrenMap, setChildrenMap] = useState({});
    const [loading, setLoading] = useState(true);
    const { globalValue, setGlobalValue } = useGlobal();

    const [showAdd, setShowAdd] = useState(false);
    const [showEdit, setShowEdit] = useState(false);
    const [showDelete, setShowDelete] = useState(false);
    const [showAssign, setShowAssign] = useState(false);
    const [userGroupData, setUserGroupData] = useState([]);
    const [showSearch, setShowSearch] = useState(false);
    const [userGroupSlectedRow, setUserGroupSlectedRow] = useState("");
    const [userGroupName, setUserGroupName] = useState("");
    const [userGroupCode, setUserGroupCode] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [searchText, setSearchText] = useState("");

    const [parentId, setParentId] = useState(["1000", "1"]);

    const [isExpanded, setIsExpanded] = useState(false);
    const [children, setChildren] = useState(null);


    const toggleSearch = () => {
        setShowSearch(prev => !prev);
    };

    const handleRowAssign = (row) => {
        setUserGroupName("");
        setUserGroupSlectedRow([]);
        setShowAssign(true);
        setUserGroupSlectedRow(row);
        setUserGroupName(row.USERGRP_DESC);
        setUserGroupCode(row.PK_USERGRP);

    }

    const handleRowDelete = (row) => {
        setUserGroupSlectedRow([]);
        setShowDelete(true);
        setUserGroupSlectedRow(row);
    }

    const handleRowEdit = (row) => {
        setUserGroupSlectedRow([]);
        setShowEdit(true);
        setUserGroupSlectedRow(row);
        setUserGroupName(row.USERGRP_DESC);
    }

    const handleEditSave = async () => {

        try {
            const requestData = {
                Usergrpid: userGroupSlectedRow.PK_USERGRP,
                UgpKey: "",
                UgpCat: "U",
                Ugpname: userGroupName,
                Active: userGroupSlectedRow?.ACTIVE === "Active" ? "Y" : "N",
                Actionuser: globalValue

            };

           // console.log(requestData);

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateUserGroup}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            setRefreshKey((prev) => prev + 1);
            setShowEdit(false);
            setUserGroupName("");
            if (response.ok) {
                const results = await response.json();
                if(results.data==="6"){
                toast.warning("Already exists.");
                setShowEdit(false);
                setUserGroupName("");
                setRefreshKey((prev) => prev + 1);
                }
            }

        } catch (error) {

            toast.error("An error occurred while submitting the request.");
        }
    }

    const handleDelete = async () => {
        try {

            const usergrpid = userGroupSlectedRow.PK_USERGRP;
            const actionuser = globalValue;

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.DeleteUserGroup}/${usergrpid}/${actionuser}`);
            if (response.ok) {
                const data = await response.json();



                if (data.RESULT === "3") {
                    setUserGroupSlectedRow([]);
                    setShowDelete(false);
                    setRefreshKey((prev) => prev + 1);
                }
                else {
                    setUserGroupSlectedRow([]);
                    setShowDelete(false);
                    toast.info("Reference exists");
                }
            }

        } catch (error) {
            toast.error(error);
        }
    }

    const handleAddSave = async () => {


        try {
            const requestData = {
                UgpKey: "",
                Ugpname: userGroupName,
                UgpCat: "null",
                Active: "Y",
                Actionuser: globalValue

            };
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertUserGroup}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                toast.success("Inserted successfully");
                setShowAdd(false);
                setUserGroupName("");
                setRefreshKey((prev) => prev + 1);
            }

        } catch (error) {

            toast.error("An error occurred while submitting the request.");
        }
    }

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetUserGroups}`);
                const data = await response.json();
                setUserGroupData(data);
            } catch (error) {

            }
        };

        fetchData();
    }, [refreshKey]);

    const managegrpcolumns = [
        {
            name: "Name",
            selector: (row) => row.USERGRP_DESC,
            sortable: true,
            wrap: true,
            left: true, // Center header and cell
            width: "250px",
        },
        {
            name: "Status",
            selector: (row) => row.ACTIVE,
            sortable: true,
            wrap: true,
            left: true,
            width: "100px",
        },
        {
            name: "Assign Permission",
            cell: (row) => (
                <button style={{ border: "none", background: "transparent" }} onClick={(e) => handleRowAssign(row)}>
                    <i className="fa fa-link" style={{ fontSize: "14px", color: "#007bff" }}></i>
                </button>
            ),
            sortable: false,
            wrap: true,
            left: true,
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            width: "300px",
        },
        {
            name: "Allow Delete",
            selector: (row) => row.ISDELETETABLESTR,
            sortable: true,
            wrap: true,
            left: true,
            width: "200px",
        },
        {
            name: "Delete",
            cell: (row) => (
                row.ISDELETETABLESTR !== 'No' ? (
                    <button style={{ border: "none", background: "transparent" }} onClick={(e) => handleRowDelete(row)}>
                        <i className="fa fa-trash" style={{ fontSize: "14px", color: "#007bff" }}></i>
                    </button>
                ) : null
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },

        {
            name: "Edit",
            cell: (row) => (
                <button style={{ border: "none", background: "transparent" }} onClick={(e) => handleRowEdit(row)}>
                    <i className="fa fa-pencil" style={{ fontSize: "14px", color: "#007bff" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
            left: true,
        },
    ];

    const filteredData = userGroupData.filter((item) => {
        const name = item.USERGRP_DESC ? item.USERGRP_DESC.toLowerCase() : ""; // Ensure name is not undefined
        const status = item.ACTIVE ? item.ACTIVE.toLowerCase() : ""; // Ensure role is not undefined
        const allowdelete = item.ISDELETETABLESTR ? item.ISDELETETABLESTR.toLowerCase() : "";

        return (
            name.includes(searchText.toLowerCase()) || status.includes(searchText.toLowerCase())
            || allowdelete.includes(searchText.toLowerCase())
        );
    });

    // Fetch functions
    const fetchTopMenus = async () => {
        try {
            const resp = await fetch(`${config.apiBaseUrl}${config.endpoints.GetTopMenu}`);
            const data = await resp.json();
            return data.map((item) => ({
                id: item.PK_MENUID,
                name: item.MENUNAME,
                hasChildren: true,  // ideally derive from API if possible
            }));
        } catch (e) {

            return [];
        }
    };

    const fetchChildMenus = async (menuId) => {
        try {
            const resp = await fetch(
                `${config.apiBaseUrl}${config.endpoints.GetChildMenu}/${menuId}/${globalValue}`
            );
            if (!resp.ok) return [];
            const data = await resp.json();
            return data.map((item) => ({
                id: item.PK_MENUID,
                name: item.MENUNAME,
                hasChildren: true,
            }));
        } catch (e) {
            return [];
        }
    };

    const fetchSelectedMenus = async () => {
        //console.log("📡 Calling fetchSelectedMenus:", userGroupName);
        try {
            const resp = await fetch(`${config.apiBaseUrl}${config.endpoints.GetAccessMenuByRole}/${userGroupName}`);
            if (!resp.ok) return [];
            const data = await resp.json();
            //console.log(data);
            return data.map((item) => ({
                id: item.FK_MENUID,
                name: item.MENUNAME,
            }));
        } catch (e) {

            return [];
        }
    };

    // Load top menus and selected menus on mount
    useEffect(() => {
        
        const loadInitial = async () => {
            setLoading(true);

            const [menus, selected] = await Promise.all([
                fetchTopMenus(),
                fetchSelectedMenus()
            ]);

            //console.log("Selected Menus",selected);

            setTopMenus(menus);

            const initialChecked = {};
            selected.forEach((item) => {
                initialChecked[item.id] = { checked: true, name: item.name };
            });

            setCheckedMap(initialChecked);
            setLoading(false);
        };

        loadInitial();
    }, [userGroupName]); // ✅ ONLY when Assign modal opens


    // Recursive Menu Node
    const MenuNode = ({
        node,
        level,
        checkedMap,
        setCheckedMap,
        expandedMap,
        setExpandedMap,
        childrenMap,
        setChildrenMap,
    }) => {
        const expanded = expandedMap[node.id] || false;
        const children = childrenMap[node.id] || [];
        const [loadingChildren, setLoadingChildren] = useState(false);

        const handleToggle = async () => {
            const isExpanding = !expanded;
            setExpandedMap((prev) => ({ ...prev, [node.id]: isExpanding }));

            if (isExpanding && children.length === 0) {
                setLoadingChildren(true);
                const fetched = await fetchChildMenus(node.id);
                setChildrenMap((prev) => ({ ...prev, [node.id]: fetched }));
                setLoadingChildren(false);
            }
        };

        const updateChildrenChecked = async (id, isChecked, name) => {
            let updated = {
                [id]: { checked: isChecked, name: name },
            };

            const subs = await fetchChildMenus(id);
            if (!subs.length) return updated;

            for (const child of subs) {
                updated[child.id] = { checked: isChecked, name: child.name };

                if (child.hasChildren) {
                    const nested = await updateChildrenChecked(child.id, isChecked, child.name);
                    Object.assign(updated, nested);
                }
            }

            return updated;
        };


        const handleCheckboxChange = async (e) => {
            const isChecked = e.target.checked;

            // If it has no children, just update directly
            if (!node.hasChildren) {
                setCheckedMap((prev) => ({
                    ...prev,
                    [node.id]: { checked: isChecked, name: node.name },
                }));
                return;
            }

            const updated = await updateChildrenChecked(node.id, isChecked, node.name);
            setCheckedMap((prev) => ({ ...prev, ...updated }));
        };


        return (
            <div style={{ marginLeft: `${level * 20}px` }}>
                <div className="form-check d-flex align-items-center">
                    <input
                        type="checkbox"
                        className="form-check-input me-2"
                        checked={!!checkedMap[node.id]?.checked}
                        onChange={handleCheckboxChange}
                    />
                    <span
                        onClick={handleToggle}
                        style={{
                            cursor: node.hasChildren ? "pointer" : "default",
                            fontWeight: "bold",
                            color: level === 0 ? "red" : "black",
                            userSelect: "none",
                        }}
                    >
                        {node.name} {loadingChildren && " (loading...)"}
                    </span>
                </div>

                {expanded &&
                    children.map((child) => (
                        <MenuNode
                            key={child.id}
                            node={child}
                            level={level + 1}
                            checkedMap={checkedMap}
                            setCheckedMap={setCheckedMap}
                            expandedMap={expandedMap}
                            setExpandedMap={setExpandedMap}
                            childrenMap={childrenMap}
                            setChildrenMap={setChildrenMap}
                        />
                    ))}
            </div>
        );
    };

    const handleAssignPermissionSave = async () => {
        const selectedItems = Object.entries(checkedMap)
            .filter(([_, value]) => value.checked)
            .map(([id, value]) => ({
                menuId: id,
                menuName: value.name,
            }));

        let xmlString = "<NewDataSet><Table1>";

        selectedItems.forEach((item) => {
            xmlString += `
              <Menu>
                <MenuId>${item.menuId}</MenuId>
                <Mview>true</Mview>
                <MEdit>false</MEdit>
                <MDelete>false</MDelete>
              </Menu>
            `;
        });

        xmlString += "</Table1></NewDataSet>";



        try {
            const requestData = {
                rolecode: userGroupCode,
                xmldata: xmlString,
                actionuser: globalValue

            };
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertRolePermission}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const results = await response.json();
                toast.success("Saved Successfully");
                setUserGroupName("");
                setShowAssign(false);
                setRefreshKey((prev) => prev + 1);
            }

        } catch (error) {

            toast.error("An error occurred while submitting the request.");
        }
    };
    



    return (
        <>
            <div className="row mt-4">

                <div className="d-flex justify-content-end align-items-center position-relative">
                    <div className="search-container d-flex align-items-center">
                        <div className={`search-box ${showSearch ? "open" : ""}`}>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}

                            />
                        </div>

                        <a
                            href="#"
                            className="fa fa-search text-danger ms-4"
                            onClick={(e) => {
                                e.preventDefault();
                                setShowSearch(prev => !prev);
                                setSearchText("");
                            }}
                        ></a>
                    </div>

                    <a href="#" className="text-danger ms-3" onClick={() => { setShowAdd(true); setUserGroupName(""); }}>
                        Add
                    </a>
                </div>

                <DataTable
                    columns={managegrpcolumns}
                    data={filteredData}
                    pagination
                    highlightOnHover
                    striped
                    responsive
                    paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                    paginationComponentOptions={{
                        rowsPerPageText: 'Rows per page:',
                        rangeSeparatorText: 'of',
                        selectAllRowsItem: true,
                        selectAllRowsItemText: 'All',
                    }}
                />
            </div>

            {/* manage grouop add Modal  */}
            <Modal size="sm" show={showAdd} onHide={() => setShowAdd(false)}>
                <Modal.Header closeButton>
                    <Modal.Title> Add</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="col-sm-12">
                        <div class="row mb-3">
                            <label class="col-sm-3 col-form-label text-end">Name :</label>
                            <div class="col-sm-9">
                                <input
                                    id="txtUserGroupName"
                                    type="text"
                                    className="form-control"
                                    value={userGroupName}
                                    onChange={(e) => setUserGroupName(e.target.value)}

                                />
                            </div></div>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" className="btn_color" onClick={() => setShowAdd(false)}>Cancel</Button>
                    <Button variant="secondary" className="btn_color" onClick={handleAddSave}>Save</Button>

                </Modal.Footer>
            </Modal>


            {/* manage grouop Edit Modal  */}
            <Modal size="sm" show={showEdit} onHide={() => setShowEdit(false)}>
                <Modal.Header closeButton>
                    <Modal.Title> Edit</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="col-sm-12">
                        <div class="row mb-3">
                            <label class="col-sm-3 col-form-label text-end">Name :</label>
                            <div class="col-sm-9">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={userGroupName}
                                    onChange={(e) => setUserGroupName(e.target.value)}

                                />
                            </div></div>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" className="btn_color" onClick={() => setShowEdit(false)}>Cancel</Button>
                    <Button variant="secondary" className="btn_color" onClick={handleEditSave}>Save</Button>

                </Modal.Footer>
            </Modal>

            {/* manage grouop Delete Modal  */}
            <Modal size="sm" show={showDelete} onHide={() => setShowDelete(false)}>
                <Modal.Header closeButton>
                    <Modal.Title> Delete</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="col-sm-12">
                        <div class="bootbox-body">This record will be deleted. Are you sure?</div>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" className="btn_color" onClick={() => setShowDelete(false)}>Cancel</Button>
                    <Button variant="secondary" className="btn_color" onClick={handleDelete}>Ok</Button>

                </Modal.Footer>
            </Modal>

            {/* manage grouop Assign Modal  */}
            <Modal size="lg" show={showAssign} onHide={() => setShowAssign(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Assign Permission</Modal.Title>
                </Modal.Header>

                <Modal.Body>

                    <div className="col-sm-12">
                        <div className="mb-3">
                            <strong>Group Name: {userGroupName}</strong>
                        </div>
                        {topMenus.map((menu) => (
                            <MenuNode
                                key={menu.id}
                                node={menu}
                                level={0}
                                checkedMap={checkedMap}
                                setCheckedMap={setCheckedMap}
                                expandedMap={expandedMap}
                                setExpandedMap={setExpandedMap}
                                childrenMap={childrenMap}
                                setChildrenMap={setChildrenMap}
                            />
                        ))}

                    </div>



                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" className="btn_color" onClick={() => setShowAssign(false)}>Cancel</Button>
                    <Button variant="secondary" className="btn_color" onClick={handleAssignPermissionSave}>Save</Button>
                </Modal.Footer>
            </Modal>

            <ToastContainer />

            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>


        </>
    );
};


export default ManageGroup;
