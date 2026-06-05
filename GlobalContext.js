import { createContext, useContext, useState } from "react";

// Create the Context
const GlobalContext = createContext(null);

// Create a Provider Component
export const GlobalProvider = ({ children }) => {
    const [globalValue, setGlobalValue] = useState("Guest");
    const [selectedEmployeeCode, setSelectedEmployeeCode] = useState("");
    const [globalName, setGlobalName] = useState("");

    // Reset values on login
    const resetContextValues = () => {
        setGlobalValue("Guest");
        setSelectedEmployeeCode("");
        setGlobalName("");
    };


    return (
        <GlobalContext.Provider value={{ globalValue, setGlobalValue,selectedEmployeeCode,setSelectedEmployeeCode ,globalName, setGlobalName, resetContextValues}}>
            {children}
        </GlobalContext.Provider>
    );
};

// Custom Hook to Use the Context
export const useGlobal = () => {
    return useContext(GlobalContext);
};

// Custom hook for globalValue
export const useGlobalValue = () => {
    const { globalValue, setGlobalValue } = useContext(GlobalContext);
    return [globalValue, setGlobalValue];
};

// Custom hook for selectedEmployeeCode
export const useSelectedEmployee = () => {
    const { selectedEmployeeCode, setSelectedEmployeeCode } = useContext(GlobalContext);
    return [selectedEmployeeCode, setSelectedEmployeeCode];
};

export const useGlobalName = () => {
    const { globalName, setGlobalName } = useContext(GlobalContext);
    return [globalName, setGlobalName];
};