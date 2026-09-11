import React from 'react';
import { useAuth } from "../hooks/useAuth";
import { Navigate } from "react-router";
import Navbar from "../../navigation/Navbar";

const Protected = ({ children }) => {
    const { loading, user, authInitialized } = useAuth();

    if (loading && !authInitialized) {
        return (
            <main className="spinner-container">
                <div className="spinner" />
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Verifying your session...</p>
            </main>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <>
            <Navbar />
            {children}
        </>
    );
};

export default Protected;