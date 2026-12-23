import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/authContext";

const Signup = () => {
    const { signup } = useContext(AuthContext);
    const [form, setForm] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: ""
    });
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

        if (!form.username.trim() || !form.email.trim() || !form.password) {
            setError("Please fill in every field.");
            return;
        }
        if (form.password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }
        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);
        try {
            await signup({
                username: form.username.trim(),
                email: form.email.trim(),
                password: form.password
            });
        } catch (requestError) {
            if (!requestError.response) {
                setError("Cannot reach the server. Make sure the backend is running on port 3000.");
            } else {
                setError(
                    requestError.response.data?.message ||
                    "Unable to create your account. Please try again."
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="auth-page">
            <section className="auth-card" aria-labelledby="signup-title">
                <div className="auth-aside">
                    <div className="auth-brand" aria-label="Taskly">
                        <span className="auth-brand-mark">T</span>
                        <span>Taskly</span>
                    </div>
                    <div className="auth-aside-copy">
                        <p className="auth-eyebrow">Personal workspace</p>
                        <h2>Make room for focused work.</h2>
                        <p>Create an account and organize every task in one clear place.</p>
                    </div>
                </div>
                <div className="auth-main">
                    <div className="auth-heading">
                        <p className="auth-eyebrow">Get started</p>
                        <h1 id="signup-title">Create account</h1>
                        <p>Start organizing your tasks in one simple place.</p>
                    </div>
                    <form className="auth-form" onSubmit={handleSubmit}>
                    <label htmlFor="username">Username</label>
                    <input
                        id="username"
                        name="username"
                        type="text"
                        autoComplete="username"
                        placeholder="Choose a username"
                        value={form.username}
                        onChange={handleChange}
                    />

                    <label htmlFor="email">Email address</label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleChange}
                    />

                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        placeholder="At least 6 characters"
                        value={form.password}
                        onChange={handleChange}
                    />

                    <label htmlFor="confirmPassword">Confirm password</label>
                    <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Repeat your password"
                        value={form.confirmPassword}
                        onChange={handleChange}
                    />

                    {error && <p className="auth-error" role="alert">{error}</p>}

                        <button className="auth-submit" type="submit" disabled={submitting}>
                            {submitting ? "Creating account..." : "Create account"}
                        </button>
                    </form>
                    <p className="auth-footer">
                        Already have an account? <Link to="/login">Sign in</Link>
                    </p>
                </div>
            </section>
        </main>
    );
};

export default Signup;
;