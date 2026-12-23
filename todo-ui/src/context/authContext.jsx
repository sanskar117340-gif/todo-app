import { createContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem("token"));
    const navigate = useNavigate();

    const signup = async (account) => {
        const { data } = await apiClient.post("/auth/signup", account);
        if (data.token) {
            localStorage.setItem("token", data.token);
            setToken(data.token);
            navigate("/dashboard");
        } else {
            navigate("/login");
        }
        return data;
    };

    const login = (newToken) => {
        localStorage.setItem("token", newToken);
        setToken(newToken);
        navigate("/dashboard");
    };
    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        navigate("/login");
    };
    return (
        <AuthContext.Provider value={{ token, signup, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
