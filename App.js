import React, { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation, Navigate } from "react-router-dom";
import LeaveApplicationForm from "./LeaveRequest";
import LeaveRequestAll from "./LeaveRequestAll";
import Login from "./Login";
import PrivateRoute from "./PrivateRoute";
import EmployeeOnBoarding from "./EmployeeOnBoarding";

import { AuthProvider } from "./AuthContext";
import Dashboard from "./Logout";
import { GlobalProvider } from "./GlobalContext";
import Login1 from "./AutoComplete";
import EmployeeOnBoardingViewAll from "./EmployeeOnBoardingViewAll";
import Navbar from "./NavigationBar";
import EmployeeOnBoardingUpdate from "./EmployeeOnBoardingUpdate";
import LeaveApprove from "./LeaveApprove";
import MyDataTable from "./AutoComplete";
import AttendanceAll from "./AttendanceAll";
import OnDutyApplicationForm from "./AttendanceOnduty"; // Import OnDutyApplication component
import AttendanceCorrectionForm from "./AttendanceCorrection";
import AttendanceApproveViewAll from "./AttendanceApproveViewAll";
import RequestAll from "./RequestAll";
import AllRequestOnDuty from "./AllRequestOnDuty";
import AllRequestAttendanceCorrection from "./AllRequestAttendanceCorrection";
import AllRequestLeave from "./AllRequestLeave";
import ManageShiftView from "./ManageShiftView";
import AttendanceDetails from "./AttendanceDetails";
import AttendanceMarkStatus from "./AttendanceMarkStatus";
import ImportManageShift from "./ImportManageShift";
import useSessionTimeout from "./UseSessionTimeout";
import AttendanceNotProcess from "./AttendanceNotProcess";
import AttendanceProcess from "./AttendanceProcess";
import './Footer.css';
import Team from "./EmpTeam";
import Leave from "./Leave";
import Leaveledger from "./Leaveledger";
import LeaveCarryforward from "./LeaveCarryforward";
import TeamDetails from "./TeamDetails";
import CalendarDetails from './CalendarDetails';
import DashLeaveSummary from './DashLeaveSummary';
import ActiveDirectory from './ActiveDirectory';
import Settings from './Settings';
import EmployeeProfileUpdate from './EmployeeProfileUpdate';
import Imports from './Imports';
import ManageEmployee from './ManageEmployee';
import PendingApproval from './PendingApproval';
import LoadEmployeeDocs from './LoadEmployeeDocs';
import WOCalendar from './DashboardCalendar';
import VersionChecker from './VersionChecker';
import TimelineFlow from './TimelineFlow';
import PayRoll from './PayRoll';
import ResignationRequest from './ResignationRequest';
import SeparationApproval from './SeparationApproval';
import ResignationApproval1 from './ResignationApproval1';
import HRSeperation from './HRSeperation';
import ConfirmationApproval from './ConfirmationApproval';
import Rolesandpermission from './Rolesandpermission';
import CreateShiftMaster from './CreateShiftMaster';
import LeaveCode from './LeaveCode';
import LeaveRule from './LeaveRule';
import WorkFlow from './WorkFlow';
import EmployeePolicy from './EmployeePolicy';
import AttendanceRule from './AttendanceRule';
import TimeOfficePolicy from './TimeOfficePolicy';
import Holiday from './Holiday';
import Salary from './Salary';
import ManageEmployeeTabs from "./ManageEmployeeTabs";
import AddEmployee from "./AddEmployee";
import Payments from "./Payments";
import ArrearTabs from "./ArrearTabs";
import HRConfirmation from "./HRConfirmation";
import Retirement from "./Retirement";
import EmployeeData from "./EmployeeData";
// import AddNewAttendanceRule from './AddNewAttendanceRule';
import LeaveAll from "./LeaveAll";
import EmployeeProfileTabs from "./EmployeeProfileTabs";
import LogsTracking from "./LogsTracking";



import TaxSlab from "./Taxation/TaxSlab";
import TaxSlabTab from "./Taxation/TaxSlabTab";
import TaxationTabs from "./Taxation/TaxationTabs";
import DeductorInformationTab from "./Taxation/DeductorInformationTab";
import TaxSettingsTab from "./Taxation/TaxSettingsTab";
import TaxSettings from "./Taxation/TaxSettings";
import PositionTabs from "./Recruitment/PositionTab";
import RecruitmentSettingsTabs from "./Recruitment/RecruitmentSettingsTabs";
import Position from "./Recruitment/Position";
import PositionTab from "./Recruitment/PositionTab";
import InterviewTab from "./Recruitment/InterviewTab";
import Interview from "./Recruitment/Interview";
import SkillTab from "./Recruitment/SkillTab";
import Skill from "./Recruitment/Skill";

function App() {

  return (

    <GlobalProvider>
      <AuthProvider>
        <BrowserRouter>
          <SessionTimeoutHandler />
          <VersionChecker />
          <ConditionalNavbar />

          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
            {/* Protected Route */}
            <Route element={<PrivateRoute />}>

              <Route path="/LeaveRequest" element={<LeaveApplicationForm />} />
              <Route path="/LeavesView" element={<LeaveRequestAll />} />
              <Route path="/LeaveApprove" element={<LeaveApprove />} />
              <Route path="/AttendanceView" element={<AttendanceAll />} />
              <Route path="/AttendanceOnduty" element={<OnDutyApplicationForm />} />
              <Route path="/AttendanceCorrection" element={<AttendanceCorrectionForm />} />
              <Route path="/AttendanceApprove" element={<AttendanceApproveViewAll />} />
              <Route path="/employee" element={<EmployeeOnBoarding />} />
              <Route path="/employeeall" element={<EmployeeOnBoardingViewAll />} />
              <Route path="/employeeupdate" element={<EmployeeOnBoardingUpdate />} />
              <Route path="/test" element={<MyDataTable />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/AllRequest" element={<RequestAll />} />
              <Route path="/AllRequestOnDuty" element={<AllRequestOnDuty />} />
              <Route path="/AllRequestAttendanceCorrection" element={<AllRequestAttendanceCorrection />} />
              <Route path="/AllRequestLeave" element={<AllRequestLeave />} />
              <Route path="/ManageShiftView" element={<ManageShiftView />} />
              <Route path="/AttendanceDetails" element={<AttendanceDetails />} />
              <Route path="/AttendanceMarkStatus" element={<AttendanceMarkStatus />} />
              <Route path="/ImportManageShift" element={<ImportManageShift />} />
              <Route path="/attendanceprocess" element={<AttendanceProcess />} />
              <Route path="/attendancenotprocess" element={<AttendanceNotProcess />} />
              <Route path="/EmpTeam" element={<Team />} />
              <Route path="/Leave" element={<Leave />} />
              <Route path="/Leaveledger" element={<Leaveledger />} />
              <Route path="/LeaveCarryforward" element={<LeaveCarryforward />} />
              <Route path="/TeamDetails" element={<TeamDetails />} />
              <Route path="/CalendarDetails" element={<CalendarDetails />} />
              <Route path="/DashLeaveSummary" element={<DashLeaveSummary />} />
              <Route path="/ActiveDirectory" element={<ActiveDirectory />} />
              <Route path="/Settings" element={<Settings />} />
              <Route path="/EmployeeProfileUpdate" element={<EmployeeProfileUpdate />} />
              <Route path="/Imports" element={<Imports />} />
              <Route path="/ManageEmployee" element={<ManageEmployee />} />
              <Route path="/PendingApproval" element={<PendingApproval />} />
              <Route path="/LoadEmployeeDocs" element={<LoadEmployeeDocs />} />
              <Route path="/DashboardCalendar" element={<WOCalendar />} />
              <Route path="/TimelineFlow" element={<TimelineFlow />} />
              <Route path="/PayRoll" element={<PayRoll />} />
              <Route path="/ResignationRequest" element={<ResignationRequest />} />
              <Route path="/ResignationApproval1" element={<ResignationApproval1 />} />
              <Route path="/SeparationApproval" element={<SeparationApproval />} />
              <Route path="/HRSeperation" element={<HRSeperation />} />
              <Route path="/ConfirmationApproval" element={<ConfirmationApproval />} />
              <Route path="/Rolesandpermission" element={<Rolesandpermission />} />
              <Route path="/CreateShiftMaster" element={<CreateShiftMaster />} />
              <Route path="/AttendanceRule" element={<AttendanceRule />} />
              <Route path="/LeaveCode" element={<LeaveCode />} />
              <Route path="/LeaveRule" element={<LeaveRule />} />
              <Route path="/WorkFlow" element={<WorkFlow />} />

              <Route path="/EmployeePolicy" element={<EmployeePolicy />} />
              <Route path="/TimeOfficePolicy" element={<TimeOfficePolicy />} />
              <Route path="/Holiday" element={<Holiday />} />
              <Route path="/Salary" element={<Salary />} />
              <Route path="/ManageEmployeeTabs" element={<ManageEmployeeTabs />} />
              <Route path="/AddEmployee" element={<AddEmployee />} />
              <Route path="/Payments" element={<Payments />} />
              <Route path="/ArrearTabs" element={<ArrearTabs />} />
              <Route path="/HRConfirmation" element={<HRConfirmation />} />
              <Route path="/Retirement" element={<Retirement />} />
              {/* <Route path="/CreateAttendanceRule" element={<CreateAttendanceRule />} />
            <Route path="/MapAttendanceRule" element={<MapAttendanceRule />} /> */}
            <Route path="/LeaveAll" element={<LeaveAll/>} />
            <Route path="/EmployeeData" element={<EmployeeData />} />
            <Route path="/EmployeeProfileTabs" element={<EmployeeProfileTabs /> } />
            <Route path="/LogsTracking" element={<LogsTracking /> } />  

              <Route path="/TaxationTabs" element={<TaxationTabs />} />
              <Route path="/TaxSlabTab" element={<TaxSlabTab />} />
              <Route path="/TaxSlab" element={<TaxSlab />} />
              <Route path="/DeductorInformationTab" element={<DeductorInformationTab />} />
              <Route path="/TaxSettingsTab" element={<TaxSettingsTab />} />
              <Route path="/TaxSettings" element={<TaxSettings />} />
              <Route path="/RecruitmentSettingsTabs" element={<RecruitmentSettingsTabs />} />
              <Route path="/PositionTab" element={<PositionTab />} />
              <Route path="/Position" element={<Position />} />
              <Route path="/InterviewTab" element={<InterviewTab />} />
              <Route path="/Interview" element={<Interview />} />
              <Route path="/SkillTab" element={<SkillTab />} />
              <Route path="/Skill" element={<Skill />} />


            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </GlobalProvider >
  );
}

const SessionTimeoutHandler = () => {
  useSessionTimeout(); // Now inside <BrowserRouter>, no more error
  return null;
};

const ConditionalNavbar = () => {
  const location = useLocation();
  //console.log(location);
  return location.pathname !== "/login" && location.pathname !== "/" && location.pathname !== "" ? <Navbar /> : null;
};

export default App;

