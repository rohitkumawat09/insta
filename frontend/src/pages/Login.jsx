import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import instance from "../../axios";
import { AuthContext } from "../context/AuthContext";
import { Link } from "react-router-dom";
const Login = () => {
  const { setIsLoggedIn } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await instance.post("/login", form, { withCredentials: true });
      setMessage("Login successful!");
      setIsLoggedIn(true); // update context
      navigate("/"); // redirect
    } catch (err) {
      setMessage(err.response?.data.message || "Login failed");
    }
  };

  return (
    <div className="auth-container">
      <h2 className="auth-title">Login</h2>
      <form className="auth-form" onSubmit={handleSubmit}>
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          className="auth-input"
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          className="auth-input"
          required
        />
        <button type="submit" className="auth-button">Login</button>
          <Link to="/">Register</Link>
          <Link to="/forgot-password">forgot-password</Link>


      </form>
      {message && <p className={`auth-message ${message.includes("success") ? "success" : "error"}`}>{message}</p>}
    </div>
  );
};

export default Login;
