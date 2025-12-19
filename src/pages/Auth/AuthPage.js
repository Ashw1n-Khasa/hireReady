// src/pages/Auth/AuthPage.jsx
import React, { useState } from "react";
import Dashboard from "../Dashboard/Dashboard";
import { Link } from "react-router-dom";
import styles from "./auth.module.css";
import { toast } from "react-toastify";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile,
    sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../../firebase/firebase";
import { useNavigate } from "react-router-dom";

// const auth = getAuth();

const AuthPage = () => {
    const navigate = useNavigate();
    const [isSignup, setIsSignup] = useState(true);
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            let userCredential;

            if (isSignup) {
                // Signup
                userCredential = await createUserWithEmailAndPassword(
                    auth,
                    email.trim(),
                    password
                );
                if (fullName.trim() !== "") {
                    await updateProfile(auth.currentUser, {
                        displayName: fullName,
                    });
                }
            } else {
                // Login
                userCredential = await signInWithEmailAndPassword(
                    auth,
                    email.trim(),
                    password
                );
            }

            toast.success(
                `Welcome ${
                    userCredential.user.displayName || userCredential.user.email
                }`
            );
            navigate("/dashboard");
        } catch (error) {
            switch (error.code) {
                case "auth/email-already-in-use":
                    toast.error("Oppss, email already in use. Please login.");
                    break;
                case "auth/invalid-email":
                    toast.error("Invalid email address.");
                    break;
                case "auth/weak-password":
                    toast.error(
                        "Password is too weak. Please use at least 6 characters."
                    );
                    break;
                case "auth/user-not-found":
                    toast.error("User not found. Please sign up.");
                    break;
                case "auth/wrong-password":
                    toast.error("Incorrect password. Try again.");
                    break;

                case "auth/invalid-credential":
                    toast.error(
                        "Invalid Credential. Please check your email/password"
                    );
                    break;
                default:
                    toast.error("Something went wrong. Please try again.");
                    console.error(error);
            }
        }

        // await createUserWithEmailAndPassword(auth, email, password);
        //pehle create krke dekhte h

        // TODO: Add signIn/signUp logic with Firebase
    };

    const handleResetPassword = async () => {
        if (!email) {
            toast.error("Please enter your email address first.");
            return;
        }
        try {
            await sendPasswordResetEmail(auth, email.trim());
            toast.error("Password reset email sent! Check your inbox.");
        } catch (error) {
            switch (error.code) {
                case "auth/user-not-found":
                    toast.error("No user found with this email.");
                    break;
                case "auth/invalid-email":
                    toast.error("Invalid email address.");
                    break;
                default:
                    toast.error("Something went wrong. Please try again.");
                    console.error(error);
            }
        }
    };

    return (
        <div className={styles.container}>
            <form className={styles.authForm} onSubmit={handleSubmit}>
                <div className={styles.logo}>HireReady</div>
                <h2 className={styles.subtitle}>
                    Practice job interviews with AI
                </h2>

                {isSignup && (
                    <>
                        <label>Full name</label>
                        <input
                            type="text"
                            placeholder="Enter your name"
                            required
                            onChange={(e) => setFullName(e.target.value)}
                        />
                    </>
                )}

                <label>Email</label>
                <input
                    type="email"
                    placeholder="Enter your email"
                    required
                    onChange={(e) => setEmail(e.target.value)}
                />

                <label>Password</label>
                <div className={styles.passwordWrapper}>
                    <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        required
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                        type="button"
                        className={styles.passwordToggle}
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        {showPassword ? "🙈" : "👁️"}
                    </button>
                </div>

                <button type="submit">
                    {isSignup ? "Create an account" : "Sign in"}
                </button>
                {!isSignup && (
                    <button
                        className={styles.toggleBtn}
                        onClick={handleResetPassword}
                    >
                        Forget Password
                    </button>
                )}

                <p>
                    {isSignup
                        ? "Already have an account?"
                        : "Don’t have an account?"}{" "}
                    <button
                        type="button"
                        className={styles.toggleBtn}
                        onClick={() => setIsSignup(!isSignup)}
                    >
                        {isSignup ? "Sign in" : "Sign up"}
                    </button>
                </p>
            </form>
        </div>
    );
};

export default AuthPage;
