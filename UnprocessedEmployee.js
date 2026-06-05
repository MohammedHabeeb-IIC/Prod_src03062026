import React, { useState, useEffect } from "react";
import DataTable from "react-data-table-component";
import { Button, MenuItem, Menu } from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import * as XLSX from "xlsx";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const UnprocessedEmployee = ({ tableData, handlesendSelectedItem }) => {

    const [unproceeesedData, setUnprocessedData] = useState(tableData);
    const [isFirstRender, setIsFirstRender] = useState(true);
    const [selectedRows, setSelectedRows] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [anchorEl, setAnchorEl] = useState(null);
    const [open, setOpen] = useState(false);

    const tablecolumns = [
        {
            name: "Employee Code",
            selector: (row) => row['Employee Code'],
            sortable: true,
            wrap: true,
            left: true,
            width: "150px",
        },
        {
            name: "Employee Name",
            selector: (row) => row['Employee Name'],
            sortable: true,
            wrap: true,
            left: true,
            width: "200px",
        },
        {
            name: "Sub Company",
            selector: (row) => row['Sub Company'],
            sortable: true,
            wrap: true,
            left: true,
            width: "200px",
        },
        {
            name: "Department",
            selector: (row) => row.Department,
            sortable: true,
            wrap: true,
            left: true,
            width: "200px",
        },
        {
            name: "Designation",
            selector: (row) => row.Designation,
            sortable: true,
            wrap: true,
            left: true,
            width: "200px",
        },
        {
            name: "Bank",
            selector: (row) => row.Bank,
            sortable: true,
            wrap: true,
            left: true,
            width: "100px",
        },
        {
            name: "Branch",
            selector: (row) => row.Branch,
            sortable: true,
            wrap: true,
            left: true,
            width: "200px",
        },
        {
            name: "Account No",
            selector: (row) => row['Account No.'],
            sortable: true,
            wrap: true,
            left: true,
            width: "150px",
        },
        {
            name: "IFSC Code",
            selector: (row) => row['IFSC CODE'],
            sortable: true,
            wrap: true,
            left: true,
            width: "150px",
        },
        {
            name: "Net Salary",
            selector: (row) => row['Net Salary'],
            sortable: true,
            wrap: true,
            left: true,
            width: "150px",
        },
        {
            name: "Salary Process Date",
            selector: (row) => row['Salary Process Date'],
            sortable: true,
            wrap: true,
            left: true,
            width: "200px",
        },
    ];

    useEffect(() => {
        if (isFirstRender) {
            setIsFirstRender(false); // Set to false after first render
        }
    }, [isFirstRender]);

    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
    };

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
        setOpen(true);
    };

    const handleClose = () => {
        setAnchorEl(null);
        setOpen(false);
    };

    const filteredData = unproceeesedData.filter(item =>
        Object.values(item).some(value =>
            String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    const handleRowSelected = (state) => {
        if (isFirstRender) return;
        setSelectedRows(state.selectedRows);
        const empList = state.selectedRows?.map((item) => item['Employee Code']);
        handlesendSelectedItem(empList);
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.text("Unprocessed Employee", 14, 10);

        const tableColumn = tablecolumns.map((col) => col.name);
        const tableRows = filteredData.map((row) => [
            row['Employee Code'],
            row['Employee Name'],
            row['Sub Company'],
            row.Department,
            row.Designation,
            row.Bank,
            row.Branch,
            row['Account No.'],
            row['IFSC CODE'],
            row['Net Salary'],
            row['Salary Process Date']
        ]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            columnStyles: tableColumn.reduce((styles, col) => {
                styles[col] = { cellWidth: 'auto' };  // Automatically adjust cell width based on content
                return styles;
            }, {}),
        });

        doc.save('Unprocessed Employee.pdf');
    }

    const handleExportExcel = () => {
        const exportData = selectedRows.length > 0 ? selectedRows : filteredData;

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Unprocessed Employee");
        XLSX.writeFile(wb, "Unprocessed Employee.xlsx");
    };

    return (
        <div className="container-fluid-new">
            <div className="row ">
                <div className="col-4">
                    {/* Search Box */}
                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        style={{
                            marginBottom: '10px',
                            marginLeft: '14px',
                            padding: '10px',
                            width: '100%',
                            maxWidth: '200px',
                            border: '1px solid #ccc',
                            borderRadius: '4px',
                        }}
                    />
                </div>
                <div className="col-8 text-end" style={{ paddingTop: '5px', paddingRight: '15px' }}>
                    <Button
                        onClick={handleClick}
                        color="error"
                    >
                        Export<ArrowDropDownIcon />
                    </Button>
                    <Menu
                        anchorEl={anchorEl}
                        open={open}
                        onClose={handleClose}
                    >
                        <MenuItem onClick={handleExportExcel}>
                            Excel
                        </MenuItem>
                        <MenuItem onClick={handleExportPDF}>
                            PDF
                        </MenuItem>
                    </Menu>
                </div>
            </div>

            <div className="mt-2">
                <DataTable
                    columns={tablecolumns}
                    data={filteredData}
                    pagination
                    highlightOnHover
                    striped
                    responsive
                    paginationRowsPerPageOptions={[10, 20, 50, 100, 200]}
                    paginationComponentOptions={{
                        rowsPerPageText: 'Rows per page:',
                        rangeSeparatorText: 'of',
                        selectAllRowsItem: true,
                        selectAllRowsItemText: 'All',
                    }}
                    selectableRows
                    selectableRowsHighlight
                    onSelectedRowsChange={handleRowSelected}
                // clearSelectedRows={selectedRows.length === 0} // Optional: to clear selection when none selected
                />
            </div>
        </div>
    );
};

export default UnprocessedEmployee;
