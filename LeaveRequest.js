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
import { logData } from "./logdata";
import { useLocation } from 'react-router-dom';

const LeaveApplicationForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [workFlowData, setWorkFlowData] = useState([]);
  // Handle the inputs data
  const [leaveType, setLeaveType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [halfDayValue, setHalfDayValue] = useState(null);
  const [halfDayType, setHalfDayType] = useState('');

  const [selectedText, setSelectedText] = useState('');

 const location = useLocation();
  const handleChange = (event) => {
    const selectedOption = event.target.selectedOptions[0];
    setSelectedText(selectedOption.label);
  };

  const [leaveStatement, setLeaveStatement] = useState("")

  const [sameDay, setSameDay] = useState(false);

  //Handle Focus Data
  const leaveTypeRef = useRef(null);
  const fromDateRef = useRef(null);
  const toDateRef = useRef(null);
  const remarksRef = useRef(null);

  const { globalValue, setGlobalValue } = useGlobal();

  //Validation messages
  const funValidations = () => {
    if (leaveType == "") {

      toast.error('Leave type is required..!');
      leaveTypeRef.current.focus();
      return false;
    }
    else if (startDate == "") {

      toast.warning('Start date is required..!');
      fromDateRef.current.focus();
      return false;
    }
    else if (endDate == "") {

      toast.warning('End date is required..!');
      toDateRef.current.focus();
      return false;
    }
    else if (reason == "") {

      toast.warning('Reason is required..!');
      remarksRef.current.focus();
      return false;
    }
    else if (new Date(startDate) > new Date(endDate)) {

      toast.warning('End date should be greaterthan from date..!');
      toDateRef.current.focus();
      return false;
    } else {
      toast.dismiss(); // Dismisses all active toasts

      return true;
    }
  }

  const handleStartDateChange = (e) => {
    setStartDate(e.target.value);
  };

  const handleEndDateChange = (e) => {
    setEndDate(e.target.value);
  };

  const handleHalfDayType = (halfValue, halftype) => {
    setHalfDayValue(halfValue);
    setHalfDayType(halftype);
  };

  useEffect(() => {
    if (startDate && endDate) {
      updateLeaveStatement();
    }
  }, [startDate, endDate, halfDayType, leaveType]);


  const updateLeaveStatement = () => {
    if (leaveType === "") {
      toast.error("Leave type is required..!");
      return;
    }

    if (!startDate || !endDate) return;

    const d1 = new Date(startDate);
    const d2 = new Date(endDate);

    if (d1 > d2) {
      toast.error("End date should be greater than start date..!");
      setEndDate("");
      toDateRef.current?.focus();
      return;
    }

    setSameDay(d1.getTime() === d2.getTime());

    const diffInMs = Math.abs(d2 - d1);
    let diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));
    let adjustedDays = diffInDays + 1;

    if (halfDayType === "S" || halfDayType === "F") {
      adjustedDays -= 0.5;
    }

    setLeaveStatement(`You're applying ${selectedText} for ${adjustedDays} day(s)`);
  };

  const formatDate = (inputDate) => {
    if (!inputDate || !inputDate.includes('/')) return inputDate;

    const [day, month, year] = inputDate.split('/');
    return `${year}-${month}-${day}`;
  };

  const funSaveChildData = async () => {

    const startTime = Date.now();
        const strdate = new Date(startTime);
        strdate.setHours(strdate.getHours() + 5);  // Add 5 hours
        strdate.setMinutes(strdate.getMinutes() + 30);  // Add 30 minutes
        const startdate = strdate.toISOString().slice(0, 19).replace('T', ' ');        
       let logactionstatus="";let logremarks="";

    try {
      const d1 = new Date(startDate);
      const d2 = new Date(endDate);
      const diffInMs = Math.abs(d2 - d1);
      const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));
      const employeeID = globalValue;

      const dat = {
        EmpCode: employeeID,
        LeaveID: Number(leaveType),
        FromDate: formatDate(startDate),
        ToDate: formatDate(endDate),
        FromTime: "",
        ToTime: "",
        IsHalfDay: halfDayType !== "" ? true : false,
        HalfDayType: halfDayType,
        LeaveNoOfDays: (diffInDays + 1) - (halfDayType === "S" || halfDayType === "F" ? 0.5 : 0),
        Reason: reason,
        Document: "",
        ActionUser: employeeID,
        RequestMode: "W",
        RequestSource: "E"
      };

      //console.log("Sending payload:", dat);

      const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SaveLeaveRequest}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dat),
      });

      const data = await response.json();
      if (response.ok) {
        const mData = data[0].RESULT.split(":");
        if (mData[1] === "11") { toast.success(mData[0]); navigate("/LeaveAll"); }
        else { toast.warn(mData[0]); }
        logremarks="Request Raised Successfully";
               logactionstatus="Success";
      }
      else {
        toast.error("Error canceling the leave");
        logremarks="Error canceling the leave";
               logactionstatus="Failed";
      }
    } catch (error) {
      console.error("Submission error:", error);
      logremarks="Execption,Failed to Submission";
            logactionstatus="Failed";
    }

    //logs tracking start
            const pageUrl = location.pathname;
            const pageName = pageUrl.split('/').pop() || 'Home';
            console.log('Page Name:', pageName);
            console.log('Page URL:', pageUrl);
    
           const endTime = Date.now();
            const endate = new Date(endTime);
             endate.setHours(endate.getHours() + 5);  // Add 5 hours
            endate.setMinutes(endate.getMinutes() + 30);  // Add 30 minutes
            const enddate = endate.toISOString().slice(0, 19).replace('T', ' ');
    
            const timeTaken = enddate - startdate;
            const requestData = {
                page_name: pageName,
                page_url: pageUrl,
                sys_name:window.location.host,
                action_method: "SaveLeaveRequest",
                action_status: logactionstatus,
                action_start: startdate,
                action_end: enddate,
                remarks:logremarks,
                created_by: globalValue,
            };
    
            console.log(requestData);
            logData(requestData);
        //logs tracking end
  };

  // Submit button click event
  const handleSubmit = (e) => {    
    e.preventDefault();
    setIsSubmitting(true);
    if (funValidations()) {

      funSaveChildData();

    };
    setIsSubmitting(false);

  }

  const navigate = useNavigate();

  const handleClose = () => {
    navigate("/LeavesAll"); // Redirect to the NewComponent
  };

  const [options, setOptions] = useState([]);
  const [items, setItems] = useState([]);

  const empID = globalValue;

  // Function to add a new item to the array
  const addItem = (newItem) => {
    // Update the state with a new array containing existing items and the new item
    setItems((prevItems) => [...prevItems, newItem]);
  };

  // Example usage
  const handleAddItem = (itemData) => {
    const newItem = { name: itemData };

    if (newItem && !items.includes(newItem)) {
      // Update the state with a new array including the new item
      addItem(newItem);
    }

  };



  useEffect(() => {
    // Replace with your API endpoint
    const fetchData = async () => {
      const ecode = globalValue;
      const levid = '0';
      const ACTIONUSER = globalValue;
      try {
        const response = await fetch(`${config.apiBaseUrl}${config.endpoints.LEAVESCODEFOREMPLOYEE}/${ecode}/${levid}/${ACTIONUSER}`);
        const data = await response.json();
        setOptions(data); // Store the fetched data in state
      } catch (error) {
        console.error('Error fetching data:', error);
      }
      try {
        const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getempapprovalflowunique}/${empID}`);
        const data = await response.json();
        const uniqueData = data.filter((item, index, self) =>
          index === self.findIndex((t) => (
            t.id === item.id // Replace 'id' with a unique property if different
          ))
        );


        handleAddItem(uniqueData[0].empname);
        handleAddItem(uniqueData[0].mngr);
        handleAddItem(uniqueData[0].fnmngr);
        handleAddItem(uniqueData[0].hrcno);

        //console.log("Flow: ", uniqueData)

      } catch (error) {
        console.error('Error fetching data:', error);
      }

    };

    fetchData();
  }, []);

  useEffect(() => {
    // Replace with your API endpoint
    const fetchWorkFlowData = async () => {
      setWorkFlowData([]);

      const requestData = {
        flowid: 1,
        empcode: globalValue,

      };

      //console.log("requestData", requestData);

      try {
        const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetFlowForEmployee}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestData)
        });

        const results = await response.json();
        //Last row Update with HRTEAM
        if (
          results.length > 0 &&
          results[results.length - 1].IsFlowMissing === " Manikyamba Devarakonda"
        ) {
          results[results.length - 1] = {
            ...results[results.length - 1],
            IsFlowMissing: "HRTEAM"
          };
        }
        //Last-1 row Update with HRTEAM
        if (
          results.length > 0 &&
          results[results.length - 2].IsFlowMissing === " Manikyamba Devarakonda"
        ) {
          results[results.length - 2] = {
            ...results[results.length - 2],
            IsFlowMissing: "HRTEAM"
          };
        }

        //console.log("API Results", results);

        if (response.ok) {
          setWorkFlowData(results);
        } else {
          toast.error(`No work flow details`);
        }

      } catch (error) {
        console.error("Error:", error);
        toast.error("An error occurred while submitting the request.");
      }

    };

    fetchWorkFlowData();
  }, []);


  return (
    <div className="container form-container topbar_margin">
      <div className="form-container">
        <h4 className="text-primary mb-2 text_color" style={{ textDecoration: "underline", color: "red" }} >Leave Application Form </h4>
        {/* Timeline */}
        <div className="row">
          {/* <div className="col-sm-8 timeline_flow_margin">
     
      <div className="timeline">
        {workFlowData.map((item, index) => (
                            item.IsFlowMissing && item.IsFlowMissing.trim() !== "" && (
                                <div className="timeline-step completed" key={index}>
                                    <div className="circle"></div>
                                    <div className="label">{item.IsFlowMissing}</div>
                                </div>
                            )
                        ))}
      </div>
         </div> */}

          <div className="timeline d-flex">
            {workFlowData.map((item, index) => (
              <div key={index} className="timeline-step text-center">
                <div className="timeline-dot"></div>
                <p>
                  {item.IsFlowMissing}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <br></br><br></br>
      {/* Form */}
      <form>
        <div className="row">
          <div className="col-sm-6">
            <div className="row mb-3">
              <label htmlFor="leaveType" className="col-sm-3 col-form-label" style={{ textAlign: 'right' }}>
                Leave Type :
              </label>
              <div className="col-sm-8">
                <select
                  ref={leaveTypeRef}
                  className="form-select mandatory"
                  id="leaveType"
                  value={leaveType}
                  onChange={(e) => {
                    setLeaveType(e.target.value);
                    setSelectedText(e.target.options[e.target.selectedIndex].text);
                  }}
                >
                  <option value="" disabled>Select Leave Type</option>
                  {options.map((option) => (
                    <option key={option.PK_LEAVE_CODEID} value={option.PK_LEAVE_CODEID}>
                      {option.LEAVE_NAME}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="col-sm-6">
            <div className="row mb-3">
              <label htmlFor="startDate" className="col-sm-2 col-form-label" style={{ textAlign: 'left' }}>
                Dates :
              </label>
              <div className="col-sm-8">
                <div className="row">
                  <div className="col-sm-6">
                    <input
                      type="date"
                      ref={fromDateRef}
                      className="form-control mandatory"
                      id="startDate"
                      value={startDate}
                      onChange={handleStartDateChange}
                    />
                  </div>
                  <div className="col-sm-6">
                    <input
                      type="date"
                      ref={toDateRef}
                      className="form-control mandatory"
                      id="endDate"
                      value={endDate}
                      onChange={handleEndDateChange}

                    />
                  </div>
                </div>
              </div>

              {leaveStatement && (
                <div className="d-flex justify-content-center mt-2">
                  <ul className="nav nav-pills" role="tablist">
                    <li className="nav-item">
                      <a
                        style={{ color: '#e85151' }}
                        href="#"
                        className={`nav-link ${halfDayValue === 0 ? 'active' : ''}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleHalfDayType(0, 'F');
                        }}
                      >
                        1st Half
                      </a>
                    </li>
                    <li className="nav-item">
                      <a
                        style={{ color: '#e85151' }}
                        href="#"
                        className={`nav-link ${halfDayValue === 1 ? 'active' : ''}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleHalfDayType(1, 'S');
                        }}
                      >
                        2nd Half
                      </a>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-sm-12">
            <div className="row" style={{ marginLeft: '40px' }}>
              <label htmlFor="reason" className="col-sm-1 col-form-label text-end">
                Reason :
              </label>
              <div className="col-sm-10">
                <textarea
                  className="form-control mandatory"
                  ref={remarksRef}
                  id="reason"
                  rows="2"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter the reason for your leave"
                />

                <label className="form-label">{leaveStatement}</label>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <button
            type="button"
            className="btn btn-secondary btn_color"
            onClick={() => {
              setLeaveType('');
              setStartDate('');
              setEndDate('');
              setReason('');
              handleClose();
            }}
          >
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary mx-2 on btn_color"            
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </div>
      </form>


      <ToastContainer />

      <div class="footer_height">
        <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
          &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
        </footer>
      </div>
    </div >
  );
};


export default LeaveApplicationForm;
