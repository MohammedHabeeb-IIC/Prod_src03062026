import React, { useEffect, useState, memo } from "react";
import Modal from "react-bootstrap/Modal";
import { Form, Button } from "react-bootstrap";
import DataTable from "react-data-table-component";
import { ToastContainer, toast } from "react-toastify";
import { useGlobal } from "./GlobalContext";
import axios from "axios";
import config from "./config";

const CreateHoliday = ({
  showHolidayCreateModal,
  handleClickCloseCreateModel,
  createHolidaysList,
  selectedRow,
  fechCreateHolidayData,
}) => {
  const initialValue = {
    HOLIDAY_ID: "",
    holidayName: "",
    holidayDate: "",
    nationalHoliday: "",
    restrictedHoliday: "",
  };
  const { globalValue, setGlobalValue } = useGlobal();

  const [addHolidayModal, setAddHolidayModal] = useState({
    modelShow: false,
    value: "",
  });
  const [selectedRowData, setSelectedRowData] = useState([]);
  const [formData, setFormData] = useState(initialValue);
  const [holidayID, setHolidayID] = useState("");
  const [showHolidayDelete, setShowHolidayDelete] = useState(false);
  const [holidayData, setHolidayData] = useState([]);
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    if (selectedRow) {
      console.log(selectedRow);
      fetchCreateHolidayChecked(selectedRow.CALENDARID);
    }
  }, [selectedRow]);

  const createHolidayListColumns = [
    {
      name: "Name",
      selector: (row) => row.HOLIDAY_NAME,
      sortable: true,
      wrap: true,
    },
    {
      name: "Date",
      selector: (row) => row.HOLIDAY_DATE,
      sortable: true,
      wrap: true,
    },
    {
      name: "National Holiday",
      selector: (row) => row.IS_NATIONAL_HOLIDAY,
      sortable: true,
      wrap: true,
    },
    {
      name: "Restricted Holiday",
      selector: (row) => row.IS_RESTRICTED_HOLIDAY,
      sortable: true,
      wrap: true,
    },
    {
      name: "Edit",
      cell: (row) => (
        <button
          type="button"
          style={{ border: "none", background: "transparent" }}
          onClick={() => handleHolidayAddEdit(row, "Edit")}
        >
          <i
            className="fa fa-pencil"
            style={{ fontSize: "14px", color: "#f55867" }}
          />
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
          onClick={() => handleCreateHolidayDelete(row)}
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

  const handleHolidayAddEdit = (row, value) => {
    setAddHolidayModal({
      modelShow: true,
      value: value,
    });

    if (row) {
      const [day, month, year] = row.HOLIDAY_DATE.split("-");
      const date = new Date(`${year}-${month}-${day}`);
      const dateFormat = date.toISOString().split("T")[0];

      console.log(row);
      const values = {
        ...row,
        holidayName: row.HOLIDAY_NAME,
        holidayDate: dateFormat,
        nationalHoliday: row.IS_NATIONAL_HOLIDAY === "Yes" ? "on" : "",
        restrictedHoliday: row.IS_RESTRICTED_HOLIDAY === "Yes" ? "on" : "",
      };
      setFormData(values);
    } else {
      setFormData(initialValue);
    }
  };

  const handleCloseAddEditModel = () => {
    setAddHolidayModal((prev) => ({
      ...prev,
      modelShow: false,
    }));
  };

  // Handle row selection/unselection
  const handleRowSelect = ({ selectedRows }) => {
    // Map the selected rows to an array of holiday IDs
    const holidayIds = selectedRows.map((holiday) => holiday.HOLIDAY_ID);
    console.log("holidayIds", holidayIds);
    console.log("selectedRowData", selectedRows);

    // Determine the updated selected row data
    if (holidayIds && holidayIds.length > 0) {
      if (JSON.stringify(holidayIds) !== JSON.stringify(selectedRowData)) {
        setSelectedRowData(holidayIds);
      }
    }
  };

  // This function will be used to determine if a row should be selected or not
  const rowSelectCriteria = (row) => {
    return selectedRowData.includes(row.HOLIDAY_ID); // Check if the row's ID is in the selected list
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "nationalHoliday") {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        restrictedHoliday: "",
      }));
    } else if (name === "restrictedHoliday") {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
        nationalHoliday: "",
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSaveAddEdit = async (e) => {
    e.preventDefault();

    const addPayload = {
      HOLIDAY_ID: formData.HOLIDAY_ID,
      HOLIDAY_NAME: formData.holidayName,
      HOLIDAY_DATE: formData.holidayDate,
      HOLIDAY_YEAR: formData.holidayDate.split("-")[0],
      IS_NATIONAL_HOLIDAY: formData.nationalHoliday === "on" ? "1" : "0",
      ACTIONUSER: globalValue,
      IS_RESTRICTED_HOLIDAY: formData.restrictedHoliday === "on" ? "1" : "0",
      actiontype: formData.HOLIDAY_ID ? "Update" : "Save", //Save or Update
    };
    console.log("Payload", addPayload);
    try {
      const url = `${config.apiBaseUrl}${config.endpoints.InsertUpdateHolidayName}`;
      const response = await axios.post(url, { ...addPayload });
      const results = response.data;
      handleCloseAddEditModel();
      fechCreateHolidayData();
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred while saving.");
    }
  };

  const handleClickSaveHolidays = async () => {
    console.log("holidayIds", selectedRowData);
    console.log(selectedRow);

    // const holidayIds = selectedRowData.map(holiday => holiday.HOLIDAY_ID).join(',');
    const holidayIds = selectedRowData.toString();
    console.log("Stringfied holidayIds", holidayIds);

    const savePayload = {
      CALENDARID: selectedRow.CALENDARID,
      HOLIDAY_IDList: holidayIds,
      ACTIONUSER: globalValue,
    };

    console.log("SavePayload", savePayload);

    try {
      const url = `${config.apiBaseUrl}${config.endpoints.InsertHOLIDAYCALENDARMAP}`;
      const response = await axios.post(url, { ...savePayload });
      const results = response.data;
      handleClickCloseCreateModel();
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred while saving.");
    }
  };

  const handleCreateHolidayDelete = (row) => {
    setHolidayID("");
    setShowHolidayDelete(true);
    setHolidayID(row.HOLIDAY_ID);
    console.log("ID", holidayID);
  };

  const handleHolidayDelete = async () => {
    try {
      const calid = parseInt(holidayID) || 0;
      const actionuser = globalValue;

      const response = await fetch(
        `${config.apiBaseUrl}${config.endpoints.DeleteHolidayList}/${calid}/${actionuser}`
      );

      if (response.ok) {
        const data = await response.json();

        setHolidayID("");
        setShowHolidayDelete(false);
        fechCreateHolidayData();
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred while fetching data.");
      return;
    }
  };

  const handleSearch = (e) => {
    setSearchText(e.target.value);
    const filtered = createHolidaysList.filter((item) =>
      Object.values(item).some((value) =>
        String(value).toLowerCase().includes(e.target.value.toLowerCase())
      )
    );
    setHolidayData(filtered);
  };
  const holidaysList = searchText ? holidayData : createHolidaysList;

  const fetchCreateHolidayChecked = async (calenderId) => {
    setSelectedRowData([]);

    try {
      const actionuser = globalValue; 
      const resp = await fetch(
        `${config.apiBaseUrl}${config.endpoints.GetHOLIDAYCALENDARMAP}/${calenderId}/${actionuser}`
      );

      if (resp.ok) {
        const data = await resp.json();
        console.log("Checked", data);
        const list = data.map((item) => {
          return item.FK_HOLIDAY_ID;
        });
        const arrayOfIds = data.map((item) => String(item.FK_HOLIDAY_ID));
        console.log(" Holiday List", list);

        // setExistingHolidayIds(list);
        setSelectedRowData(list);
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred while fetching data.");
      return [];
    }
  };

  return (
    <>
      <Modal
        size="xl"
        show={showHolidayCreateModal}
        onHide={() => handleClickCloseCreateModel()}
      >
        <Modal.Header closeButton>
          <h4
            className="text-primary mb-2 text_color"
            style={{ textDecoration: "underline", color: "red" }}
          >
            Holiday
          </h4>
        </Modal.Header>

        <Modal.Body>
          <div className="container form-container ">
            <div class="row">
              <div class="col-md-6 col-sm-12">
                <h5 className="text-center">Search</h5>
              </div>
              <div class="col-md-3 offset-2 col-sm-12">
                <h5 className="text-center">Actions</h5>
              </div>
            </div>
            <div class="row mt-3">
              <div
                class="col-md-8 col-sm-12"
                style={{ borderRightStyle: "groove" }}
              >
                <div class="row g-3">
                  <div className="col-sm-3">
                    <label
                      style={{
                        float: "right",
                        position: "relative",
                        top: "4px",
                      }}
                    >
                      Calender name
                    </label>
                  </div>

                  <div class="col-sm-3">
                    <Form.Control
                      type="text"
                      value={selectedRow?.CALENDAR_NAME}
                      style={{ width: "250px" }}
                      readOnly
                    />
                  </div>
                  <div class="col-sm-3">
                    <label
                      style={{
                        float: "right",
                        position: "relative",
                        top: "4px",
                      }}
                    >
                      Year
                    </label>
                  </div>
                  <div class="col-sm-3">
                    <Form.Control
                      type="text"
                      placeholder="Year"
                      value={selectedRow?.CALENDARYEAR}
                      style={{ width: "100px" }}
                      readOnly
                    />
                  </div>
                </div>
              </div>

              <div class="col-md-4 col-sm-12 d-flex">
                <div style={{ marginLeft: "20px" }}>
                  <Button
                    variant="secondary"
                    onClick={() => handleClickCloseCreateModel()}
                  >
                    Close
                  </Button>
                </div>
                <div style={{ marginLeft: "5px" }}>
                  <Button
                    variant="primary"
                    className="btn_color"
                    onClick={() => {
                      handleClickSaveHolidays();
                    }}
                  >
                    Save
                  </Button>
                </div>
                <div style={{ marginLeft: "5px" }}>
                  <Button
                    variant="primary"
                    className="btn_color"
                    onClick={() => handleHolidayAddEdit(null, "Add")}
                  >
                    {" "}
                    Add
                  </Button>
                </div>
              </div>
            </div>
          </div>
          <div className="container form-container mt-3">
            <div
              className="d-flex mb-2"
              style={{ float: "right", marginRight: "2rem" }}
            >
              <Form.Control
                type="text"
                placeholder="Search..."
                value={searchText}
                onChange={(e) => handleSearch(e)}
                style={{ width: "200px" }}
              />
            </div>

            <DataTable
              columns={createHolidayListColumns}
              data={holidaysList}
              pagination
              highlightOnHover
              striped
              selectableRows
              selectableRowsHighlight
              selectableRowsVisibleOnly={false}
              paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
              selectableRowSelected={rowSelectCriteria}
              onSelectedRowsChange={handleRowSelect}
              paginationComponentOptions={{
                rowsPerPageText: "Rows per page:",
                rangeSeparatorText: "of",
                selectAllRowsItem: true,
                selectAllRowsItemText: "All",
              }}
            />
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => handleClickCloseCreateModel()}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            className="btn_color"
            onClick={() => {
              handleClickSaveHolidays();
            }}
          >
            Save
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={addHolidayModal.modelShow}
        onHide={() => handleCloseAddEditModel()}
      >
        <Modal.Header closeButton>
          <Modal.Title>{addHolidayModal?.value}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form>
            <div className="col-lg-10 d-flex align-items-center">
              <label
                className="form-label me-2 mb-0"
                style={{ width: "190px", fontWeight: "bold" }}
              >
                Name
              </label>
              <input
                className="form-control mandatory"
                type="text"
                name="holidayName"
                value={formData.holidayName}
                onChange={handleChange}
              />
            </div>
            <hr />

            <div className="col-lg-10 d-flex align-items-center">
              <label
                className="form-label me-2 mb-0"
                style={{ width: "190px", fontWeight: "bold" }}
              >
                Date
              </label>
              <input
                className="form-control"
                type="date"
                name="holidayDate"
                value={formData.holidayDate}
                onChange={handleChange}
              />
            </div>
            <hr />

            <div className="col-lg-10 d-flex align-items-center">
              <label
                className="form-label me-2 mb-0"
                style={{ width: "125px", fontWeight: "bold" }}
              >
                National Holiday
              </label>
              <input
                type="radio"
                name="nationalHoliday"
                checked={formData.nationalHoliday}
                onChange={handleChange}
              />
            </div>
            <hr />

            <div className="col-lg-10 d-flex align-items-center">
              <label
                className="form-label me-2 mb-0"
                style={{ fontWeight: "bold" }}
              >
                Restricted Holiday
              </label>
              <input
                type="radio"
                name="restrictedHoliday"
                checked={formData.restrictedHoliday}
                onChange={handleChange}
                className="ms-3"
              />
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            className="btn_color"
            onClick={() => handleCloseAddEditModel()}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            className="btn_color"
            type="submit"
            onClick={(e) => handleSaveAddEdit(e)}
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
            onClick={handleHolidayDelete}
          >
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default memo(CreateHoliday);
