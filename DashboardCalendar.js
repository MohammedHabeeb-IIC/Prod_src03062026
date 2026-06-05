import React, { useState, useEffect, useMemo, useRef } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./DashboardCalendar.css";
import config from "./config";
import { useGlobal } from "./GlobalContext";
import {
  Button,
  Overlay,
  Popover,
  Spinner,
} from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import "./Timeline.css";

const WOCalendar = () => {
  const [presentDate, setPresentDate] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState([]);
  const { globalValue } = useGlobal();
  const [daysoff, setDaysOff] = useState([]);
  const calendarRef = useRef(null);
  const [showPopover, setShowPopover] = useState(false);
  const [target, setTarget] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);


  const loadData = async (date) => {
    try {
      const month = (date.getMonth() + 1).toString();
      const year = date.getFullYear().toString();
      const actionUser = globalValue;
      const empCode = globalValue;
      const response = await fetch(
        `${config.apiBaseUrl}${config.endpoints.GetAttendanceDashboard}/${actionUser}/${month}/${year}`
      );
      const data = await response.json();
     // console.log(data);
      setAttendanceData(data);

    } catch (error) {
      console.error("Error fetching attendance:", error);
    }
  };

  useEffect(() => {
    loadData(presentDate);
  }, [presentDate]);

  const formatDate = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  const normalizeDate = (dateStr) => {
    // Input format: "01-05-2025 00:00:00"
    const [day, month, year] = dateStr.split(" ")[0].split("-");
    return `${year}-${month}-${day}`; // Output: "2025-05-01"
  };


  const dateColorMap = useMemo(() => {
    const map = {};
    attendanceData.forEach((entry) => {
      const key = normalizeDate(entry.ATTENDANCE_DATE);
      map[key] = entry.COLORCODE;
    });
    return map;
  }, [attendanceData]);

  const handleClose = () => setShowPopover(false);

  const handleDayClick = (date, event) => {
    const formatted = formatDate(date);
    const color = dateColorMap[formatted];

    setSelectedDate(date);
    setTarget(event.target);
    if (color === "#CC234C" || color==="#FFA500") {
      setShowPopover(true);
    }
  };

  const formatSlectedDate = (date) => {
    if (!date) return ""; // or return a default date like "1970-01-01"
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  return (
    <>
      <div class="leave-info text-center pe-3 pt-1">
        <h1 id="LeaveCount" class="text-danger m-0">{Number(attendanceData?.[0]?.LEAVECOUNT) % 1 === 0
          ? Number(attendanceData?.[0]?.LEAVECOUNT)
          : Number(attendanceData?.[0]?.LEAVECOUNT).toFixed(1)}
        </h1>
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
          <Calendar
            onChange={setPresentDate}
            value={presentDate}
            onClickDay={(value, event) => handleDayClick(value, event)}
            onActiveStartDateChange={({ activeStartDate }) => {
              setPresentDate(activeStartDate);
            }}

            tileClassName={({ date, view }) => {
                if (view === 'month' && date.getDay() === 6) { // 6 = Saturday
                  const month = date.getMonth();
                  const year = date.getFullYear();

                  // Get all Saturdays in current month
                  const saturdays = [];
                  for (let day = 1; day <= 31; day++) {
                    const tempDate = new Date(year, month, day);
                    if (tempDate.getMonth() === month && tempDate.getDay() === 6) {
                      saturdays.push(tempDate.getDate());
                    }
                  }

                  const saturdayIndex = saturdays.indexOf(date.getDate());
                  if (saturdayIndex === 1 || saturdayIndex === 3) { // 2nd or 4th Saturday
                    return 'second-fourth-saturday';
                  }
                   else {
                        return 'fst-thrd-saturday';
                    }
                }
                return null;
              }}


            tileContent={({ date, view }) => {
              if (view === "month") {
                const formatted = formatDate(date); // "YYYY-MM-DD"
                const color = dateColorMap[formatted];
                //console.log(color);
                if (color === "#CC234C") {
                  return (
                    <div className="dot-container">
                      <div className="dot" style={{ backgroundColor: color }}></div>
                    </div>
                  );
                }
                if (color === "#FFA500") {
                  return (
                    <div className="dot-container">
                      <div className="legend-circle half-circle" ></div>
                    </div>
                  );
                }
              }
              return null;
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
                   
                  </button>
                </div>
              </Popover.Header>

              <Popover.Body>
                <div className="d-flex justify-content-between gap-2">
                  <Link size="sm" to='/LeaveRequest' state={{ selectedDate: formatSlectedDate(selectedDate) }} style={{ textDecoration: 'none', fontSize: '85%', fontWeight: 'bold', color: '#e85151' }} >
                    Leave
                  </Link>
                  <Link size="sm" to='/AttendanceCorrection' state={{ selectedDate: formatSlectedDate(selectedDate) }} style={{ textDecoration: 'none', fontSize: '85%', fontWeight: 'bold', color: '#0dcaf0' }}>
                    Attendance Correction
                  </Link>
                  <Link size="sm" to="/AttendanceOnduty" state={{ selectedDate: formatSlectedDate(selectedDate) }} style={{ textDecoration: 'none', fontSize: '85%', fontWeight: 'bold', color: '#ffc107' }}>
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

export default WOCalendar;
