
import config from "./config";


export const logData = async(logDetails) => {
    try{
        const response = await fetch(`${config.apiBaseUrl}${config.endpoints.InsertHRConnectLogs}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(logDetails)
        });

        const results = await response.json();
        console.log(results);
    }catch(e)
    {

    }
    
  };