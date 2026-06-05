import { useAuth } from "./AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { useGlobal, useSelectedEmployee,useGlobalName } from "./GlobalContext";
import './Dashboard.css'; // Import the CSS file for styling
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useState, useEffect, useRef } from "react";
import config from "./config";
import AttendanceCalendar from "./AttendanceCalendar";
import './Footer.css'; // Import the CSS file for styling
import WOCalendar from './DashboardCalendar';
import { ToastContainer, toast } from "react-toastify";
import { Container, Form, Button, Spinner, Modal } from "react-bootstrap";
import ReactDOM from 'react-dom/client';
import SalarySlip from './SalarySlip'; // Adjust the path if needed
import * as XLSX from 'xlsx';
import html2pdf from "html2pdf.js";
import { toWords } from 'number-to-words';
import axios from "axios";

const Dashboard = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const { globalValue, setGlobalValue } = useGlobal();
    const [selectedEmployeeCode, setSelectedEmployeeCode] = useSelectedEmployee();
    const [ globalName, setGlobalName ] = useGlobalName();

    const [empName, setEmpName] = useState();
    const [empID, setEmpID] = useState();
    const [empDesig, setEmpDesig] = useState();
    const [empEmail, setEmpEmail] = useState();
    const [empPhone, setEmpPhone] = useState();
    const [empManager, setempManager] = useState();
    const [empCode, setempCode] = useState();

    const [data, setData] = useState([]);

    const [announcementContent, setAnnouncementContent] = useState("");
    const [helpmanualContent, setHelpmanualpdf] = useState("");
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [showHistoryModalpdf, setShowHistoryModalhelppdf] = useState(false);
    const [salarySlipData, setSalarySlipData] = useState(null);

    const payslipRef = useRef();
    const [netval, setnetval] = useState("");
    const [selectedMonth, setSelectedMonth] = useState('');
    const [selectedFy, setSelectedFy] = useState('');
    const [employeProfileData,setemployeProfileData]=useState("");

    const formatToDDMMYYYY = (dateStr) => {
        if (!dateStr) return '';

        const [day, month, yearWithTime] = dateStr.split("-");
        const [year] = yearWithTime.split(" ");

        return `${day}-${month}-${year}`;
    };


    const LoadAnnouncement = async () => {
        const filepath = "Announcement.txt";

        try {
            const params = new URLSearchParams({ fileName: filepath });
            const fullUrl = `${config.apiBaseUrl}${config.endpoints.DownloadFiles}?${params}`;

            const response = await fetch(fullUrl, {
                method: 'GET',
            });
            // if (!response.ok) {
            //     toast.error('File not found or failed to download');
            //     return;
            // }

            const textContent = await response.text(); // <-- Read response as text


            // Assuming you're using React state
            //console.log(textContent);
            setAnnouncementContent(textContent); // Assign the text to a label state

        } catch (error) {
            toast.error(`Download failed: ${error.message}`);
        }
    };

    const LoadSalarySlipData = async () => {
        const filepath = "PayslipGenerationstatement.xlsx";

        try {
            const params = new URLSearchParams({
                fileName: filepath,
                employeeCode: globalValue, // Add employee code here
            });
            const fullUrl = `${config.apiBaseUrl}${config.endpoints.ReadSalaryData}?${params}`;

            const response = await fetch(fullUrl, {
                method: 'GET',
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status} - ${response.statusText}`);
            }

            const data = await response.json();

            //console.log("Excel Data:", data);

            // ✅ Set it to your state (assuming `setSalarySlipData` is defined)
            setSalarySlipData(data);

        } catch (error) {
            console.error("Error loading salary slip data:", error);
            toast.error(`Download failed: ${error.message}`);
        }
    };

    const LoadPaySlipData = async (selectedMonth) => {
        const actionUser = globalValue;
        const monthyear = selectedMonth;
        //console.log(monthyear);

        try {
            const url = `${config.apiBaseUrl}${config.endpoints.GetPayslipDataByemp}/${actionUser}/${monthyear}`;
            const response = await axios.get(url);

            if (response.data && Object.keys(response.data).length > 0) {
                setSalarySlipData(response.data);
            }

        } catch (error) {

        }
    };


    //Help manual PDF read
    const LoadHelpManualpdf = async (filename) => {
        const filepath = filename;

        try {
            const params = new URLSearchParams({ fileName: filepath });
            const fullUrl = `${config.apiBaseUrl}${config.endpoints.DownloadFiles}?${params}`;

            const response = await fetch(fullUrl, {
                method: 'GET',
            });

            if (!response.ok) {
                toast.error('File not found or failed to download');
                return;
            }

            // ✅ Read PDF as a Blob
            const blob = await response.blob();

            // ✅ Convert to Object URL to display in iframe
            const pdfUrl = URL.createObjectURL(blob);

            setHelpmanualpdf(pdfUrl); // Save the blob URL in state for viewing

        } catch (error) {
            toast.error(`Download failed: ${error.message}`);
        }
    };

    const handleHelpManual = async (filename) => {
        setShowHistoryModalhelppdf(true);
        LoadHelpManualpdf(filename);
    };

    const handleClosepdf = () => {
        setShowHistoryModalhelppdf(false);
        setHelpmanualpdf("");
    };

    //helpmanual pdf close

    const handleAnnouncement = async () => {
        setShowHistoryModal(true);
        LoadAnnouncement();
    };

    const handleClose = () => {
        setShowHistoryModal(false);
        setAnnouncementContent("");
    };


 const handleDownloadNewsLetter = async () => {
        //const filepath = `IIC_NEWS_LETTER_OCTOBER_2025.pdf`;
        const filepath = `IIC_NEWS_LETTER_MARCH_2026.pdf`;
        try {
            const params = new URLSearchParams({ fileName: filepath });

            const fullUrl = `${config.apiBaseUrl}${config.endpoints.DownloadFiles}?${params}`;
            console.log("Download URL:", fullUrl);  // 🔍 Logs the final URL

            const response = await fetch(fullUrl, {
                method: 'GET',
            });

            if (!response.ok) {
                toast.error('File not found or failed to download');
                return;
            }

            const blob = await response.blob();

            // Determine content disposition filename if available
            const contentDisposition = response.headers.get('Content-Disposition');
            let filename = filepath;
            if (contentDisposition && contentDisposition.includes('filename=')) {
                filename = contentDisposition.split('filename=')[1].replace(/["']/g, '');
            }

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link); // Firefox fix
            link.click();
            document.body.removeChild(link);

            setTimeout(() => window.URL.revokeObjectURL(url), 100);
        } catch (error) {
            toast.error(`Download failed: ${error.message}`);
        }
    };

    const handleDownload = async () => {
        const filepath = `${globalValue.toUpperCase()}.pdf`;

        try {
            const params = new URLSearchParams({ fileName: filepath });

            const fullUrl = `${config.apiBaseUrl}${config.endpoints.DownloadFiles}?${params}`;
            //console.log("Download URL:", fullUrl);  // 🔍 Logs the final URL

            const response = await fetch(fullUrl, {
                method: 'GET',
            });

            if (!response.ok) {
                toast.error('File not found or failed to download');
                return;
            }

            const blob = await response.blob();

            // Determine content disposition filename if available
            const contentDisposition = response.headers.get('Content-Disposition');
            let filename = filepath;
            if (contentDisposition && contentDisposition.includes('filename=')) {
                filename = contentDisposition.split('filename=')[1].replace(/["']/g, '');
            }

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link); // Firefox fix
            link.click();
            document.body.removeChild(link);

            setTimeout(() => window.URL.revokeObjectURL(url), 100);
        } catch (error) {
            toast.error(`Download failed: ${error.message}`);
        }
    };

    const handleDownloadForm16 = async (partname) => {

        const filepath = partname === "PARTA"
  ? `FY${selectedFy}/PART-A/${employeProfileData}_${selectedFy}.pdf`
  : `FY${selectedFy}/PART-B/${employeProfileData}_${partname}_${selectedFy}.pdf`;

        //console.log(filepath);

        try {
            const params = new URLSearchParams({ fileName: filepath });

            const fullUrl = `${config.apiBaseUrl}${config.endpoints.DownloadForm16Files}?${params}`;
            console.log("Download URL:", fullUrl);  // 🔍 Logs the final URL

            const response = await fetch(fullUrl, {
                method: 'GET',
            });

            if (!response.ok) {
                toast.error('File not found or failed to download');
                return;
            }

            const blob = await response.blob();

            // Determine content disposition filename if available
            const contentDisposition = response.headers.get('Content-Disposition');
            let filename = partname === "PARTA"
  ? `${employeProfileData}_${selectedFy}.pdf`
  : `${employeProfileData}_${partname}_${selectedFy}.pdf`;

            if (contentDisposition && contentDisposition.includes('filename=')) {
                filename = contentDisposition.split('filename=')[1].replace(/["']/g, '');
            }

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link); // Firefox fix
            link.click();
            document.body.removeChild(link);

            setTimeout(() => window.URL.revokeObjectURL(url), 100);
        } catch (error) {
            toast.error(`Download failed: ${error.message}`);
        }
    };

    const handleLogout = () => {
        logout();
        setGlobalValue("Guest");
        navigate("/login");
    };

    useEffect(() => {
        LoadPaySlipData();
        //LoadSalarySlipData();
        LoadAnnouncement();
        const loadEmployeeData = async () => {
            try {
                setSelectedEmployeeCode("");
                const employee = globalValue;
                const actionuser = globalValue;

                const employeedata = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeUserprofile}/${actionuser}`);
                const profiledata = await employeedata.json();                
                setemployeProfileData(profiledata[0].PAN_NO);
                const subRes = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeDashboardView}/${employee}`);

                const data = await subRes.json();
                //console.log("Fetched SubDept:", data);

                setEmpName(data.empname);
                setGlobalName(data.empname);
                setEmpDesig(data.empdesig);
                setEmpEmail(data.email);
                setEmpPhone(data.mobile);
                setempManager(data.repmngr);
                setempCode(employee);

                const subLeaves = await fetch(`${config.apiBaseUrl}${config.endpoints.GetLeavebalancebyecno}/${employee}`);

                const leavesData = await subLeaves.json();

                const filteredData = leavesData.filter(item => item.leaveBalance !== 0);
                setData(filteredData);
                //console.log(filteredData);


            } catch (error) {
                console.error("Error fetching SubDept:", error);
                return [];
            }
        }

        loadEmployeeData();

    }, []);


    // loadEmployeeData();


    const data1 = [
        { name: "Casual", Leaves: 12 },
        { name: "Privilege", Leaves: 45 },
        { name: "Sick", Leaves: 12 }

    ];

    function numberToWords(num) {
        const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
            'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
        const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

        if (typeof num !== 'number' && typeof num !== 'string') return '';
        num = num.toString();
        if (num.length > 9) return 'Overflow';

        const n = ('000000000' + num).slice(-9);
        const crores = parseInt(n.substring(0, 2), 10);
        const lakhs = parseInt(n.substring(2, 4), 10);
        const thousands = parseInt(n.substring(4, 6), 10);
        const hundreds = parseInt(n.substring(6, 7), 10);
        const lastTwo = parseInt(n.substring(7), 10);

        let words = '';

        function twoDigitToWords(n) {
            if (n === 0) return '';
            else if (n < 20) return a[n] + ' ';
            else return b[Math.floor(n / 10)] + ' ' + a[n % 10] + ' ';
        }

        if (crores > 0) words += twoDigitToWords(crores) + 'Crore ';
        if (lakhs > 0) words += twoDigitToWords(lakhs) + 'Lakh ';
        if (thousands > 0) words += twoDigitToWords(thousands) + 'Thousand ';
        if (hundreds > 0) words += a[hundreds] + ' Hundred ';
        if (lastTwo > 0) {
            if (words !== '') words += 'and ';
            words += twoDigitToWords(lastTwo);
        }

        return words.trim() + ' Only';
    }


    const handleOpenPayslip = () => {
        console.log("salarySlipData",salarySlipData);

        if (!salarySlipData || salarySlipData.length === 0 || !salarySlipData[0]) {
            alert("No payslip data available.");
            return;
        }
        const netPayWords = numberToWords(Math.floor(Number(salarySlipData[0].NETPAY)));

        // For "Regular" employee
        const regularRows = salarySlipData[0].Type === 'Regular' ? `
  <tr>
    <td>Basic</td>
    <td>${salarySlipData[0].Basic_R}</td>
    <td>${salarySlipData[0].Basic}</td>
    <td>0.00</td>
    <td>${salarySlipData[0].Basic}</td>
    ${salarySlipData[0].TDS !== '0.00'
                ? `<td>INCOME TAX</td><td>${salarySlipData[0].TDS}</td>`
                : `<td>PF</td><td>${salarySlipData[0].PF}</td>`}
  </tr>

  ${salarySlipData[0].ESINumber !== ''
                ?

                `<tr>
                <td>HRA</td>
                <td>${salarySlipData[0].HRA_R}</td>
                <td>${salarySlipData[0].HRA}</td>
                <td>0.00</td>
                <td>${salarySlipData[0].HRA}</td>
                <td>ESIC</td>
                <td>${salarySlipData[0].ESI}</td>
                </tr>
                <tr>
    <td>Conveyance</td>
    
<td>${salarySlipData[0].Conveyance_R}</td>
<td>${salarySlipData[0].Conveyance}</td>
<td>0.00</td>
<td>${salarySlipData[0].Conveyance}</td>

    <td>PROF. TAX</td>
    <td>${salarySlipData[0].PROFTAX}</td>               
  </tr>
   ${salarySlipData[0].LIC !== '0.00'
                    ? `<tr><td></td><td></td><td></td><td></td><td></td><td>LIC</td><td>${salarySlipData[0].LIC}</td></tr>`
                    : ''}

   ${salarySlipData[0].CorporateNPS !== '0.00'
                    ? `<tr><td></td><td></td><td></td><td></td><td></td><td>Corporate NPS</td><td>${salarySlipData[0].CorporateNPS}</td></tr>`
                    : ''}
    ${salarySlipData[0].Advance !== '0.00'
                    ? `<tr><td></td><td></td><td></td><td></td><td></td><td>Advance</td><td>${salarySlipData[0].Advance}</td></tr>`
                    : ''}`
                :

                `<tr>
  <td>HRA</td>
  <td>${salarySlipData[0].HRA_R}</td>
  <td>${salarySlipData[0].HRA}</td>
  <td>0.00</td>
  <td>${salarySlipData[0].HRA}</td>
  ${salarySlipData[0].TDS !== '0.00'
                    ? `<td>PF</td><td>${salarySlipData[0].PF}</td>`
                    : `<td>PROF. TAX</td><td>${salarySlipData[0].PROFTAX}</td>`}
  </tr>
  <tr>
<td>Conveyance</td>
<td>${salarySlipData[0].Conveyance_R}</td>
<td>${salarySlipData[0].Conveyance}</td>
<td>0.00</td>
<td>${salarySlipData[0].Conveyance}</td>
${salarySlipData[0].TDS !== '0.00'
                    ? `<td>PROF. TAX</td><td>${salarySlipData[0].PROFTAX}</td>`
                    : `<td></td><td></td>`}              
</tr>
${salarySlipData[0].LIC !== '0.00'
                    ? `<tr><td></td><td></td><td></td><td></td><td></td><td>LIC</td><td>${salarySlipData[0].LIC}</td></tr>`
                    : ''}

${salarySlipData[0].CorporateNPS !== '0.00'
                    ? `<tr><td></td><td></td><td></td><td></td><td></td><td>Corporate NPS</td><td>${salarySlipData[0].CorporateNPS}</td></tr>`
                    : ''}
${salarySlipData[0].Advance !== '0.00'
                    ? `<tr><td></td><td></td><td></td><td></td><td></td><td>Advance</td><td>${salarySlipData[0].Advance}</td></tr>`
                    : ''}`

            }` : '';

        // For "Consultancy" type
const consultancyRows = salarySlipData[0].Type === 'Consultancy' ? `
  <tr>
    <td>Remuneration</td>
    <td>${salarySlipData[0].Remuneration_R}</td>
    <td>${salarySlipData[0].Remuneration_R}</td>
    <td>0.00</td>
    <td>${salarySlipData[0].Remuneration_R}</td>
    <td>TDS Consultancy</td>
    <td>${salarySlipData[0].TDSConsultancy}</td>
  </tr>
` : '';

        // For "Apprenticeship" type
        const apprenticeRows = salarySlipData[0].Type === 'Apprenticeship' ? `
  <tr>
    <td>Stipend</td>
    <td></td>
    <td>${salarySlipData[0].stipend}</td>
    <td>0.00</td>
    <td>${salarySlipData[0].stipend}</td>
    <td>Other Deduction</td>
    <td>${salarySlipData[0].OtherDeduction}</td>
  </tr>
` : '';


        const payslipHTML = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>Payslip</title>
  </head>
  <body style="font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin:2rem; background-color:#f8f9fa; color:#333;">
    <div style="background-color:#fff; border:1px solid #dee2e6; box-shadow:0 4px 10px rgba(0, 0, 0, 0.1); padding:30px; margin:auto; border-radius:8px;">
      <div style="display:flex; align-items:center; margin-bottom:30px;">
        <div style="margin-right:20px;">
          <img src="/iiclogo.png" alt="Company Logo" style="max-height:70px;">
        </div>
        <div style="text-align:center; flex:1;">
          <div style="font-weight:bold; font-size:22px; color:#000;">IIC Technologies Private LTD</div>
          <div style="font-size:15px; margin-bottom:5px; color:#666;">8-2-350/5/B-22, Road No.3, Banjara Hills, Hyderabad-500 034</div>
          <div style="font-size:15px; color:#666;">Payslip for the month of <strong>${selectedMonth}</strong></div>
        </div>
      </div>

      <table style="width: 100%; margin-bottom:40px; border-collapse: collapse;" border="1" cellpadding="5">
        <tr>
          <td colspan="5" style="vertical-align:top">
            <div style="width: 100%;">
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 25%;">Employee Code</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].Employeecode}</div>
              </div>
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 25%;">Department</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].Department}</div>
              </div>
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 25%;">Location</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].Location}</div>
              </div>
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 25%;">PAN</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].PAN}</div>
              </div>
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 25%;">Payable Days</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].PaidDays}</div>
              </div>
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 25%;">PF No.</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].PFNumber}</div>
              </div>
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 25%;">ESIC No.</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].ESINumber}</div>
              </div>
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 25%;">Tax Regime</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].TaxRegime}</div>
              </div>
            </div>
          </td>
          <td colspan="2" style="vertical-align:top">
            <div style="width: 100%;">
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 35%;">Name</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].EmployeeName}</div>
              </div>
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 35%;">Designation</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].Designation}</div>
              </div>
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 35%;">Arrear Days</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].ArrearDays}</div>
              </div>
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 33%;">Date Of Joining</div>
                <div style="width: 5%;">:</div>
                <div style={{ width: '65%' }}>
  ${formatToDDMMYYYY(salarySlipData[0].DOJ)}
</div>

              </div>
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 35%;">Bank Ac No.</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].BankAcNo}</div>
              </div>
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 35%;">LWP</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].LWP}</div>
              </div>
              <div style="display: flex; margin-bottom: 8px;">
                <div style="font-weight: bold; width: 35%;">UAN No.</div>
                <div style="width: 5%;">:</div>
                <div style="width: 65%;">${salarySlipData[0].UANNumber}</div>
              </div>
            </div>
          </td>
        </tr>

        <tr>
          <th colspan="5">Earnings</th>
          <th colspan="2">Deductions</th>
        </tr>
        <tr>
          <th style="width:10%">Description</th>
          <th style="width:6%">Rate</th>
          <th style="width:6%">Monthly</th>
          <th>Arrear</th>
          <th>Total</th>
          <th>Description</th>
          <th>Amount</th>
        </tr>
        
        ${regularRows}
        ${consultancyRows}
        ${apprenticeRows}
        
        <tr style="font-weight: bold;">
          <td>GROSS EARNINGS</td>
          <td>${salarySlipData[0].RATEGROSSTOTAL}</td>
          <td>${salarySlipData[0].GROSSSALARY}</td>
          <td>0.00</td>
          <td>${salarySlipData[0].NETGROSSTOTAL}</td>
          <td>GROSS DEDUCTIONS</td>
          <td>${salarySlipData[0].GROSSDeduction}</td>
        </tr>
        <tr>
          <td colspan="7">
            <p style="margin-top: 20px;"><strong>Net Pay :</strong> ${salarySlipData[0].NETPAY}</p>
            <p><strong>Net Pay in words :</strong> ${netPayWords}</p>
          </td>
        </tr>
      </table>
    </div>
  </body>
</html>
`;


        const newWindow = window.open('', '_blank');
        newWindow.document.write(payslipHTML);
        newWindow.document.close();
    };



    const handleDownloadPayslips = () => {
        const element = payslipRef.current;

        if (!element) {
            console.error("Payslip content not found.");
            return;
        }
        const slipname = globalValue + "_" + selectedMonth + ".pdf";
        html2pdf()
            .from(element)
            .set({
                margin: 10,
                filename: slipname,
                html2canvas: {
                    scale: 2,
                    useCORS: true
                },
                jsPDF: {
                    unit: 'mm',
                    format: 'a4',
                    orientation: 'portrait'
                }
            })
            .save();
    };

    // const netPayInWords = ...;
    function capitalizeWords(str) {
        return str.replace(/\b\w/g, (char) => char.toUpperCase());

        // Get and convert net pay
        const netPayValue = Number(salarySlipData[0]?.NETPAY);

        const netPayInWords = isFinite(netPayValue)
            ? capitalizeWords(toWords(netPayValue))
            : "Invalid amount";
        setnetval(netPayInWords);
    }

    const compactCellStyle = { padding: '2px 5px', height: '24px', lineHeight: '1.2' };

    //salaslipmonths loading
    const [monthsload, setMonthsload] = useState([]);
    const [fyData, setfyData] = useState([]);
    useEffect(() => {
        // Replace with your API endpoint
        const fetchData = async () => {
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetPayslipmonths}`);
                const data = await response.json();
                setMonthsload(data); // Store the fetched data in state
                const responsefy = await fetch(`${config.apiBaseUrl}${config.endpoints.Getfynames}`);
                const datafy = await responsefy.json();
                setfyData(datafy); // Store the fetched data in state
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();
    }, []);


    const months = [
        'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    const generateMonthYearOptions = () => {
        const options = [];
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const startYear = currentYear - 2; // Adjust range as needed
        const endYear = currentYear + 1;

        for (let year = endYear; year >= startYear; year--) {
            for (let m = 11; m >= 0; m--) {
                const label = `${months[m]}-${year}`;
                const value = `${year}-${(m + 1).toString().padStart(2, '0')}`;
                options.push({ label, value });
            }
        }

        return options;
    };
    const handleMonthChange = (e) => {

        setSelectedMonth(e.target.value);
        LoadPaySlipData(e.target.value);
        // You can trigger data fetch here based on selected month
    };

    return (
        <div className="container form-container_tab topbar_margin">
            <div className="row">
                <div className="col-sm-4">
                    <div className="card">
                        <div className="card-body card_height">
                            <div className="d-flex justify-content-between">
                                <span className="text-start">
                                    <h6>How I Appear</h6>
                                </span>
                                <span className="text-end">
                                    <Link style={{ color: "#f0575e", textDecoration: 'none' }} to="/EmployeeProfileUpdate">Edit</Link>
                                </span>
                            </div>
                            <div className="row mt-3">
                                <div className="text-center col-sm-3">
                                    <img
                                        src="/dashboardprofile.png"
                                        className="img-profile-pic me-2"
                                        style={{ width: '60px', height: '60px', borderRadius: '50%' }}
                                        alt="Profile"
                                    />
                                </div>
                                <div className="col-sm-8">
                                    <div className="col-sm-12 font-bold">
                                        {empName}
                                    </div>
                                    <div className="col-sm-12">
                                        {empDesig}
                                    </div>
                                    <div className="col-sm-12">
                                        {empCode}
                                    </div>
                                    <div className="col-sm-12 mt-3">
                                        {empEmail}
                                    </div>
                                    <div className="col-sm-12">
                                        <h6>{empPhone}</h6>
                                    </div>
                                    <div className="col-md-12">
                                        {empManager}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-sm-4">
                    <div className="card">
                        <div className="card-body card_height">
                            <div className="d-flex justify-content-between">
                                <h6 style={{ float: 'left' }}>Leave</h6>
                                <span style={{ float: 'right' }}>
                                    <Link style={{ color: "#f0575e", textDecoration: 'none' }} to="/DashLeaveSummary">Summary</Link>
                                    <Link style={{ color: "#f0575e", textDecoration: 'none', paddingLeft: '15px' }} to="/LeaveRequest">Apply</Link>
                                    {/* <a href="anil" className="acolor">Apply</a> */}
                                </span>
                            </div>

                            <ResponsiveContainer width="100%" >
                                <BarChart data={data} margin={{ top: 10, right: 20, left: 20, bottom: 30 }}>
                                    <XAxis dataKey="leaveType" />
                                    <YAxis />
                                    <YAxis />
                                    <Tooltip />

                                    <Bar dataKey="leaveBalance" fill="#e85151" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                    </div>
                </div>
                <div class="col-sm-4">
                    <div class="card h-100">
                        <div class="card-body card_height d-flex flex-column justify-content-between">

                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <h6 class="m-0">Attendance</h6>
                                <Link to="/CalendarDetails" style={{ color: "#f0575e", textDecoration: 'none' }}>Details</Link>
                            </div>
                            <div class="d-flex align-items-start">
                                <WOCalendar />
                            </div>
                        </div>
                    </div>
                </div>

            </div>
            <div className="row mt-4">
                <div className="col-sm-4">
                    <div className="card">
                        <div className="card-body card_height">
                            <h6>HR Policies & Procedures</h6>
                            <div class="d-flex justify-content-between align-items-center">
                                <div className="mt-1">
                                    <i
                                        onClick={() => handleHelpManual("EmployeeHandbookV4R1.pdf")}
                                        style={{ cursor: 'pointer', display: 'inline-block', marginTop:'4px' }}
                                    >
                                        1. HR Handbook
                                    </i>
                                    <br />
                                    <i
                                        onClick={() => handleHelpManual("HRPManualV4R1.pdf")}
                                        style={{ cursor: 'pointer', display: 'inline-block', marginTop:'4px' }}
                                    >
                                        2. HR Manual
                                    </i>
                                    <br />
                                    <i
                                        onClick={() => handleHelpManual("IIC_PreventionProhibitionandRedressalofSexualHarassmentPolicyV1R3.pdf")}
                                        style={{ cursor: 'pointer', display: 'inline-block', marginTop:'4px' }}
                                    >
                                        3. POSH
                                    </i>
                                    <br />
                                    <i
                                        onClick={() => handleHelpManual("RemoteWorkPolicy.pdf")}
                                        style={{ cursor: 'pointer', display: 'inline-block', marginTop:'4px' }}
                                    >
                                        4. Remote Work Policy
                                    </i>
                                    <br />
                                    <i
                                        onClick={() => handleHelpManual("IFMMManualRev10.pdf")}
                                        style={{ cursor: 'pointer', display: 'inline-block',marginTop:'4px' }}
                                    >
                                        5. IFMM Manual
                                    </i>
                                     <br />
                                    <i
                                        onClick={() => handleHelpManual("EHSpolicy.pdf")}
                                        style={{ cursor: 'pointer', display: 'inline-block',marginTop:'4px' }}
                                    >
                                        6. EHS policy
                                    </i>
                                     <br />
                                    <i
                                        onClick={() => handleHelpManual("WhistleblowerPolicy.pdf")}
                                        style={{ cursor: 'pointer', display: 'inline-block',marginTop:'4px' }}
                                    >
                                        7. Whistleblower Policy
                                    </i>
                                     <br />
                                    <i
                                        onClick={() => handleHelpManual("HumanRightsPolicy.pdf")}
                                        style={{ cursor: 'pointer', display: 'inline-block',marginTop:'4px' }}
                                    >
                                        8. Human Rights Policy
                                    </i>
                                     <br />
                                    <i
                                        onClick={() => handleHelpManual("RolesResponsibilitiesManual.pdf")}
                                        style={{ cursor: 'pointer', display: 'inline-block',marginTop:'4px' }}
                                    >
                                        9. Roles & Responsibilities Manual
                                    </i>
                                    <br />
                                    <i
                                        onClick={() => handleHelpManual("GMCFAQsY202627.pdf")}
                                        style={{ cursor: 'pointer', display: 'inline-block',marginTop:'4px' }}
                                    >
                                        10. GMC FAQs Y2026-27
                                    </i>
                                     <br />
                                    <i
                                        onClick={() => handleHelpManual("CacheClearInstructionsGuide.pdf")}
                                        style={{ cursor: 'pointer', display: 'inline-block',marginTop:'4px' }}
                                    >
                                        11. Cache Clear Instructions Guide
                                    </i>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-sm-4">
                    <div className="card">
                        <div className="card-body card_height">
                            <h6>Announcement</h6>
                            <div class="d-flex justify-content-between align-items-center">
                                <div>
                                    <label>{announcementContent}</label>

                                    {/* <i onClick={handleAnnouncement} // Pass filepath to the handler
                                        style={{ cursor: 'pointer' }}>Announcement 1</i> */}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-sm-4">
                    <div className="card">
                        <div className="card-body card_height">
                            <h6>Downloads</h6>
                            <div class="d-flex justify-content-between align-items-center">
                                <div style={{ fontStyle: "" }}>
                                    {/* <!-- Left side content --> */}

                                    <i onClick={handleDownload} // Pass filepath to the handler
                                        style={{ cursor: 'pointer' }}>Increment Letter-2025</i><br />
                                    <div style={{ paddingTop: '10px' }}>
                                        <label style={{ marginRight: '8px' }}>Salary slip:</label>

                                        <select
                                            value={selectedMonth}
                                            onChange={handleMonthChange}
                                            style={{ marginRight: '10px', padding: '3px 5px' }}
                                        >
                                            <option value="" disabled>Select month</option>
                                            {monthsload.length > 0 && monthsload.map((option) => (
                                                <option key={option.SalaryMonth} value={option.SalaryMonth}>
                                                    {option.SalaryMonth}
                                                </option>
                                                ))}
                                        </select>


                                        <Link onClick={handleDownloadPayslips} style={{ paddingLeft: '5px', paddingRight: '10px' }}> PDF</Link>
                                        <Link onClick={handleOpenPayslip}>HTML</Link>
                                    </div>
                                    <br />
                                    <div style={{ paddingTop: '2px' }}>
                                        <label style={{ marginRight: '18px' }}>Form 16:</label>

                                        <select
                                            value={selectedFy}
                                            onChange={(e) => setSelectedFy(e.target.value)}
                                            style={{ marginRight: '5px', padding: '2px 4px' }}
                                        >
                                            <option value="" disabled>Select FY</option>
                                            {fyData.map((option) => (
                                                <option key={option.fyname} value={option.fyname}>
                                                    {option.fyname}
                                                </option>
                                            ))}
                                        </select>


                                        <Link onClick={() => handleDownloadForm16("PARTA")} style={{ paddingLeft: '5px', paddingRight: '5px' }}> PART-A</Link>
                                        <Link onClick={() => handleDownloadForm16("PARTB")} style={{ paddingLeft: '2px' }}> PART-B</Link>
                                        
                                    </div>
                                    <div className="mt-3">                                          
                                        <Link style={{textDecoration:"None"}} onClick={handleDownloadNewsLetter}>
                                        <span className="bullet-icon"></span>IIC NEWS LETTER  MARCH 2026</Link>
                                    </div>

                                    {salarySlipData && (
                                        <div style={{ display: 'none' }}>
                                            <div id="payslip-content" ref={payslipRef}>
                                                <div style={{ fontFamily: 'Calibri, sans-serif', backgroundColor: '#f8f9fa', color: '#000', width: '720px', fontSize: '8px' }}>
                                                    <div style={{ backgroundColor: '#fff', boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)', padding: '5px', margin: 'auto', borderRadius: '8px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                                                            <div style={{ marginRight: '1px' }}>
                                                                <img src="/iiclogo.png" alt="Company Logo" style={{ maxHeight: '30px' }} />
                                                            </div>
                                                            <div style={{ marginLeft: "10%", flex: 1 }}>
                                                                <div style={{ fontWeight: 'bold', fontSize: '18px', color: '#000', marginLeft: "10%" }}>IIC Technologies Private LTD</div>
                                                                <div style={{ fontSize: '13px', marginBottom: '5px', color: '#000' }}>8-2-350/5/B-22, Road No.3, Banjara Hills, Hyderabad-500 034</div>
                                                                <div style={{ fontSize: '13px', color: '#000', marginLeft: "10%" }}>Payslip for the month of <strong>{selectedMonth}</strong></div>
                                                            </div>
                                                        </div>

                                                        <table style={{ width: '100%', marginBottom: '40px', borderCollapse: 'collapse' }} border="1" cellPadding="5">
                                                            <tbody>
                                                                <tr>
                                                                    <td colSpan="5" style={{ verticalAlign: 'top' }}>
                                                                        <div>
                                                                            {[
                                                                                ['Employee Code', salarySlipData[0].Employeecode],
                                                                                ['Department', salarySlipData[0].Department],
                                                                                ['Location', salarySlipData[0].Location],
                                                                                ['PAN', salarySlipData[0].PAN],
                                                                                ['Payable Days', salarySlipData[0].PaidDays],
                                                                                ['PF No.', salarySlipData[0].PFNumber],
                                                                                ['ESIC No.', salarySlipData[0].ESINumber],
                                                                                ['Tax Regime', salarySlipData[0].TaxRegime],
                                                                            ].map(([label, value], i) => (
                                                                                <div key={i} style={{ display: 'flex', marginBottom: '1px' }}>
                                                                                    <div style={{ fontWeight: 'bold', width: '35%' }}>{label}</div>
                                                                                    <div style={{ width: '5%' }}>:</div>
                                                                                    <div style={{ width: '55%' }}>{value}</div>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    </td>
                                                                    <td colSpan="3" style={{ verticalAlign: 'top' }}>
                                                                        <div>
                                                                            {[
                                                                                ['Name', salarySlipData[0].EmployeeName],
                                                                                ['Designation', salarySlipData[0].Designation],
                                                                                ['Arrear Days', salarySlipData[0].ArrearDays],
                                                                                ['Date Of Joining', formatToDDMMYYYY(salarySlipData[0].DOJ)],
                                                                                ['Bank Ac No.', salarySlipData[0].BankAcNo],
                                                                                ['LWP', salarySlipData[0].LWP],
                                                                                ['UAN No.', salarySlipData[0].UANNumber],
                                                                            ].map(([label, value], i) => (
                                                                                <div key={i} style={{ display: 'flex', marginBottom: '1px' }}>
                                                                                    <div style={{ fontWeight: 'bold', width: '35%' }}>{label}</div>
                                                                                    <div style={{ width: '5%' }}>:</div>
                                                                                    <div style={{ width: '65%' }}>{value}</div>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    </td>
                                                                </tr>

                                                                <tr >
                                                                    <th style={compactCellStyle} colSpan="5">Earnings</th>
                                                                    <th style={compactCellStyle} colSpan="3">Deductions</th>
                                                                </tr>
                                                                <tr >
                                                                    <th style={{ width: '18%', padding: '2px 5px', height: '24px', lineHeight: '1.2' }} >Description</th>
                                                                    <th style={{ width: '8%', padding: '2px 5px', height: '24px', lineHeight: '1.2' }}>Rate</th>
                                                                    <th style={{ width: '8%', padding: '2px 5px', height: '24px', lineHeight: '1.2' }}>Monthly</th>
                                                                    <th style={{ width: '8%', padding: '2px 5px', height: '24px', lineHeight: '1.2' }}>Arrear</th>
                                                                    <th style={{ width: '8%', padding: '2px 5px', height: '24px', lineHeight: '1.2' }}>Total</th>
                                                                    <th style={compactCellStyle}>Description</th>
                                                                    <th style={compactCellStyle}>Amount</th>
                                                                </tr>
                                                                {salarySlipData[0].Type === 'Regular' && (
                                                                    <>
                                                                        <tr>
                                                                            <td style={compactCellStyle}>Basic</td>
                                                                            <td style={compactCellStyle}>{salarySlipData[0].Basic_R}</td>
                                                                            <td style={compactCellStyle}>{salarySlipData[0].Basic}</td>
                                                                            <td style={compactCellStyle}>0.00</td>
                                                                            <td style={compactCellStyle}>{salarySlipData[0].Basic}</td>
                                                                            {salarySlipData[0].TDS !== '0.00'
                                                                                ? (<><td style={compactCellStyle}>INCOME TAX</td><td style={compactCellStyle}>{salarySlipData[0].TDS}</td></>)
                                                                                : (<><td style={compactCellStyle}>PF</td><td style={compactCellStyle}>{salarySlipData[0].PF}</td></>)}

                                                                        </tr>

                                                                        {salarySlipData[0].ESINumber !== '' ? (
                                                                            <>
                                                                                <tr>
                                                                                    <td style={compactCellStyle}>HRA</td>
                                                                                    <td style={compactCellStyle}>{salarySlipData[0].HRA_R}</td>
                                                                                    <td style={compactCellStyle}>{salarySlipData[0].HRA}</td>
                                                                                    <td style={compactCellStyle}>0.00</td>
                                                                                    <td style={compactCellStyle}>{salarySlipData[0].HRA}</td>
                                                                                    <td style={compactCellStyle}>ESI</td>
                                                                                    <td style={compactCellStyle}>{salarySlipData[0].ESI}</td>
                                                                                </tr>
                                                                                <tr>
                                                                                    <td style={compactCellStyle}></td>
                                                                                    <td style={compactCellStyle}></td>
                                                                                    <td style={compactCellStyle}></td>
                                                                                    <td style={compactCellStyle}></td>
                                                                                    <td style={compactCellStyle}></td>
                                                                                    <td style={compactCellStyle}>PROF. TAX</td>
                                                                                    <td style={compactCellStyle}>{salarySlipData[0].PROFTAX}</td>
                                                                                </tr>
                                                                                {salarySlipData[0].LIC !== '0.00'
                                                                                    ? (<>
                                                                                        <tr>
                                                                                            <td style={compactCellStyle}></td>
                                                                                            <td style={compactCellStyle}></td>
                                                                                            <td style={compactCellStyle}></td>
                                                                                            <td style={compactCellStyle}></td>
                                                                                            <td style={compactCellStyle}></td>
                                                                                            <td style={compactCellStyle}>LIC</td>
                                                                                            <td style={compactCellStyle}>{salarySlipData[0].LIC}</td>
                                                                                        </tr></>)
                                                                                    : ''}

                                                                                {salarySlipData[0].CorporateNPS !== '0.00'
                                                                                    ? (
                                                                                        <>
                                                                                            <tr>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}>Corporate NPS</td>
                                                                                                <td style={compactCellStyle}>{salarySlipData[0].CorporateNPS}</td>
                                                                                            </tr></>)
                                                                                    : ''}
                                                                                {salarySlipData[0].Advance !== '0.00'
                                                                                    ? (
                                                                                        <>
                                                                                            <tr>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}>Advance</td>
                                                                                                <td style={compactCellStyle}>{salarySlipData[0].Advance}</td>
                                                                                            </tr></>)
                                                                                    : ''}
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <tr>
                                                                                    <td style={compactCellStyle}>HRA</td>
                                                                                    <td style={compactCellStyle}>{salarySlipData[0].HRA_R}</td>
                                                                                    <td style={compactCellStyle}>{salarySlipData[0].HRA}</td>
                                                                                    <td style={compactCellStyle}>0.00</td>
                                                                                    <td style={compactCellStyle}>{salarySlipData[0].HRA}</td>
                                                                                    {salarySlipData[0].TDS !== '0.00'
                                                                                        ? (<><td style={compactCellStyle}>PF</td><td style={compactCellStyle}>{salarySlipData[0].PF}</td></>)
                                                                                        : (<><td style={compactCellStyle}>PROF. TAX</td><td style={compactCellStyle}>{salarySlipData[0].PROFTAX}</td></>)}

                                                                                </tr>
                                                                                <tr>
                                                                                    <td style={compactCellStyle}>Conveyance</td>
                                                                                    <td style={compactCellStyle}>{salarySlipData[0].Conveyance_R}</td>
                                                                                    <td style={compactCellStyle}>{salarySlipData[0].Conveyance}</td>
                                                                                    <td style={compactCellStyle}>0.00</td>
                                                                                    <td style={compactCellStyle}>{salarySlipData[0].Conveyance}</td>
                                                                                    {salarySlipData[0].TDS !== '0.00' && salarySlipData[0].ESINumber === ''
                                                                                        ? (<><td style={compactCellStyle}>PROF. TAX</td><td style={compactCellStyle}>{salarySlipData[0].PROFTAX}</td></>)
                                                                                        : (<><td style={compactCellStyle}></td><td style={compactCellStyle}></td></>)}
                                                                                </tr>
                                                                                {salarySlipData[0].LIC !== '0.00'
                                                                                    ? (<>
                                                                                        <tr>
                                                                                            <td style={compactCellStyle}></td>
                                                                                            <td style={compactCellStyle}></td>
                                                                                            <td style={compactCellStyle}></td>
                                                                                            <td style={compactCellStyle}></td>
                                                                                            <td style={compactCellStyle}></td>
                                                                                            <td style={compactCellStyle}>LIC</td>
                                                                                            <td style={compactCellStyle}>{salarySlipData[0].LIC}</td>
                                                                                        </tr></>)
                                                                                    : ''}

                                                                                {salarySlipData[0].CorporateNPS !== '0.00'
                                                                                    ? (
                                                                                        <>
                                                                                            <tr>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}>Corporate NPS</td>
                                                                                                <td style={compactCellStyle}>{salarySlipData[0].CorporateNPS}</td>
                                                                                            </tr></>)
                                                                                    : ''}
                                                                                {salarySlipData[0].Advance !== '0.00'
                                                                                    ? (
                                                                                        <>
                                                                                            <tr>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}></td>
                                                                                                <td style={compactCellStyle}>Advance</td>
                                                                                                <td style={compactCellStyle}>{salarySlipData[0].Advance}</td>
                                                                                            </tr></>)
                                                                                    : ''}
                                                                            </>
                                                                        )}

                                                                    </>
                                                                )}
                                                                {salarySlipData[0].Type === 'Consultancy' && (
                                                                    <>

                                                                        {/* Remuneration */}
                                                                        <tr>
                                                                            <td style={compactCellStyle}>Remuneration</td>
                                                                            <td style={compactCellStyle}>{salarySlipData[0].Remuneration_R}</td>
                                                                            <td style={compactCellStyle}>{salarySlipData[0].Remuneration_R}</td>
                                                                            <td style={compactCellStyle}>0.00</td>
                                                                            <td style={compactCellStyle}>{salarySlipData[0].Remuneration_R}</td>
                                                                            <td style={compactCellStyle}>TDS Consultancy</td>
                                                                            <td style={compactCellStyle}>{salarySlipData[0].TDSConsultancy}</td>
                                                                        </tr>
                                                                    </>
                                                                )}
                                                                {salarySlipData[0].Type === 'Apprenticeship' && (
                                                                    <>
                                                                        {/* stipend */}
                                                                        <tr>
                                                                            <td style={compactCellStyle}>stipend</td>
                                                                            <td style={compactCellStyle}></td>
                                                                            <td style={compactCellStyle}>{salarySlipData[0].stipend}</td>
                                                                            <td style={compactCellStyle}>0.00</td>
                                                                            <td style={compactCellStyle}>{salarySlipData[0].stipend}</td>
                                                                            <td style={compactCellStyle}>Other Deduction</td>
                                                                            <td style={compactCellStyle}>{salarySlipData[0].OtherDeduction}</td>
                                                                        </tr>
                                                                    </>
                                                                )}


                                                                <tr style={{ fontWeight: 'bold' }}>
                                                                    <td style={compactCellStyle}>GROSS EARNINGS</td>
                                                                    <td style={compactCellStyle}>{salarySlipData[0].RATEGROSSTOTAL}</td>
                                                                    <td style={compactCellStyle}>{salarySlipData[0].GROSSSALARY}</td>
                                                                    <td style={compactCellStyle}>0.00</td>
                                                                    <td style={compactCellStyle}>{salarySlipData[0].NETGROSSTOTAL}</td>
                                                                    <td style={compactCellStyle}>GROSS DEDUCTIONS</td>
                                                                    <td style={compactCellStyle}>{salarySlipData[0].GROSSDeduction}</td>
                                                                </tr>

                                                                <tr>
                                                                    <td colSpan="8">
                                                                        <p style={{ marginTop: '20px' }}><strong>Net Pay :</strong> {salarySlipData[0].NETPAY}</p>
                                                                        {/* <p>
                                                                    <strong>Net Pay in words :</strong> {capitalizeWords(toWords(Number(salarySlipData[0].NETPAY)))} Only
                                                                    </p> */}
                                                                        <p>
                                                                            <strong>Net Pay in words :</strong>{' '}
                                                                            {salarySlipData[0]?.NETPAY
                                                                                ? capitalizeWords(toWords(Number(salarySlipData[0].NETPAY)))
                                                                                : 'Invalid amount'}{' '}
                                                                            Only
                                                                        </p>
                                                                    </td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>
            <ToastContainer />

            <Modal show={showHistoryModal} onHide={handleClose} size="lg" backdrop="static">
                <Modal.Header closeButton className="bg-primary text-white">
                    <Modal.Title>
                        <i className="bi bi-megaphone-fill me-2"></i> Announcement
                    </Modal.Title>
                </Modal.Header>
                {/* // Help Manuals */}
                <Modal.Body className="p-4">
                    <div className="announcement-content">
                        <p className="text-dark" style={{ whiteSpace: 'pre-line', color: '#333', fontSize: "16px" }}>{announcementContent}</p>
                    </div>
                </Modal.Body>
            </Modal>
            {/* //Help manual pdf */}

            <Modal show={showHistoryModalpdf} onHide={handleClosepdf} size="lg" backdrop="static">
                <Modal.Header closeButton className="bg-primary text-white">
                    <Modal.Title>
                        <i className="bi bi-megaphone-fill me-2"></i> HR Policies & Procedures
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body className="p-4">
                    <div className="announcement-content">

                        {helpmanualContent && (
                            <div className="pdf-container">
                                <iframe
                                    src={helpmanualContent}
                                    width="100%"
                                    height="600px"
                                    title="PDF Preview"
                                />
                            </div>
                        )}

                    </div>
                </Modal.Body>
            </Modal>
        </div>



    );
};

export default Dashboard;
