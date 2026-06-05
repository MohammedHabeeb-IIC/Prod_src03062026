import React, { useState, useRef, useEffect, useCallback } from "react";
import { Card, LinearProgress, Avatar, IconButton, } from '@mui/material';

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import config from "./config";
import Select from "react-select";
import { ToastContainer, toast } from "react-toastify";
import { useGlobal, useSelectedEmployee } from "./GlobalContext";
import { Container, Form, Button, Spinner, Modal } from "react-bootstrap";
import DataTable from "react-data-table-component";
import { Link } from "react-router-dom";
import EditIcon from '@mui/icons-material/Edit';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt';
import HourglassFullIcon from '@mui/icons-material/HourglassFull';

import { useNavigate } from "react-router-dom";


const EmployeeProfileUpdate = () => {
    const [imagePreview, setImagePreview] = useState(null);
    const [profileImage, setProfileImage] = useState(null);
    const { globalValue, setGlobalValue } = useGlobal();
    const [selectedEmployeeCode, setSelectedEmployeeCode] = useSelectedEmployee();
    const [employeeTypeName, setEmployeeTypeName] = useState("");
    const [supervisorName, setSupervisorName] = useState("");

    // loadEmployeeData();


    // Basic Information

    // Initialize state as a single object
    const [formBasicData, setFormBasicData] = useState({
        employecode: "",
        middlename: "",
        dateofjoining: "",
        mathername: "",
        email: "",
        employetypesecond: "",
        employetype: "",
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
        employestatus: "",
        dateofconformation: "",
        probationperioddays: "",
        salutationName: "",
    });

    // Handle input changes
    const handleBasicChange = (e) => {
        const { name, value } = e.target;

        //console.log("Name:", e.target.name);  // Check if name is empty
        //console.log("Value:", e.target.value); // Check value being entered

        //console.log(`Updating field: ${name} with value: ${value}`);
        setFormBasicData((prevData) => ({
            ...prevData,
            [e.target.id]: value,  // Dynamically update based on input name
        }));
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
    //Position Details

    const [formPosData, setFormPosData] = useState({
        subCompany: "",
        designation: "",
        grade: "",
        department: "",
        branch: "",
        level: "",
        subDepartment: "",
        subBranch: "",
        reportingManager: "",
        functionalManager: "",
    });

    // Handle input changes
    const handlePosInputChange = (e) => {
        const { id, value } = e.target; // Use 'id' to identify the field
        setFormPosData((prevState) => ({
            ...prevState,
            [id]: value,
        }));
    };

    //Personal Details
    const [formPerData, setFormPerData] = useState({
        personalEmail: "",
        permanentAddress: "",
        permanentCountry: "",
        permanentState: "",
        permanentCity: "",
        permanentZip: "",
        maritalStatus: "",
        currentAddress: "",
        currentCountry: "",
        currentState: "",
        currentCity: "",
        currentZip: "",
        religion: "",
        dateOfMarriage: "",
        spouseName: "",
        spouseDOB: "",
    });

    const handlePerChange = (e) => {
        const { id, value } = e.target;
        setFormPerData({
            ...formPerData,
            [id]: value,
        });
    };



    //Children Information
    // Set the initial state with only one row
    const [rows, setRows] = useState([
        { name: "", dob: "", gender: "", remarks: "" },
    ]);

    // Handle input changes
    const handleInputChange = (index, field, value) => {
        const updatedRows = [...rows];
        updatedRows[index][field] = value;
        setRows(updatedRows);
    };

    // Add a new row
    const handleAddRow = () => {
        setRows([...rows, { name: "", dob: "", gender: "", remarks: "" }]);
    };

    // Delete a row
    const handleDeleteRow = (index) => {
        const updatedRows = rows.filter((_, i) => i !== index);
        setRows(updatedRows);
    };


    //Work Experience
    const [Workrows, setWorkRows] = useState([
        {
            companyName: "",
            startDate: "",
            endDate: "",
            experience: "",
            designation: "",
            jobDescription: "",
        },
    ]);

    const handleWorkInputChange = (e, index) => {
        const { name, value } = e.target;
        const updatedWorkRows = [...Workrows];
        updatedWorkRows[index][name] = value;
        setWorkRows(updatedWorkRows);
    };

    const handleWorkAddRow = () => {
        setWorkRows([
            ...Workrows,
            {
                companyName: "",
                startDate: "",
                endDate: "",
                experience: "",
                designation: "",
                jobDescription: "",
            },
        ]);
    };

    const handleWorkDeleteRow = (index) => {
        const updatedWorkRows = Workrows.filter((_, i) => i !== index);
        setWorkRows(updatedWorkRows);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        //console.log("Submitted Records:", rows);
    };

    const [Edurows, setEduRows] = useState([
        {
            qualification: "",
            specification: "",
            mode: "",
            yearOfPass: "",
            school: "",
            board: "",
            grade: "",
            percentage: "",
        },
    ]);

    // Handle input changes
    const handleEduInputChange = (e, field, index) => {
        const updatedEduRows = [...Edurows];
        updatedEduRows[index][field] = e.target.value;
        setEduRows(updatedEduRows);
    };

    // Add new row
    const handleEduAddRow = () => {
        setEduRows([
            ...Edurows,
            {
                qualification: "",
                specification: "",
                mode: "",
                yearOfPass: "",
                school: "",
                board: "",
                grade: "",
                percentage: "",
            },
        ]);
    };

    // Delete row
    const handleEduDeleteRow = (index) => {
        const updatedEduRows = Edurows.filter((_, i) => i !== index);
        setEduRows(updatedEduRows);
    };

    const [Insrows, setInsRows] = useState([
        {
            nominee: "",
            nomDOB: "",
            nomGender: "",
            nomRelationship: "",
            healthInsurance: "",
            sumAssured: "",
            insCompanyName: "",
            insCompanyCode: "",
            nomEndDate: "",
            validUpto: "",
        },
    ]);




    // Handle input changes
    const handleInsInputChange = (e, field, index) => {
        const updatedInsRows = [...Insrows];
        updatedInsRows[index][field] = e.target.value;
        setInsRows(updatedInsRows);
    };

    // Add new row
    const handleInsAddRow = () => {
        setInsRows([
            ...Insrows,
            {
                nominee: "",
                nomDOB: "",
                nomGender: "",
                nomRelationship: "",
                healthInsurance: "",
                sumAssured: "",
                insCompanyName: "",
                insCompanyCode: "",
                nomEndDate: "",
                validUpto: "",
            },
        ]);
    };

    // Delete row
    const handleInsDeleteRow = (index) => {
        const updatedInsRows = Insrows.filter((_, i) => i !== index);
        setInsRows(updatedInsRows);
    };



    const [salutation, setSalutation] = useState([]);


    const [optGender, setoptGender] = useState([]);
    const [optblood, setoptBlood] = useState([]);
    const [optempType, setoptempType] = useState([]);
    const [optempStatus, setoptempStatus] = useState([]);


    const [optSubCompany, setoptSubCompany] = useState([]);
    const [optDesignation, setoptDesignation] = useState([]);
    const [optGrade, setoptGrade] = useState([]);
    const [optDepartment, setoptDepartment] = useState([]);
    const [optBranch, setoptBranch] = useState([]);
    const [optSubDepartment, setoptSubDepartment] = useState([]);
    const [optSubBranch, setoptSubBranch] = useState([]);
    const [optLevel, setoptLevel] = useState([]);

    const [selectedPerCountry, setSelectedPerCountry] = useState(""); // Main select value
    const [statePerOptions, setPerStateOptions] = useState([]); // Sub-select values
    const [selectedPerState, setSelectedPerState] = useState(""); // Selected sub-select value

    const [optPerCountry, setoptPerCountry] = useState([]);

    const [optpercityOptions, setCityOptions] = useState([]); // Sub-select values
    const [selectedPerCity, setSelectedPerCity] = useState(""); // Selected sub-select value


    const [optCurCountry, setoptCurCountry] = useState([]);
    const [optCurState, setoptCurState] = useState([]);
    const [optCurCity, setoptCurCity] = useState([]);

    const [selectedCurCountry, setSelectedCurCountry] = useState("");
    const [selectedCurState, setSelectedCurState] = useState("");
    const [selectedCurCity, setSelectedCurCity] = useState("");

    const [selectedSubBranch, setSelectedSubBranch] = useState("");


    const [optReligion, setoptReligion] = useState([]);

    const [optMaritualStatus, setoptMaritualStatus] = useState([]);

    const [selectedOption, setSelectedOption] = useState(null);
    const [selectedOption1, setSelectedOption1] = useState(null);

    const [optFunctional, setoptFunctional] = useState([]);
    const [optFunBef, setoptFunBef] = useState([])

    const [optSubDepart, setoptSubDepart] = useState([]);
    const [selectedSubDepart, setSelectedSubDepart] = useState("");



    useEffect(() => {
        // Replace with your API endpoint
        const fetchData = async () => {
            try {
                const response = await fetch(`${config.apiBaseUrl}${config.endpoints.getSalutation}`);
                const data = await response.json();

                setSalutation(data[0].empSalutation);
                setoptGender(data[0].empgender); // Store the fetched data in state
                setoptBlood(data[0].empBloodgrp);
                setoptempType(data[0].emptype);
                setoptempStatus(data[0].empwrkStatus);
                setoptReligion(data[0].empreligion);
                setoptMaritualStatus(data[0].empmartialstatus)



                const empResponse = await fetch(`${config.apiBaseUrl}${config.endpoints.getEmpPosition}`);
                const empData = await empResponse.json();

                setoptSubCompany(empData[0].empsubcompany);
                setoptDesignation(empData[0].empdesig);
                setoptDepartment(empData[0].empdept);
                setoptBranch(empData[0].empbranch);
                setoptLevel(empData[0].emplevel);
                //setoptSubBranch(empData[0].empbranch);
                //setoptSubDepartment(empData[0].empdept);
                setoptGrade(empData[0].empgrade);
                setoptFunBef(empData[0].empfunctionalmanager);

                const empPerRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getCountryData}`);
                const empPerData = await empPerRes.json();

                setoptPerCountry(empPerData);
                setoptCurCountry(empPerData);



            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();
        loadEmployeeData();

    }, []);



    // ✅ Correct way to log state changes
    useEffect(() => {
        const formattedOptions1 = optFunBef.map(opt => ({
            value: opt.fmngrCode,
            label: opt.fmngname
        }));

        setoptFunctional(formattedOptions1);

        const srptCodes = formPosData.reportingManager;
        const sfunCodes = formPosData.functionalManager;

        //console.log("reportingManager:", srptCodes);
        //console.log("functionalManager:", sfunCodes);

        // Find and set default selected options
        const defaultSelectedReporting = formattedOptions1.find(opt => opt.value === srptCodes);
        const defaultSelectedFunctional = formattedOptions1.find(opt => opt.value === sfunCodes);

        if (defaultSelectedReporting) {
            setSelectedOption(defaultSelectedReporting); // Reporting Manager
        }

        if (defaultSelectedFunctional) {
            setSelectedOption1(defaultSelectedFunctional); // Functional Manager
        }

    }, [optFunBef, formPosData]);



    const fetchStates = async (countryID) => {
        try {

            const empPerRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getStateData}/${countryID}`);

            const data = await empPerRes.json();
            //console.log("Fetched States:", data);
            return data; // Return the data to use in state
        } catch (error) {
            console.error("Error fetching states:", error);
            return [];
        }
    };

    const fetchCities = async (stateID) => {
        try {

            const empPerRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getCityData}/${stateID}`);

            const data = await empPerRes.json();
            //console.log("Fetched States:", data);
            return data; // Return the data to use in state
        } catch (error) {
            console.error("Error fetching cities:", error);
            return [];
        }
    };

    const loadEmployeeData = async (e) => {
        try {

            //const employeeCode = selectedEmployeeCode !== "" ? selectedEmployeeCode : globalValue;
            const employeeCode = globalValue;
            //console.log(employeeCode);
            const employeeId = 0;

            const subRes = await fetch(`${config.apiBaseUrl}${config.endpoints.GetNewEmployeeData}/${employeeId}/${employeeCode}`);

            const data = await subRes.json();
            //console.log("Fetched SubDept:", data);

            const childdata = await fetch(`${config.apiBaseUrl}${config.endpoints.GetNewEmployeeOthersDetails}/${data[0].employeeID}`);
            const cdata = await childdata.json();
            formBasicData.employecode = data[0].employeeCode;
            formBasicData.salutation = data[0].salutation;
            formBasicData.salutationName = data[0].salutationName;
            formBasicData.firstname = data[0].firstName;
            formBasicData.middlename = data[0].middleName;

            formBasicData.lastname = data[0].lastName;
            formBasicData.bloodgroup = data[0].bloodGroupCode;
            formBasicData.dateofjoining = data[0].dateOfJoining ? data[0].dateOfJoining.split("T")[0] : null;
            formBasicData.dateofbirth = data[0].dateOfBirth ? data[0].dateOfBirth.split("T")[0] : null;
            formBasicData.fathername = data[0].fatherName;
            formBasicData.mathername = data[0].motherName;
            formBasicData.email = data[0].officeEMail;
            formBasicData.mobilenumber = data[0].mobile;
            formBasicData.dateofconformation = data[0].confirmationDate ? data[0].confirmationDate.split("T")[0] : null;
            formBasicData.employestatus = data[0].salaried;
            formPosData.subCompany = data[0].costCenterCode;
            setSelectedDepartment(data[0].departmentCode);
            setSelectedSubDepart(data[0].subDepartmentCode);
            formPosData.designation = data[0].designationCode;
            setFormPosData(prev => ({
                ...prev,
                reportingManager: data[0].reportingCode,
                functionalManager: data[0].functionalCode
            }));

            setSelectedBranch(data[0].locationCode);
            /* const bbname=  data[0].locationCode;   
             console.log("Branch",optBranch);    
             const matchedsubbranch = optBranch.find(
                 branch => branch.bname?.toLowerCase() === bbname?.toLowerCase()
             );
             const subBranch = await fetchsubBranch(matchedsubbranch.bCode);
             setoptSubBranch(subBranch);*/
            setSelectedSubBranch(data[0].unitCode);
            formBasicData.gender = data[0].sex;
            formBasicData.employetype = data[0].employeeTypeCode;
            setEmployeeTypeName(data[0].employeeTypeName);
            setSupervisorName(data[0].supervisorName);

            formPosData.grade = data[0].gradeCode;
            formPosData.level = data[0].levelCode;
            //selectedOption.value = "";
            //selectedOption1.value = "";


            formPerData.personalEmail = data[0].personalEMail;
            formPerData.maritalStatus = data[0].maritalID;
            formPerData.religion = "";
            formPerData.permanentAddress = data[0].addressLine1;
            formPerData.currentAddress = data[0].addressLine3;
            formPerData.dateOfMarriage = data[0].dateOfMarriage ? data[0].dateOfMarriage.split("T")[0] : null;
            formPerData.spouseDOB = data[0].spouseDOB ? data[0].spouseDOB.split("T")[0] : null;
            formPerData.spouseName = data[0].maritalStatusName;
            setSelectedPerCountry(data[0].countryCode1);
            setSelectedCurCountry(data[0].countryCode2);

            const states = await fetchStates("91");
            setPerStateOptions(states);
            setoptCurState(states);
            // Now match and select the state as well
            const selectedStateName1 = data[0].stateCode1;
            const matchedState1 = states.find(
                state => state.stateName?.toLowerCase() === selectedStateName1?.toLowerCase()
            );

            if (matchedState1) {
                setSelectedPerState(matchedState1.stateid);
                const selectedcityName1 = data[0].cityCode1;
                const cities = await fetchCities(matchedState1.stateid);
                setCityOptions(cities);
                const matchedcity1 = cities.find(
                    city => city.cityname?.toLowerCase() === selectedcityName1?.toLowerCase()
                );
                setSelectedPerCity(matchedcity1.cityid);

            }

            // Now match and select the state as well
            const selectedStateName2 = data[0].stateCode2;
            const matchedState2 = states.find(
                state => state.stateName?.toLowerCase() === selectedStateName2?.toLowerCase()
            );

            if (matchedState2) {
                setSelectedCurState(matchedState2.stateid);
                const selectedcityName2 = data[0].cityCode2;
                const cities = await fetchCities(matchedState2.stateid);
                setoptCurCity(cities);
                const matchedcity2 = cities.find(
                    city => city.cityname?.toLowerCase() === selectedcityName2?.toLowerCase()
                );
                setSelectedCurCity(matchedcity2.cityid);
            }




            formPerData.permanentZip = data[0].zipCode1;
            formPerData.currentZip = data[0].zipCode2;
            formBasicData.nationality = data[0].nationality;
            formBasicData.biometricid = data[0].staffID;

            // Children → rows
            if (cdata.children && cdata.children.length > 0) {
                const formattedChildren = cdata.children.map(child => ({
                    name: child.childName,
                    dob: child.childDOB,
                    gender: child.childGender,
                    remarks: child.remarks || ""
                }));
                setRows(formattedChildren);
            }

            // Qualifications → Edurows
            if (cdata.qualifications && cdata.qualifications.length > 0) {
                const formattedEdu = cdata.qualifications.map(q => ({
                    qualification: q.qualificationCode,
                    specification: "", // No specification in original data
                    mode: "", // No mode in original data
                    yearOfPass: q.yearOfPassing,
                    school: q.nameOfInstitute,
                    board: q.boardUniversityName,
                    grade: q.grade,
                    percentage: q.percentage
                }));
                setEduRows(formattedEdu);
            }

            // Work Experiences → Workrows
            if (cdata.workExperiences && cdata.workExperiences.length > 0) {
                //console.log(cdata.workExperiences);
                const formattedWork = cdata.workExperiences.map((w, i) => {
                    //console.log(`Mapping row ${i}:`, w);
                    return {
                        companyName: w.companyName,
                        startDate: w.fromDate,
                        endDate: w.toDate,
                        experience: w.months,
                        designation: w.designation,
                        jobDescription: w.remarks
                    };
                });
                //console.log("Formatted Work Rows:", formattedWork);
                setWorkRows(formattedWork);
            }

            // Health Insurance → Insrows
            if (cdata.healthInsurance && cdata.healthInsurance.length > 0) {
                const formattedInsurance = cdata.healthInsurance.map(ins => ({
                    nominee: ins.nomineeName,
                    nomDOB: ins.nomineeDob || "", // fallback if null
                    nomGender: ins.nomineeGender,
                    nomRelationship: ins.nomineeRelationship,
                    healthInsurance: ins.healthInsuranceCode,
                    sumAssured: ins.validityAmount,
                    insCompanyName: ins.companyName,
                    insCompanyCode: ins.companyCode,
                    nomEndDate: ins.insuranceIssueDate,
                    validUpto: ins.insuranceValidUpto
                }));
                setInsRows(formattedInsurance);
            }


        } catch (error) {
            console.error("Error fetching SubDept:", error);
            return [];
        }
    }


    // Handle Country Change
    const handlePerCountryChange = async (e) => {
        const countryId = e.target.value;
        setSelectedPerCountry(countryId);

        if (countryId) {
            const states = await fetchStates(countryId);
            setPerStateOptions(states); // Store the fetched states in useState
        } else {
            setPerStateOptions([]);
        }
    };

    // Handle Country Change
    const handleCurCountryChange = async (e) => {
        const countryId = e.target.value;
        setSelectedCurCountry(countryId);

        if (countryId) {
            const states = await fetchStates(countryId);
            setoptCurState(states); // Store the fetched states in useState
        } else {
            setoptCurState([]);
        }
    };

    const handlePerStateChange = async (e) => {
        const StateID = e.target.value;
        setSelectedPerState(StateID);

        if (StateID) {
            const cities = await fetchCities(StateID);
            setCityOptions(cities); // Store the fetched states in useState
        } else {
            setCityOptions([]);
        }
    };


    const handleCurStateChange = async (e) => {
        const StateID = e.target.value;
        setSelectedCurState(StateID);

        if (StateID) {
            const cities = await fetchCities(StateID);
            setoptCurCity(cities); // Store the fetched states in useState
        } else {
            setoptCurCity([]);
        }
    };

    //Handle Focus Data
    const employeecodeRef = useRef(null);
    const salutationRef = useRef(null);
    const firstnameRef = useRef(null);
    const dateofjoiningRef = useRef(null);
    const fathernameRef = useRef(null);

    const dateofbirthRef = useRef(null);
    const genderRef = useRef(null);
    const mobilenumberRef = useRef(null);
    const employestatusRef = useRef(null);

    //Validation messages
    const validateAndSaveBasicInfo = () => {

        toast.dismiss();
        if (formBasicData.employecode == "") {

            toast.warning('Enter Employee Code..!');
            employeecodeRef.current.focus();
            return false;
        }
        else if (formBasicData.salutation == "") {

            toast.warning('Select Salutation..!');
            salutationRef.current.focus();
            return false;
        }
        else if (formBasicData.firstname == "") {

            toast.warning('Enter First Name..!');
            firstnameRef.current.focus();
            return false;
        }
        else if (formBasicData.dateofjoining == "") {

            toast.warning('Select Date of joining..!');
            dateofjoiningRef.current.focus();
            return false;
        }
        else if (formBasicData.dateofbirth == "") {

            toast.warning('Select Date of birth..!');
            dateofbirthRef.current.focus();
            return false;
        }
        else if (formBasicData.fathername == "") {

            toast.warning('Select Gender..!');
            fathernameRef.current.focus();
            return false;
        }
        else if (formBasicData.gender == "") {

            toast.warning('Select Gender..!');
            genderRef.current.focus();
            return false;
        }
        else if (formBasicData.mobilenumber == "") {

            toast.warning('Enter Mobile Number..!');
            mobilenumberRef.current.focus();
            return false;
        }
        else if (formBasicData.employestatus == "") {

            toast.warning('Select Employee Status..!');
            employestatusRef.current.focus();
            return false;
        } else {
            toast.dismiss(); // Dismisses all active toasts

            return true;
        }
    }

    const funSaveChildData = async (e) => {

        // Process the data (copy to another array)
        const newChildData = rows.map((row) => ({
            EMP_Code: formBasicData.employecode,
            chi_Name: row.name,
            chi_Dob: row.dob,
            chi_Gender: row.gender,
            remarks: row.remarks,
            createdby: globalValue
        }));

        const formattedString = JSON.stringify(newChildData)
            .replace(/\n/g, '') // Remove new lines
            .replace(/\s+/g, ''); // Remove unnecessary spaces

        const response = await fetch(`${config.apiBaseUrl}${config.endpoints.insertChildInfo}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: formattedString,
        });

        if (!response.ok) {
            throw new Error("Failed to submit form");
        }

        const result = await response.json();
        //console.log("Success:", result);
        alert("Data submitted successfully!");
    }

    const funSaveQualificationData = async (e) => {

        // Process the data (copy to another array)
        const newQualiData = Edurows.map((row) => ({
            EMP_Code: formBasicData.employecode,
            qual_code: row.qualification,
            year_passing: row.yearOfPass,
            Inst_name: row.school,
            qual_percentage: row.percentage,
            qual_grade: row.grade,
            board_univ: row.board,
            qual_mode: row.mode,
            createdby: globalValue
        }));

        const formattedString = JSON.stringify(newQualiData)
            .replace(/\n/g, '') // Remove new lines
            .replace(/\s+/g, ''); // Remove unnecessary spaces

        const response = await fetch(`${config.apiBaseUrl}${config.endpoints.inserQualificationInfo}/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: formattedString,
        });

        if (!response.ok) {
            throw new Error("Failed to submit form");
        }

        const result = await response.json();
        //console.log("Success:", result);
        alert("Data submitted successfully!");
    }

    const funSaveWorkExpData = async (e) => {

        // Process the data (copy to another array)
        const newWorkData = Workrows.map((row) => ({
            EMP_Code: formBasicData.employecode,
            exp_comp_name: row.companyName,
            exp_from: row.startDate,
            exp_to: row.endDate,
            exp_months: row.experience,
            exp_desig: row.designation,
            exp_desc: row.jobDescription,
            createdby: globalValue
        }));

        const formattedString = JSON.stringify(newWorkData)
            .replace(/\n/g, '') // Remove new lines
            .replace(/\s+/g, ''); // Remove unnecessary spaces

        const response = await fetch(`${config.apiBaseUrl}${config.endpoints.insertEmpWorkExpDetailsInfo}/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: formattedString,
        });

        if (!response.ok) {
            throw new Error("Failed to submit form");
        }

        const result = await response.json();
        //console.log("Success:", result);
        alert("Data submitted successfully!");
    }

    const funSaveHealthInsData = async (e) => {

        // Process the data (copy to another array)
        const newHelData = Insrows.map((row) => ({
            EMP_Code: formBasicData.employecode,
            Nominee_Name: row.nominee,
            Nominee_Dob: row.nomDOB,
            Nominee_Gender: row.nomGender,
            Nominee_Relationship: row.nomRelationship,
            HealthInsurance_Code: row.healthInsurance,
            Sum_Assured: row.sumAssured,
            Company_Name: row.insCompanyName,
            Company_Code: row.insCompanyCode,
            Issue_Date: row.nomEndDate,
            ValidUpTo: row.validUpto
        }));

        const formattedString = JSON.stringify(newHelData)
            .replace(/\n/g, '') // Remove new lines
            .replace(/\s+/g, ''); // Remove unnecessary spaces


        const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertHealthInsuranceDetailsInfo}/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: formattedString,
        });

        if (!response.ok) {
            throw new Error("Failed to submit form");
        }

        const result = await response.json();
        //console.log("Success:", result);
        alert("Data submitted successfully!");
    }

    const generateChildXML = (data) => {
        if (!data || data.length === 0) {
            return ''; // or return an empty string, or throw an error based on your use case
        }

        let xml = "<NewDataSet>";
        data.forEach(child => {
            xml += `
        <ChildInfo>
            <ChildName>${child.name}</ChildName>
            <ChildDOB>${child.dob ? child.dob + 'T00:00:00' : ''}</ChildDOB>
            <ChildGender>${child.gender}</ChildGender>
            <Remarks>${child.remarks}</Remarks>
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
        <Specification>${item.specification}</Specification>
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
        <FromDate>${item.startDate || ""}</FromDate>
        <ToDate>${item.endDate || ""}</ToDate>
        <Years>${item.experience}</Years>
        <Months>${item.experience % 12}</Months>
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
        <NOMINEENAME>${item.nominee}</NOMINEENAME>
        <NOMINEEDOB>${item.nomDOB || ""}</NOMINEEDOB>
        <NOMINEERELATIONSHIP>${item.nomRelationship}</NOMINEERELATIONSHIP>
        <HEALTHINSUCODE>${item.healthInsurance}</HEALTHINSUCODE>
        <VALIDITYAMOUNT>${item.sumAssured}</VALIDITYAMOUNT>
        <COMPANYNAME>${item.insCompanyName}</COMPANYNAME>
        <COMPANYCODE>${item.insCompanyCode}</COMPANYCODE>
        <INSURANCEISSUEDATEDATA>${item.nomEndDate || ""}</INSURANCEISSUEDATEDATA>
        <INSURANCEVALIDUPTODATA>${item.validUpto || ""}</INSURANCEVALIDUPTODATA>
        <NOMINEEGENDER>${item.nomGender}</NOMINEEGENDER>
      </Table1>`;
        });
        xml += `\n</NewDataSet>`;
        return xml;
    };

    // Submit button click event
    const handleBasicSubmit = async (e) => {
        e.preventDefault();


        try {

            /*if (!validateAndSaveBasicInfo()) {
                return false;
            }*/

            //console.log(formBasicData);
            //console.log(rows);
            const xmlchildData = generateChildXML(rows);
            const qualificationXML = generateQualificationXML(Edurows);
            //console.log(qualificationXML);
            const workXML = generateWorkExperienceXML(Workrows);
            //console.log(workXML);
            const healthXML = generateHealthInfoXML(Insrows);
            //console.log(healthXML);
            const tt = {
                Salutation: formBasicData.salutation,
                Sex: formBasicData.gender,
                FirstName: formBasicData.firstname,
                MiddleName: formBasicData.middlename,
                LastName: formBasicData.lastname,
                BloodGroupCode: formBasicData.bloodgroup,
                DateOfJoining: formBasicData.dateofjoining ? `${formBasicData.dateofjoining}T00:00:00` : null,
                DateOfBirth: formBasicData.dateofbirth ? `${formBasicData.dateofbirth}T00:00:00` : null,
                Salaried: "1",
                EmployeeType: formBasicData.employetype,
                FatherName: formBasicData.fathername,
                MotherName: formBasicData.mathername,
                Nationality: formBasicData.nationality,
                Married: formPerData.maritalStatus,
                EmployeeCode: formBasicData.employecode,
                CostCenterCode: formPosData.subCompany,
                DesignationCode: formPosData.designation,
                DepartmentCode: selectedDepartment,
                SubDepartmentCode: selectedSubDepart,
                LevelCode: formPosData.level,
                GradeCode: formPosData.grade,
                LocationCode: selectedBranch,
                Unit: selectedSubBranch,
                Emial: formBasicData.email,
                PersonalEmail: formPerData.personalEmail,
                NoticePeriod: 0,

                DOC: formBasicData.dateofconformation ? `${formBasicData.dateofconformation}T00:00:00` : null,
                EMP_PHOTO_SCANCOPY: '',
                Address1: formPerData.currentAddress,
                Address2: '',
                Address3: formPerData.permanentAddress,
                Address4: '',
                CountryCode1: selectedPerCountry,
                CountryCode2: selectedCurCountry,
                StateCode1: selectedPerState,
                StateCode2: selectedCurState,
                CityCode1: selectedPerCity,
                CityCode2: selectedCurCity,
                ZipCode1: formPerData.permanentZip,
                ZipCode2: formPerData.currentZip,
                MaritalName: '',
                SpouseDOB: formPerData.spouseDOB ? `${formPerData.spouseDOB}T00:00:00` : null,
                DateOfMarriage: formPerData.dateOfMarriage ? `${formPerData.dateOfMarriage}T00:00:00` : null,
                DOA: null,
                ActionUser: globalValue,
                Password: '',
                AllowEssAccount: 1,
                ChildInfo: xmlchildData,
                Qualification: qualificationXML,
                WorkExperience: workXML,
                BiometricID: formBasicData.biometricid,
                DateOfStatus: null,
                ReportsTo: selectedOption.value,
                IsAllowWebCheckin: 0,
                NoticeType: '',
                ApplicantID: 0,
                ResourceID: 0,
                ReligionName: formPerData.religion,
                HealthInfo: healthXML,
                MosalNo: '',
                OtherLanguage: '',
                MobileNo: formBasicData.mobilenumber,
                FunctionalReporting: selectedOption1.value,
                SocialSecurity: '',
                ResourceUtilization: null,
                ContractualID: 0,
                DoRetirement: null,
                DOR: null,
                SkillTypeID: '',
                AadhaarNumber: ''



            };
            //console.log(tt);
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UpdateNewEmployee}/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    Salutation: formBasicData.salutation,
                    Sex: formBasicData.gender,
                    FirstName: formBasicData.firstname,
                    MiddleName: formBasicData.middlename,
                    LastName: formBasicData.lastname,
                    BloodGroupCode: formBasicData.bloodgroup,
                    DateOfJoining: formBasicData.dateofjoining ? `${formBasicData.dateofjoining}T00:00:00` : null,
                    DateOfBirth: formBasicData.dateofbirth ? `${formBasicData.dateofbirth}T00:00:00` : null,
                    Salaried: "2",
                    EmployeeType: formBasicData.employetype,
                    FatherName: formBasicData.fathername,
                    MotherName: formBasicData.mathername,
                    Nationality: formBasicData.nationality,
                    Married: formPerData.maritalStatus,
                    EmployeeCode: formBasicData.employecode,
                    CostCenterCode: formPosData.subCompany,
                    DesignationCode: formPosData.designation,
                    DepartmentCode: selectedDepartment,
                    SubDepartmentCode: selectedSubDepart,
                    LevelCode: formPosData.level,
                    GradeCode: formPosData.grade,
                    LocationCode: selectedBranch,
                    Unit: selectedSubBranch,
                    Emial: formBasicData.email,
                    PersonalEmail: formPerData.personalEmail,
                    NoticePeriod: 0,

                    DOC: formBasicData.dateofconformation ? `${formBasicData.dateofconformation}T00:00:00` : null,
                    EmployeePhotoScan: '',
                    Address1: formPerData.currentAddress,
                    Address2: '',
                    Address3: formPerData.permanentAddress,
                    Address4: '',
                    CountryCode1: selectedPerCountry,
                    CountryCode2: selectedCurCountry,
                    StateCode1: selectedPerState,
                    StateCode2: selectedCurState,
                    CityCode1: selectedPerCity,
                    CityCode2: selectedCurCity,
                    ZipCode1: formPerData.permanentZip,
                    ZipCode2: formPerData.currentZip,
                    MaritalName: '',
                    SpouseDOB: formPerData.spouseDOB ? `${formPerData.spouseDOB}T00:00:00` : null,
                    DateOfMarriage: formPerData.dateOfMarriage ? `${formPerData.dateOfMarriage}T00:00:00` : null,
                    DOA: null,
                    ActionUser: globalValue,
                    Password: '',
                    AllowEssAccount: 1,
                    ChildInfo: xmlchildData,
                    Qualification: qualificationXML,
                    WorkExperience: workXML,
                    BiometricID: formBasicData.biometricid,
                    DateOfStatus: null,
                    ReportsTo: selectedOption?.value || null,
                    IsAllowWebCheckin: 0,
                    NoticeType: '',
                    ApplicantID: 0,
                    ResourceID: 0,
                    ReligionName: formPerData.religion,
                    HealthInfo: healthXML,
                    MosalNo: '',
                    OtherLanguage: '',
                    MobileNo: formBasicData.mobilenumber,
                    FunctionalReporting: selectedOption1?.value || null,
                    SocialSecurity: '',
                    ResourceUtilization: null,
                    ContractualID: 0,
                    DoRetirement: null,
                    DOR: null,
                    SkillTypeID: '',
                    AadhaarNumber: ''



                }),
            });

            if (!response.ok) {
                toast.error("Eror while saving the basic information.");
                //console.log(response);
            }

            const result = await response.json();
            //console.log("Success:", result);
            toast.success(result.message);

            //funSaveChildData(e);
            //funSaveQualificationData(e);
            //funSaveWorkExpData(e);
            //funSaveHealthInsData(e);







        } catch (error) {
            console.error("Error submitting data:", error);
            toast.error("Eror while saving the basic information." + error);
        }
    };




    const fetchsubDepartment = async (deptID) => {
        try {

            const subRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getSubdepartments}/${deptID}`);

            const data = await subRes.json();
            //console.log("Fetched SubDept:", data);
            return data; // Return the data to use in state
        } catch (error) {
            console.error("Error fetching SubDept:", error);
            return [];
        }
    };

    const [selectedDepartment, setSelectedDepartment] = useState("");

    // Handle Country Change
    const handleDepartmentChange = async (e) => {
        const departid = e.target.value;
        setSelectedDepartment(departid);

        if (departid) {
            const subdepts = await fetchsubDepartment(departid);
            setoptSubDepartment(subdepts); // Store the fetched states in useState
        } else {
            setoptSubDepartment([]);
        }
    };


    const fetchsubBranch = async (branchID) => {
        try {

            const subBranchRes = await fetch(`${config.apiBaseUrl}${config.endpoints.getSubBranchData}/${branchID}`);

            const data = await subBranchRes.json();
            //console.log("Fetched SubBranch:", data);
            return data; // Return the data to use in state
        } catch (error) {
            console.error("Error fetching SubBranch:", error);
            return [];
        }
    };

    const [selectedBranch, setSelectedBranch] = useState("");

    // Handle Country Change
    const handleBranchChange = async (e) => {
        const branchid = e.target.value;
        setSelectedBranch(branchid);

        if (branchid) {
            const subBranch = await fetchsubBranch(branchid);
            setoptSubBranch(subBranch); // Store the fetched states in useState
        } else {
            setoptSubBranch([]);
        }
    };

    //Document section
    const [documents, setDocuments] = useState([]);
    const [saveDocuments, setsaveDocuments] = useState([]);
    const [selectedRowIds, setSelectedRowIds] = useState(new Set());
    const [selectedRows, setSelectedRows] = useState([]);
    const [modalData, setModalData] = useState([]);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [toggleCleared, setToggleCleared] = useState(false);

    const fetchDocData = async () => {
        try {
            const params = new URLSearchParams({
                empcode: '',
                actionuser: globalValue,
                ispro: 'true',
                type: 'A'
            });

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeDocs}?${params}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            const result = await response.json();
            //console.log("Documents :", result);
            if (response.ok) {
                setDocuments(result);
            } else {
                toast.error("Error: " + (result.message || "Failed to load documents"));
            }
        } catch (error) {
            toast.error("An error occurred while fetching documents.");
            console.error("Error:", error);
        }
    };

    useEffect(() => {
        fetchDocData();

    }, []);

    const handleFileUpload = async (file, folderPath) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folderPath', folderPath); // Example: "Employee Documents/EMP001"

        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.UploadFile}`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error("Upload failed");
            }

            const result = await response.json();
            //console.log("Uploaded:", result);

            // ✅ Return the result to be used by handleFileChange
            return result;
        } catch (error) {
            console.error("Error uploading file:", error);
            return null; // So that result in handleFileChange is not undefined
        }
    };

    const handleFileChange = (event, row) => {
        const files = Array.from(event.target.files);
        if (files.length > 0) {
            const file = files[0];
            const folderPath = `Employee Documents/${globalValue}`;

            handleFileUpload(file, folderPath).then(result => {
                if (result) {
                    const updatedDocs = documents.map(doc => {
                        if (doc.docid === row.docid) {
                            return {
                                ...doc,
                                fileCount: 1,
                                filesPath: result.filePath,
                                filesName: result.fileName
                            };
                        }
                        return doc;
                    });
                    setDocuments(updatedDocs);
                    //console.log(updatedDocs)
                }
            });
        }
    };

    const handleSave = async () => {
        const selectedData = selectedRows.map(row => {
            const fullDoc = documents.find(doc => doc.docid === row.docid); // Match by docid
            return {
                id: fullDoc.docid,
                docname: fullDoc["Document Name"],
                fileName: fullDoc.filesName,
                filePath: fullDoc.filesPath,
                comment: fullDoc.canComment,
            };
        });
        const xmlData = `<NewDataSet>${selectedData.map(row => `
            <UploadDoc>
              <PK_DOC_ID>${row.id}</PK_DOC_ID>
              <DOC_NAME>${row.docname}</DOC_NAME>
              <FILE_PATH>${row.filePath}</FILE_PATH>              
              <FILE_NAME>${row.fileName}</FILE_NAME>
              <REQUESTEECOMMENT>${row.comment}</REQUESTEECOMMENT>              
            </UploadDoc>`).join('')}
          </NewDataSet>`;
        //console.log(xmlData);
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.SAVEUPLOADEDJOININGDOCUMENTS}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    xmldata: xmlData,
                    empcode: globalValue,
                    user: globalValue,
                    isprofile: 1
                })
            });

            const result = await response.json();
            if (response.ok) {
                toast.success("Record Submitted Successfully");
                // ✅ Clear selection and reset document fields
                setSelectedRows([]);
                setSelectedRowIds(new Set()); // Clear selection state
                setToggleCleared(prev => !prev);
                setDocuments(docs =>
                    docs.map(doc =>
                        selectedData.find(selected => selected.id === doc.docid)
                            ? {
                                ...doc,
                                fileCount: '',
                                filesPath: '',
                                filesName: '',
                                canComment: '',
                            }
                            : doc
                    )
                );
            } else {
                toast.error("Error: " + (result.message || "Failed to approve data"));
            }
        } catch (error) {
            toast.error("An error occurred while submitting the request.");
            console.error("Error:", error);
        }

        //console.log('Saving Documents:', selectedData);


    };

    const handleRowSelect = ({ selectedRows }) => {
        const ids = new Set(selectedRows.map(row => String(row.docid)));
        setSelectedRowIds(ids);
        setSelectedRows(selectedRows);
    };

    const handleViewAction = async (historyid) => {
        //console.log(historyid);
        setShowHistoryModal(true);
        const empcode = globalValue;
        const actionUser = globalValue;
        const docid = parseInt(historyid);
        try {
            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.GetEmployeeDocsHistory}/${docid}/${empcode}/${actionUser}`);
            const result = await response.json();
            setModalData(result);
        } catch (error) {
            toast.error('Error fetching data:', error);
        }

    };

    const handleDownload = async (filepath) => {
        if (!filepath) {
            alert('File path is missing!');
            return;
        }

        try {
            const params = new URLSearchParams({
                fileName: filepath
            });

            const response = await fetch(`${config.apiBaseUrl}${config.endpoints.DownloadFileToClient}?${params}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            if (!response.ok) {
                toast.error('File not found or failed to download');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            // Trigger download
            const link = document.createElement('a');
            link.href = url;
            link.download = filepath.split('/').pop(); // Use the last part of the file path as the download name
            link.click();

            // Clean up the URL after the download
            setTimeout(() => window.URL.revokeObjectURL(url), 100);
        } catch (error) {
            toast.error(error.message);
        }
    };

    const columns = [
        {
            name: 'Document Name',
            selector: row => row["Document Name"],
            sortable: true,
        },
        {
            name: 'Upload',
            cell: row =>
                row.docid ? (
                    <>
                        <input
                            type="file"
                            onChange={e => handleFileChange(e, row)}
                            style={{ display: 'none' }}
                            id={`upload-${row.docid}`}
                        />
                        <label htmlFor={`upload-${row.docid}`} className="btn btn-sm btn-outline-primary me-2">
                            Upload
                        </label>
                        {row.fileCount > 0 && (
                            <span className="badge bg-success">
                                {row.fileCount}
                            </span>
                        )}
                    </>
                ) : (
                    <span className="text-muted"></span>
                ),
        }
        ,
        {
            name: 'Attachment',
            cell: row =>
                row.docid && row.fileName ? (
                    <i
                        className="fa fa-download fa-2x"
                        onClick={() => handleDownload(row.filePath)} // Pass filepath to the handler
                        style={{ cursor: 'pointer' }}
                    ></i>
                ) : (
                    <span className="text-muted"></span>
                ),
        },
        {
            name: 'Comment',
            cell: row =>
                selectedRowIds.has(row.docid) ? (
                    <input
                        type="text"
                        value={row.canComment || ''}
                        placeholder="Comment"
                        maxLength="250"
                        className="form-control form-control-sm mandatory"
                        onChange={e =>
                            setDocuments(prev =>
                                prev.map(doc =>
                                    doc.docid === row.docid ? { ...doc, canComment: e.target.value } : doc
                                )
                            )
                        }
                    />
                ) : (
                    <span className="text-muted" />
                ),
        }

        ,

        {
            name: 'History',
            cell: row =>
                row.hasHistory ? (
                    <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => handleViewAction(row.docid)}
                    >
                        View
                    </button>
                ) : (
                    <span className="text-muted"></span>
                ),
        },
    ];

    const modalColumns = [
        { name: "Upload Date", selector: row => row["Upload Date"] },
        { name: "Submitted By", selector: row => row["Submitted By"] },
        { name: "Comment", selector: row => row.Comment },
        {
            name: 'Uploaded File',
            cell: row =>
                row.filePath ? (
                    <i
                        className="fa fa-download fa-2x"
                        onClick={() => handleDownload(row.filePath)} // Pass filepath to the handler
                        style={{ cursor: 'pointer' }}
                    ></i>
                ) : (
                    <span className="text-muted">No File</span>
                )
        },
        { name: "Approver", selector: row => row.Approver },
        { name: "Approver Comment", selector: row => row["Approver Comment"] },
        { name: "Status", selector: row => row.Status }
    ];

    const handleClose = () => {
        setShowHistoryModal(false);
    };
    const navigate = useNavigate();

    const handleClosebtn = () => {
        navigate("/Dashboard"); // Redirect to the NewComponent
    };


    return (

        <>
            <div className="container form-container topbar_margin">
                {/* Tab Navigation */}
                <ul className="nav nav-tabs" id="myTab" role="tablist">
                    <li className="nav-item" role="presentation">
                        <button
                            className="nav-link active"
                            id="tab1-tab"
                            data-bs-toggle="tab"
                            data-bs-target="#tab1"
                            type="button"
                            role="tab"
                            aria-controls="tab1"
                            aria-selected="true"
                        >
                            Employee Profile
                        </button>
                    </li>
                    <li className="nav-item" role="presentation">
                        <button
                            className="nav-link"
                            id="tab2-tab"
                            data-bs-toggle="tab"
                            data-bs-target="#tab2"
                            type="button"
                            role="tab"
                            aria-controls="tab2"
                            aria-selected="false"
                        >
                            Documents
                        </button>
                    </li>

                </ul>



                {/* Tab Content */}
                <div className="tab-content" id="myTabContent">

                    {/* Tab 1 Content */}
                    <div
                        className="tab-pane fade show active"
                        id="tab1"
                        role="tabpanel"
                        aria-labelledby="tab1-tab"
                    >
                        <Card sx={{ display: 'flex', padding: 2, margin: '20px auto' }}>
                            <div className="row col-12">
                                <div className="col-2">
                                    <Avatar
                                        sx={{ width: '80%', height: '100%' }}
                                        src={imagePreview ? `${imagePreview}` : '/default-profile.jpg'}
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
                                <div className="col-10">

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
                                        <div className="col-3" style={{ fontSize: "12px", fontWeight: "bold" }}>
                                            {formBasicData.salutationName.toUpperCase()}{" "}{formBasicData.firstname.toUpperCase()} {formBasicData.middlename.toUpperCase()} {formBasicData.lastname.toUpperCase()}
                                        </div>
                                        <div className="col-3" style={{ fontSize: "12px", fontWeight: "bold" }}>
                                            {formBasicData.dateofjoining.toUpperCase()}
                                        </div>
                                        <div className="col-3" style={{ fontSize: "12px", fontWeight: "bold" }}>
                                            {employeeTypeName.toUpperCase()}
                                        </div>
                                        <div className="col-3" style={{ fontSize: "12px", fontWeight: "bold" }}>
                                            <LinearProgress variant="determinate" value={48} sx={{ width: 120, marginBottom: 1 }} />
                                        </div>
                                        <div className="col-3">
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
                                        <div className="col-3 " style={{ fontSize: "12px", fontWeight: "bold" }}>
                                            {formBasicData.employecode.toUpperCase()}
                                        </div>
                                        <div className="col-3 " style={{ fontSize: "12px", fontWeight: "bold" }}>
                                            {formBasicData.dateofbirth.toUpperCase()}
                                        </div>
                                        <div className="col-3 " style={{ fontSize: "12px", fontWeight: "bold" }}>
                                            {supervisorName.toUpperCase()}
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

                                </div>
                            </div>
                        </Card>
                        <div className="accordion mt-3" id="accordionExample">
                            {/* Accordion 1: Basic Information */}
                            <div className="accordion-item">
                                <h2 className="accordion-header" id="headingOne">
                                    <button
                                        className="accordion-button"
                                        type="button"
                                        data-bs-toggle="collapse"
                                        data-bs-target="#collapseOne"
                                        aria-expanded="true"
                                        aria-controls="collapseOne"
                                    ><img src="/user.png" class="img-fluid" alt="Responsive image" /><span className="ms-1"></span>
                                        Basic Information
                                    </button>
                                </h2>
                                <div
                                    id="collapseOne"
                                    className="accordion-collapse collapse show"
                                    aria-labelledby="headingOne"
                                    data-bs-parent="#accordionExample"
                                >
                                    <div className="accordion-body">
                                        <div className="row">
                                            <div className="col-sm-4">
                                                <form>
                                                    <div className="mb-3">
                                                        <label htmlFor="employecode" className="form-label">
                                                            Employee Code
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            id="employecode" style={styles.mandatory} ref={employeecodeRef}
                                                            placeholder="Enter your Employee Code"
                                                            value={formBasicData.employecode}
                                                            onChange={handleBasicChange}
                                                        />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="middlename" className="form-label">
                                                            Middle Name
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            id="middlename"
                                                            placeholder="Enter your Middle Name"
                                                            value={formBasicData.middlename}
                                                            onChange={handleBasicChange}
                                                        />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="dateofjoining" className="form-label">
                                                            Date Of Joining
                                                        </label>
                                                        <input
                                                            type="date"
                                                            className="form-control"
                                                            id="dateofjoining"
                                                            value={formBasicData.dateofjoining}
                                                            onChange={handleBasicChange}
                                                        />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="mathername" className="form-label">
                                                            Mother Name
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            id="mathername"
                                                            placeholder="Enter your Mother Name"
                                                            value={formBasicData.mathername}
                                                            onChange={handleBasicChange}
                                                        />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label
                                                            htmlFor="exampleInputEmail"
                                                            className="form-label"
                                                        >
                                                            Email Address
                                                        </label>
                                                        <input
                                                            type="email"
                                                            className="form-control"
                                                            id="email"
                                                            placeholder="Enter your email"
                                                            value={formBasicData.email}
                                                            onChange={handleBasicChange}
                                                        />
                                                    </div>

                                                    <div className="mb-3">
                                                        <label htmlFor="employetype" className="form-label">
                                                            Employee Type
                                                        </label>

                                                        <select className="form-select"
                                                            value={formBasicData.employetype} id="employetype"
                                                            onChange={handleBasicChange}>
                                                            <option value="" disabled>
                                                                Select Employee Type
                                                            </option>
                                                            {optempType.map((option) => (
                                                                <option key={option.tCode} value={option.tCode}>
                                                                    {option.tname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </form>
                                            </div>

                                            <div className="col-sm-4">
                                                <form>
                                                    <div className="mb-3">
                                                        <label htmlFor="salutation" className="form-label">
                                                            Salutation
                                                        </label>
                                                        <select className="form-select" style={styles.mandatory}
                                                            value={formBasicData.salutation} ref={salutationRef}
                                                            onChange={handleBasicChange} id="salutation">
                                                            <option value="" disabled>
                                                                Select Salutation
                                                            </option>
                                                            {salutation.map((option) => (
                                                                <option key={option.sCode} value={option.sCode}>
                                                                    {option.sname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="lastname" className="form-label">
                                                            Last Name
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            id="lastname"
                                                            placeholder="Enter your Last Name"
                                                            value={formBasicData.lastname}
                                                            onChange={handleBasicChange}

                                                        />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="dateofbirth" className="form-label">
                                                            Date Of Birth
                                                        </label>
                                                        <input
                                                            type="date"
                                                            className="form-control"
                                                            id="dateofbirth"
                                                            value={formBasicData.dateofbirth}
                                                            onChange={handleBasicChange}

                                                        />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="gender" className="form-label">
                                                            Gender
                                                        </label>
                                                        <select className="form-select" style={styles.mandatory}
                                                            value={formBasicData.gender} ref={genderRef} id="gender"
                                                            onChange={handleBasicChange}>
                                                            <option value="" disabled>
                                                                Select Gender
                                                            </option>
                                                            {optGender.map((option) => (
                                                                <option key={option.gCode} value={option.gCode}>
                                                                    {option.gname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label
                                                            htmlFor="mobilenumber"
                                                            className="form-label"
                                                        >
                                                            Mobile Number
                                                        </label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            id="mobilenumber"
                                                            placeholder="Enter your mobile number"
                                                            value={formBasicData.mobilenumber} ref={mobilenumberRef}
                                                            onChange={handleBasicChange} style={styles.mandatory}

                                                        />
                                                    </div>

                                                </form>
                                            </div>
                                            {/* Column 3 */}
                                            <div className="col-sm-4">
                                                <form>
                                                    <div className="mb-3">
                                                        <label htmlFor="firstname" className="form-label">First  Name</label>
                                                        <input type="text" className="form-control" id="firstname" placeholder="Enter your First Name" value={formBasicData.firstname}
                                                            onChange={handleBasicChange} ref={firstnameRef} style={styles.mandatory} />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="bloodgroup" className="form-label">Blood Group</label>
                                                        <select className="form-select" id="bloodgroup"
                                                            value={formBasicData.bloodgroup}
                                                            onChange={handleBasicChange}>
                                                            <option value="" disabled>
                                                                Select Blood Group
                                                            </option>
                                                            {optblood.map((option) => (
                                                                <option key={option.bCode} value={option.bCode}>
                                                                    {option.bname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="fathername" className="form-label">Father Name</label>
                                                        <input type="text" className="form-control" id="fathername" placeholder="Enter your Father Name"
                                                            value={formBasicData.fathername} ref={fathernameRef} style={styles.mandatory}
                                                            onChange={handleBasicChange} />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="biometricid" className="form-label">Bio Metric Id</label>
                                                        <input type="email" className="form-control" id="biometricid" placeholder="Enter your Bio Metric Id"
                                                            value={formBasicData.biometricid}
                                                            onChange={handleBasicChange} />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="mathername" className="form-label">Nationality</label>
                                                        <select className="form-select" value={formBasicData.nationality} id="nationality"
                                                            onChange={handleBasicChange}>
                                                            <option value={0}>-Select-</option>
                                                            <option value={91}>Indian</option>

                                                        </select>
                                                    </div>
                                                </form>
                                            </div>
                                        </div>

                                        <hr />
                                        <div className="row">
                                            <div className="col-sm-4">
                                                <div className="mb-3">
                                                    <label htmlFor="mathername" className="form-label">Employee Status</label>
                                                    <select className="form-select" style={styles.mandatory} id="employestatus"
                                                        value={formBasicData.employestatus} ref={employestatusRef}
                                                        onChange={handleBasicChange}>
                                                        <option value="" disabled>
                                                            Select Employee Status
                                                        </option>
                                                        {optempStatus.map((option) => (
                                                            <option key={option.wsCode} value={option.wsCode}>
                                                                {option.wSname}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                            <div className="col-sm-4">
                                                <div className="mb-3">
                                                    <label htmlFor="mathername" className="form-label">date Of Confirmation</label>
                                                    <input type="date" className="form-control" id="dateofconformation"
                                                        value={formBasicData.dateofconformation}
                                                        onChange={handleBasicChange} placeholder="Enter your Date Of Conformation" />
                                                </div>
                                            </div>
                                            <div className="col-sm-4">
                                                <div className="mb-3">
                                                    <label htmlFor="days" className="form-label">Probation Period Days</label>
                                                    <input type="text" value={formBasicData.probationperioddays}
                                                        onChange={handleBasicChange} className="form-control" id="probationperioddays" placeholder="Enter your Probation Period Days" />
                                                </div>
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </div>

                            {/* Accordion 2: Position Details */}
                            <div className="accordion-item">
                                <h2 className="accordion-header" id="headingTwo">
                                    <button
                                        className="accordion-button collapsed"
                                        type="button"
                                        data-bs-toggle="collapse"
                                        data-bs-target="#collapseTwo"
                                        aria-expanded="false"
                                        aria-controls="collapseTwo"
                                    ><img src="/user.png" class="img-fluid" alt="Responsive image" /><span className="ms-1"></span>
                                        Position Details
                                    </button>
                                </h2>
                                <div
                                    id="collapseTwo"
                                    className="accordion-collapse collapse"
                                    aria-labelledby="headingTwo"
                                    data-bs-parent="#accordionExample"
                                >
                                    <div className="accordion-body">
                                        <div className="row">
                                            <div className="col-sm-4">
                                                <form>
                                                    <div className="mb-3">
                                                        <label htmlFor="mathername" className="form-label">Sub Company</label>
                                                        <select className="form-select"
                                                            value={formPosData.subCompany} style={styles.mandatory}
                                                            onChange={handlePosInputChange} id="subCompany">
                                                            <option value="" disabled>
                                                                Select Sub Comapny
                                                            </option>
                                                            {optSubCompany.map((option) => (
                                                                <option key={option.scCode} value={option.scCode}>
                                                                    {option.scname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="mathername" className="form-label">Designation</label>
                                                        <select className="form-select" style={styles.mandatory}
                                                            value={formPosData.designation}
                                                            onChange={handlePosInputChange} id="designation">
                                                            <option value="" disabled>
                                                                Select Designation
                                                            </option>
                                                            {optDesignation.map((option) => (
                                                                <option key={option.dCode} value={option.dCode}>
                                                                    {option.dname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="mathername" className="form-label">Grade</label>
                                                        <select className="form-select" id="grade" style={styles.mandatory}
                                                            value={formPosData.grade}
                                                            onChange={handlePosInputChange}>
                                                            <option value="" disabled>
                                                                Select Grade
                                                            </option>
                                                            {optGrade.map((option) => (
                                                                <option key={option.lCode} value={option.lCode}>
                                                                    {option.lname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </form>
                                            </div>
                                            <div className="col-sm-4">
                                                <form>
                                                    <div className="mb-3">
                                                        <label htmlFor="mathername" className="form-label">Department</label>
                                                        <select className="form-select"
                                                            value={selectedDepartment} id="department" style={styles.mandatory}
                                                            onChange={handleDepartmentChange}>
                                                            <option value="" disabled>
                                                                Select Department
                                                            </option>
                                                            {optDepartment.map((option) => (
                                                                <option key={option.dCode} value={option.dCode}>
                                                                    {option.dname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="mathername" className="form-label">Branch</label>
                                                        <select className="form-select" style={styles.mandatory}
                                                            value={selectedBranch} id="branch"
                                                            onChange={handleBranchChange}>
                                                            <option value="" disabled>
                                                                Select Branch
                                                            </option>
                                                            {optBranch.map((option) => (
                                                                <option key={option.bCode} value={option.bCode}>
                                                                    {option.bname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="mathername" className="form-label">Level</label>
                                                        <select className="form-select" id="level"
                                                            value={formPosData.level}
                                                            onChange={handlePosInputChange}>
                                                            <option value="" disabled>
                                                                Select Level
                                                            </option>
                                                            {optLevel.map((option) => (
                                                                <option key={option.lCode} value={option.lCode}>
                                                                    {option.lname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </form>
                                            </div>
                                            <div className="col-sm-4">
                                                <form>
                                                    <div className="mb-3">
                                                        <label htmlFor="mathername" className="form-label">Sub Department</label>
                                                        <select className="form-select"
                                                            value={selectedSubDepart} id="subDepartment"
                                                            onChange={(e) => setSelectedSubDepart(e.target.value)} disabled={!selectedDepartment}>
                                                            <option value="" disabled>
                                                                Select Sub Department
                                                            </option>
                                                            {optSubDepartment.map((option) => (
                                                                <option key={option.deptid} value={option.deptid}>
                                                                    {option.deptName}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="mathername" className="form-label">Sub Branch</label>
                                                        <select className="form-select" style={styles.mandatory}
                                                            value={selectedSubBranch} id="subBranch" disabled={!selectedBranch}
                                                            onChange={(e) => setSelectedSubBranch(e.target.value)}>
                                                            <option value="" disabled>
                                                                Select Sub Branch
                                                            </option>
                                                            {optSubBranch.map((option) => (
                                                                <option key={option.bid} value={option.bid}>
                                                                    {option.bName}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="reportingmanager" className="form-label">Reporting Manager</label>
                                                        <Select
                                                            options={optFunctional}
                                                            value={selectedOption} id="reportingManager"
                                                            onChange={setSelectedOption}
                                                            placeholder="Enter Name/ID"
                                                            isSearchable
                                                        />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="finctionalmanager" className="form-label">Functional Manager</label>
                                                        <Select
                                                            options={optFunctional} id="functionalManager"
                                                            value={selectedOption1}
                                                            onChange={setSelectedOption1}
                                                            placeholder="Enter Name/ID"
                                                            isSearchable
                                                        />
                                                    </div>
                                                </form>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Accordion 3: Personal Details */}
                            <div className="accordion-item">
                                <h2 className="accordion-header" id="headingThree">
                                    <button
                                        className="accordion-button collapsed"
                                        type="button"
                                        data-bs-toggle="collapse"
                                        data-bs-target="#collapseThree"
                                        aria-expanded="false"
                                        aria-controls="collapseThree"
                                    ><img src="/user.png" class="img-fluid" alt="Responsive image" /><span className="ms-1"></span>
                                        Personal Details
                                    </button>
                                </h2>
                                <div
                                    id="collapseThree"
                                    className="accordion-collapse collapse"
                                    aria-labelledby="headingThree"
                                    data-bs-parent="#accordionExample"
                                >
                                    <div className="accordion-body">
                                        <div className="row">
                                            <div className="col-sm-4">
                                                <form>
                                                    <div className="mb-3">
                                                        <label htmlFor="personalemail" className="form-label">Personal Email</label>
                                                        <input type="text" className="form-control" id="personalEmail"
                                                            value={formPerData.personalEmail}
                                                            onChange={handlePerChange} placeholder="Enter your Personal Email" />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="Permanentaddress" className="form-label">Permanent Address</label>
                                                        <input type="text" className="form-control" id="permanentAddress" value={formPerData.permanentAddress}
                                                            onChange={handlePerChange} placeholder="Enter your Permanent Address" />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="dateofjoining" className="form-label">Permanent Country</label>
                                                        <select className="form-select"
                                                            value={selectedPerCountry}
                                                            onChange={handlePerCountryChange}>
                                                            <option value="" disabled>
                                                                Select Country
                                                            </option>
                                                            {optPerCountry.map((option) => (
                                                                <option key={option.countryID} value={option.countryID}>
                                                                    {option.countryName}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="mathername" className="form-label">Permanent State</label>
                                                        <select value={selectedPerState} className="form-select" onChange={handlePerStateChange} disabled={!selectedPerCountry}>
                                                            <option value="">-Select State-</option>
                                                            {statePerOptions.map((state, index) => (
                                                                <option key={index.stateid} value={state.stateid}>
                                                                    {state.stateName}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="exampleInputEmail" className="form-label">Permanent City</label>
                                                        <select value={selectedPerCity} className="form-select" onChange={(e) => setSelectedPerCity(e.target.value)} disabled={!selectedPerState}>
                                                            <option value="">-Select City-</option>
                                                            {optpercityOptions.map((state, index) => (
                                                                <option key={index.cityid} value={state.cityid}>
                                                                    {state.cityname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="Permanentzip" className="form-label">Permanent Zip</label>
                                                        <input type="text" className="form-control" id="permanentZip"
                                                            value={formPerData.permanentZip}
                                                            onChange={handlePerChange} placeholder="Enter your Permanent Zip" />
                                                    </div>
                                                </form>
                                            </div>

                                            <div className="col-sm-4">
                                                <form>
                                                    <div className="mb-3">
                                                        <label htmlFor="personalemail" className="form-label">Marital Status Email</label>
                                                        <select className="form-select" style={styles.mandatory}
                                                            value={formPerData.maritalStatus} id="maritalStatus"
                                                            onChange={handlePerChange}>
                                                            <option value="" disabled>
                                                                Select Marital Status
                                                            </option>
                                                            {optMaritualStatus.map((option) => (
                                                                <option key={option.mCode} value={option.mCode}>
                                                                    {option.mname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="currentaddress" className="form-label">Current Address</label>
                                                        <input type="text" className="form-control" id="currentAddress"
                                                            value={formPerData.currentAddress}
                                                            onChange={handlePerChange} placeholder="Enter your Current Address" />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="dateofjoining" className="form-label">Current Country</label>
                                                        <select className="form-select"
                                                            value={selectedCurCountry}
                                                            onChange={handleCurCountryChange}>
                                                            <option value="" disabled>
                                                                Select Country
                                                            </option>
                                                            {optPerCountry.map((option) => (
                                                                <option key={option.countryID} value={option.countryID}>
                                                                    {option.countryName}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="mathername" className="form-label">Current State</label>
                                                        <select value={selectedCurState} className="form-select" onChange={handleCurStateChange} disabled={!selectedCurCountry}>
                                                            <option value="">-Select State-</option>
                                                            {optCurState.map((state, index) => (
                                                                <option key={index.stateid} value={state.stateid}>
                                                                    {state.stateName}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="exampleInputEmail" className="form-label">Current City</label>
                                                        <select value={selectedCurCity} className="form-select" onChange={(e) => setSelectedCurCity(e.target.value)} disabled={!selectedCurState}>
                                                            <option value="">-Select City-</option>
                                                            {optCurCity.map((state, index) => (
                                                                <option key={index.cityid} value={state.cityid}>
                                                                    {state.cityname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="Currentzip" className="form-label">Current Zip</label>
                                                        <input type="text" className="form-control" id="currentZip"
                                                            value={formPerData.currentZip}
                                                            onChange={handlePerChange} placeholder="Enter your Current Zip" />
                                                    </div>
                                                </form>
                                            </div>
                                            <div className="col-sm-4">
                                                <form>
                                                    <div className="mb-3">
                                                        <label htmlFor="personalemail" className="form-label">Religion</label>
                                                        <select className="form-select"
                                                            value={formPerData.religion} id="religion"
                                                            onChange={handlePerChange}>
                                                            <option value="" disabled>
                                                                Select Religion
                                                            </option>
                                                            {optReligion.map((option) => (
                                                                <option key={option.rlCode} value={option.rlCode}>
                                                                    {option.rlname}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="dateofmarriage" className="form-label">Date Of Marriage</label>
                                                        <input type="date" className="form-control" id="dateOfMarriage"
                                                            value={formPerData.dateOfMarriage}
                                                            onChange={handlePerChange} placeholder="Enter your Date Of Marriage" />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="spousename" className="form-label">Spouse Name</label>
                                                        <input type="text" className="form-control" id="spouseName"
                                                            value={formPerData.spouseName}
                                                            onChange={handlePerChange} placeholder="Enter your Spouse Name" />
                                                    </div>
                                                    <div className="mb-3">
                                                        <label htmlFor="spousedateofbirth" className="form-label">Spouse Date Of Birth</label>
                                                        <input type="date" className="form-control" id="spouseDOB" value={formPerData.spouseDOB}
                                                            onChange={handlePerChange} style={styles.mandatory} placeholder="Enter your Spouse Date Of Birth" />
                                                    </div>
                                                </form>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Accordion 4: Children Information */}
                            <div className="accordion-item">
                                <h2 className="accordion-header" id="headingFour">
                                    <button
                                        className="accordion-button collapsed"
                                        type="button"
                                        data-bs-toggle="collapse"
                                        data-bs-target="#collapseFour"
                                        aria-expanded="false"
                                        aria-controls="collapseFour"
                                    ><img src="/user.png" class="img-fluid" alt="Responsive image" /><span className="ms-1"></span>
                                        Children Information
                                    </button>
                                </h2>
                                <div
                                    id="collapseFour"
                                    className="accordion-collapse collapse"
                                    aria-labelledby="headingFour"
                                    data-bs-parent="#accordionExample"
                                >
                                    <div className="accordion-body">
                                        <form className="row g-3">
                                            <div className="container mt-4">
                                                <table className="table table-bordered">
                                                    <thead>
                                                        <tr>
                                                            <th>Name</th>
                                                            <th>Date of Birth</th>
                                                            <th>Gender</th>
                                                            <th>Remarks</th>
                                                            <th>Actions</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {rows.map((row, index) => (
                                                            <tr key={index}>
                                                                <td>
                                                                    <input
                                                                        type="text"
                                                                        className="form-control"
                                                                        value={row.name}
                                                                        onChange={(e) =>
                                                                            handleInputChange(index, "name", e.target.value)
                                                                        }
                                                                        placeholder="Enter name"
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="date"
                                                                        className="form-control"
                                                                        value={row.dob}
                                                                        onChange={(e) => handleInputChange(index, "dob", e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <select className="form-select"
                                                                        value={row.gender}
                                                                        onChange={(e) =>
                                                                            handleInputChange(index, "gender", e.target.value)
                                                                        }>
                                                                        <option value="" disabled>
                                                                            Select Gender
                                                                        </option>
                                                                        {optGender.map((option) => (
                                                                            <option key={option.gCode} value={option.gCode}>
                                                                                {option.gname}
                                                                            </option>
                                                                        ))}
                                                                    </select>
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="text"
                                                                        className="form-control"
                                                                        value={row.remarks}
                                                                        onChange={(e) =>
                                                                            handleInputChange(index, "remarks", e.target.value)
                                                                        }
                                                                        placeholder="Enter remarks"
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <button
                                                                        className="btn btn-danger"
                                                                        onClick={() => handleDeleteRow(index)}
                                                                        disabled={rows.length === 1} // Prevent deleting the last row
                                                                    >
                                                                        Delete
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                                <button className="btn btn-primary" type="button" onClick={handleAddRow} >
                                                    Add Row
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>

                            {/* Accordion 5: Qualification */}
                            <div className="accordion-item">
                                <h2 className="accordion-header" id="headingFive">
                                    <button
                                        className="accordion-button collapsed"
                                        type="button"
                                        data-bs-toggle="collapse"
                                        data-bs-target="#collapseFive"
                                        aria-expanded="false"
                                        aria-controls="collapseFive"
                                    ><img src="/user.png" class="img-fluid" alt="Responsive image" /><span className="ms-1"></span>
                                        Qualification
                                    </button>
                                </h2>
                                <div
                                    id="collapseFive"
                                    className="accordion-collapse collapse"
                                    aria-labelledby="headingFive"
                                    data-bs-parent="#accordionExample"
                                >
                                    <div className="accordion-body">
                                        <form onSubmit={handleSubmit} className="row g-3">
                                            <table className="table table-bordered">
                                                <thead>
                                                    <tr>
                                                        <th>Qualification</th>
                                                        <th>Specification</th>
                                                        <th>Mode</th>
                                                        <th>Year Of Pass</th>
                                                        <th>School</th>
                                                        <th>Board</th>
                                                        <th>Grade</th>
                                                        <th>Percentage</th>
                                                        <th>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {Edurows.map((EduRow, index) => (
                                                        <tr key={index}>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="qualification"
                                                                    value={EduRow.qualification}
                                                                    onChange={(e) => handleEduInputChange(e, "qualification", index)}
                                                                    placeholder="Qualification" className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="specification"
                                                                    value={EduRow.specification}
                                                                    onChange={(e) => handleEduInputChange(e, "specification", index)}
                                                                    placeholder="Specification" className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="mode"
                                                                    value={EduRow.mode}
                                                                    onChange={(e) => handleEduInputChange(e, "mode", index)}
                                                                    placeholder="Mode (e.g., Regular/Online)" className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="yearOfPass"
                                                                    value={EduRow.yearOfPass}
                                                                    onChange={(e) => handleEduInputChange(e, "yearOfPass", index)}
                                                                    placeholder="Year Of Pass" className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="school"
                                                                    value={EduRow.school}
                                                                    onChange={(e) => handleEduInputChange(e, "school", index)}
                                                                    placeholder="School" className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="board"
                                                                    value={EduRow.board}
                                                                    onChange={(e) => handleEduInputChange(e, "board", index)}
                                                                    placeholder="Board" className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="grade"
                                                                    value={EduRow.grade}
                                                                    onChange={(e) => handleEduInputChange(e, "grade", index)}
                                                                    placeholder="Grade" className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="percentage"
                                                                    value={EduRow.percentage}
                                                                    onChange={(e) => handleEduInputChange(e, "percentage", index)}
                                                                    placeholder="Percentage" className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <button
                                                                    type="button" className="btn btn-danger"
                                                                    onClick={() => handleEduDeleteRow(index)}
                                                                    disabled={Edurows.length === 1} // Prevent deleting the last row
                                                                >
                                                                    Delete
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            <button type="button" className="btn btn-primary" onClick={handleEduAddRow} style={{ marginTop: "10px" }}>
                                                Add New Row
                                            </button>

                                        </form>

                                    </div>
                                </div>
                            </div>

                            {/* Accordion 6: Work Experience */}
                            <div className="accordion-item">
                                <h2 className="accordion-header" id="headingSix">
                                    <button
                                        className="accordion-button collapsed"
                                        type="button"
                                        data-bs-toggle="collapse"
                                        data-bs-target="#collapseSix"
                                        aria-expanded="false"
                                        aria-controls="collapseSix"
                                    ><img src="/user.png" class="img-fluid" alt="Responsive image" /><span className="ms-1"></span>
                                        Work Experience
                                    </button>
                                </h2>
                                <div
                                    id="collapseSix"
                                    className="accordion-collapse collapse"
                                    aria-labelledby="headingSix"
                                    data-bs-parent="#accordionExample"
                                >
                                    <div className="accordion-body">
                                        <form className="row g-3" onSubmit={handleSubmit}>
                                            <table border="1" cellPadding="10" style={{ width: "100%" }} className="table table-bordered">
                                                <thead>
                                                    <tr>
                                                        <th>Company Name</th>
                                                        <th>Start Date</th>
                                                        <th>End Date</th>
                                                        <th>Experience</th>
                                                        <th>Designation</th>
                                                        <th>Job Description</th>
                                                        <th>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {Workrows.map((row, index) => (
                                                        <tr key={index}>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="companyName"
                                                                    value={row.companyName}
                                                                    onChange={(e) => handleWorkInputChange(e, index)}
                                                                    placeholder="Company Name"
                                                                    className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="date"
                                                                    name="startDate"
                                                                    value={row.startDate}
                                                                    onChange={(e) => handleWorkInputChange(e, index)}
                                                                    className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="date"
                                                                    name="endDate"
                                                                    value={row.endDate}
                                                                    onChange={(e) => handleWorkInputChange(e, index)}
                                                                    className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="experience"
                                                                    value={row.experience}
                                                                    onChange={(e) => handleWorkInputChange(e, index)}
                                                                    className="form-control"
                                                                    placeholder="Experience"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="designation"
                                                                    value={row.designation}
                                                                    onChange={(e) => handleWorkInputChange(e, index)}
                                                                    className="form-control"
                                                                    placeholder="Designation"
                                                                />
                                                            </td>
                                                            <td>
                                                                <textarea
                                                                    name="jobDescription"
                                                                    value={row.jobDescription}
                                                                    onChange={(e) => handleWorkInputChange(e, index)}
                                                                    placeholder="Job Description"
                                                                    className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <button
                                                                    type="button"
                                                                    disabled={Workrows.length === 1}
                                                                    onClick={() => handleWorkDeleteRow(index)}
                                                                    className="btn btn-danger"
                                                                >
                                                                    Delete
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>

                                            </table>
                                            <button type="button" onClick={handleWorkAddRow} className="btn btn-primary" style={{ marginTop: "10px" }}>
                                                Add New Row
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            </div>

                            {/* Accordion 7: Health Insurance Information */}
                            <div className="accordion-item">
                                <h2 className="accordion-header" id="headingSeven">
                                    <button
                                        className="accordion-button collapsed"
                                        type="button"
                                        data-bs-toggle="collapse"
                                        data-bs-target="#collapseSeven"
                                        aria-expanded="false"
                                        aria-controls="collapseSeven"
                                    ><img src="/user.png" class="img-fluid" alt="Responsive image" /><span className="ms-1"></span>
                                        Health Insurance Information
                                    </button>
                                </h2>
                                <div
                                    id="collapseSeven"
                                    className="accordion-collapse collapse"
                                    aria-labelledby="headingSeven"
                                    data-bs-parent="#accordionExample"
                                >
                                    <div className="accordion-body">
                                        <form onSubmit={handleSubmit} className="row g-2">
                                            <table className="table table-bordered table-responsive">
                                                <thead>
                                                    <tr>
                                                        <th>Nominee</th>
                                                        <th>DOB</th>
                                                        <th>Gender</th>
                                                        <th>Relationship</th>
                                                        <th>Health Insurance</th>
                                                        <th>Sum Assured</th>
                                                        <th>Company Name</th>
                                                        <th>Company Code</th>
                                                        <th>End Date</th>
                                                        <th>Valid Upto</th>
                                                        <th></th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {Insrows.map((Insrow, index) => (
                                                        <tr key={index}>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="nominee"
                                                                    value={Insrow.nominee}
                                                                    onChange={(e) => handleInsInputChange(e, "nominee", index)}
                                                                    placeholder="Nominee Name" className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="date"
                                                                    name="nomDOB"
                                                                    value={Insrow.nomDOB}
                                                                    onChange={(e) => handleInsInputChange(e, "nomDOB", index)} className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <select
                                                                    name="nomGender"
                                                                    value={Insrow.nomGender} style={styles.mandatory}
                                                                    onChange={(e) => handleInsInputChange(e, "nomGender", index)} className="form-control"
                                                                >
                                                                    <option value="" disabled>
                                                                        Select Gender
                                                                    </option>
                                                                    {optGender.map((option) => (
                                                                        <option key={option.gCode} value={option.gCode}>
                                                                            {option.gname}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="nomRelationship" style={styles.mandatory}
                                                                    value={Insrow.nomRelationship}
                                                                    onChange={(e) => handleInsInputChange(e, "nomRelationship", index)} className="form-control"
                                                                    placeholder="Relationship"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="healthInsurance"
                                                                    value={Insrow.healthInsurance}
                                                                    onChange={(e) => handleInsInputChange(e, "healthInsurance", index)}
                                                                    placeholder="Health Insurance" className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="number"
                                                                    name="sumAssured"
                                                                    value={Insrow.sumAssured}
                                                                    onChange={(e) => handleInsInputChange(e, "sumAssured", index)}
                                                                    placeholder="Sum Assured" className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="insCompanyName"
                                                                    value={Insrow.insCompanyName}
                                                                    onChange={(e) => handleInsInputChange(e, "insCompanyName", index)}
                                                                    placeholder="Company Name" className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    name="insCompanyCode"
                                                                    value={Insrow.insCompanyCode}
                                                                    onChange={(e) => handleInsInputChange(e, "insCompanyCode", index)}
                                                                    placeholder="Company Code" className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="date"
                                                                    name="nomEndDate"
                                                                    value={Insrow.nomEndDate}
                                                                    onChange={(e) => handleInsInputChange(e, "nomEndDate", index)} className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="date"
                                                                    name="validUpto"
                                                                    value={Insrow.validUpto}
                                                                    onChange={(e) => handleInsInputChange(e, "validUpto", index)} className="form-control"
                                                                />
                                                            </td>
                                                            <td>
                                                                <button type="button" className="btn btn-danger" disabled={Insrows.length === 1} onClick={() => handleInsDeleteRow(index)}>
                                                                    -
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            <button type="button" className="btn btn-primary" onClick={handleInsAddRow}>
                                                Add New Row
                                            </button>

                                        </form>

                                    </div>
                                </div>
                            </div>

                        </div>

                        <div className="text-center" style={{ marginTop: '20px' }}>
                            <button type="button" className="btn btn-primary btn_color" onClick={() => { handleClosebtn(); }} >Close</button>
                            <button type="button" className="btn btn-primary btn_color" style={{ marginLeft: '10px' }} onClick={handleBasicSubmit}>Submit</button>
                        </div>
                    </div>

                    {/* Tab 2 Content */}
                    <div
                        className="tab-pane fade"
                        id="tab2"
                        role="tabpanel"
                        aria-labelledby="tab2-tab"
                    >
                        <div className="container form-container">


                            <div className="container mt-2">

                                <DataTable
                                    keyField="docid"
                                    columns={columns}
                                    data={documents}
                                    selectableRows
                                    onSelectedRowsChange={handleRowSelect}
                                    selectableRowDisabled={row => !row.docid}
                                    clearSelectedRows={toggleCleared}

                                    pagination
                                    striped
                                    highlightOnHover
                                />

                            </div>

                            <div className="form-footer mt-4 text-end">
                                <Button className="btn btn-primary btn_color me-2" >
                                    Close
                                </Button>
                                <Button className="btn btn-primary btn_color" onClick={handleSave}>
                                    Submit
                                </Button>
                            </div>
                        </div>
                    </div>

                </div>
                <Modal show={showHistoryModal} onHide={handleClose} size="lg">
                    <Modal.Header closeButton>
                        <Modal.Title>Document History</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <DataTable columns={modalColumns} data={modalData} />
                    </Modal.Body>
                </Modal>

                <ToastContainer />
            </div >

            <div class="footer_height">
                <footer class="bg-dark footer_bg text-light text-center fixed-bottom">
                    &copy; Copyright 2025 by  <a href="http://www.iictechnologies.com/" class="acolor" target="_blank">IIC Technologies.</a>  All Rights Reserved.
                </footer>
            </div>
        </>
    );
};


// Inline styles for simplicity
const styles = {
    mandatory: {
        borderLeft: "2px solid red"
    }
};

export default EmployeeProfileUpdate;
