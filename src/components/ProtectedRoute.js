import React from "react";
import { Navigate } from "react-router-dom";
import { auth } from "../firebase/firebase";

const ProtectedRoute = ({ children }) => {
    const user = auth.currentUser;

    if (!user) {
        // If no user is logged in, redirect to login page
        return <Navigate to="/" replace />;
    }

    return children;
};

export default ProtectedRoute;
