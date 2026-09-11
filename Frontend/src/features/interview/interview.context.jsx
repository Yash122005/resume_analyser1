import { createContext, useState } from "react";

export const InterviewContext = createContext(null);

export const InterviewProvider = ({ children }) => {
    const [loading, setLoading] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [report, setReport] = useState(null);
    const [reports, setReports] = useState([]);
    const [reportsFetched, setReportsFetched] = useState(false);

    return (
        <InterviewContext.Provider value={{ 
            loading, 
            setLoading, 
            generating,
            setGenerating,
            report, 
            setReport, 
            reports, 
            setReports,
            reportsFetched,
            setReportsFetched
        }}>
            {children}
        </InterviewContext.Provider>
    );
};