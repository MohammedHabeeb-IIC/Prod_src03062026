import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';

import { Card, CardContent, Typography, LinearProgress, Box, Grid, Avatar, Accordion, AccordionSummary, AccordionDetails, TextField, Select, Autocomplete, MenuItem, FormControl, InputLabel, Button, IconButton, Switch, FormControlLabel, CircularProgress } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PersonIcon from '@mui/icons-material/Person';
import config from "./config";
import { useLocation } from 'react-router-dom';
import { useGlobal } from "./GlobalContext";
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt';
import HourglassFullIcon from '@mui/icons-material/HourglassFull';
import { ToastContainer, toast } from "react-toastify";

import axios from "axios";


const AddEmployee = () => {

    const navigate = useNavigate();
    const location = useLocation();

    const { globalValue, setGlobalValue } = useGlobal();

    const [expanded, setExpanded] = useState(['panel1']);
    const [salutationData, setSalutationData] = useState([]);
    const [countryData, setCountryData] = useState([]);
    const [positionData, setPositionData] = useState([]);
    const [optSubDepartment, setoptSubDepartment] = useState([]);
    const [optSubBranch, setoptSubBranch] = useState([]);
    const [selectedBranch, setSelectedBranch] = useState("");
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [selectedPerCountry, setSelectedPerCountry] = useState('');
    const [selectedCurCountry, setSelectedCurCountry] = useState('');
    const [selectedPerState, setSelectedPerState] = useState('');
    const [selectedCurState, setSelectedCurState] = useState('');
    const [perStateOptions, setPerStateOptions] = useState([]);
    const [optCurState, setoptCurState] = useState([]);
    const [cityOptions, setCityOptions] = useState([]);
    const [optCurCity, setoptCurCity] = useState([]);

    const [profileImage, setProfileImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const [isChecked, setIsChecked] = useState(false);

    const [bioMetricCheck, setBioMetricCheck] = useState([]);
    const [isDuplicate, setIsDuplicate] = useState(false);

    const [child, setChild] = useState([
        { name: '', dob: '', gender: '', remarks: '' }
    ]);

    const [qualifications, setQualifications] = useState([
        { qualification: '', specialisation: '', mode: '', yearOfPass: '', school: '', board: '', grade: '', percentage: '' }
    ]);

    const [workExperience, setWorkExperience] = useState([
        { companyName: '', fromDate: '', toDate: '', experience: '', designation: '', jobDescription: '' }
    ]);

    const [healthInsuranceData, setHealthInsuranceData] = useState([
        {
            nomineeName: '',
            dob: '',
            gender: '',
            relationship: '',
            healthInsuranceCode: '',
            sumAssured: '',
            companyName: '',
            companyCode: '',
            issueDate: '',
            validUpto: ''
        }
    ]);

    const [formBasicData, setFormBasicData] = useState({
        employecode: "",
        middlename: "",
        dateofjoining: "",
        mathername: "",
        email: "",
        employetypesecond: "",
        employetype: "1", //#Changed
        employeetypename: "",//for card
        salutation: "",
        lastname: "",
        dateofbirth: "",
        gender: "",
        mobilenumber: "",
        firstname: "",
        bloodgroup: "",
        fathername: "",
        biometricid: "",
        nationality: "",
        employetype1: "",
        contractualId: "",
        employestatus: "1", //#Changed
        dateofconformation: "",
        DOL: "",
        probationperioddays: "",
        DOR: "",
        dateOfRetirement: "",

        subCompany: "",
        designation: "",
        grade: "",
        department: "", //optSubDepartment
        branch: "", //optSubBranch
        level: "",
        subDepartment: "",
        subBranch: "",//optSubBranch
        reportingManager: null,
        reportingManagername: "",//for card
        functionalManager: null,

        personalEmail: "",
        permanentAddress: "",
        permanentCountry: "",//selectedPerCountry
        permanentState: "",//selectedPerState
        permanentCity: "",
        permanentZip: "",
        maritalStatus: "",
        currentAddress: "",
        currentCountry: "",//selectedCurCountry
        currentState: "",//selectedCurState
        currentCity: "",
        currentZip: "",
        religion: "",
        dateOfMarriage: null,
        spouseName: "",
        spouseDOB: null,

        childrenXML: child,
        qualificationsXML: qualifications,
        workExperienceXML: workExperience,
        healthInsuranceDataXML: healthInsuranceData

    });

    const { employeeCode, editMode } = location.state || {};

    const [selectedEmployee, setSelectedEmployee] = useState("");
    const [search, setSearch] = useState("");
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        
            fetchEmployees(search);
        
    }, [search]);

    const fetchEmployees = async (inputValue) => {
        if (inputValue.length < 2) return; // Avoid unnecessary API calls for short inputs
        setLoading(true);
        setOptions([]); // Clear previous options

        const keyValue = inputValue;
        const actionUser = globalValue; // Make sure `globalValue` is set properly
        const dirFlag = "D";

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeAutoComplete}/${keyValue}/${actionUser}/${dirFlag}`);
            const data = await response.json();

            if (Array.isArray(data)) {
                setOptions(data); // Store full objects for better control
            } else {
                console.error("Unexpected response format:", data);
                setOptions([]);
            }
        } catch (error) {
            console.error("Error fetching employees:", error);
            setOptions([]);
        } finally {
            setLoading(false);
        }
    };

    const handleEmpChange = (event, value) => {
        // Handle change when a value is selected
        if (value) {
            const employeeId = value.name.split(" ~ ")[0]; // Extract employee ID from the value
            setFormBasicData((prevData) => ({
                ...prevData,
                reportingManager: employeeId || null,
            }));
        }
    };

    const handleEmpInputChange = (event, value) => {
        setSearch(value); // Update the search term as user types
    };

    useEffect(() => {
        fetchData();
        fetchTableData();
    }, []);

    useEffect(() => {
        if (employeeCode) {
            fetchEmployeeData(employeeCode);
        }
    }, [employeeCode]);

    useEffect(() => {
        if (selectedDepartment) {
            fetchSubDepartment(selectedDepartment);
        } else {
            setoptSubDepartment([]);
        }
    }, [selectedDepartment]);

    useEffect(() => {
        if (selectedBranch) {
            fetchSubBranch(selectedBranch);
        } else {
            setoptSubBranch([]);
        }
    }, [selectedBranch]);

    const handleSwitchChange = (event) => {
        setIsChecked(event.target.checked);
    };

    const fetchData = async () => {
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getSalutation}`);
            const data = await response.json();
            setSalutationData(data[0]);

            const empPerRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getCountryData}`);
            const empPerData = await empPerRes.json();
            setCountryData(empPerData);

            const empResponse = await fetch(`${config.apiBaseUrl}${config.endpoints.getEmpPosition}`);
            const empData = await empResponse.json();
            setPositionData(empData[0]);

        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const fetchTableData = async () => {
        try {
            const reqData = {
                SUBCOMPANYCODE: '',
                DEPARTMENTCODE: '',
                SUBDEPARTMENTCODE: '',
                GRADECODE: '',
                DESIGNATIONCODE: '',
                LEVELCODE: '',
                EMPLOYEECODE: '',
                EMPNAME: '',
                BRANCHCODE: '',
                SUBBRANCHCODE: '',
                ACTIONUSER: globalValue,
                EMPSTATUS: '', //#Changed 1,2,3,4
                EMPTYPE: '',
                ACTION: 'R',
                PAGENUMBER: '0',
                PAGESIZE: '7000',
                FROMDATE: '',
                TODATE: '',
                SEARCHBY: '',
                REPORTING: ''
            };

            const response = await axios.post(`${config.apiBaseUrl}${config.endpoints.GetManageEmployeeSearch}`, reqData);
            const lastFourDigits = response.data.map(item => item['Employee Code'].slice(-4));

            setBioMetricCheck(lastFourDigits);

        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const handlePanelChange = (panel) => (event, isExpanded) => {
        setExpanded((prevExpanded) => {
            if (isExpanded) {
                return [...prevExpanded, panel];
            } else {
                return prevExpanded.filter((item) => item !== panel);
            }
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormBasicData((prevData) => ({
            ...prevData,
            [name]: value,
        }));

        if (name === 'biometricid' && !/^\d{0,4}$/.test(value)) {
            // Allow only numbers and up to 4 digits
            return;
        }

        // Real-time check for duplicate value
        const isDuplicate = bioMetricCheck.includes(value);
        setIsDuplicate(isDuplicate);
    };

    const handleImageClick = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => handleImageSelection(e);
        input.click();
    };

    const handleImageSelection = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
                setProfileImage(file);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAddRow = () => {
        setChild([...child, { name: '', dob: '', gender: '', remarks: '' }]);
    };

    const handleRemoveRow = (index) => {
        if (index > 0) {
            const newRows = [...child];
            newRows.splice(index, 1);
            setChild(newRows);
        }
    };

    const handleInputChange = (index, field, value) => {
        const newRows = [...child];
        newRows[index][field] = value;
        setChild(newRows);
    };

    const handleAddQualification = () => {
        setQualifications([
            ...qualifications,
            { qualification: '', specialisation: '', mode: '', yearOfPass: '', school: '', board: '', grade: '', percentage: '' }
        ]);
    };

    const handleRemoveQualification = (index) => {
        if (qualifications.length > 1) {
            const newQualifications = [...qualifications];
            newQualifications.splice(index, 1);
            setQualifications(newQualifications);
        }
    };

    const handleQualificationChange = (index, field, value) => {
        const updatedQualifications = [...qualifications];
        updatedQualifications[index][field] = value;
        setQualifications(updatedQualifications);
    };

    const handleAddWorkExperience = () => {
        setWorkExperience([
            ...workExperience,
            { companyName: '', fromDate: '', toDate: '', experience: '', designation: '', jobDescription: '' }
        ]);
    };

    const handleRemoveWorkExperience = (index) => {
        if (workExperience.length > 1) {
            const newExperience = [...workExperience];
            newExperience.splice(index, 1);
            setWorkExperience(newExperience);
        }
    };

    const handleWorkExperienceChange = (index, field, value) => {
        const updatedExperience = [...workExperience];
        updatedExperience[index][field] = value;
        setWorkExperience(updatedExperience);
    };

    const handleAddHealthInsurance = () => {
        setHealthInsuranceData([
            ...healthInsuranceData,
            {
                nomineeName: '',
                dob: '',
                gender: '',
                relationship: '',
                healthInsuranceCode: '',
                sumAssured: '',
                companyName: '',
                companyCode: '',
                issueDate: '',
                validUpto: ''
            }
        ]);
    };

    const handleRemoveHealthInsurance = (index) => {
        if (healthInsuranceData.length > 1) {
            const newData = [...healthInsuranceData];
            newData.splice(index, 1);
            setHealthInsuranceData(newData);
        }
    };

    const handleHealthInsuranceChange = (index, field, value) => {
        const updatedData = [...healthInsuranceData];
        updatedData[index][field] = value;
        setHealthInsuranceData(updatedData);
    };

    const handlePositionChange = async (e, type) => {
        const selectedValue = e.target.value;

        if (type === 'department') {
            setSelectedDepartment(selectedValue);
            if (selectedValue) {
                fetchSubDepartment(selectedValue);
                setFormBasicData(prev => ({ ...prev, department: selectedValue }));
            } else {
                setoptSubDepartment([]);
            }
        } else if (type === 'branch') {
            setSelectedBranch(selectedValue);
            if (selectedValue) {
                fetchSubBranch(selectedValue);
                setFormBasicData(prev => ({ ...prev, branch: selectedValue }));
            } else {
                setoptSubBranch([]);
            }
        }
    };

    const fetchSubDepartment = async (deptID) => {
        try {
            const subRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getSubdepartments}/${deptID}`);
            const data = await subRes.json();
            setoptSubDepartment(data);
        } catch (error) {
            console.error("Error fetching SubDept:", error);
            setoptSubDepartment([]);;
        }
    };

    const fetchSubBranch = async (branchID) => {
        try {
            const subBranchRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getSubBranchData}/${branchID}`);
            const data = await subBranchRes.json();
            setoptSubBranch(data);
        } catch (error) {
            console.error("Error fetching SubBranch:", error);
            setoptSubBranch([]);;
        }
    };

    const handleCountryChange = async (e, type) => {
        const selectedId = e.target.value;

        if (type === 'permanent') {
            setSelectedPerCountry(selectedId);
            setFormBasicData(prev => ({ ...prev, permanentCountry: selectedId }));

            if (selectedId) {
                await fetchStates(selectedId, 'permanent');
            } else {
                setPerStateOptions([]);
            }
        } else if (type === 'current') {
            setSelectedCurCountry(selectedId);
            setFormBasicData(prev => ({ ...prev, currentCountry: selectedId }));

            if (selectedId) {
                await fetchStates(selectedId, 'current');
            } else {
                setoptCurState([]);
            }
        }
    };

    const handleStateChange = async (e, type) => {
        const selectedId = e.target.value;

        if (type === 'permanent') {
            setSelectedPerState(selectedId);
            setFormBasicData(prev => ({ ...prev, permanentState: selectedId }));

            if (selectedId) {
                await fetchCities(selectedId, 'permanent');
            } else {
                setCityOptions([]);
            }
        } else if (type === 'current') {
            setSelectedCurState(selectedId);
            setFormBasicData(prev => ({ ...prev, currentState: selectedId }));

            if (selectedId) {
                await fetchCities(selectedId, 'current');
            } else {
                setoptCurCity([]);
            }
        }
    };

    const fetchStates = async (countryID, type) => {
        try {
            const empPerRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getStateData}/${countryID}`);
            const data = await empPerRes.json();
            if (type === 'permanent') {
                setPerStateOptions(data);
            } else if (type === 'current') {
                setoptCurState(data);
            }
        } catch (error) {
            console.error("Error fetching states:", error);
        }
    };

    const fetchCities = async (stateID, type) => {
        try {
            const empPerRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getCityData}/${stateID}`);
            const data = await empPerRes.json();
            if (type === 'permanent') {
                setCityOptions(data);

            } else if (type === 'current') {
                setoptCurCity(data);
            }
        } catch (error) {
            console.error("Error fetching cities:", error);
        }
    };

    const fetchEmployeeData = async (empcode) => {

        const employeeId = 0;

        const empAllData = await fetch(`${config.apiBaseUrl}${config.endpoints.GetNewEmployeeData}/${employeeId}/${empcode}`);
        const empData = await empAllData.json();

        const empId = empData[0].employeeID;

        const empChildData = await fetch(`${config.apiBaseUrl}${config.endpoints.GetSPSELMSTEMPLOYEEOTHERDETAILS}/${empId}`);
        const childData = await empChildData.json();

        const empHelthData = await fetch(`${config.apiBaseUrl}${config.endpoints.GetSELMSTEMPLOYEEINSURANCEINFORMATION}/${empcode}`); // empcode
        const HealthData = await empHelthData.json();

        fetchSubDepartment(empData[0].departmentCode);
        fetchSubBranch(empData[0].locationCode);

        fetchStates(empData[0].countryCodes1, 'permanent')
        fetchStates(empData[0].countryCodes2, 'current')

        fetchCities(empData[0].stateCodes1, 'permanent')
        fetchCities(empData[0].stateCodes2, 'current')

        // setIsChecked(empData[0].isEssUser === 1 ? true : false) //isEssUser : 0
        setIsChecked(empData[0].isWebCheckinAllowed) //isWebCheckinAllowed:false

        setImagePreview(empData[0].photo)

        formBasicData.employecode = empData[0].employeeCode;
        formBasicData.salutation = empData[0].salutation;
        formBasicData.firstname = empData[0].firstName;
        formBasicData.middlename = empData[0].middleName;
        formBasicData.lastname = empData[0].lastName;
        formBasicData.bloodgroup = empData[0].bloodGroupCode;
        formBasicData.dateofjoining = empData[0].dateOfJoining ? empData[0].dateOfJoining.split("T")[0] : null;
        formBasicData.dateofbirth = empData[0].dateOfBirth ? empData[0].dateOfBirth.split("T")[0] : null;
        formBasicData.fathername = empData[0].fatherName;
        formBasicData.mathername = empData[0].motherName;
        formBasicData.gender = empData[0].sex;
        formBasicData.biometricid = empData[0].staffID;
        formBasicData.nationality = empData[0].nationality;
        formBasicData.email = empData[0].officeEMail;
        formBasicData.mobilenumber = empData[0].mobile;
        formBasicData.employetype = empData[0].employeeTypeCode;
        formBasicData.employeetypename = empData[0].employeeTypeName;
        formBasicData.employestatus = empData[0].salaried;
        formBasicData.dateofconformation = empData[0].confirmationDate ? empData[0].confirmationDate.split("T")[0] : null;
        formBasicData.probationperioddays = empData[0].noticePeriod;


        formBasicData.subCompany = empData[0].costCenterCode;
        formBasicData.department = empData[0].departmentCode;
        formBasicData.subDepartment = empData[0].subDepartmentCode;
        formBasicData.designation = empData[0].designationCode;
        formBasicData.branch = empData[0].locationCode;
        formBasicData.subBranch = empData[0].unitCode;
        formBasicData.grade = empData[0].gradeCode;
        formBasicData.level = empData[0].levelCode;
        formBasicData.reportingManager = empData[0].reportingCode;
        formBasicData.reportingManagername = empData[0].supervisorName;
        formBasicData.functionalManager = empData[0].functionalCode;

        formBasicData.personalEmail = empData[0].personalEMail;
        formBasicData.maritalStatus = empData[0].maritalID;
        formBasicData.religion = empData[0].religion;
        formBasicData.permanentAddress = empData[0].addressLine1;
        formBasicData.currentAddress = empData[0].addressLine3;
        formBasicData.dateOfMarriage = empData[0].dateOfMarriage ? empData[0].dateOfMarriage.split("T")[0] : null;
        formBasicData.permanentCountry = empData[0].countryCodes1;
        formBasicData.currentCountry = empData[0].countryCodes2;
        formBasicData.spouseName = empData[0].maritalStatusName;
        formBasicData.permanentState = empData[0].stateCodes1;
        formBasicData.currentState = empData[0].stateCodes2;
        formBasicData.spouseDOB = empData[0].spouseDOB ? empData[0].spouseDOB.split("T")[0] : null;
        formBasicData.permanentCity = empData[0].cityCodes1;
        formBasicData.currentCity = empData[0].cityCodes2;
        formBasicData.permanentZip = empData[0].zipCode1;
        formBasicData.currentZip = empData[0].zipCode2;


        if (childData && childData[0] && childData[0].length > 0) {
            const formattedChildren = childData[0].map((childData) => ({
                name: childData.CHILDNAME || '',
                dob: childData.CHILDDOB ? childData.CHILDDOB.split(" ")[0].split('-').reverse().join('-') : '',
                gender: childData.CHILDGENDER || '',
                remarks: childData.REMARKS || '',
            }));
            setChild(formattedChildren);
        }

        if (childData && childData[1] && childData[1].length > 0) {
            const formattedQualifications = childData[1].map((qualData) => ({
                qualification: qualData.QUALIFICATIONCODE || '',
                specialisation: qualData.FK_SPECIFICATIONID,
                mode: qualData.QUALIFICATION_MODE,
                yearOfPass: qualData.YEAROFPASSING || '',
                school: qualData.NAMEOFINSTITUTE || '',
                board: qualData.BOARDUNIVERSITYNAME || '',
                grade: qualData.GRADE || '',
                percentage: qualData.PERCENTAGE || '',
            }));
            setQualifications(formattedQualifications);
        }

        if (childData && childData[2] && childData[2].length > 0) {
            const formattedWorkExperience = childData[2].map((workExpData) => ({
                companyName: workExpData.COMPANYNAME || '',
                fromDate: workExpData.FROMDATE ? workExpData.FROMDATE.split(" ")[0].split('-').reverse().join('-') : '',
                toDate: workExpData.TODATE ? workExpData.TODATE.split(" ")[0].split('-').reverse().join('-') : '',
                experience: workExpData.MONTHS || '',
                designation: workExpData.DESIGNATION || '',
                jobDescription: workExpData.REMARKS || '',
            }));
            setWorkExperience(formattedWorkExperience);
        }

        if (HealthData && HealthData.length > 0) {
            const formattedHealthInsuranceData = HealthData.map((insuranceData) => ({
                nomineeName: insuranceData.NOMINEENAME || '',
                dob: insuranceData?.NOMINEE_DOB?.replace(/\//g, '-').split('-').reverse().join('-') || '',
                gender: insuranceData.NOMINEE_GENDER || '',
                relationship: insuranceData.NOMINEERELATIONSHIP || '',
                healthInsuranceCode: insuranceData.HEALTHINSURANCECODE || '',
                sumAssured: insuranceData.VALIDITYAMOUNT || '',
                companyName: insuranceData.COMPANYNAME || '',
                companyCode: insuranceData.COMPANYCODE || '',
                issueDate: insuranceData?.INSURANCEISSUEDATE?.replace(/\//g, '-').split('-').reverse().join('-') || '',
                validUpto: insuranceData?.INSURANCEVALIDUPTO?.replace(/\//g, '-').split('-').reverse().join('-') || ''

            }));

            setHealthInsuranceData(formattedHealthInsuranceData);
        }

    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        const generateChildXML = (childData) => {

            if (!childData || childData.length === 0) {
                return '';
            }

            let xml = "<NewDataSet>";
            childData.forEach(child => {
                xml += `
                <ChildInfo>
                    <ChildName>${child.name || ''}</ChildName>
                    <ChildDOB>${child.dob ? child.dob : ''}</ChildDOB>
                    <ChildGender>${child.gender || ''}</ChildGender>
                    <Remarks>${child.remarks || ''}</Remarks>
                </ChildInfo>`;
            });
            xml += "\n</NewDataSet>";
            return xml;
        };

        const generateQualificationXML = (data) => {

            if (!data || data.length === 0) {
                return '';
            }

            let xml = `<NewDataSet>`;
            data.forEach(item => {
                xml += `
          <EducationalInfo>
            <QualificationCode>${item.qualification}</QualificationCode>
            <YearOfPassing>${item.yearOfPass}</YearOfPassing>
            <NameofInstitute>${item.school}</NameofInstitute>
            <BoardUniversityName>${item.board}</BoardUniversityName>
            <Grade>${item.grade}</Grade>
            <Percentage>${item.percentage}</Percentage>
            <Specification>${item.specialisation}</Specification>
            <Mode>${item.mode}</Mode>
          </EducationalInfo>`;
            });
            xml += `\n</NewDataSet>`;
            return xml;
        };

        const generateWorkExperienceXML = (data) => {

            if (!data || data.length === 0) {
                return '';
            }

            let xml = `<NewDataSet>`;
            data.forEach(item => {
                xml += `
          <WorkExperience>
            <CompanyName>${item.companyName}</CompanyName>
            <FromDate>${item.fromDate || ""}</FromDate>
            <ToDate>${item.toDate || ""}</ToDate>
            <Years>${item.experience % 12}</Years>
            <Months>${item.experience}</Months>
            <Designation>${item.designation}</Designation>
            <Remarks>${item.jobDescription}</Remarks>
          </WorkExperience>`;
            });
            xml += `\n</NewDataSet>`;
            return xml;
        };

        const generateHealthInfoXML = (data) => {

            if (!data || data.length === 0) {
                return null;
            }

            let xml = `<NewDataSet>`;
            data.forEach(item => {
                xml += `
          <Table1>
            <NOMINEENAME>${item.nomineeName}</NOMINEENAME>
            <NOMINEEDOB>${item.dob || ""}</NOMINEEDOB>
            <NOMINEERELATIONSHIP>${item.relationship}</NOMINEERELATIONSHIP>
            <HEALTHINSUCODE>${item.healthInsuranceCode}</HEALTHINSUCODE>
            <VALIDITYAMOUNT>${item.sumAssured}</VALIDITYAMOUNT>
            <COMPANYNAME>${item.companyName}</COMPANYNAME>
            <COMPANYCODE>${item.companyCode}</COMPANYCODE>
            <INSURANCEISSUEDATEDATA>${item.issueDate || ""}</INSURANCEISSUEDATEDATA>
            <INSURANCEVALIDUPTODATA>${item.validUpto || ""}</INSURANCEVALIDUPTODATA>
            <NOMINEEGENDER>${item.gender}</NOMINEEGENDER>
          </Table1>`;
            });
            xml += `\n</NewDataSet>`;
            return xml;
        };

        const xmlchildData = generateChildXML(child);
        const qualificationXML = generateQualificationXML(qualifications);
        const workXML = generateWorkExperienceXML(workExperience);
        const healthXML = generateHealthInfoXML(healthInsuranceData);


        const url = editMode
            ? `${config.apiBaseUrl}${config.endpoints.UpdateNewEmployee}`
            : `${config.apiBaseUrl}${config.endpoints.InsertNewEmployee}`;

        const data = {

            ActionUser: globalValue,

            EMP_PHOTO_SCANCOPY: imagePreview,
            EmployeeCode: formBasicData.employecode,
            Salutation: formBasicData.salutation,
            FirstName: formBasicData.firstname,
            MiddleName: formBasicData.middlename,
            LastName: formBasicData.lastname,
            BloodGroupCode: formBasicData.bloodgroup,
            DateOfJoining: formBasicData.dateofjoining ? `${formBasicData.dateofjoining}T00:00:00` : null,
            DateOfBirth: formBasicData.dateofbirth ? `${formBasicData.dateofbirth}T00:00:00` : null,
            FatherName: formBasicData.fathername,
            MotherName: formBasicData.mathername,
            Sex: formBasicData.gender,
            BiometricID: formBasicData.biometricid,
            Email: formBasicData.email,
            MobileNo: formBasicData.mobilenumber,
            Nationality: formBasicData.nationality,
            EmployeeType: formBasicData.employetype,
            Salaried: "1",
            DOC: formBasicData.dateofconformation ? `${formBasicData.dateofconformation}T00:00:00` : null,
            DoRetirement: formBasicData.dateOfRetirement ? formBasicData.dateOfRetirement : null,
            DOR: null,
            DOA: null,
            NoticePeriod: 0,

            CostCenterCode: formBasicData.subCompany,
            DepartmentCode: formBasicData.department,
            SubDepartmentCode: formBasicData.subDepartment,
            DesignationCode: formBasicData.designation,
            LocationCode: formBasicData.branch,
            Unit: formBasicData.subBranch,
            GradeCode: formBasicData.grade,
            LevelCode: formBasicData.level,
            ReportsTo: formBasicData.reportingManager,
            FunctionalReporting: formBasicData.functionalManager,

            PersonalEmail: formBasicData.personalEmail,
            Married: formBasicData.maritalStatus,
            ReligionName: formBasicData.religion,
            Address1: formBasicData.currentAddress,
            Address2: '',
            Address3: formBasicData.permanentAddress,
            Address4: '',
            DateOfMarriage: formBasicData.dateOfMarriage ? `${formBasicData.dateOfMarriage}T00:00:00` : null,
            CountryCode1: formBasicData.permanentCountry,
            CountryCode2: formBasicData.currentCountry,
            MaritalName: formBasicData.spouseName, //doubt
            StateCode1: formBasicData.permanentState,
            StateCode2: formBasicData.currentState,
            SpouseDOB: formBasicData.spouseDOB ? `${formBasicData.spouseDOB}T00:00:00` : null,
            CityCode1: formBasicData.permanentCity,
            CityCode2: formBasicData.currentCity,
            ZipCode1: formBasicData.permanentZip,
            ZipCode2: formBasicData.currentZip,

            ChildInfo: xmlchildData,
            Qualification: qualificationXML,
            WorkExperience: workXML,
            HealthInfo: healthXML,


            Password: 'AZ2GbQFuMnA9WlAS1sEkrg==',

            AllowEssAccount: 0, //isChecked
            DateOfStatus: null,
            IsAllowWebCheckin: 0, //isChecked
            NoticeType: "0",
            ApplicantID: 0,
            ResourceID: 0,
            RequestSource: null,
            MosalNo: '',
            OtherLanguage: '',
            SocialSecurity: '',
            ResourceUtilization: null,
            ContractualID: 0,

            SkillTypeID: null,
            AadhaarNumber: null,
        };


        try {
            const response = await axios.post(url, data, {
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (response.status === 200) {
                const result = response.data[0]?.RESULT;
                const message = response.data.message;
                if (result) {
                    if (result.includes("already exists")) {
                        if (result.includes("Email Id already exists")) {
                            toast.error("The email address is already in use.");
                        } else if (result.includes("Mobile number already exists")) {
                            toast.error("The mobile number is already in use.");
                        } else if (result.includes("Biometric Code already exists")) {
                            toast.error("The biometric code is already in use.");
                        }
                    }
                    else if (result.includes("Employee created successfully")) {
                        const employeeCode = result.split(' - ')[1].split(' :')[0];
                        toast.success(`Employee details created successfully with code ${employeeCode}`);
                        setTimeout(() => {
                            navigate(`/ManageEmployeeTabs`);
                        }, 1500);
                    }
                } else if (message) {
                    if (message === "Employee details Updated successfully.") {
                        toast.success("Employee details updated successfully.");
                        setTimeout(() => {
                            navigate(`/ManageEmployeeTabs`);
                        }, 1500);
                    }
                } else {
                    toast.error("Unexpected response format.");
                }
            } else {
                toast.error("An error occurred while submitting Employee Details");
            }
        } catch (error) {
            console.error('Request error:', error);
        }
    };

    return (
        <>
            <div className="container form-container mt-5">
                <div style={{ display: 'flex', justifyContent: 'space-between' }} >
                    <h3>{editMode ? 'Edit' : 'Add'} Employee</h3>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <Typography variant="h6" style={{ marginRight: 8 }}>
                            Self Service
                        </Typography>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={isChecked}
                                    onChange={handleSwitchChange}
                                    color="error"
                                    value="self-service"
                                    inputProps={{ 'aria-label': 'Self Service Toggle' }}
                                />
                            }
                            label={isChecked ? "ON" : "OFF"}
                            labelPlacement="end"
                            style={{ color: isChecked ? 'red' : 'grey', fontWeight: 'bold' }}
                        />
                    </div>
                </div>

                {/* Card */}

                <Card sx={{ display: 'flex', padding: 2, margin: '20px auto' }}>
                    <div className="row col-12">
                        <div className="col-2">
                            <Avatar
                                sx={{ width: '80%', height: '100%' }}
                                src={imagePreview || '/default-profile.jpg'}
                            />
                            <IconButton
                                sx={{
                                    backgroundColor: 'white',
                                    borderRadius: '50%',
                                    padding: '5px',
                                    margin: '-4rem 0 0 6rem'
                                }}
                                onClick={handleImageClick}
                            >
                                <EditIcon />
                            </IconButton>
                        </div>
                        <div className="col-9 offset-1">
                            {editMode === true && (
                                <>
                                    <div className="row">
                                        <div className="col-3">
                                            <p>Name</p>
                                        </div>
                                        <div className="col-3 ">
                                            <p>Joining date</p>
                                        </div>
                                        <div className="col-3 ">
                                            <p>Type</p>
                                        </div>
                                        <div className="col-3 ">
                                            <p>Profile Completion   48 %</p>
                                        </div>
                                        <div className="col-3 ">
                                            <h6>{formBasicData.firstname} {formBasicData.middlename} {formBasicData.lastname}</h6>
                                        </div>
                                        <div className="col-3 ">
                                            <h6>{formBasicData.dateofjoining}</h6>
                                        </div>
                                        <div className="col-3 ">
                                            <h6>{formBasicData.employeetypename}</h6>
                                        </div>
                                        <div className="col-3 ">
                                            <LinearProgress variant="determinate" value={48} sx={{ width: 120, marginBottom: 1 }} />
                                        </div>
                                        <div className="col-3 ">
                                            <p>ID</p>
                                        </div>
                                        <div className="col-3 ">
                                            <p>DATE OF BIRTH</p>
                                        </div>
                                        <div className="col-3 ">
                                            <p>REPORTING MANAGER</p>
                                        </div>
                                        <div className="col-3 ">
                                            <h6
                                                style={{
                                                    color: formBasicData.employestatus === '1' ? 'orange' : formBasicData.employestatus === '2' ? 'green' : 'black'
                                                }}
                                            >
                                                {formBasicData.employestatus === '1' && <TaskAltIcon />}
                                                {formBasicData.employestatus === '2' && <ThumbUpAltIcon />}
                                                {formBasicData.employestatus !== '1' && formBasicData.employestatus !== '2' && <HourglassFullIcon />}
                                            </h6>
                                        </div>
                                        <div className="col-3 ">
                                            <h6>{formBasicData.employecode}</h6>
                                        </div>
                                        <div className="col-3 ">
                                            <h6>{formBasicData.dateofbirth}</h6>
                                        </div>
                                        <div className="col-3 ">
                                            <h6>{formBasicData.reportingManagername}</h6>
                                        </div>
                                        <div className="col-3 ">
                                            <h6
                                                style={{
                                                    color: formBasicData.employestatus === '1' ? 'orange' : formBasicData.employestatus === '2' ? 'green' : 'black'
                                                }}
                                            >
                                                {formBasicData.employestatus === '1' && 'PROBATION'}
                                                {formBasicData.employestatus === '2' && 'CONFIRMED'}
                                                {formBasicData.employestatus !== '1' && formBasicData.employestatus !== '2' && 'NO STATUS'}
                                            </h6>
                                        </div>

                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </Card>

                <form onSubmit={handleSubmit}>
                    {/* Basic Information */}
                    <Accordion
                        expanded={expanded.includes('panel1')}
                        onChange={handlePanelChange('panel1')}
                    >
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="p"><PersonIcon style={{ marginBottom: '6px', marginRight: '6px' }} />
                                <span style={{ fontSize: '18px' }}>Basic Information</span>
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <div className="container">
                                {/* 1st Row */}
                                <div className="row">
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Employee Code"
                                            variant="outlined"
                                            name="employecode"
                                            value={formBasicData.employecode}
                                            onChange={handleChange}
                                            required
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    '& fieldset': {
                                                        borderLeft: '2px solid red',
                                                    },
                                                },
                                            }}
                                            helperText={
                                                salutationData.latestecno && salutationData.latestecno.length > 0
                                                    ? <span>Last Generated Code is <u>{salutationData.latestecno[0].ecno}</u></span>
                                                    : <span>Last Generated Code is <u>No Code Available</u></span>
                                            }

                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Salutation</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Salutation"
                                                name="salutation"
                                                value={formBasicData.salutation}
                                                onChange={handleChange}
                                                required

                                                sx={{
                                                    "& .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "red",
                                                        borderLeftWidth: 2,
                                                    },
                                                    "&:hover .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "black",
                                                    },
                                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "none",
                                                    },
                                                }}

                                            >
                                                {salutationData?.empSalutation?.map((Item) => (
                                                    <MenuItem key={Item.sCode} value={Item.sCode}>
                                                        {Item.sname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="First Name"
                                            variant="outlined"
                                            name="firstname"
                                            value={formBasicData.firstname}
                                            onChange={handleChange}
                                            required
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    '& fieldset': {
                                                        borderLeft: '2px solid red',
                                                    },
                                                },
                                            }}
                                        />
                                    </div>

                                    {/* 2nd Row */}
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Middle Name"
                                            variant="outlined"
                                            name="middlename"
                                            value={formBasicData.middlename}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Last Name"
                                            variant="outlined"
                                            name="lastname"
                                            value={formBasicData.lastname}
                                            onChange={handleChange}

                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Blood Group</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Blood Group"
                                                name="bloodgroup"
                                                value={formBasicData.bloodgroup}
                                                onChange={handleChange}
                                            >
                                                {salutationData?.empBloodgrp?.map((Item) => (
                                                    <MenuItem key={Item.bCode} value={Item.bCode}>
                                                        {Item.bname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>

                                    {/* 3rd Row */}
                                    <div className="col-4">
                                        <TextField
                                            fullWidth
                                            label="Date of Joining"
                                            type="date"
                                            variant="outlined"
                                            name="dateofjoining"
                                            value={formBasicData.dateofjoining}
                                            onChange={handleChange}
                                            required
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    '& fieldset': {
                                                        borderLeft: '2px solid red',
                                                    },
                                                },
                                            }}
                                            InputLabelProps={{ shrink: true }}

                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Date of Birth"
                                            type="date"
                                            variant="outlined"
                                            name="dateofbirth"
                                            value={formBasicData.dateofbirth}
                                            onChange={handleChange}
                                            required
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    '& fieldset': {
                                                        borderLeft: '2px solid red',
                                                    },
                                                },
                                            }}
                                            InputLabelProps={{ shrink: true }}
                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Father's Name"
                                            variant="outlined"
                                            name="fathername"
                                            value={formBasicData.fathername}
                                            onChange={handleChange}
                                            required
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    '& fieldset': {
                                                        borderLeft: '2px solid red',
                                                    },
                                                },
                                            }}
                                        />
                                    </div>

                                    {/* 4th Row */}
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Mother's Name"
                                            variant="outlined"
                                            name="mathername"
                                            value={formBasicData.mathername}
                                            onChange={handleChange}

                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Gender</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Gender"
                                                name="gender"
                                                value={formBasicData.gender}
                                                onChange={handleChange}
                                                required
                                                sx={{
                                                    "& .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "red",
                                                        borderLeftWidth: 2,
                                                    },
                                                    "&:hover .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "black",
                                                    },
                                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "none",
                                                    },
                                                }}
                                            >
                                                {salutationData?.empgender?.map((Item) => (
                                                    <MenuItem key={Item.gCode} value={Item.gCode}>
                                                        {Item.gname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Bio Metric ID"
                                            variant="outlined"
                                            name="biometricid"
                                            value={formBasicData.biometricid}
                                            onChange={handleChange}
                                            required
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    '& fieldset': {
                                                        borderLeft: '2px solid red',
                                                    },
                                                },
                                            }}
                                            error={isDuplicate || formBasicData.biometricid.length === 4 && !/^\d{4}$/.test(formBasicData.biometricid)}
                                            helperText={
                                                isDuplicate
                                                    ? <span style={{ color: 'red' }}>
                                                        This {formBasicData.biometricid} Bio Metric ID is already in use
                                                    </span>
                                                    : formBasicData.biometricid.length === 4 && !/^\d{4}$/.test(formBasicData.biometricid)
                                                        ? 'Bio Metric ID must be a 4-digit number'
                                                        : (formBasicData.biometricid.length === 4 && !isDuplicate) ? (
                                                            <span style={{ color: 'green' }}>
                                                                This {formBasicData.biometricid} Bio Metric ID is available
                                                            </span>
                                                        ) : ''
                                            }
                                        />
                                    </div>

                                    {/* 5th Row */}

                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Email Address"
                                            type="email"
                                            variant="outlined"
                                            name="email"
                                            value={formBasicData.email}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Mobile No"
                                            variant="outlined"
                                            name="mobilenumber"
                                            value={formBasicData.mobilenumber}
                                            onChange={handleChange}
                                            required
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    '& fieldset': {
                                                        borderLeft: '2px solid red',
                                                    },
                                                },
                                            }}
                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Nationality</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Nationality"
                                                name="nationality"
                                                value={formBasicData.nationality}
                                                onChange={handleChange}
                                            >

                                                {countryData?.map((Item) => (
                                                    <MenuItem key={Item.countryID} value={Item.countryID}>
                                                        {Item.countryName}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>

                                    {/* 6th Row emptype*/}

                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Employee Type</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Employee Type"
                                                name="employetype"
                                                value={formBasicData.employetype}
                                                onChange={handleChange}

                                            >
                                                {salutationData?.emptype?.map((Item) => (
                                                    <MenuItem key={Item.tCode} value={Item.tCode}>
                                                        {Item.tname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    {formBasicData.employetype === '5' && (
                                        <div className="col-4 mb-3">
                                            <FormControl
                                                fullWidth
                                                name="contractualId"
                                                value={formBasicData.contractualId}
                                                onChange={handleChange}
                                            >
                                                <InputLabel>Contractual</InputLabel>
                                                <Select defaultValue="" label="Employee Type">
                                                    <MenuItem value="full-time">Contractual</MenuItem>
                                                    <MenuItem value="part-time">Part-Time</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>
                                    )}

                                    <div className="col-4 mb-3">
                                    </div>

                                    {/* 7th Row */}
                                    <hr />
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Employee Status</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Employee Status"
                                                name="employestatus"
                                                value={formBasicData.employestatus}
                                                onChange={handleChange}
                                                required
                                                sx={{
                                                    "& .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "red",
                                                        borderLeftWidth: 2,
                                                    },
                                                    "&:hover .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "black",
                                                    },
                                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "none",
                                                    },
                                                }}
                                            >
                                                {salutationData?.empwrkStatus?.map((Item) => (
                                                    <MenuItem key={Item.wsCode} value={Item.wsCode}>
                                                        {Item.wSname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    {formBasicData.employestatus === '1' && (
                                        <>
                                            <div className="col-4">
                                                <TextField
                                                    fullWidth
                                                    label="Date of Confirmation"
                                                    type="date"
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: true }}
                                                    name="dateofconformation"
                                                    value={formBasicData.dateofconformation}
                                                    onChange={handleChange}
                                                    required
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            '& fieldset': {
                                                                borderLeft: '2px solid red',
                                                            },
                                                        },
                                                    }}
                                                />
                                            </div>
                                            <div className="col-4 mb-3">
                                                <TextField
                                                    fullWidth
                                                    name="noticePeriod"
                                                    value={formBasicData.probationperioddays}
                                                    onChange={handleChange}
                                                    label="Probation Period (days)"
                                                    variant="outlined"
                                                />
                                            </div>
                                        </>
                                    )
                                    }
                                    {formBasicData.employestatus === '2' && (
                                        <>
                                            <div className="col-4">
                                                <TextField
                                                    fullWidth
                                                    label="Date of Confirmation"
                                                    type="date"
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: true }}
                                                    name="dateofconformation"
                                                    value={formBasicData.dateofconformation}
                                                    onChange={handleChange}
                                                    required
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            '& fieldset': {
                                                                borderLeft: '2px solid red',
                                                            },
                                                        },
                                                    }}
                                                />
                                            </div>
                                        </>
                                    )
                                    }
                                    {formBasicData.employestatus === '4' && (
                                        <>
                                            <div className="col-4">
                                                <TextField
                                                    fullWidth
                                                    label="Date of Leaving"
                                                    type="date"
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: true }}
                                                    name="DOL"
                                                    value={formBasicData.DOL}
                                                    onChange={handleChange}

                                                />
                                            </div>
                                        </>
                                    )
                                    }
                                    {formBasicData.employestatus === '5' && (
                                        <>
                                            <div className="col-4">
                                                <TextField
                                                    fullWidth
                                                    label="Date of Leaving"
                                                    type="date"
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: true }}
                                                    name="DOL"
                                                    value={formBasicData.DOL}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </>
                                    )
                                    }
                                    {formBasicData.employestatus === '6' && (
                                        <>
                                            <div className="col-4">
                                                <TextField
                                                    fullWidth
                                                    label="Date of Leaving"
                                                    type="date"
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: true }}
                                                    name="DOL"
                                                    value={formBasicData.DOL}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            <div className="col-4 mb-3">
                                                <TextField
                                                    fullWidth
                                                    name="probationperioddays"
                                                    value={formBasicData.probationperioddays}
                                                    onChange={handleChange}
                                                    label="noticePeriod"
                                                    variant="outlined"
                                                />
                                            </div>
                                            <div className="col-4 mb-3">

                                            </div>
                                            <div className="col-4">
                                                <TextField
                                                    fullWidth
                                                    label="Date of Resignation"
                                                    type="date"
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: true }}
                                                    name="DOR"
                                                    value={formBasicData.DOR}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </>
                                    )
                                    }
                                    {formBasicData.employestatus === '7' && (
                                        <>
                                            <div className="col-4">
                                                <TextField
                                                    fullWidth
                                                    label="Date of Termination"
                                                    type="date"
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: true }}
                                                    name="DOL"
                                                    value={formBasicData.DOL}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </>
                                    )
                                    }
                                    {formBasicData.employestatus === '8' && (
                                        <>
                                            <div className="col-4">
                                                <TextField
                                                    fullWidth
                                                    label="Date of Leaving"
                                                    type="date"
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: true }}
                                                    name="DOL"
                                                    value={formBasicData.DOL}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </>
                                    )
                                    }
                                    {formBasicData.employestatus === '9' && (
                                        <>
                                            <div className="col-4">
                                                <TextField
                                                    fullWidth
                                                    label="Date of Leaving"
                                                    type="date"
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: true }}
                                                    name="DOL"
                                                    value={formBasicData.DOL}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            <div className="col-4">
                                                <TextField
                                                    fullWidth
                                                    label="Date of Retirement"
                                                    type="date"
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: true }}
                                                    name="DOR"
                                                    value={formBasicData.dateOfRetirement}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </>
                                    )
                                    }

                                </div>
                            </div>
                        </AccordionDetails>
                    </Accordion>
                    {/* Position Details */}
                    <Accordion
                        expanded={expanded.includes('panel2')}
                        onChange={handlePanelChange('panel2')}
                    >
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="p"><PersonIcon style={{ marginBottom: '6px', marginRight: '6px' }} />
                                <span style={{ fontSize: '18px' }}>Position Details</span>
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography>
                                <div className="row">
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Sub Company</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Sub Company"
                                                name="subCompany"
                                                value={formBasicData.subCompany}
                                                onChange={handleChange}
                                                required
                                                sx={{
                                                    "& .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "red",
                                                        borderLeftWidth: 2,
                                                    },
                                                    "&:hover .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "black",
                                                    },
                                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "none",
                                                    },
                                                }}
                                            >
                                                {positionData?.empsubcompany?.map((Item) => (
                                                    <MenuItem key={Item.scCode} value={Item.scCode}>
                                                        {Item.scname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Department</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Department"
                                                name="department"
                                                value={formBasicData.department}
                                                onChange={(e) => handlePositionChange(e, 'department')}
                                                required
                                                sx={{
                                                    "& .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "red",
                                                        borderLeftWidth: 2,
                                                    },
                                                    "&:hover .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "black",
                                                    },
                                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "none",
                                                    },
                                                }}
                                            >
                                                {positionData?.empdept?.map((Item) => (
                                                    <MenuItem key={Item.dCode} value={Item.dCode}>
                                                        {Item.dname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Sub Department</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Sub Department"
                                                name="subDepartment"
                                                value={formBasicData.subDepartment}
                                                onChange={handleChange}
                                            >
                                                {optSubDepartment?.map((Item) => (
                                                    <MenuItem key={Item.deptid} value={Item.deptid}>
                                                        {Item.deptName}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Designation</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Designation"
                                                name="designation"
                                                value={formBasicData.designation}
                                                onChange={handleChange}
                                                required
                                                sx={{
                                                    "& .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "red",
                                                        borderLeftWidth: 2,
                                                    },
                                                    "&:hover .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "black",
                                                    },
                                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "none",
                                                    },
                                                }}
                                            >
                                                {positionData?.empdesig?.map((Item) => (
                                                    <MenuItem key={Item.dCode} value={Item.dCode}>
                                                        {Item.dname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Branch</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Branch"
                                                name="branch"
                                                value={formBasicData.branch}
                                                onChange={(e) => handlePositionChange(e, 'branch')}
                                                required
                                                sx={{
                                                    "& .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "red",
                                                        borderLeftWidth: 2,
                                                    },
                                                    "&:hover .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "black",
                                                    },
                                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "none",
                                                    },
                                                }}
                                            >
                                                {positionData?.empbranch?.map((Item) => (
                                                    <MenuItem key={Item.bCode} value={Item.bCode}>
                                                        {Item.bname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Sub Branch</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Sub Branch"
                                                name="subBranch"
                                                value={formBasicData.subBranch}
                                                onChange={handleChange}
                                                required
                                                sx={{
                                                    "& .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "red",
                                                        borderLeftWidth: 2,
                                                    },
                                                    "&:hover .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "black",
                                                    },
                                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "none",
                                                    },
                                                }}
                                            >
                                                {optSubBranch?.map((Item) => (
                                                    <MenuItem key={Item.bid} value={Item.bid}>
                                                        {Item.bName}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Grade</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Grade"
                                                name="grade"
                                                value={formBasicData.grade}
                                                onChange={handleChange}
                                                required
                                                sx={{
                                                    "& .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "red",
                                                        borderLeftWidth: 2,
                                                    },
                                                    "&:hover .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "black",
                                                    },
                                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "none",
                                                    },
                                                }}
                                            >
                                                {positionData?.empgrade?.map((Item) => (
                                                    <MenuItem key={Item.lCode} value={Item.lCode}>
                                                        {Item.lname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Level</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Level"
                                                name="level"
                                                value={formBasicData.level}
                                                onChange={handleChange}
                                            >
                                                {positionData?.emplevel?.map((Item) => (
                                                    <MenuItem key={Item.lCode} value={Item.lCode}>
                                                        {Item.lname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>


                                            <Autocomplete
            options={options} // Pass full objects to Autocomplete
            getOptionLabel={(option) => option.name || ""} // Display the employee's name
            value={formBasicData.reportingManager} // Find the selected item by ID
            loading={loading} // Show loading spinner when fetching data
            onChange={handleEmpChange} // Handle value change when an option is selected
            onInputChange={handleEmpInputChange} // Update search term on input change
            renderInput={(params) => (
                <TextField
                    {...params}
                    label="Reporting Manager"
                    variant="outlined"
                    className="form-select"
                    fullWidth
                    InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                            <>
                                {loading ? <CircularProgress color="inherit" size={15} /> : null}
                                {params.InputProps.endAdornment}
                            </>
                        ),
                    }}
                />
            )}
        />
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3"></div>
                                    <div className="col-4 mb-3"></div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>

                                            <Autocomplete

                                                options={options}  // Pass full objects
                                                getOptionLabel={(option) => option.name || ""} // Extract `name`
                                                loading={loading}
                                                onChange={(event, value) => {
                                                    if (value) {
                                                        const employeeId = value.name.split(" ~ ")[0]; // Extract employee ID
                                                        setFormBasicData((prevData) => ({
                                                            ...prevData,
                                                            functionalManager: employeeId || null,
                                                        }));
                                                    }
                                                }}
                                                onInputChange={(event, value) => {
                                                    setSearch(value);
                                                    fetchEmployees(value);
                                                }}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        label="Functional Manager"
                                                        variant="outlined"
                                                        className="form-select"
                                                        fullWidth
                                                        InputProps={{
                                                            ...params.InputProps,
                                                            endAdornment: (
                                                                <>
                                                                    {loading ? <CircularProgress color="inherit" size={15} /> : null}
                                                                    {params.InputProps.endAdornment}
                                                                </>
                                                            ),
                                                        }}
                                                    />
                                                )}
                                            />
                                        </FormControl>
                                    </div>
                                </div>
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                    {/* Presonal Details */}
                    <Accordion
                        expanded={expanded.includes('panel3')}
                        onChange={handlePanelChange('panel3')}
                    >
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="p"><PersonIcon style={{ marginBottom: '6px', marginRight: '6px' }} />
                                <span style={{ fontSize: '18px' }}>Presonal Details</span>
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography>
                                <div className="row">
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label=" Personal Email"
                                            type="email"
                                            variant="outlined"
                                            name="personalEmail"
                                            value={formBasicData.personalEmail}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Marital Status</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Marital Status"
                                                name="maritalStatus"
                                                value={formBasicData.maritalStatus}
                                                onChange={handleChange}
                                                required
                                                sx={{
                                                    "& .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "red",
                                                        borderLeftWidth: 2,
                                                    },
                                                    "&:hover .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "black",
                                                    },
                                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                        borderLeftColor: "none",
                                                    },
                                                }}
                                            >
                                                {salutationData?.empmartialstatus?.map((Item) => (
                                                    <MenuItem key={Item.mCode} value={Item.mCode}>
                                                        {Item.mname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Religion</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Religion"
                                                name="religion"
                                                value={formBasicData.religion}
                                                onChange={handleChange}
                                            >
                                                {salutationData?.empreligion?.map((Item) => (
                                                    <MenuItem key={Item.rlCode} value={Item.rlCode}>
                                                        {Item.rlname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Permanent Address"
                                            variant="outlined"
                                            name="permanentAddress"
                                            value={formBasicData.permanentAddress}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Current Address"
                                            variant="outlined"
                                            name="currentAddress"
                                            value={formBasicData.currentAddress}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Date Of Marriage"
                                            type="date"
                                            variant="outlined"
                                            name="dateOfMarriage"
                                            value={formBasicData.dateOfMarriage}
                                            onChange={handleChange}
                                            disabled={formBasicData.maritalStatus === '1'}
                                            InputLabelProps={{ shrink: true }}

                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Permanent Country</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Permanent Country"
                                                name="permanentCountry"
                                                value={formBasicData.permanentCountry}
                                                onChange={(e) => handleCountryChange(e, 'permanent')}
                                            >
                                                {countryData?.map((Item) => (
                                                    <MenuItem key={Item.countryID} value={Item.countryID}>
                                                        {Item.countryName}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Current Country</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Current Country"
                                                name="currentCountry"
                                                value={formBasicData.currentCountry}
                                                onChange={(e) => handleCountryChange(e, 'current')}
                                            >
                                                {countryData?.map((Item) => (
                                                    <MenuItem key={Item.countryID} value={Item.countryID}>
                                                        {Item.countryName}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Spouse Name"
                                            variant="outlined"
                                            name="spouseName"
                                            value={formBasicData.spouseName}
                                            onChange={handleChange}
                                            disabled={formBasicData.maritalStatus === '1'}
                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Permanent State</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Permanent State"
                                                name="permanentState"
                                                value={formBasicData.permanentState}
                                                onChange={(e) => handleStateChange(e, 'permanent')}
                                            >
                                                {perStateOptions?.map((Item) => (
                                                    <MenuItem key={Item.stateid} value={Item.stateid}>
                                                        {Item.stateName}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Current State</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Current State"
                                                name="currentState"
                                                value={formBasicData.currentState}
                                                onChange={(e) => handleStateChange(e, 'current')}
                                            >
                                                {optCurState?.map((Item) => (
                                                    <MenuItem key={Item.stateid} value={Item.stateid}>
                                                        {Item.stateName}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Spouse Date of Birth"
                                            type="date"
                                            variant="outlined"
                                            name="spouseDOB"
                                            value={formBasicData.spouseDOB}
                                            onChange={handleChange}
                                            disabled={formBasicData.maritalStatus === '1'}
                                            InputLabelProps={{ shrink: true }}
                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Permanent City</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Permanent City"
                                                name="permanentCity"
                                                value={formBasicData.permanentCity}
                                                onChange={handleChange}
                                            >
                                                {cityOptions?.map((Item) => (
                                                    <MenuItem key={Item.cityid} value={Item.cityid}>
                                                        {Item.cityname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">
                                        <FormControl fullWidth>
                                            <InputLabel>Current City</InputLabel>
                                            <Select
                                                defaultValue=""
                                                label="Current City"
                                                name="currentCity"
                                                value={formBasicData.currentCity}
                                                onChange={handleChange}
                                            >
                                                {optCurCity?.map((Item) => (
                                                    <MenuItem key={Item.cityid} value={Item.cityid}>
                                                        {Item.cityname}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </div>
                                    <div className="col-4 mb-3">  </div>
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Permanent Zip"
                                            variant="outlined"
                                            name="permanentZip"
                                            value={formBasicData.permanentZip}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="col-4 mb-3">
                                        <TextField
                                            fullWidth
                                            label="Current Zip"
                                            variant="outlined"
                                            name="currentZip"
                                            value={formBasicData.currentZip}
                                            onChange={handleChange}
                                        />
                                    </div>

                                </div>
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                    {/* Children Information */}
                    <Accordion
                        expanded={expanded.includes('panel4')}
                        onChange={handlePanelChange('panel4')}
                    >
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="p"><PersonIcon style={{ marginBottom: '6px', marginRight: '6px' }} />
                                <span style={{ fontSize: '18px' }}>Children Information</span>
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography>
                                {child.map((row, index) => (
                                    <div className="row p-2" key={index}>
                                        <div className="col-3">
                                            <TextField
                                                fullWidth
                                                label="Enter name"
                                                variant="outlined"
                                                value={row.name}
                                                onChange={(e) => handleInputChange(index, 'name', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-3">
                                            <TextField
                                                fullWidth
                                                label="Date of Birth"
                                                variant="outlined"
                                                type="date"
                                                value={row.dob}
                                                onChange={(e) => handleInputChange(index, 'dob', e.target.value)}
                                                InputLabelProps={{
                                                    shrink: true,
                                                }}
                                            />
                                        </div>
                                        <div className="col-md-2">
                                            <FormControl fullWidth>
                                                <InputLabel>Select Gender</InputLabel>
                                                <Select
                                                    defaultValue=""
                                                    label="Select Gender"
                                                    value={row.gender}
                                                    onChange={(e) => handleInputChange(index, 'gender', e.target.value)}
                                                >
                                                    <MenuItem value="1">Male</MenuItem>
                                                    <MenuItem value="2">Female</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>

                                        <div className="col-md-2">
                                            <TextField
                                                fullWidth
                                                label="Enter remarks"
                                                variant="outlined"
                                                value={row.remarks}
                                                onChange={(e) => handleInputChange(index, 'remarks', e.target.value)}
                                            />
                                        </div>

                                        <div className="col-md-1 d-flex align-items-center">
                                            <IconButton
                                                color="error"
                                                onClick={() => handleRemoveRow(index)}
                                            >
                                                <RemoveIcon />
                                            </IconButton>
                                        </div>
                                        <div className="col-md-1 d-flex align-items-center">
                                            <IconButton
                                                color="error"
                                                onClick={handleAddRow}
                                            >
                                                <AddIcon />
                                            </IconButton>
                                        </div>

                                    </div>
                                ))}

                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                    {/* Qualification */}
                    <Accordion
                        expanded={expanded.includes('panel5')}
                        onChange={handlePanelChange('panel5')}
                    >
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="p"><PersonIcon style={{ marginBottom: '6px', marginRight: '6px' }} />
                                <span style={{ fontSize: '18px' }}>Qualification</span>
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography>
                                {qualifications.map((qualification, index) => (
                                    <div className="row p-2" key={index}>
                                        <div className="col-md-2 mb-2">
                                            <FormControl fullWidth>
                                                <InputLabel>Qualification</InputLabel>
                                                <Select
                                                    defaultValue=""
                                                    label="Qualification"
                                                    value={qualification.qualification}
                                                    onChange={(e) => handleQualificationChange(index, 'qualification', e.target.value)}
                                                >
                                                    <MenuItem value="13">Graduation</MenuItem>
                                                    <MenuItem value="12">intermediate</MenuItem>
                                                    <MenuItem value="121">High School </MenuItem>
                                                    <MenuItem value="17">Post Graduate</MenuItem>
                                                    <MenuItem value="18">Others</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Specialisation"
                                                variant="outlined"
                                                value={qualification.specialisation}
                                                onChange={(e) => handleQualificationChange(index, 'specialisation', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <FormControl fullWidth>
                                                <InputLabel>Mode</InputLabel>
                                                <Select
                                                    label="Mode"
                                                    value={qualification.mode}
                                                    onChange={(e) => handleQualificationChange(index, 'mode', e.target.value)}
                                                >
                                                    <MenuItem value="1">Full-Time</MenuItem>
                                                    <MenuItem value="2">Part-Time</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Year of Pass"
                                                variant="outlined"
                                                value={qualification.yearOfPass}
                                                onChange={(e) => handleQualificationChange(index, 'yearOfPass', e.target.value)}
                                                type="number"
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="School/College"
                                                variant="outlined"
                                                value={qualification.school}
                                                onChange={(e) => handleQualificationChange(index, 'school', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Board/University"
                                                variant="outlined"
                                                value={qualification.board}
                                                onChange={(e) => handleQualificationChange(index, 'board', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Grade"
                                                variant="outlined"
                                                value={qualification.grade}
                                                onChange={(e) => handleQualificationChange(index, 'grade', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Percentage"
                                                variant="outlined"
                                                value={qualification.percentage}
                                                onChange={(e) => handleQualificationChange(index, 'percentage', e.target.value)}
                                                type="number"
                                            />
                                        </div>
                                        <div className="col-md-1 d-flex align-items-center">
                                            <IconButton
                                                color="error"
                                                onClick={() => handleRemoveQualification(index)}
                                            >
                                                <RemoveIcon />
                                            </IconButton>
                                        </div>
                                        <div className="col-md-1 d-flex align-items-center">
                                            <IconButton
                                                color="error"
                                                onClick={handleAddQualification}
                                            >
                                                <AddIcon />
                                            </IconButton>
                                        </div>
                                    </div>
                                ))}


                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                    {/* Work Experince */}
                    <Accordion
                        expanded={expanded.includes('panel6')}
                        onChange={handlePanelChange('panel6')}
                    >
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="p"><PersonIcon style={{ marginBottom: '6px', marginRight: '6px' }} />
                                <span style={{ fontSize: '18px' }}>Work Experince</span>
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography>
                                {workExperience.map((experience, index) => (
                                    <div className="row p-2" key={index}>
                                        <div className="col-md-3 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Company Name"
                                                variant="outlined"
                                                value={experience.companyName}
                                                onChange={(e) => handleWorkExperienceChange(index, 'companyName', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="From Date"
                                                variant="outlined"
                                                type="date"
                                                value={experience.fromDate}
                                                onChange={(e) => handleWorkExperienceChange(index, 'fromDate', e.target.value)}
                                                InputLabelProps={{
                                                    shrink: true,
                                                }}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="To Date"
                                                variant="outlined"
                                                type="date"
                                                value={experience.toDate}
                                                onChange={(e) => handleWorkExperienceChange(index, 'toDate', e.target.value)}
                                                InputLabelProps={{
                                                    shrink: true,
                                                }}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Experience (Months)"
                                                variant="outlined"
                                                value={experience.experience}
                                                onChange={(e) => handleWorkExperienceChange(index, 'experience', e.target.value)}
                                                type="number"
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Designation"
                                                variant="outlined"
                                                value={experience.designation}
                                                onChange={(e) => handleWorkExperienceChange(index, 'designation', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-3 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Job Description"
                                                variant="outlined"
                                                value={experience.jobDescription}
                                                onChange={(e) => handleWorkExperienceChange(index, 'jobDescription', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-1 d-flex align-items-center">
                                            <IconButton
                                                color="error"
                                                onClick={() => handleRemoveWorkExperience(index)}
                                            >
                                                <RemoveIcon />
                                            </IconButton>
                                        </div>
                                        <div className="col-md-1 d-flex align-items-center">
                                            <IconButton
                                                color="error"
                                                onClick={handleAddWorkExperience}
                                            >
                                                <AddIcon />
                                            </IconButton>
                                        </div>
                                    </div>
                                ))}
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                    {/* Health Insurance Information */}
                    <Accordion
                        expanded={expanded.includes('panel7')}
                        onChange={handlePanelChange('panel7')}
                    >
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="p"><PersonIcon style={{ marginBottom: '6px', marginRight: '6px' }} />
                                <span style={{ fontSize: '18px' }}>Health Insurance Information</span>
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography>
                                {healthInsuranceData.map((data, index) => (
                                    <div className="row p-2" key={index}>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Nominee Name"
                                                variant="outlined"
                                                value={data.nomineeName}
                                                onChange={(e) => handleHealthInsuranceChange(index, 'nomineeName', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Date of birth"
                                                variant="outlined"
                                                type="date"
                                                value={data.dob}
                                                onChange={(e) => handleHealthInsuranceChange(index, 'dob', e.target.value)}
                                                InputLabelProps={{
                                                    shrink: true,
                                                }}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <FormControl fullWidth>
                                                <InputLabel>Select Gender</InputLabel>
                                                <Select
                                                    label="Select Gender"
                                                    value={data.gender}
                                                    // required
                                                    sx={{
                                                        "& .MuiOutlinedInput-notchedOutline": {
                                                            borderLeftColor: "red",
                                                            borderLeftWidth: 2,
                                                        },
                                                        "&:hover .MuiOutlinedInput-notchedOutline": {
                                                            borderLeftColor: "black",
                                                        },
                                                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                            borderLeftColor: "none",
                                                        },
                                                    }}
                                                    onChange={(e) => handleHealthInsuranceChange(index, 'gender', e.target.value)}
                                                >
                                                    <MenuItem value="1">Male</MenuItem>
                                                    <MenuItem value="2">Female</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <FormControl fullWidth>
                                                <InputLabel>Relationship</InputLabel>
                                                <Select
                                                    label="Relationship"
                                                    value={data.relationship}
                                                    // required
                                                    sx={{
                                                        "& .MuiOutlinedInput-notchedOutline": {
                                                            borderLeftColor: "red",
                                                            borderLeftWidth: 2,
                                                        },
                                                        "&:hover .MuiOutlinedInput-notchedOutline": {
                                                            borderLeftColor: "black",
                                                        },
                                                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                            borderLeftColor: "none",
                                                        },
                                                    }}
                                                    onChange={(e) => handleHealthInsuranceChange(index, 'relationship', e.target.value)}
                                                >
                                                    <MenuItem value="1">Self</MenuItem>
                                                    <MenuItem value="2">Spouse</MenuItem>
                                                    <MenuItem value="3">Father</MenuItem>
                                                    <MenuItem value="4">Mother</MenuItem>
                                                    <MenuItem value="5">Son</MenuItem>
                                                    <MenuItem value="6">Daughter</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Health Insurance Code"
                                                variant="outlined"
                                                value={data.healthInsuranceCode}
                                                onChange={(e) => handleHealthInsuranceChange(index, 'healthInsuranceCode', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Sum Assured"
                                                variant="outlined"
                                                value={data.sumAssured}
                                                onChange={(e) => handleHealthInsuranceChange(index, 'sumAssured', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Company Name"
                                                variant="outlined"
                                                value={data.companyName}
                                                onChange={(e) => handleHealthInsuranceChange(index, 'companyName', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Company Code"
                                                variant="outlined"
                                                value={data.companyCode}
                                                onChange={(e) => handleHealthInsuranceChange(index, 'companyCode', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Issue Date"
                                                variant="outlined"
                                                type="date"
                                                value={data.issueDate}
                                                onChange={(e) => handleHealthInsuranceChange(index, 'issueDate', e.target.value)}
                                                InputLabelProps={{
                                                    shrink: true,
                                                }}
                                            />
                                        </div>
                                        <div className="col-md-2 mb-2">
                                            <TextField
                                                fullWidth
                                                label="Valid Upto"
                                                variant="outlined"
                                                type="date"
                                                value={data.validUpto}
                                                onChange={(e) => handleHealthInsuranceChange(index, 'validUpto', e.target.value)}
                                                InputLabelProps={{
                                                    shrink: true,
                                                }}
                                            />
                                        </div>
                                        <div className="col-md-1 d-flex align-items-center">
                                            <IconButton
                                                color="error"
                                                onClick={() => handleRemoveHealthInsurance(index)}
                                            >
                                                <RemoveIcon />
                                            </IconButton>
                                        </div>
                                        <div className="col-md-1 d-flex align-items-center">
                                            <IconButton
                                                color="error"
                                                onClick={handleAddHealthInsurance}
                                            >
                                                <AddIcon />
                                            </IconButton>
                                        </div>
                                    </div>
                                ))}
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                    <div className="text-end mt-3">

                        <Button variant="contained" color="error" onClick={() => navigate(`/ManageEmployeeTabs`)}>
                            Close
                        </Button>
                        <Button variant="contained" color="error" type="submit" style={{ marginLeft: '10px' }} >
                            {editMode ? 'Update' : 'Submit'}
                        </Button>
                    </div>
                </form>
            </div>

            <ToastContainer />

        </>
    );
};
export default AddEmployee;