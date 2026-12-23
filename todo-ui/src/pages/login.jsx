import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import apiClient from "../api/apiClient";

const Login = () => {
    const { login } = useContext(AuthContext);
    const [form, setForm] = useState({ identifier: "", password: "" });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (event) => {
        setForm((current) => ({
            ...current,
            [event.target.name]: event.target.value
        }));
        if (error) setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            const { data } = await apiClient.post("/auth/login", form);
            login(data.token);
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Unable to sign in.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="auth-page">
            <section className="auth-card" aria-labelledby="login-title">
                <div className="auth-aside">
                    <div className="auth-brand"><span className="auth-brand-mark">T</span><span>Taskly</span></div>
                    <div className="auth-aside-copy">
                        <p className="auth-eyebrow">Personal workspace</p>
                        <h2>Turn plans into progress.</h2>
                        <p>Keep your tasks organized and stay focused on what matters.</p>
                    </div>
                </div>
                <div className="auth-main">
                    <div className="auth-heading">
                        <p className="auth-eyebrow">Welcome back</p>
                        <h1 id="login-title">Sign in</h1>
                        <p>Continue to your task dashboard.</p>
                    </div>
                    <form className="auth-form" onSubmit={handleSubmit}>
                        <label htmlFor="identifier">Username or email</label>
                        <input id="identifier" name="identifier" type="text" autoComplete="username" value={form.identifier} onChange={handleChange} />
                        <label htmlFor="login-password">Password</label>
                        <input id="login-password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={handleChange} />
                        {error && <p className="auth-error" role="alert">{error}</p>}
                        <button className="auth-submit" type="submit" disabled={submitting}>{submitting ? "Signing in..." : "Sign in"}</button>
                    </form>
                    <p className="auth-footer">New to Taskly? <Link to="/signup">Create an account</Link></p>
                </div>
            </section>
        </main>
    );
};

export default Login;