import "./App.css";
import AuthPage from "./pages/Auth/AuthPage";
import Missing from "./pages/Missing/Missing";
import Feedback from "./pages/Feedback/Feedback";
import Dashboard from "./pages/Dashboard/Dashboard";
import InterviewPage from "./pages/InterviewPage/InterviewPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import InterviewForm from "./pages/InterviewForm/InterviewForm";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
    return (
        <>
            <ToastContainer position="top-right" autoClose={3000} />
            <Routes>
                <Route path="/" element={<AuthPage />} />
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/interview"
                    element={
                        <ProtectedRoute>
                            <InterviewForm />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/interview/:id"
                    element={
                        <ProtectedRoute>
                            <InterviewPage />
                        </ProtectedRoute>
                    }
                />
                <Route path="/feedback" element={<Feedback />} />
                <Route path="*" element={<Missing />} />
            </Routes>

            {/* <AuthPage></AuthPage> */}
        </>
    );
}

export default App;
