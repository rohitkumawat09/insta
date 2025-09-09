import React, { useState, useEffect } from "react";
import instance from "../../axios";

const ForgotPassword = () => {
  const [step, setStep] = useState("forgot");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    if (step === "reset" && timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [step, timer]);

  const formatTime = (sec) => `${Math.floor(sec/60)}:${(sec%60).toString().padStart(2,"0")}`;

  const handleSendOtp = async (e) => {
    e.preventDefault();
    try {
      const res = await instance.post("/forgot-password", { email });
      setMessage(res.data.message);
      setStep("reset");
      setTimer(300);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error sending OTP");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      const res = await instance.post("/reset-password", { email, otp, newPassword });
      setMessage(res.data.message);
      setStep("forgot");
      setEmail(""); setOtp(""); setNewPassword(""); setTimer(0);
    } catch (err) {
      setMessage(err.response?.data?.message || "Error resetting password");
    }
  };

  return (
    <div className="auth-container">
      <h2 className="auth-title">Forgot / Reset Password</h2>

      {step === "forgot" && (
        <form className="auth-form" onSubmit={handleSendOtp}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="auth-input"
            required
          />
          <button type="submit" className="auth-button">Send OTP</button>
        </form>
      )}

      {step === "reset" && (
        <form className="auth-form" onSubmit={handleResetPassword}>
          <input
            type="text"
            placeholder="OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="auth-input"
            required
          />
          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="auth-input"
            required
          />
          <button type="submit" className="auth-button" disabled={timer <= 0}>Reset Password</button>
        </form>
      )}

      {step === "reset" && timer > 0 && <p className="auth-timer">OTP valid for {formatTime(timer)}</p>}
      {step === "reset" && timer <= 0 && <p className="auth-message error">OTP expired. Please resend.</p>}
      {message && <p className={`auth-message ${message.includes("success") ? "success" : "error"}`}>{message}</p>}
    </div>
  );
};

export default ForgotPassword;
