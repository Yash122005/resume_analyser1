import { api } from "../../../config/api"

export async function register({ username, email, password }) {
    try {
        const response = await api.post('/api/auth/register', {
            username, email, password
        })
        if (response.data?.token) {
            localStorage.setItem("token", response.data.token)
        }
        return response.data
    } catch (err) {
        const errorMessage = err.response?.data?.message || "Registration failed. Please check your details."
        throw new Error(errorMessage)
    }
}

export async function login({ email, password }) {
    try {
        const response = await api.post("/api/auth/login", {
            email, password
        })
        if (response.data?.token) {
            localStorage.setItem("token", response.data.token)
        }
        return response.data
    } catch (err) {
        const errorMessage = err.response?.data?.message || "Invalid email or password."
        throw new Error(errorMessage)
    }
}

export async function logout() {
    try {
        const response = await api.get("/api/auth/logout")
        localStorage.removeItem("token")
        return response.data
    } catch (err) {
        localStorage.removeItem("token")
        return { message: "Logged out" }
    }
}

export async function getMe() {
    try {
        const response = await api.get("/api/auth/get-me")
        return response.data
    } catch (err) {
        if (err.response?.status === 401) {
            localStorage.removeItem("token")
        }
        const errorMessage = err.response?.data?.message || "Session expired."
        throw new Error(errorMessage)
    }
}