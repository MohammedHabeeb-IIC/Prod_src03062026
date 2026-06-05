import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { Dropdown } from 'react-bootstrap';
import "bootstrap/dist/css/bootstrap.min.css";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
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
import Select from 'react-select';
import * as XLSX from 'xlsx';
import Form from 'react-bootstrap/Form';

const DataAccessRights = () => {
    const [workFlowData, setWorkFlowData] = useState([]);
    const { globalValue, setGlobalValue } = useGlobal();
    const [show, setShow] = useState(false);

    const [searchRollData, setSearchRollData] = useState("");
    const [searchNextempData, setsearchNextempData] = useState("");
    const [managegroupadd, setmanagegroupadd] = useState(false);
    const [managegroupedit, setmanagegroupedit] = useState(false);
    const [managegroupdelete, setmanagegroupdelete] = useState(false);
    const [managegroupassign, setmanagegroupassign] = useState(false);

    const [manageroleedit, setmanageroleedit] = useState(false);
    const [manageroleadd, setmanageroleadd] = useState(false);
    const [manageroledelete, setmanageroledelete] = useState(false);
    const [manageroleassign, setmanageroleassign] = useState(false);
    const [managerolenextassign, setmanagerolenextassign] = useState(false);

    const [showdataaccessadd, setshowdataaccessadd] = useState(false);
    const [showdataaccessedit, setshowdataaccessedit] = useState(false);
    const [dataaccessdelete, setdataaccessdelete] = useState(false);
    const [showdataaccessnext, setshowdataaccessnext] = useState(false);

    const [accessData, setaccessData] = useState([]);
    const [refreshKey, setRefreshKey] = useState(0);
    const moduleTypeRef = useRef(null);
    const [moduleType, setmoduleType] = useState("");
    const [moduleData, setmoduleData] = useState([]);
    const [selectedText, setSelectedText] = useState('');
    const [loadDeptGrdComBrnch, setloadDeptGrdComBrnch] = useState([]);

    const [scomData, setscomData] = useState([]);
    const [deptData, setdeptData] = useState([]);
    const [desigData, setdesigData] = useState([]);
    const [gradeData, setgradeData] = useState([]);
    const [brnData, setbrnData] = useState([]);
    const [subbrnData, setsubbrnData] = useState([]);
    const [isEmployeeLevel, setIsEmployeeLevel] = useState("No");
    const [selectedEmployees, setSelectedEmployees] = useState([]);
    const [emplist, setemplist] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [datalist, setdatalist] = useState([]);
    const [datalistselectRowsemps, setdatalistselectRowsemps] = useState([]);
    const [did, setdid] = useState('');
    const [type, settype] = useState('');
    const [mid, setmid] = useState('');
    const [accessDataEdit, setaccessDataEdit] = useState([]);

    const [selectedItemsscom, setSelectedItemsscom] = useState([]);
    const [searchTermscom, setSearchTermscom] = useState('');
    const [selectedItemsdept, setSelectedItemsdept] = useState([]);
    const [searchTermdept, setSearchTermdept] = useState('');
    const [selectedItemsdesig, setSelectedItemsdesig] = useState([]);
    const [searchTermdesig, setSearchTermdesig] = useState('');
    const [selectedItemsgrade, setSelectedItemsgrade] = useState([]);
    const [searchTermgrade, setSearchTermgrade] = useState('');
    const [selectedItemsbrn, setSelectedItemsbrn] = useState([]);
    const [searchTermbrn, setSearchTermbrn] = useState('');
    const [selectedItemssubbrn, setSelectedItemssubbrn] = useState([]);
    const [searchTermsubbrn, setSearchTermsubbrn] = useState('');
    const [modulemode, setmodulemode] = useState('Save');
    const [selectedEmpName, setSelectedEmpName] = useState([]);

    const fetchEmployeelist = async () => {
        setemplist([]);
        try {
            const actionUser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetemployeeslistAssignRole}/${actionUser}`);

            if (response.ok) {
                const data = await response.json();
                // console.log("Emp list 12", data);
                const formattedOptions1 = data.map(opt => ({
                    value: opt.ID,
                    label: opt.EMPNAME
                }));
                setemplist(formattedOptions1);
                // console.log("Emp list", formattedOptions1);
            } else {
                setemplist([]);
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };

    const handleChange = (event) => {
        const selectedOption = event.target.selectedOptions[0];
        setSelectedText(selectedOption.label);
    };

    const funValidations = () => {
        if (moduleType == "") {

            toast.error('Module Name is required..!');
            moduleTypeRef.current.focus();
            return false;
        }
        else {
            toast.dismiss(); // Dismisses all active toasts

            return true;
        }
    }

    const handleChangeemplist = (selected) => {
        setSelectedEmployees(selected);
    };
    const handleEmployeeLevelChange = (e) => {
        const value = e.target.value;
        setIsEmployeeLevel(value);

        if (value === "Yes") {
            setSelectedEmployees([]);  // Clear selection
            fetchEmployeelist();          // Load employee data
        } else {
            setSelectedItemsscom([]);
            setSelectedItemsdept([]);
            setSelectedItemsdesig([]);
            setSelectedItemsgrade([]);
            setSelectedItemsbrn([]);
            setSelectedItemssubbrn([]);

            // Optionally, reload group data if needed:
            fetchDeptGrdComBrnch();  // Also clear if going back to "No"
        }
    };

    useEffect(() => {
        fetchAccessData();
        fetchmodules();
        fetchDeptGrdComBrnch();
        fetchEmployeelist();
    }, [refreshKey, moduleType]);

    const fetchDeptGrdComBrnch = async () => {
        setloadDeptGrdComBrnch([]);
        try {
            const actionUser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETDeptDesigLocGrdBranch}`);

            if (response.ok) {
                const data = await response.json();
                setloadDeptGrdComBrnch(data);
                console.log("Groups data", data);
                setdeptData(data[0]);
                //console.log("dept data",data[0]);
                setdesigData(data[1]);
                setgradeData(data[2]);
                setbrnData(data[3]);
                setsubbrnData(data[4]);
                setscomData(data[5]);

            } else {
                setloadDeptGrdComBrnch([]);
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };

    const fetchAccessData = async () => {
        setaccessData([]);
        settype(''); setdid(''); setmid('');
        try {
            const actionUser = globalValue;
            // const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETDATAACCESSDATA}`);

            const requestData = {
                did: did,
                type: type,
                mid: mid
            };
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETDATAACCESSDATA}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });
            if (response.ok) {
                const data = await response.json();
                setaccessData(data);
                //console.log("accessdata", data);
            } else {
                setaccessData([]);
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };
    const fetchAccessDataEdit = async (item) => {
        setaccessDataEdit([]);
        try {
            const actionUser = globalValue;
            // const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETDATAACCESSDATA}`);

            const requestData = {
                did: item.ID,
                type: "DETAILS",
                mid: ""
            };
            console.log("get data", requestData);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETDATAACCESSDATA}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const data = await response.json();
                setaccessDataEdit(data);
                //console.log("Data from DB:", data);
            } else {
                setaccessDataEdit([]);
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };
    const fetchmodules = async () => {
        setmoduleData([]);
        try {
            const actionUser = globalValue;
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetACTIVEMODULES}`);

            if (response.ok) {
                const data = await response.json();
                setmoduleData(data);
                console.log("module", data);

            } else {
                setmoduleData([]);
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    };


    const handleDeleteAction = async (id) => {
        setaccessData([]);
        settype(''); setdid(''); setmid('');
        try {
            const actionUser = globalValue;
            // const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETDATAACCESSDATA}`);

            const requestData = {
                did: id,
                type: "DELETE",
                mid: ""
            };
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETDATAACCESSDATA}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });


            if (response.ok) {
                const data = await response.json();
                toast.success("Data delete successfully");
                fetchAccessData();
                setshowdataaccessnext(false);
                setshowdataaccessadd(false);
            } else {
                setaccessData([]);
                fetchAccessData();
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while fetching data.");
        }
    }

    const [empval, setempval] = useState('');

    const handleDataaccessEdit = async (row) => {
        setmodulemode('Edit');
        console.log("Row data", row);
        setshowdataaccessadd(true);
        setmoduleType(row.FK_MODULEID);
        setempval(row.FK_EMP_CODE);
        try {

            const requestData = {
                did: row.ID,
                type: "DETAILS",
                mid: ""
            };
            console.log("get data", requestData);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GETDATAACCESSDATA}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const data = await response.json();
                console.log("getdata", data);
                console.log("Dept:", data[0].DEPARTMENTLIST);
                const safeArray = (value) =>
                    Array.isArray(value) ? value : (value || "").split(",").filter(Boolean);

                setSelectedItemsbrn(safeArray(data[0]?.BRANCHLIST));
                setSelectedItemssubbrn(safeArray(data[0]?.SUBBRANCHLIST));
                setSelectedItemsscom(safeArray(data[0]?.SUBCOMPANYLIST));
                setSelectedItemsdesig(safeArray(data[0]?.DESIGNATIONLIST));
                setSelectedItemsdept(safeArray(data[0]?.DEPARTMENTLIST));
                setSelectedItemsgrade(safeArray(data[0]?.GRADELIST));
                //setSelectedEmployees(safeArray(data[0]?.EMPLOYEELIST))
                //setIsEmployeeLevel(data[0]?.EMPLOYEELIST ? "Yes" : "No");

                const empCodes = safeArray(data[0]?.EMPLOYEELIST);
                const matchedEmployees = emplist.filter(emp => empCodes.includes(emp.value));
                setSelectedEmployees(matchedEmployees);
                setIsEmployeeLevel(empCodes.length > 0 ? "Yes" : "No");

                const empName = data[0].EMPNAME.split('~');
                setSelectedEmpName([empName[0].trim()]);

                handleEmployeeLevelChange();
            }


        } catch (err) {
            console.error("Failed to fetch access data:", err);
        }

    }

    const columns = [
        { name: "Employee Code", selector: (row) => row.FK_EMP_CODE, sortable: true },
        { name: "Name", selector: (row) => row.EMPNAME, sortable: true, wrap: "true" },
        { name: "Department", selector: (row) => row.Department, sortable: true },
        { name: "Designation", selector: (row) => row.Designation, sortable: true, wrap: "true" },
        { name: "Grade", selector: (row) => row.Grade, sortable: true },
        { name: "Module Name", selector: (row) => row.MODULE_NAME, sortable: true },
        {
            name: "Edit",
            cell: (row) => (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleDataaccessEdit(row)}
                >
                    <i className="fa fa-pencil" aria-hidden="true" style={{ fontSize: "12px", color: "#676a6c" }}></i>
                </button>
            ),
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },
        {
            name: "Delete",
            cell: (row) =>
            (
                <button
                    className="btn btn-outline-secondary"
                    style={{ border: "none", background: "transparent" }}
                    onClick={() => handleDeleteAction(row.ID)}
                >
                    <i
                        className="fa fa-trash" aria-hidden="true"
                        style={{ fontSize: "12px", color: "#676a6c" }}
                    ></i>
                </button>
            ), // return nothing if ISDELETETABLESTR is falsy
            ignoreRowClick: true,
            allowOverflow: true,
            button: true,
        },


    ];

    const filteredItemsscom = useMemo(() => {
        return scomData.filter(item =>
            (item.name || '').toLowerCase().includes(searchTermscom.toLowerCase())
        );
    }, [searchTermscom, scomData]);


    const isAllFilteredSelectedscom = filteredItemsscom.every(item =>
        selectedItemsscom.includes(item.id)
    );


    const handleSelectAllscom = () => {
        setSelectedItemsscom([]);
        if (isAllFilteredSelectedscom) {
            // Unselect all filtered items
            setSelectedItemsscom(prev =>
                prev.filter(id => !filteredItemsscom.some(item => item.id === id))
            );
        } else {
            // Add all filtered item IDs to selected list (avoid duplicates)
            const newSelectionscom = [
                ...new Set([
                    ...selectedItemsscom,
                    ...filteredItemsscom.map(item => item.id)
                ])
            ];
            setSelectedItemsscom(newSelectionscom);
        }
    };

    const handleCheckboxChangescom = (id) => {
        if (selectedItemsscom.includes(id)) {
            setSelectedItemsscom(prev => prev.filter(item => item !== id));
        } else {
            setSelectedItemsscom(prev => [...prev, id]);
        }
    };
    //Department checkboxes

    const filteredItemsdept = useMemo(() => {
        return deptData.filter(item =>
            (item.name || '').toLowerCase().includes(searchTermdept.toLowerCase())
        );
    }, [searchTermdept, deptData]);


    const isAllFilteredSelecteddept = filteredItemsdept.every(item =>
        selectedItemsdept.includes(item.id)
    );


    const handleSelectAlldept = () => {
        setSelectedItemsdept([]);
        if (isAllFilteredSelecteddept) {
            // Unselect all filtered items
            setSelectedItemsdept(prev =>
                prev.filter(id => !filteredItemsdept.some(item => item.id === id))
            );
        } else {
            // Add all filtered item IDs to selected list (avoid duplicates)
            const newSelectiondept = [
                ...new Set([
                    ...selectedItemsdept,
                    ...filteredItemsdept.map(item => item.id)
                ])
            ];
            setSelectedItemsdept(newSelectiondept);
        }
    };

    const handleCheckboxChangedept = (id) => {
        if (selectedItemsdept.includes(id)) {
            setSelectedItemsdept(prev => prev.filter(item => item !== id));
        } else {
            setSelectedItemsdept(prev => [...prev, id]);
        }
    };
    //Designation multi check box

    const filteredItemsdesig = useMemo(() => {
        return desigData.filter(item =>
            (item.name || '').toLowerCase().includes(searchTermdesig.toLowerCase())
        );
    }, [searchTermdesig, desigData]);


    const isAllFilteredSelecteddesig = filteredItemsdesig.every(item =>
        selectedItemsdesig.includes(item.id)
    );


    const handleSelectAlldesig = () => {
        setSelectedItemsdesig([]);
        if (isAllFilteredSelecteddesig) {
            // Unselect all filtered items
            setSelectedItemsdesig(prev =>
                prev.filter(id => !filteredItemsdesig.some(item => item.id === id))
            );
        } else {
            // Add all filtered item IDs to selected list (avoid duplicates)
            const newSelectiondesig = [
                ...new Set([
                    ...selectedItemsdesig,
                    ...filteredItemsdesig.map(item => item.id)
                ])
            ];
            setSelectedItemsdesig(newSelectiondesig);
        }
    };

    const handleCheckboxChangedesig = (id) => {
        if (selectedItemsdesig.includes(id)) {
            setSelectedItemsdesig(prev => prev.filter(item => item !== id));
        } else {
            setSelectedItemsdesig(prev => [...prev, id]);
        }
    };
    ///////// grade 

    const filteredItemsgrade = useMemo(() => {
        return gradeData.filter(item =>
            (item.name || '').toLowerCase().includes(searchTermgrade.toLowerCase())
        );
    }, [searchTermgrade, gradeData]);


    const isAllFilteredSelectedgrade = filteredItemsgrade.every(item =>
        selectedItemsgrade.includes(item.id)
    );


    const handleSelectAllgrade = () => {
        setSelectedItemsgrade([]);
        if (isAllFilteredSelectedgrade) {
            // Unselect all filtered items
            setSelectedItemsgrade(prev =>
                prev.filter(id => !filteredItemsgrade.some(item => item.id === id))
            );
        } else {
            // Add all filtered item IDs to selected list (avoid duplicates)
            const newSelectiongrade = [
                ...new Set([
                    ...selectedItemsgrade,
                    ...filteredItemsgrade.map(item => item.id)
                ])
            ];
            setSelectedItemsgrade(newSelectiongrade);
        }
    };

    const handleCheckboxChangegrade = (id) => {
        if (selectedItemsgrade.includes(id)) {
            setSelectedItemsgrade(prev => prev.filter(item => item !== id));
        } else {
            setSelectedItemsgrade(prev => [...prev, id]);
        }
    };

    //Branch
    const filteredItemsbrn = useMemo(() => {
        return brnData.filter(item =>
            (item.name || '').toLowerCase().includes(searchTermbrn.toLowerCase())
        );
    }, [searchTermbrn, brnData]);


    const isAllFilteredSelectedbrn = filteredItemsbrn.every(item =>
        selectedItemsbrn.includes(item.id)
    );

    const handleSelectAllbrn = () => {
        setSelectedItemsbrn([]);
        if (isAllFilteredSelectedbrn) {
            // Unselect all filtered items
            setSelectedItemsbrn(prev =>
                prev.filter(id => !filteredItemsbrn.some(item => item.id === id))
            );
        } else {
            // Add all filtered item IDs to selected list (avoid duplicates)
            const newSelectionbrn = [
                ...new Set([
                    ...selectedItemsbrn,
                    ...filteredItemsbrn.map(item => item.id)
                ])
            ];
            setSelectedItemsbrn(newSelectionbrn);
        }
    };

    const handleCheckboxChangebrn = (id) => {
        if (selectedItemsbrn.includes(id)) {
            setSelectedItemsbrn(prev => prev.filter(item => item !== id));
        } else {
            setSelectedItemsbrn(prev => [...prev, id]);
        }
    };
    //Sub Branch

    const filteredItemssubbrn = useMemo(() => {
        return subbrnData.filter(item =>
            (item.name || '').toLowerCase().includes(searchTermsubbrn.toLowerCase())
        );
    }, [searchTermsubbrn, subbrnData]);

    const isAllFilteredSelectedsubbrn = filteredItemssubbrn.every(item =>
        selectedItemssubbrn.includes(item.id)
    );

    const handleSelectAllsubbrn = () => {
        setSelectedItemssubbrn([]);
        if (isAllFilteredSelectedsubbrn) {
            // Unselect all filtered items
            setSelectedItemssubbrn(prev =>
                prev.filter(id => !filteredItemssubbrn.some(item => item.id === id))
            );
        } else {
            // Add all filtered item IDs to selected list (avoid duplicates)
            const newSelectionsubbrn = [
                ...new Set([
                    ...selectedItemssubbrn,
                    ...filteredItemssubbrn.map(item => item.id)
                ])
            ];
            setSelectedItemssubbrn(newSelectionsubbrn);
        }
    };

    const handleCheckboxChangesubbrn = (id) => {
        if (selectedItemssubbrn.includes(id)) {
            setSelectedItemssubbrn(prev => prev.filter(item => item !== id));
        } else {
            setSelectedItemssubbrn(prev => [...prev, id]);
        }
    };

    const datacolumns = [
        { name: "Employee Code", selector: (row) => row["Employee Code"], sortable: true, wrap: "true" },
        { name: "Sub Company", selector: (row) => row["Sub Company"], sortable: true, wrap: "true" },
        { name: "Department", selector: (row) => row.Department, sortable: true, wrap: "true" },
        { name: "Designation", selector: (row) => row.Designation, sortable: true, wrap: "true" },
        { name: "Grade", selector: (row) => row.Grade, sortable: true, wrap: "true" },
        { name: "Branch", selector: (row) => row.Branch, sortable: true },
        { name: "Sub Branch", selector: (row) => row["Sub Branch"], sortable: true }
    ];

    const arraysEqual = (a, b) =>
        a.length === b.length && a.every((v, i) => v === b[i]);

    // Load data access rights from API
    const handleLoadAccessdata = async () => {
        setshowdataaccessadd(false);
        setshowdataaccessnext(true);

        try {
            const requestData = {
                SUBCOMPANYCODExml: "",
                DEPARTMENTCODExml: "",
                SUBDEPARTMENTCODExml: "",
                GRADECODExml: "",
                DESIGNATIONCODExml: "",
                LEVELCODExml: "",
                EMPLOYEECODExml: "",
                EMPNAMExml: "",
                BRANCHCODExml: "",
                SUBBRANCHCODExml: "",
                MODULEIDxml: "",
                ACTIONUSERxml: "",
                EMPLOYEE_STATUSxml: "",
                SEARCHBYxml: "",
                FROMDATE: "",
                TODATE: "",
                EMPSTATUSxml: "",
                EMPTYPExml: "",
                ACCESS_RIGHT_ID: "",
                ISSEARCH: ""
            };

            const response = await fetch(
                `${config.apiBaseUrl}${config.endpoints.GetDataAccessRightsdata}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(requestData)
                }
            );

            const results = await response.json();
            setdatalist(results);

            // ✅ Only update once, and only if there's a value
            if (empval) {
                const empvalArray = Array.isArray(empval)
                    ? empval
                    : (empval || '').split(',').filter(Boolean);

                if (empvalArray.length > 0) {
                    setdatalistselectRowsemps(empvalArray);
                }
            }

           

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while loading the request.");
        }
    };

    // Initialize selected rows once, only when empval changes
    useEffect(() => {
        if (empval) {
            const empvalArray = Array.isArray(empval)
                ? empval
                : (empval || "").split(",").filter(Boolean);

            if (empvalArray.length > 0) {
                setdatalistselectRowsemps((prev) => {
                    if (!arraysEqual(prev, empvalArray)) {
                        return empvalArray;
                    }
                    return prev;
                });
            }
        }
    }, [empval]);

    const isRowSelected = useCallback(
        (row) => datalistselectRowsemps.includes(row.code),
        [datalistselectRowsemps]
    );


    const handledatalistSelectedRowsChange = useCallback(({ selectedRows }) => {
        const selectedIds = selectedRows.map(row => row.code);

        // Check if selection is actually different
        const isSame =
            selectedIds.length === datalistselectRowsemps.length &&
            selectedIds.every(id => datalistselectRowsemps.includes(id));

        if (!isSame) {
            setdatalistselectRowsemps(selectedIds);
        }
    }, [datalistselectRowsemps]);

    const handleNextclick = async () => {
        setshowdataaccessnext(true);
        setshowdataaccessadd(false);
    };

    const handlePrevClick = async () => {
        setshowdataaccessadd(true);
        setshowdataaccessnext(false);
    }

    const handleSaveOUMap = async () => {
        try {
            const requestData = {
                DAR_ID: "0",
                EMPLOYEECODExml: datalistselectRowsemps?.join(',') || "",
                MODULECODELISTxml: moduleType,
                MODULEROLECODELISTxml: "",
                ACTIONUSER: globalValue,

                BRANCHCODELISTxml: selectedItemsbrn?.join(',') || "",
                SUBBRANCHCODELISTxml: selectedItemssubbrn?.join(',') || "",
                SUBCOMPANYCODELISTxml: selectedItemsscom?.join(',') || "",
                DESIGNATIONCODELISTxml: selectedItemsdesig?.join(',') || "",
                DEPARTMENTCODELISTxml: selectedItemsdept?.join(',') || "",
                GRADECODELISTxml: selectedItemsgrade?.join(',') || "",
                EMPLOYEECODELISTxml: selectedEmployees?.join(',') || "",

                BRANCHCODE_ALLLIST: isAllFilteredSelectedbrn ? "Y" : "N",
                SUBBRANCHCODE_ALLLIST: isAllFilteredSelectedsubbrn ? "Y" : "N",
                SUBCOMPANYCODE_ALLLIST: isAllFilteredSelectedscom ? "Y" : "N",
                DESIGNATIONCODE_ALLLIST: isAllFilteredSelecteddesig ? "Y" : "N",
                DEPARTMENTCODE_ALLLIST: isAllFilteredSelecteddept ? "Y" : "N",
                GRADECODE_ALLLIST: isAllFilteredSelectedgrade ? "Y" : "N",

                FK_ALERT_DEFINE_IDxml: "",
                IS_ALERT: "N"
            };

            console.log("save data", requestData);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertDATAACCESSRIGHT}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });

            if (response.ok) {
                const results = await response.json();
                toast.success("Data access rights saved successfully");
                setloadDeptGrdComBrnch([]);
                // setroleNamemodal(false);
                setemplist();
                setshowdataaccessadd(false);
                setshowdataaccessnext(false);
                fetchAccessData();
                fetchmodules([]);
            }

        } catch (error) {
            console.error("Error:", error);
            toast.error("An error occurred while submitting the request.");
        }
    }
    // Export PDF 
    // const handleExportPDF = () => {
    //     const doc = new jsPDF();
    //     doc.text("Data Access list", 14, 10);

    //     const tableColumn = columns.map((col) => col.name);
    //     const tableRows = assignGroupData.map((row) => [row['Employee Code'], row.Name, row.Department, row.Designation, row.Grade, row.Group]);

    //     autoTable(doc, {
    //         head: [tableColumn],
    //         body: tableRows,
    //     });

    //     doc.save('DataAccess.pdf');
    // }

    // excell download
    const exportToCSV = () => {
        if (!accessData || accessData.length === 0) {
            console.warn("No data to export.");
            return;
        }

        // Define fields and their export names (headers)
        const fieldMapping = {
            FK_EMP_CODE: 'EMP Code',
            EMPNAME: 'Employee Name',
            MODULE_NAME: 'Module Name',
            Department: 'Department',
            Designation: 'Designation',
            Grade: 'Grade',
        };

        // Filter and rename fields from accessData
        const filteredData = accessData.map(item => {
            const newItem = {};
            Object.keys(fieldMapping).forEach(originalKey => {
                newItem[fieldMapping[originalKey]] = item[originalKey] ?? '';
            });
            return newItem;
        });

        const ws = XLSX.utils.json_to_sheet(filteredData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Data Access");

        XLSX.writeFile(wb, "DataAccess.xlsx");
    };
    const handleadd = async () => {
        setshowdataaccessadd(true);
        setmodulemode("Save")
        //setmoduleData([]);
        fetchmodules();
         fetchDeptGrdComBrnch();
       fetchEmployeelist();
    }

    const clearAll = async () => {

        fetchmodules([]);
        setloadDeptGrdComBrnch([]);
    }

    const filteredDataTable = accessData.filter(item =>
        Object.values(item).some(value =>
            String(value).toLowerCase().includes(searchRollData.toLowerCase())
        )
    );
    const filteredEmpTable = datalist.filter(item =>
        Object.values(item).some(value =>
            String(value).toLowerCase().includes(searchNextempData.toLowerCase())
        )
    );

    return (
        <>
            <div className="row mt-4">

                <div className="d-flex justify-content-end align-items-center">
                    <div class="dropdown">
                        <button class="btn dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-expanded="false">
                            Export
                        </button>
                        <ul class="dropdown-menu" aria-labelledby="dropdownMenuButton">
                            <Dropdown.Item onClick={exportToCSV}>Excel</Dropdown.Item>
                            {/* <Dropdown.Item >PDF</Dropdown.Item> */}
                        </ul>
                    </div>
                </div>
                <div className="d-flex justify-content-end align-items-center">
                    <Form.Control
                        type="text"
                        placeholder="Search..."
                        value={searchRollData}
                        onChange={(e) => setSearchRollData(e.target.value)}
                        style={{ width: "200px" }}
                    />
                    <a href="#" className="text-danger" onClick={() => handleadd(true)}>
                        Add
                    </a>
                </div>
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

            {/* DataAccess rights Add popup  */}
            <Modal size="xl" show={showdataaccessadd} onHide={() => setshowdataaccessadd(false)}>
                <Modal.Header closeButton style={{ height: "25px" }}>
                    {/* <Modal.Title>Assign HRC123 test OU</Modal.Title> */}
                </Modal.Header>

                <Modal.Body>
                    <div className="row">
                        <div class="row mb-4">
                            <label class="col-sm-4 col-form-label text-end">Module Name :</label>
                            <div class="col-sm-4">

                                <select
                                    ref={moduleTypeRef}
                                    className="form-select mandatory"
                                    id="moduleType"
                                    value={moduleType}
                                    onChange={(e) => {
                                        // console.log("Selected value (ID):", e.target.value);
                                        // console.log("Selected text (Name):", e.target.options[e.target.selectedIndex].text);
                                        setmoduleType(e.target.value); // ID
                                        setSelectedText(e.target.options[e.target.selectedIndex].text); // Name
                                    }}
                                    disabled={modulemode === "Edit"}
                                >
                                    <option value="" disabled>Select Module Type</option>
                                    {moduleData.map((option) => (
                                        <option key={option.PK_MODULEID} value={option.PK_MODULEID}>
                                            {option.MODULE_NAME}
                                        </option>

                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="col-sm-12">

                            <div class="mb-3 col-sm-12 d-flex align-items-center">
                                <label class="col-sm-4 form-label" style={{ marginLeft: "20%" }} >Do you want to implement policy on employee level?</label>
                                <select
                                    className="form-select w-auto"
                                    value={isEmployeeLevel}
                                    onChange={handleEmployeeLevelChange}
                                >
                                    <option>No</option>
                                    <option>Yes</option>
                                </select>
                            </div>
                            <hr />
                            {isEmployeeLevel === "No" && (
                                <div className="row" id="groups">
                                    <div className="col-sm-12">
                                        <div className="row">
                                            <div class="col-sm-4 mb-3">
                                                <input class="form-control me-2"
                                                    type="text"
                                                    placeholder="Sub Company..."
                                                    value={searchTermscom}
                                                    onChange={(e) => setSearchTermscom(e.target.value)}
                                                    style={{ height: '28px' }}
                                                />
                                                <div class="form-check">
                                                    <label style={{ display: 'block', marginBottom: '10px' }}>
                                                        <input class="form-check-label"
                                                            type="checkbox"
                                                            checked={isAllFilteredSelectedscom && filteredItemsscom.length > 0}
                                                            onChange={handleSelectAllscom}
                                                        />
                                                        <strong class="form-check-label"> Select All</strong>
                                                    </label>
                                                </div>
                                                <div style={{ height: '160px', overflowY: 'scroll' }}>
                                                    {filteredItemsscom.length > 0 ? (
                                                        filteredItemsscom.map(item => (
                                                            <label key={item.id} style={{ display: 'block', margin: '5px 0' }}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selectedItemsscom.includes(item.id)}
                                                                    onChange={() => handleCheckboxChangescom(item.id)}
                                                                />
                                                                {item.name}
                                                            </label>
                                                        ))
                                                    ) : (
                                                        <p>No matching employees.</p>
                                                    )}
                                                    <hr />
                                                    {/* <strong>Selected IDs:</strong> {JSON.stringify(selectedItemsscom)} */}
                                                </div>
                                            </div>

                                            <div class="col-sm-4 mb-3">
                                                <input class="form-control me-2"
                                                    type="text"
                                                    placeholder="Department"
                                                    value={searchTermdept}
                                                    onChange={(e) => setSearchTermdept(e.target.value)}
                                                    style={{ height: '28px' }}
                                                />
                                                <div class="form-check">
                                                    <label style={{ display: 'block', marginBottom: '10px' }}>
                                                        <input class="form-check-label"
                                                            type="checkbox"
                                                            checked={isAllFilteredSelecteddept && filteredItemsdept.length > 0}
                                                            onChange={handleSelectAlldept}
                                                        />
                                                        <strong class="form-check-label"> Select All</strong>
                                                    </label>
                                                </div>
                                                <div style={{ height: '160px', overflowY: 'scroll' }}>
                                                    {filteredItemsdept.length > 0 ? (
                                                        filteredItemsdept.map(item => (
                                                            <label key={item.id} style={{ display: 'block', margin: '5px 0' }}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selectedItemsdept.includes(item.id)}
                                                                    onChange={() => handleCheckboxChangedept(item.id)}
                                                                />
                                                                {item.name}
                                                            </label>
                                                        ))
                                                    ) : (
                                                        <p>No matching employees.</p>
                                                    )
                                                    }
                                                    {/* <hr />
                                                    <strong>Selected IDs:</strong> {selectedItemsdept.join(',')} */}
                                                </div>
                                            </div>

                                            <div class="col-sm-4 mb-3">
                                                <input class="form-control me-2"
                                                    type="text"
                                                    placeholder="Designation"
                                                    value={searchTermdesig}
                                                    onChange={(e) => setSearchTermdesig(e.target.value)}
                                                    style={{ height: '28px' }}
                                                />
                                                <div class="form-check">
                                                    <label style={{ display: 'block', marginBottom: '10px' }}>
                                                        <input class="form-check-label"
                                                            type="checkbox"
                                                            checked={isAllFilteredSelecteddesig && filteredItemsdesig.length > 0}
                                                            onChange={handleSelectAlldesig}
                                                        />
                                                        <strong class="form-check-label"> Select All</strong>
                                                    </label>
                                                </div>
                                                <div style={{ height: '160px', overflowY: 'scroll' }}>
                                                    {filteredItemsdesig.length > 0 ? (
                                                        filteredItemsdesig.map(item => (
                                                            <label key={item.id} style={{ display: 'block', margin: '5px 0' }}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selectedItemsdesig.includes(item.id)}
                                                                    onChange={() => handleCheckboxChangedesig(item.id)}
                                                                />
                                                                {item.name}
                                                            </label>
                                                        ))
                                                    ) : (
                                                        <p>No matching employees.</p>
                                                    )}
                                                    <hr />
                                                    {/* <strong>Selected IDs:</strong> {JSON.stringify(selectedItemsdesig)} */}
                                                </div>

                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-sm-12">
                                        <div className="row">
                                            <div class="col-sm-4 mb-3">

                                                <input class="form-control me-2"
                                                    type="text"
                                                    placeholder="Grade"
                                                    value={searchTermgrade}
                                                    onChange={(e) => setSearchTermgrade(e.target.value)}
                                                    style={{ height: '28px' }}
                                                />
                                                <div class="form-check">
                                                    <label style={{ display: 'block', marginBottom: '10px' }}>
                                                        <input class="form-check-label"
                                                            type="checkbox"
                                                            checked={isAllFilteredSelectedgrade && filteredItemsgrade.length > 0}
                                                            onChange={handleSelectAllgrade}
                                                        />
                                                        <strong class="form-check-label"> Select All</strong>
                                                    </label>
                                                </div>
                                                <div style={{ height: '160px', overflowY: 'scroll' }}>
                                                    {filteredItemsgrade.length > 0 ? (
                                                        filteredItemsgrade.map(item => (
                                                            <label key={item.id} style={{ display: 'block', margin: '5px 0' }}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selectedItemsgrade.includes(item.id)}
                                                                    onChange={() => handleCheckboxChangegrade(item.id)}
                                                                />
                                                                {item.name}
                                                            </label>
                                                        ))
                                                    ) : (
                                                        <p>No matching employees.</p>
                                                    )}
                                                    <hr />
                                                    {/* <strong>Selected IDs:</strong> {JSON.stringify(selectedItemsgrade)} */}
                                                </div>

                                            </div>
                                            <div class="col-sm-4 mb-3">

                                                <input class="form-control me-2"
                                                    type="text"
                                                    placeholder="Branch"
                                                    value={searchTermbrn}
                                                    onChange={(e) => setSearchTermbrn(e.target.value)}
                                                    style={{ height: '28px' }}
                                                />
                                                <div class="form-check">
                                                    <label style={{ display: 'block', marginBottom: '10px' }}>
                                                        <input class="form-check-label"
                                                            type="checkbox"
                                                            checked={isAllFilteredSelectedbrn && filteredItemsbrn.length > 0}
                                                            onChange={handleSelectAllbrn}
                                                        />
                                                        <strong class="form-check-label"> Select All</strong>
                                                    </label>
                                                </div>
                                                <div style={{ height: '160px', overflowY: 'scroll' }}>
                                                    {filteredItemsbrn.length > 0 ? (
                                                        filteredItemsbrn.map(item => (
                                                            <label key={item.id} style={{ display: 'block', margin: '5px 0' }}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selectedItemsbrn.includes(item.id)}
                                                                    onChange={() => handleCheckboxChangebrn(item.id)}
                                                                />
                                                                {item.name}
                                                            </label>
                                                        ))
                                                    ) : (
                                                        <p>No matching employees.</p>
                                                    )}
                                                    <hr />
                                                    {/* <strong>Selected IDs:</strong> {JSON.stringify(selectedItemsbrn)} */}
                                                </div>

                                            </div>
                                            <div class="col-sm-4 mb-3">

                                                <input class="form-control me-2"
                                                    type="text"
                                                    placeholder="Sub Branch"
                                                    value={searchTermsubbrn}
                                                    onChange={(e) => setSearchTermsubbrn(e.target.value)}
                                                    style={{ height: '28px' }}
                                                />
                                                <div class="form-check">
                                                    <label style={{ display: 'block', marginBottom: '10px' }}>
                                                        <input class="form-check-label"
                                                            type="checkbox"
                                                            checked={isAllFilteredSelectedsubbrn && filteredItemssubbrn.length > 0}
                                                            onChange={handleSelectAllsubbrn}
                                                        />
                                                        <strong class="form-check-label"> Select All</strong>
                                                    </label>
                                                </div>
                                                <div style={{ height: '160px', overflowY: 'scroll' }}>
                                                    {filteredItemssubbrn.length > 0 ? (
                                                        filteredItemssubbrn.map(item => (
                                                            <label key={item.id} style={{ display: 'block', margin: '5px 0' }}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selectedItemssubbrn.includes(item.id)}
                                                                    onChange={() => handleCheckboxChangesubbrn(item.id)}
                                                                />
                                                                {item.name}
                                                            </label>
                                                        ))
                                                    ) : (
                                                        <p>No matching employees.</p>
                                                    )}
                                                    <hr />
                                                    {/* <strong>Selected IDs:</strong> {JSON.stringify(selectedItemssubbrn)} */}
                                                </div>


                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {isEmployeeLevel === "Yes" && (
                                <div className="row" id="emplist">
                                    <div className="col-md-8 d-flex align-items-center">
                                        {/* Label */}
                                        <label htmlFor="txtRoleName" className="me-2 mb-0" style={{ width: "130px" }}>
                                            Employee List
                                        </label>

                                        {/* Input */}
                                        <div style={{ width: '500px' }}>

                                            <Select
                                                isMulti
                                                isClearable
                                                options={emplist}               // List of all employees
                                                value={selectedEmployees}      // Pre-selected employees from edit
                                                onChange={handleChangeemplist} // Updates state on selection
                                                placeholder="Type or select..."
                                            />

                                        </div>
                                    </div>
                                </div>
                            )}

                        </div>
                    </div>
                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" className="btn_color me-auto" onClick={() => handleLoadAccessdata("")}>Next</Button>
                    <Button variant="secondary" className="btn btn-white" onClick={() => setshowdataaccessadd(false)}>Close</Button>
                </Modal.Footer>
            </Modal>


            {/* dataaccess next  Modal  */}
            <Modal size="xl" show={showdataaccessnext} onHide={() => setshowdataaccessnext(false)}>

                <Modal.Header closeButton style={{ marginLeft: "75%" }} >

                    <Form.Control
                        type="text"
                        placeholder="Search..."
                        value={searchNextempData}
                        onChange={(e) => setsearchNextempData(e.target.value)}
                        style={{ width: "200px" }}
                    />

                </Modal.Header>
                <Modal.Body>
                    <DataTable
                        columns={datacolumns}
                        data={filteredEmpTable}
                        pagination
                        highlightOnHover
                        striped
                        selectableRows
                        selectableRowsHighlight
                        selectableRowsVisibleOnly={false}
                        paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                        selectableRowSelected={isRowSelected} // ✅ to show initial selection
                        onSelectedRowsChange={handledatalistSelectedRowsChange} // ✅ for checkbox events
                        paginationComponentOptions={{
                            rowsPerPageText: 'Rows per page:',
                            rangeSeparatorText: 'of',
                            selectAllRowsItem: true,
                            selectAllRowsItemText: 'All'
                        }}
                    />


                </Modal.Body>
                <Modal.Footer className="d-flex justify-content-between">
                    {/* Left-aligned Previous button */}
                    <Button variant="secondary" className="btn_color" onClick={() => handlePrevClick()}>
                        Previous
                    </Button>

                    {/* Right-aligned Cancel and Ok buttons */}
                    <div>
                        <Button variant="secondary" className="btn_color me-2" onClick={() => { clearAll(); setshowdataaccessnext(false) }}>
                            Cancel
                        </Button>
                        <Button variant="secondary" className="btn_color" onClick={() => handleSaveOUMap()}>
                            Save
                        </Button>
                    </div>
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


export default DataAccessRights;
