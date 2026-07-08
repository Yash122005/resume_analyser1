import axios from "axios"

const isDevelopment = import.meta.env.DEV

export const api = axios.create({
    baseURL:
        import.meta.env.VITE_API_URL ||
        (isDevelopment
            ? "http://localhost:3000"
            : "https://resume-analyser1-yw8x.onrender.com"),
    withCredentials: true,
})