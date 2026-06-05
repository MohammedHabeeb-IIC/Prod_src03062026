import React, { useEffect, useState, useRef } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import axios from "axios";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import "./AttendanceCalendar.css";
import {
  Button,
  Overlay,
  Popover,
  Spinner,
} from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";

const AttendanceCalendar = () => {
  const [attendance, setAttendance] = useState({});
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeDate, setActiveDate] = useState(new Date());
  const [showPopover, setShowPopover] = useState(false);
  const [target, setTarget] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const { globalValue } = useGlobal();
  const navigate = useNavigate();
  const calendarRef = useRef(null);
  const [daysoff,setDaysOff]=useState([]);
  const loadData = async (date) => {
    try {
      const month = (date.getMonth() + 1).toString();
      const year = date.getFullYear().toString();
      const empCode = globalValue;

      const response = await axios.get(
        `${config.apiBaseUrl}${config.endpoints.GetAttendanceProcessEmpInOutDetails}/${empCode}`,
        {
          params: {
            MM: month,
            YY: year,
            ATTDATE: "",
          },
        }
      );
      const responsedaysoff = await axios.get(
        `${config.apiBaseUrl}${config.endpoints.GetAttendanceProcessTotalWorkingHours}/${empCode}/${month}/${year}`
    );
    setDaysOff(responsedaysoff.data);
      const mappedData = response.data.reduce((acc, curr) => {
        const [dd, mm, yyyy] = curr.attendanceDate.split("/");
        const formattedDate = `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
        acc[formattedDate] = curr.workSchedule;
        return acc;
      }, {});

      setAttendance(mappedData);
      setIsLoaded(true);
    } catch (error) {
      console.error("Error loading attendance data:", error);
    }
  };

  useEffect(() => {
    loadData(activeDate);
  }, [activeDate]);

  const getTileClass = ({ date }) => {
    if (!isLoaded) return "";

    const dateString = date.toLocaleDateString("en-CA"); // YYYY-MM-DD
    const status = attendance[dateString]?.trim();
    let className = "";

    switch (status) {
      case "OD":
      case "P":
        className = "tile-od";
        break;
      case "CL":
      case "PL":
      case "SL":
      case "EL":
      case "ML":
      case "CO":
      case "LL":
      case "OT":
      case "OC":
      case "HL":
        className = "tile-cl";
        break;
      case "A":
        className = "tile-absent";
        break;
      case "WO":
        className = "tile-wo";
        break;
      case "HO":
        className = "tile-holiday";
        break;
      default:
        className = "";
    }

    return className;
  };

  const renderTileContent = ({ date }) => {
  const dateString = date.toLocaleDateString("en-CA");
  const status = attendance[dateString]?.trim();

  if (!status) return null;

  let content = null;

  switch (status) {
    case "P":
    case "OD":
      content = <div className="circle full-circle" title={status}></div>;
      break;
    case "CL":
    case "PL":
    case "SL":
    case "EL":
    case "ML":
    case "CO":
    case "LL":
    case "OT":
    case "OC":
    case "HL":
      content = <div className="circle half-circle" title={status}></div>;
      break;
    case "A":
      content = <div className="circle full-circle absent" title={status}></div>;
      break;
    case "WO":
    case "HO":
      content = <div className="circle full-circle holiday" title={status}></div>;
      break;
    default:
      content = null;
  }

  return <div className="calendar-tile-content">{content}</div>;
};


  const handleDayClick = (date, event) => {
    setSelectedDate(date);
    setTarget(event.target);
    setShowPopover(true);
  };

  const handleClose = () => setShowPopover(false);



  return (
    <>
    <div class="leave-info text-center pe-3 pt-1">
                                    <h1 id="LeaveCount" class="text-danger m-0">{daysoff?.[0]?.absent}</h1>
                                    <small>days off</small>
                                    <div class="pt-3 d-flex justify-content-center">
                                        <small class="me-2">
                                            Full&nbsp;<span class="legend-circle full-circle"></span>
                                        </small>
                                        <small>
                                            Half&nbsp;<span class="legend-circle half-circle"></span>
                                        </small>
                                    </div>
                                </div>
                                <div class="calendar-wrapper">
    <div ref={calendarRef} >
      {!isLoaded && <Spinner animation="border" size="sm" />}
      <Calendar
  
  tileContent={renderTileContent}
  onClickDay={(value, event) => handleDayClick(value, event)}
  onActiveStartDateChange={({ activeStartDate }) => {
    setIsLoaded(false);
    setActiveDate(activeStartDate);
  }}
/>


      <Overlay
        target={target}
        show={showPopover}
        placement="top"
        container={calendarRef}
        containerPadding={20}
        rootClose
        onHide={handleClose}
      >
        <Popover id="attendance-popover">
          <Popover.Header as="h3">
            <div className="d-flex justify-content-between align-items-center">
              <span>Request</span>
              <button
                onClick={handleClose}
                style={{
                  background: "transparent",
                  border: "none",
                  fontSize: "1rem",
                  fontWeight: "bold",
                  color: "#999",
                  cursor: "pointer",
                  marginLeft: "1rem",
                }}
                aria-label="Close"
              >
                ×
              </button>
            </div>
          </Popover.Header>

          <Popover.Body>
            <div className="d-flex justify-content-between gap-2">
              <Link size="sm" to='/LeaveRequest' style={{ textDecoration: 'none', fontSize: '85%', fontWeight: 'bold', color: '#e85151' }} >
                Leave
              </Link>
              <Link size="sm" to='/AttendanceCorrection' style={{ textDecoration: 'none', fontSize: '85%', fontWeight: 'bold', color: '#0dcaf0' }}>
                Attendance Correction
              </Link>
              <Link size="sm" to="/AttendanceOnduty" style={{ textDecoration: 'none', fontSize: '85%', fontWeight: 'bold', color: '#ffc107' }}>
                On Duty
              </Link>
            </div>
          </Popover.Body>

        </Popover>
      </Overlay>
    </div>
    </div>
    </>
  );
};

export default AttendanceCalendar;
