import React, { useState, useEffect, useRef } from "react";
import * as XLSX from "xlsx"; // For Excel export
import DataTable from "react-data-table-component";
import config from "./config";
import axios from "axios";
import { Container, Tab, Tabs, Form, Button, Spinner, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useGlobal } from "./GlobalContext";
import { ToastContainer, toast } from "react-toastify";
import { useAuth } from "./AuthContext";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { FaDownload } from "react-icons/fa";

const PayRoll = () => {

    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [excelData, setExcelData] = useState([]);
    const fileInputRef = useRef(null);
    const { globalValue, setGlobalValue } = useGlobal();

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
   
        setFile(file);
   
        if (file) {
            const reader = new FileReader();
   
            reader.onload = (e) => {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: "array" });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];
   
                // Parse with empty cell preservation
                const rawData = XLSX.utils.sheet_to_json(sheet, { defval: "" });
   
                // Clean __EMPTY, __EMPTY_1, etc.
                const cleanedData = rawData.map(row => {
                    const cleanedRow = {};
                    for (const key in row) {
                        if (!key.startsWith("__EMPTY")) {
                            cleanedRow[key] = row[key];
                        }
                    }
                    return cleanedRow;
                });
   
                setExcelData(cleanedData);
                //console.log(cleanedData);
            };
   
            reader.readAsArrayBuffer(file);
        }
    };

    const UploadData = async (e) => {
    e.preventDefault();

    if (!file) {
        alert("Please select a file!");
        fileInputRef.current.focus();
        return;
    }

    setLoading(true); // Show loader

    const xmldata = generateXML(excelData);
    //console.log(xmldata);

    try {
        const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertEmployeesPayRolldata}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                xmlData: xmldata,
            }),
        });

        if (!response.ok) {
            throw new Error("Failed to send XML data");
        }

        const json = await response.json();

        // Convert JSON to tab-separated text
        const header = "Employeecode\tSalaryMonth\tStatusMessage";
        const rows = json.map(item =>
            `${item.employeecode}\t${item.salaryMonth}\t${item.statusMessage}`
        );
        const fileContent = [header, ...rows].join("\n");

        // Download as .txt file
        const blob = new Blob([fileContent], { type: "text/plain" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "PayslipUploadResult.txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

    } catch (error) {
        console.error("Upload error:", error);
        alert("Upload failed. Please try again.");
    } finally {
        setLoading(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }
};


    const escapeXml = (unsafe) =>
  unsafe?.toString().replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '"': return '&quot;';
      case "'": return '&apos;';
      default: return c;
    }
  });

const sanitize = (val) => 
  (val === undefined || val === null || (typeof val === "string" && val.trim() === ""))
    ? ""
    : escapeXml(val);


const generateXML = (data) => {    
    const xmlString = data.reduce((xml, employee) => {
        if (!employee["Employee code"]) return xml; // Skip if no employee code

        const payslipXML = `
<Payslip>
  <Employeecode>${escapeXml(employee["Employee code"])}</Employeecode>
  <EmployeeName>${escapeXml(employee["Employee Name"])}</EmployeeName>
  <DOJ>${escapeXml(employee["DOJ"])}</DOJ>
  <Department>${escapeXml(employee["Department"])}</Department>
  <Designation>${escapeXml(employee["Designation"])}</Designation>
  <Location>${escapeXml(employee["Location"] || "N/A")}</Location>
  <TaxRegime>${escapeXml(employee["TaxRegime"] || "Old")}</TaxRegime>
  <BankAcNo>${sanitize(employee["BankAcNo"])}</BankAcNo>
  <UANNumber>${sanitize(employee["UANNumber"])}</UANNumber>
  <PFNumber>${sanitize(employee["PFNumber"])}</PFNumber>
  <ESINumber>${sanitize(employee["ESINumber"])}</ESINumber>
  <TotalDays>${sanitize(employee["TotalDays"])}</TotalDays>
  <PaidDays>${sanitize(employee["PaidDays"])}</PaidDays>
  <ArrearDays>${sanitize(employee["ArrearDays"])}</ArrearDays>
  <Remuneration_R>${sanitize(employee["Remuneration(R)"])}</Remuneration_R>
  <Basic_R>${sanitize(employee["Basic(R)"])}</Basic_R>
  <HRA_R>${sanitize(employee["HRA(R)"])}</HRA_R>
  <Conveyance_R>${sanitize(employee["Conveyance(R)"])}</Conveyance_R>
  <RATEGROSSTOTAL>${sanitize(employee["RATEGROSSTOTAL"])}</RATEGROSSTOTAL>
  <Remuneration>${sanitize(employee["Remuneration"])}</Remuneration>
  <stipend>${sanitize(employee["stipend"])}</stipend>
  <Basic>${sanitize(employee["Basic"])}</Basic>
  <HRA>${sanitize(employee["HRA"])}</HRA>
  <Conveyance>${sanitize(employee["Conveyance"])}</Conveyance>
  <GROSSSALARY>${sanitize(employee["GROSSSALARY"])}</GROSSSALARY>
  <NETGROSSTOTAL>${sanitize(employee["NETGROSSTOTAL"])}</NETGROSSTOTAL>
  <PF>${sanitize(employee["PF"])}</PF>
  <ESI>${sanitize(employee["ESI"])}</ESI>
  <TDS>${sanitize(employee["TDS"])}</TDS>
  <PROFTAX>${sanitize(employee["PROFTAX"])}</PROFTAX>
  <Advance>${sanitize(employee["Advance"])}</Advance>
  <LIC>${sanitize(employee["LIC"])}</LIC>
  <OtherDeduction>${sanitize(employee["Other Deduction"])}</OtherDeduction>
  <TDSConsultancy>${sanitize(employee["TDS Consultancy"])}</TDSConsultancy>
  <CorporateNPS>${sanitize(employee["Corporate NPS"])}</CorporateNPS>
  <GROSSDeduction>${sanitize(employee["GROSS Deduction"])}</GROSSDeduction>
  <NETPAY>${sanitize(employee["NETPAY"])}</NETPAY>
  <PAN>${escapeXml(employee["PAN"])}</PAN>
  <Type>${escapeXml(employee["Type"]?.trim() || "Regular")}</Type>
  <SalaryMonth>${escapeXml(employee["SalaryMonth"])}</SalaryMonth>

   <Basic_AR>${sanitize(employee["Basic(ARREAR)"])}</Basic_AR>
  <HRA_AR>${sanitize(employee["HRA(ARREAR)"])}</HRA_AR>
  <Conveyance_AR>${sanitize(employee["Conveyance(ARREAR)"])}</Conveyance_AR>
  <Remuneration_AR>${sanitize(employee["Remuneration(ARREAR)"])}</Remuneration_AR>
  <GROSSARREAR_AR>${sanitize(employee["GROSSARREAR"])}</GROSSARREAR_AR>
  <LWP>${sanitize(employee["LWP"])}</LWP>
</Payslip>`;

        return xml + payslipXML;
    }, "");

    return `<NewDataSet>${xmlString}\n</NewDataSet>`;
};



    return (<div className="container mt-4">
        <div className="container form-container topbar_margin" >

            <div className="row justify-content-center mt-3">
                <div className="col-auto d-flex align-items-center gap-2">


                    <input
                        type="file"
                        accept=".xls,.xlsx"
                        className="form-control"
                        style={{ width: "285px" }}
                        onChange={handleFileUpload}
                        ref={fileInputRef}

                    />

                    <button type="button" className="btn btn-primary btn_color" onClick={UploadData} disabled={loading}>
                        {loading ? (
                            <>
                                <span className="spinner-border spinner-border-sm"></span> Uploading...
                            </>
                        ) : (
                            "Upload File"
                        )}
                    </button>
                </div>
            </div>
        </div >
    </div>
    );
};

export default PayRoll;