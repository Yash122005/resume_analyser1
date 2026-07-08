import axios from "axios"

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "https://resume-analyser1-85v2.vercel.app",
    withCredentials: true,
})