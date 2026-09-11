import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumePdf } from "../services/interview.api"
import { useContext, useCallback } from "react"
import { InterviewContext } from "../interview.context"

export const useInterview = () => {
    const context = useContext(InterviewContext)

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { 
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
    } = context

    const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
        setGenerating(true)
        try {
            const data = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
            if (data?.interviewReport) {
                setReport(data.interviewReport)
                // Prepend newly generated report to reports list
                setReports(prev => [
                    {
                        _id: data.interviewReport._id,
                        title: data.interviewReport.title,
                        matchScore: data.interviewReport.matchScore,
                        createdAt: data.interviewReport.createdAt || new Date().toISOString()
                    },
                    ...prev
                ])
                return data.interviewReport
            }
            throw new Error("Invalid response format from server.")
        } finally {
            setGenerating(false)
        }
    }

    const getReportById = useCallback(async (interviewId) => {
        setLoading(true)
        try {
            const data = await getInterviewReportById(interviewId)
            if (data?.interviewReport) {
                setReport(data.interviewReport)
                return data.interviewReport
            }
            throw new Error("Report not found.")
        } finally {
            setLoading(false)
        }
    }, [setLoading, setReport])

    const getReports = useCallback(async (force = false) => {
        if (reportsFetched && !force) {
            return reports
        }
        setLoading(true)
        try {
            const data = await getAllInterviewReports()
            const items = data?.interviewReports || []
            setReports(items)
            setReportsFetched(true)
            return items
        } finally {
            setLoading(false)
        }
    }, [reportsFetched, reports, setLoading, setReports, setReportsFetched])

    const downloadResumePdf = async (interviewReportId) => {
        try {
            const blobData = await generateResumePdf({ interviewReportId })
            const url = window.URL.createObjectURL(new Blob([ blobData ], { type: "application/pdf" }))
            const link = document.createElement("a")
            link.href = url
            link.setAttribute("download", `resume_${interviewReportId}.pdf`)
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            window.URL.revokeObjectURL(url)
            return { success: true }
        } catch (error) {
            return { success: false, error: error.message || "Failed to download resume PDF" }
        }
    }

    return { 
        loading, 
        generating, 
        report, 
        reports, 
        reportsFetched,
        generateReport, 
        getReportById, 
        getReports, 
        getResumePdf: downloadResumePdf 
    }
}