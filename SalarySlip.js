import React from "react";
import "./SalarySlip.css"; // Move your styles into this file

const SalarySlip = () => (
  <div className="payslip-container">
    <div className="header-section">
      <div className="logo">
        <img src="/iiclogo.png" alt="Company Logo" />
      </div>
      <div className="header-text">
        <div className="header">IIC TECHNOLOGIES LIMITED</div>
        <div className="address">
          8-2-350/5/B-22, Road No.3, Banjara Hills, Hyderabad-500 034
        </div>
        <div className="sub-header">
          Payslip for the month of <strong>January 2019</strong>
        </div>
      </div>
    </div>

    <table>
      <tbody>
        <tr>
          <th>Emp Code</th><td>ARMG4695</td>
          <th>Bank Name</th><td>SBI</td>
        </tr>
        <tr>
          <th>Emp Name</th><td>ANIL REDDY MULAGUNDLA</td>
          <th>A/C No</th><td>20215148220</td>
        </tr>
        <tr>
          <th>Dept</th><td>HXXSSX</td>
          <th>Days Paid</th><td>31.0</td>
        </tr>
        <tr>
          <th>DOJ</th><td>25-08-2014</td>
          <th>PF No</th><td>AP / 32632 / 4937</td>
        </tr>
      </tbody>
    </table>

    <div className="clearfix">
      <div className="column">
        <h4 className="heading_style">Earnings</h4>
        <table>
          <tbody>
            <tr><td>Basic</td><td>21526.00</td></tr>
            <tr><td>HRA</td><td>8610.00</td></tr>
            <tr><td>Conveyance</td><td>2981.00</td></tr>
            <tr><td>Other Allow</td><td>0.00</td></tr>
            <tr><th>Total Earnings</th><th>33118.00</th></tr>
          </tbody>
        </table>
      </div>

      <div className="column">
        <h4 className="heading_style">Deductions</h4>
        <table>
          <tbody>
            <tr><td>PF EMP</td><td>1800.00</td></tr>
            <tr><td>P Tax</td><td>200.00</td></tr>
            <tr><td>ESI</td><td>0.00</td></tr>
            <tr><td>TDS</td><td>0.00</td></tr>
            <tr><td>Other Ded</td><td>0.00</td></tr>
            <tr><td>LIC</td><td>0.00</td></tr>
            <tr><td>Advances</td><td>0.00</td></tr>
            <tr><th>Total Ded</th><th>2000.00</th></tr>
          </tbody>
        </table>
      </div>
    </div>

    <h4 className="text-end heading_style">Net Pay: <strong>31118.00</strong></h4>

    <div className="signature">
      <p>For IIC Technologies Limited</p>
      <p><strong>Accountant</strong></p>
    </div>
  </div>
);

export default SalarySlip;
