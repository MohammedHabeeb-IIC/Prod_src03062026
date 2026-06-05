import { Link } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";
import { useGlobal } from "./GlobalContext";
import './Dashboard.css'; // Import the CSS file for styling
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useState, useEffect } from "react";
import config from "./config";

const Dashboard = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const { globalValue, setGlobalValue } = useGlobal();

    const [empName, setEmpName] = useState();
    const [empID, setEmpID] = useState();
    const [empDesig, setEmpDesig] = useState();
    const [empEmail, setEmpEmail] = useState();
    const [empPhone, setEmpPhone] = useState();
    const [empManager, setempManager] = useState();
    const [empCode, setempCode] = useState();

    const [data, setData] = useState([]);

    const handleLogout = () => {
        logout();
        setGlobalValue("Guest");
        navigate("/login");
    };

    useEffect(() => {

        const loadEmployeeData = async () => {
            try {

                const employee = globalValue;

                //console.log(employee);

                const subRes = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeDashboardView}/${employee}`);

                const data = await subRes.json();
                //console.log("Fetched SubDept:", data);


                setEmpName(data.empname);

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


    return (
        <div className="container form-container_tab mt-3">
            <div className="row">
                <div className="col-sm-4">
                    <div className="card">
                        <div className="card-body card_height">
                            <div className="d-flex justify-content-between">
                                <span className="text-start">
                                    <h6>How I Appear</h6>
                                </span>
                                <span className="text-end">
                                    <Link className="acolor" to="/employeeupdate">Edit</Link>
                                </span>
                            </div>
                            <div className="row mt-3">
                                <div className="text-center col-sm-3">
                                    <img
                                        src="/selfimage.png"
                                        className="img-circle"
                                        style={{ width: '60px', height: '60px' }}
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
                            <div>
                                <h6 style={{ float: 'left' }}>Leave</h6>
                                <span style={{ float: 'right' }}>
                                    {/* <a href="anil" className="acolor">Summary</a>
                                    <a href="anil" className="acolor">Apply</a> */}
                                </span>
                            </div>
                            <div className="highcharts-figure mt-5">
                                <div id="container">
                                    <ResponsiveContainer width="100%" >
                                        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                            <XAxis dataKey="leaveType" hide />
                                            <YAxis hide />
                                            <YAxis />
                                            <Tooltip />

                                            <Bar dataKey="leaveBalance" fill="#005bea" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
               {/* <div className="col-sm-4">
                    <div className="card">
                        <div className="card-body card_height">
                            <h6>Attendance</h6>
                        </div>
                    </div>
                                </div>*/}
            </div>
            {/*<div className="row mt-4">
                <div className="col-sm-4">
                    <div className="card">
                        <div className="card-body card_height">
                            <h6>Help Desk</h6>
                        </div>
                    </div>
                </div>
                <div className="col-sm-4">
                    <div className="card">
                        <div className="card-body card_height">
                            <h6>Rating</h6>
                        </div>
                    </div>
                </div>
                <div className="col-sm-4">
                    <div className="card">
                        <div className="card-body card_height">
                            <h6>Downloads</h6>
                        </div>
                    </div>
                </div>
                            </div>*/}
        </div>

    );
};

export default Dashboard;
