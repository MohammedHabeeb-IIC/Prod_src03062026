import React, { useState, useCallback, useEffect } from "react";
import DataTable from "react-data-table-component";
import { useGlobal } from "./GlobalContext";
import "./style.css";
import "./Footer.css";
import "./Timeline.css";
import config from "./config";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "bootstrap/dist/css/bootstrap.min.css";
import {
  Button,
  Modal,
} from "react-bootstrap";
import CreateHoliday from "./CreateHoliday";
import MapHoliday from "./MapHoliday";
import ImportRestricted from "./ImportRestricted";

const Holiday = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const { globalValue, setGlobalValue } = useGlobal();
  const [holidayCalendarlst, setHolidayCalendarlst] = useState([]);
  const [showHolidaySearch, setShowHolidaySearch] = useState(false);
  const [holidaySearchText, setHolidaySearchText] = useState("");
  const [showHolidayAdd, setShowHolidayAdd] = useState(false);
  const [showHolidayDelete, setShowHolidayDelete] = useState(false);
  const [holidayName, setHolidayName] = useState("");
  const [maxRestHoliday, setMaxRestHoliday] = useState("");
  const [holidayYear, setHolidayYear] = useState("");
  const [holidayID, setHolidayID] = useState("");
  const [modalTitle, setModalTitle] = useState("");
  const [actionType, setActionType] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [showHolidayCreateModal, setShowHolidayCreateModal] = useState(false);
  const [showMapHolidayModal, setShowMapHolidayModal] = useState(false);
  const [showHolidayImportModal, setShowHolidayImportModal] = useState(false);

  const [createHolidays, setCreateHolidays] = useState([]);
  const [selectedRow, setSelectedRow] = useState("");
  const [mapData, setMapData] = useState();
  const [importData, setImportData] = useState();

  useEffect(() => {
    GetHolidayCalendarData();
  }, [refreshKey]);

  const holidayCalendarCol = [
    {
      name: "Name",
      selector: (row) => row.CALENDAR_NAME,
      sortable: true,
      wrap: true,
    },
    {
      name: "Max. Restricted Holiday in a Year",
      selector: (row) => row.MAX_RH_COUNT,
      sortable: true,
      wrap: true,
    },
    {
      name: "Organization",
      cell: (row) => (
        <button
          className="btn btn-outline-secondary"
          style={{ border: "none", background: "transparent" }}
          onClick={() => handleMapClick(row)}
        >
          <i aria-hidden="true" style={{ fontSize: "14px", color: "#f55867" }}>
            Map
          </i>
        </button>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },
    {
      name: "Map Holiday",
      cell: (row) => (
        <button
          className="btn btn-outline-secondary"
          style={{ border: "none", background: "transparent" }}
          onClick={() => handleCreateClick(row)}
        >
          <i aria-hidden="true" style={{ fontSize: "14px", color: "#f55867" }}>
            Create
          </i>
        </button>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },

    {
      name: "Edit",
      cell: (row) => (
        <button
          type="button"
          style={{ border: "none", background: "transparent" }}
          onClick={() => handleHolidayEdit(row)}
        >
          <i
            className="fa fa-pencil"
            style={{ fontSize: "14px", color: "#f55867" }}
          ></i>
        </button>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      left: true,
    },
    {
      name: "Delete",
      cell: (row) => (
        <button
          type="button"
          style={{ border: "none", background: "transparent" }}
          onClick={() => handleHolidayDelete(row)}
        >
          <i
            className="fa fa-trash"
            style={{ fontSize: "14px", color: "#f55867" }}
          ></i>
        </button>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      left: true,
    },
  ];

  const GetHolidayCalendarData = async () => {
    setHolidayCalendarlst([]);
    setIsProcessing(true);
    try {
      const calid = 0;
      const actionuser = globalValue;
      const response = await fetch(
        `${config.apiBaseUrl}${config.endpoints.GetHolidayCalendar}/${calid}/${actionuser}`
      );

      if (response.ok) {
        const data = await response.json();
        setHolidayCalendarlst(data);
        setIsProcessing(false);
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred while fetching data.");
      return [];
    }
  };

  const filterHolidayData = holidayCalendarlst.filter((item) => {
    const name = item.CALENDAR_NAME ? item.CALENDAR_NAME.toLowerCase() : "";
    const rhcnt = item.MAX_RH_COUNT ? item.MAX_RH_COUNT.toLowerCase() : "";
    return (
      name.includes(holidaySearchText.toLowerCase()) ||
      rhcnt.includes(holidaySearchText.toLowerCase())
    );
  });

  const handleHolidayAdd = () => {
    setModalTitle("Add");
    setHolidaySearchText("");
    setHolidayName("");
    setMaxRestHoliday("");
    setActionType("");
    setShowHolidayAdd(true);
    setActionType("Save");
  };

  const handleHolidayEdit = (row) => {
    setModalTitle("Edit");
    setHolidaySearchText("");
    setHolidayName("");
    setMaxRestHoliday("");
    setActionType("");
    setActionType("Edit");
    setShowHolidayAdd(true);
    setHolidayID("");
    setHolidayYear("");
    setHolidayName(row.CALENDAR_NAME);
    setMaxRestHoliday(row.MAX_RH_COUNT);
    setHolidayID(row.CALENDARID);
    setHolidayYear(row.CALENDARYEAR);
  };

  const handleHolidayAddEditSave = async () => {
    if (holidayName === "") {
      toast.warn("Please enter Name.");
      return;
    }

    try {
      const currentYear = new Date().getFullYear();

      const calid = parseInt(holidayID) || 0;
      const calname = holidayName;
      const calyear =  currentYear;
      const actionuser = globalValue;
      const maxrhcnt = parseInt(maxRestHoliday) || 0;
      const actiontype = actionType;
      const response = await fetch(
        `${config.apiBaseUrl}${config.endpoints.InsUpdHolidayCalendar}/${calid}/${calname}/${calyear}/${actionuser}/${maxrhcnt}/${actiontype}`
      );

      if (response.ok) {
        const data = await response.json();
        toast.success("Record Saved Successfully");
        setHolidaySearchText("");
        setHolidayName("");
        setMaxRestHoliday("");
        setActionType("");
        setActionType("");
        setShowHolidayAdd(false);
        setRefreshKey((prev) => prev + 1);
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred while fetching data.");
      return;
    }
  };

  const handleHolidayDelete = (row) => {
    setHolidayID("");
    setShowHolidayDelete(true);
    setHolidayID(row.CALENDARID);
  };

  const handleHolidayModalDelete = async () => {
    try {
      const calid = parseInt(holidayID) || 0;
      const actionuser = globalValue;

      const response = await fetch(
        `${config.apiBaseUrl}${config.endpoints.DeleteHolidayCalendar}/${calid}/${actionuser}`
      );

      if (response.ok) {
        const data = await response.json();
        if (data[0].RESULT === "7") {
          toast.warn("Reference exists.");
        }
        if (data[0].RESULT === "3") {
          toast.success("Record Deleted Successfully");
        }
        setHolidayID("");
        setHolidaySearchText("");
        setShowHolidayDelete(false);
        setRefreshKey((prev) => prev + 1);
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred while fetching data.");
      return;
    }
  };

  const handleCreateClick = useCallback(
    (row) => {
      setSelectedRow(row);
      fechCreateHolidayData();
    },
    [selectedRow]
  );

  const handleClickCloseCreateModel = useCallback(() => {
    setSelectedRow([]);
    setShowHolidayCreateModal(false);
  }, [showHolidayCreateModal]);

  const fechCreateHolidayData = async () => {
    try {
      const holid = "0";
      const calid = "0";
      const actionuser = globalValue;
      const resp = await fetch(
        `${config.apiBaseUrl}${config.endpoints.GetHOLIDAYLIST}/${holid}/${calid}/${actionuser}`
      );

      if (resp.ok) {
        const data = await resp.json();
        const filterCreateHolidayData = data.map((item) => {
          const formattedHolidayDate = item.HOLIDAY_DATE.split(" ")[0];
          const isNationalHoliday =
            item.IS_NATIONAL_HOLIDAY === "True" ? "Yes" : "No";
          const isRestrictedHoliday =
            item.IS_RESTRICTED_HOLIDAY === "True" ? "Yes" : "No";

          return {
            ...item,
            HOLIDAY_DATE: formattedHolidayDate,
            IS_NATIONAL_HOLIDAY: isNationalHoliday,
            IS_RESTRICTED_HOLIDAY: isRestrictedHoliday,
          };
        });
        setCreateHolidays(filterCreateHolidayData);
        setShowHolidayCreateModal(true);
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred while fetching data.");
      return [];
    }
  };

  const handleMapClick = async (row) => {
    setMapData([]);

    try {
      setSelectedRow(row);
      const CalenderId = row.CALENDARID;
      const ACTIONUSER = globalValue;
      const response = await fetch(
        `${config.apiBaseUrl}${config.endpoints.GetHOLIDAYCALENDAROUSETTING}/${CalenderId}/${ACTIONUSER}`
      );
      if (response.ok) {
        const data = await response.json();
        setMapData(data);
      } else {
        setMapData([]);
      }

      setShowMapHolidayModal(true);
    } catch (error) {
      toast.error(error);
    }
  };

  const handleClickCloseMapModel = useCallback(() => {
    setShowMapHolidayModal(false);
  }, [setShowMapHolidayModal]);

  const handleYearFromChild = (year) => {
    handleClickImport(year);
  };

  const handleClickImport = async (year) => {
    setIsProcessing(true);
    const reqData = {
      SUBCOMPANYCODE: "",
      DEPARTMENTCODE: "",
      SUBDEPARTMENTCODE: "",
      GRADECODE: "",
      DESIGNATIONCODE: "",
      LEVELCODE: "",
      EMPLOYEECODE: "",
      MONTH: "",
      YEAR: year !== undefined ? year : "2025",
      BRANCHCODE: "",
      SUBBRANCHCODE: "",
      EMPSTATUS: "",
      EMPTYPE: "",
      ACTIONUSER: globalValue,
    };

    try {
      const url = `${config.apiBaseUrl}${config.endpoints.GetUploadEmployeeRestrictedList}`;
      const response = await axios.post(url, reqData, {
        headers: { "Content-Type": "application/json" },
      });

      const results = response.data;
      setImportData(results);
      setShowHolidayImportModal(true);
      setIsProcessing(false);
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred while loading.");
    }
  };

  const handleClickCloseImportModel = useCallback(() => {
    setShowHolidayImportModal(false);
  }, [setShowMapHolidayModal]);

  return (
    <>
      {isProcessing && (
        <div className="page-overlay">
          <div className="processing-box">Processing...</div>
        </div>
      )}

      {/*<div className="form-container_tab_inner">*/}
      <div >
        {/* <div class="row"> */}
        <div className="d-flex justify-content-end align-items-center position-relative mb-3">
          <div className={`search-box ${showHolidaySearch ? "open" : ""}`}>
            <input
              type="text"
              className="form-control"
              placeholder="Search..."
              value={holidaySearchText}
              onChange={(e) => setHolidaySearchText(e.target.value)}
            />
          </div>
          <a
            href="#"
            className="fa fa-search text-danger ms-4"
            onClick={(e) => {
              e.preventDefault();
              setShowHolidaySearch((prev) => !prev);
              setHolidaySearchText("");
            }}
          ></a>
          <a
            href="#"
            class="text-danger ms-3"
            onClick={() => handleClickImport()}
          >
            Import Restricted Holiday Limit
          </a>
          <a href="#" class="text-danger ms-3" onClick={handleHolidayAdd}>
            Add
          </a>
        </div>

        <DataTable
          columns={holidayCalendarCol}
          data={filterHolidayData}
          pagination
          highlightOnHover
          striped
          responsive
          paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
          paginationComponentOptions={{
            rowsPerPageText: "Rows per page:",
            rangeSeparatorText: "of",
            selectAllRowsItem: true,
            selectAllRowsItemText: "All",
          }}
        />

        <Modal show={showHolidayAdd} onHide={() => setShowHolidayAdd(false)}>
          <Modal.Header closeButton>
            <Modal.Title> {modalTitle}</Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ width: "400px" }}>
            <form>
              <div className="col-lg-7 d-flex align-items-center">
                <label
                  htmlFor="holidayName"
                  className="form-label me-2 mb-0"
                  style={{ minWidth: "120px", fontWeight: "bold" }}
                >
                  Name
                </label>
                <input
                  className="form-control mandatory"
                  id="holidayName"
                  type="text"
                  value={holidayName}
                  onChange={(e) => setHolidayName(e.target.value)}
                  style={{ flexGrow: 1, minWidth: "100%" }}
                />
              </div>
              <br />
              <div className="col-lg-7 d-flex align-items-center">
                <label
                  htmlFor="maxRestHoliday"
                  className="form-label me-2 mb-0"
                  style={{ minWidth: "120px", fontWeight: "bold" }}
                >
                  Max. Restricted Holiday in a Year
                </label>
                <input
                  className="form-control"
                  id="maxRestHoliday"
                  type="text"
                  value={maxRestHoliday}
                  onChange={(e) => setMaxRestHoliday(e.target.value)}
                  style={{ flexGrow: 1, minWidth: "100%" }}
                />
              </div>
            </form>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              className="btn_color"
              onClick={() => setShowHolidayAdd(false)}
            >
              Cancel
            </Button>
            <Button
              variant="secondary"
              className="btn_color"
              onClick={handleHolidayAddEditSave}
            >
              Save
            </Button>
          </Modal.Footer>
        </Modal>

        <Modal
          show={showHolidayDelete}
          onHide={() => setShowHolidayDelete(false)}
        >
          <Modal.Header closeButton>
            <Modal.Title> Delete</Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ width: "300px" }}>
            This record will be deleted. Are you sure?
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              className="btn_color"
              onClick={() => setShowHolidayDelete(false)}
            >
              Cancel
            </Button>
            <Button
              variant="secondary"
              className="btn_color"
              onClick={handleHolidayModalDelete}
            >
              Delete
            </Button>
          </Modal.Footer>
        </Modal>

        <CreateHoliday
          showHolidayCreateModal={showHolidayCreateModal}
          handleClickCloseCreateModel={handleClickCloseCreateModel}
          createHolidaysList={createHolidays}
          selectedRow={selectedRow}
          fechCreateHolidayData={fechCreateHolidayData}
        />

        <MapHoliday
          showMapHolidayModal={showMapHolidayModal}
          handleClickCloseMapModel={handleClickCloseMapModel}
          selectedMapRow={selectedRow}
          existingOUData={mapData}
        />

        <ImportRestricted
          showHolidayImportModal={showHolidayImportModal}
          handleClickCloseImportModel={handleClickCloseImportModel}
          importData={importData}
          sendYearToParent={handleYearFromChild}
        />
      </div>
      <ToastContainer />

      <div className="footer_height">
        <footer className="bg-dark footer_bg text-light text-center fixed-bottom">
          &copy; Copyright 2025 by{" "}
          <a
            href="http://www.iictechnologies.com/"
            className="acolor"
            target="_blank"
            rel="noopener noreferrer"
          >
            IIC Technologies.
          </a>{" "}
          All Rights Reserved.
        </footer>
      </div>
    </>
  );
};

export default Holiday;
