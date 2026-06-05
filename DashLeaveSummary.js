import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import DataTable from "react-data-table-component";
import axios from "axios";
import { useGlobal, useSelectedEmployee } from "./GlobalContext";
import '@fortawesome/fontawesome-free/css/all.min.css';
import config from "./config";

const DashLeaveSummary = () => {
  const { globalValue } = useGlobal();
  const [selectedEmployeeCode] = useSelectedEmployee();
  const [attendanceData1, setAttendanceData1] = useState([]);
  const [expandedRows, setExpandedRows] = useState([]);

  const toggleRow = (rowIndex) => {
    setExpandedRows((prev) =>
      prev.includes(rowIndex)
        ? prev.filter((i) => i !== rowIndex)
        : [...prev, rowIndex]
    );
  };

  const fetchAttendanceData = async () => {
    try {
      const empCode = selectedEmployeeCode || globalValue;
      const response = await axios.get(
        `${config.apiBaseUrl}${config.endpoints.GetLeaveBalanceSummaryByEmp}/${empCode}`
      );

      const transformedData = response.data.map((item, index) => ({
        ...item,
        index,
        plainLeaveType: item["Leave Type"].replace(/<[^>]*>/g, "").trim(),
        transactions: [
          {
            date: "",
            opening: "",
            credit: "",
            debit: "",
            closing: "",
            remarks: "",
          },
          ,
        ],
      }));

      setAttendanceData1(transformedData);
    } catch (error) {
      console.error("Error fetching leave data:", error);
    }
  };

  useEffect(() => {
    fetchAttendanceData();
  }, []);

  const columns = [
    { name: "Leave Type", selector: row => row.plainLeaveType },
    { name: "Leave Name", selector: row => row["Leave Name"] },
    { name: "Leave Balance", selector: row => row["Leave Balance"] },
  ];

  const ExpandedComponent = ({ data }) => (
    <div className="p-3">
      <table className="table table-bordered table-sm mb-0" style={{fontSize:'small'}}>
        <thead className="table-light">
          <tr>
            <th>Transaction Date</th>
            <th>Opening Balance</th>
            <th>Credit</th>
            <th>Debit</th>
            <th>Closing Balance</th>
            <th>Remarks</th>
          </tr>
        </thead>
        <tbody>
          {data.transactions.map((tx, idx) => (
            <tr key={idx}>
              <td>{tx.date}</td>
              <td>{tx.opening}</td>
              <td>{tx.credit}</td>
              <td>{tx.debit}</td>
              <td>{tx.closing}</td>
              <td>{tx.remarks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const customTableStyles = {
    table: {
      style: {
        width: "100%",
        minWidth: "800px",
      },
    },
    headRow: {
      style: {
        fontSize: "12px",
        fontWeight: "bold",
        backgroundColor: "#f8f9fa",
      },
    },
    rows: {
      style: {
        fontSize: "12px",
        padding: "12px",
        cursor: "pointer",
      },
    },
  };

  return (
    <div className="container-fluid-new topbar_margin">
      <div className="container-fluid-new">
        <div className="mt-4">
          <DataTable
            columns={columns}
            data={attendanceData1}
            highlightOnHover
            striped
            customStyles={customTableStyles}
            //expandableRows
            //expandableRowsComponent={ExpandedComponent}
            //expandableRowExpanded={(row) => expandedRows.includes(row.index)}
            //onRowClicked={(row) => toggleRow(row.index)}
            //expandOnRowClicked
           
          />
        </div>
      </div>
    </div>
  );
};

export default DashLeaveSummary;
