import React, { useState, useRef, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Rolesandpermission.css";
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

const LeaveCode = () => {
   const [leaveCodetable, setleaveCodetable] = useState([]);
   const { globalValue, setGlobalValue } = useGlobal();
   const [mode, setmode] = useState("Save");

   const [showleavetypeadd, setshowleavetypeadd] = useState(false);
   const [leaveName, setleaveName] = useState("");
   const [leaveID, setleaveID] = useState("");
   const [leaveCode, setleaveCode] = useState("");

   const [leavetypeedit, setleavetypeedit] = useState(false);
   const [leavetypedelete, setleavetypedelete] = useState(false);

   const [leaveruleadd, setleaveruleadd] = useState(false);
   const [leaveruleedit, setleaveruleedit] = useState(false);
   const [leaveruledelete, setleaveruledelete] = useState(false);
   const [leaverulecreate, setleaverulecreate] = useState(false);
   const [leaverulemap, setleaverulemap] = useState(false);

   useEffect(() => {
      FetchleaveCode();

   }, []);

   const FetchleaveCode = async () => {
      setleaveCodetable([]);
      try {
         const lvid = '0';
         const actionUser = globalValue;
         const response = await fetch(`${config.apiBaseUrl}${config.endpoints.LoadLeaveCode}/${lvid}/${actionUser}`);

         if (response.ok) {
            const data = await response.json();
           // console.log("codes", data);
            setleaveCodetable(data);

         } else {
            setleaveCodetable([]);
         }
      } catch (error) {
         console.error("Error:", error);
         toast.error("An error occurred while fetching data.");
      }
   };

   const columns = [
      { name: "Leave Type", selector: (row) => row.LEAVE_CODE, sortable: true },
      { name: "Leave Name", selector: (row) => row.LEAVE_NAME, sortable: true, wrap: "true" },
      {
         name: "Edit",
         cell: (row) => (
            <button
               className="btn btn-outline-secondary"
               style={{ border: "none", background: "transparent" }}
               onClick={() => handleViewEdit(row, "Edit")}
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
         cell: (row) => (
            <button
               className="btn btn-outline-secondary"
               style={{ border: "none", background: "transparent" }}
               onClick={() => {
                  const confirmDelete = window.confirm("Do you want to delete the record..?");
                  if (confirmDelete) {
                     DeleteLeaveCode(row.PK_LEAVE_CODEID);
                  }
               }}
            >
               <i
                  className="fa fa-trash"
                  aria-hidden="true"
                  style={{ fontSize: "12px", color: "#676a6c" }}
               ></i>
            </button>
         ),
         ignoreRowClick: true,
         allowOverflow: true,
         button: true,
      }
   ];

   const handleAddSave = async () => {

      try {
         setLeaveTypeError("");

         // If mode is "Save", validate leaveCode
         if (mode === "Save" && leaveCode.trim() === "") {
            setLeaveTypeError("Please enter the Leave Type.");
            return; // Prevent form submission
         }

         const requestData = {
            LEAVECODEID: "",
            LEAVE_CODE: leaveCode,
            LEAVE_NAME: leaveName,
            LEAVE_TYPE: "",
            ACTIONUSER: globalValue

         };
         const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertLeaveTypeCode}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestData)
         });


         if (response.ok) {
            const results = await response.json();
            toast.success("Leave code Inserted successfully");
            setshowleavetypeadd(false);
            FetchleaveCode();
            setleaveCode("");
            setleaveName("");
            setleaveID("");
            setmode("Save");
         }

      } catch (error) {

         toast.error("An error occurred while submitting the request.");
      }
   }
   const handleViewEdit = async (row, text) => {
      setshowleavetypeadd(true);
      setleaveName(row.LEAVE_NAME);
      setmode(text);
      setleaveID(row.PK_LEAVE_CODEID);
   }
   const handleEditSave = async () => {

      try {
         const requestData = {
            LEAVECODEID: leaveID,
            LEAVE_CODE: leaveCode,
            LEAVE_NAME: leaveName,
            LEAVE_TYPE: "",
            ACTIONUSER: globalValue

         };
        // console.log("updtae", requestData);
         const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateLeaveTypeCode}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestData)
         });


         if (response.ok) {
            const results = await response.json();
            toast.success("Leave Name Updated successfully");
            setshowleavetypeadd(false);
            FetchleaveCode();
            setleaveCode("");
            setleaveName("");
            setleaveID("");
            setmode("Save");
         }

      } catch (error) {

         toast.error("An error occurred while submitting the request.");
      }
   }

   const DeleteLeaveCode = async (lvcid) => {
      //setleaveCodetable([]);
      try {
         const lvid = lvcid;
         const actionUser = globalValue;
         const response = await fetch(`${config.apiBaseUrl}${config.endpoints.DeleteLeaveTypeCode}/${lvid}/${actionUser}`);

         if (response.ok) {
            const data = await response.json();
            toast.success("Leave code Deleted successfully");
            FetchleaveCode();

         } else {
            FetchleaveCode();
         }
      } catch (error) {
         console.error("Error:", error);
         toast.error("An error occurred while fetching data.");
      }
   };
   const [leaveTypeError, setLeaveTypeError] = useState("");

   return (
      <>


         <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="text-muted">
               <span style={{ fontSize: '16px' }}>Note:</span>  Please do not use reserved codes (A, NA, P, HO, WO, HL, HD, OD, RD, WOU, LOP, FD, UFD)
            </div>
            <div className="d-flex align-items-center">
               <input
                  type="text"
                  className="form-control me-2"
                  placeholder="Search..."
                  style={{ width: '200px' }}
               />
               <a
                  href="#"
                  className="text-danger"
                  onClick={() => setshowleavetypeadd(true)}
               >
                  Add
               </a>
            </div>
         </div>
         <DataTable
            columns={columns}
            data={leaveCodetable}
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


         {/*Leave Type Add add Modal  */}
         <Modal size="sm" show={showleavetypeadd} onHide={() => setshowleavetypeadd(false)}>
            <Modal.Header closeButton>
               <Modal.Title> Add</Modal.Title>
            </Modal.Header>
            <Modal.Body>
               <form>
                  <div class="col-sm-12">
                     {mode === "Save" && (
                        <div class="row mb-3">
                           <label class="col-sm-5 col-form-label text-end">Leave Type :</label>
                           <div class="col-sm-7">
                              <input
                                 type="text"
                                 className="form-control"
                                 value={leaveCode}
                                 onChange={(e) => setleaveCode(e.target.value)}

                              />
                              {leaveTypeError && (
                                 <small style={{ color: "red" }}>{leaveTypeError}</small>
                              )}
                           </div>
                        </div>
                     )}
                     <div class="row mb-3">
                        <label class="col-sm-5 col-form-label text-end">Leave Name :</label>
                        <div class="col-sm-7">
                           <input
                              type="text"
                              className="form-control"
                              value={leaveName}
                              onChange={(e) => setleaveName(e.target.value)}
                           />
                        </div>
                     </div>
                  </div>
               </form>
            </Modal.Body>
            <Modal.Footer>
               <Button variant="secondary" className="btn_color" onClick={() => setshowleavetypeadd(false)}>Cancel</Button>

               {mode === "Save" ? (
                  <Button variant="secondary" className="btn_color" onClick={() => handleAddSave()}>
                     Save
                  </Button>
               ) : (
                  <Button variant="secondary" className="btn_color" onClick={() => handleEditSave()}>
                     Update
                  </Button>
               )}
            </Modal.Footer>
         </Modal>
         {/*Leave Type Edit add Modal  */}
         <Modal size="sm" show={leavetypeedit} onHide={() =>
            setleavetypeedit(false)}>
            <Modal.Header closeButton>
               <Modal.Title> Edit</Modal.Title>
            </Modal.Header>
            <Modal.Body>
               <form>
                  <div class="col-sm-12">

                     <div class="row mb-3">
                        <label class="col-sm-5 col-form-label text-end">Leave Name :</label>
                        <div class="col-sm-7">
                           <input class="form-control" type="text" />
                        </div>
                     </div>
                  </div>
               </form>
            </Modal.Body>
            <Modal.Footer>
               <Button variant="secondary" className="btn_color" onClick={() => setleavetypeedit(false)}>Cancel</Button>
               <Button variant="secondary" className="btn_color">Save</Button>
            </Modal.Footer>
         </Modal>

         {/*Leave Type Delete add Modal  */}
         <Modal size="sm" show={leavetypedelete} onHide={() =>
            setleavetypedelete(false)}>
            <Modal.Header closeButton>
               <Modal.Title> Message</Modal.Title>
            </Modal.Header>
            <Modal.Body>
               <div className="col-sm-12">
                  <div class="bootbox-body">This record will be deleted. Are you sure?</div>
               </div>
            </Modal.Body>
            <Modal.Footer>
               <Button variant="secondary" className="btn_color" onClick={() => setleavetypedelete(false)}>Cancel</Button>
               <Button variant="secondary" className="btn_color">Save</Button>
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
export default LeaveCode;