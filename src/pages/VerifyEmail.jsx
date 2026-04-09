import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaEnvelopeCircleCheck, FaTriangleExclamation, FaKey } from "react-icons/fa6";
import { resendOtp, verifyOtp } from "../services/authService";

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const presetEmail = useMemo(() => (searchParams.get("email") || "").trim().toLowerCase(), [searchParams]);

  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("Enter the OTP sent to your email address.");
  const [email, setEmail] = useState(presetEmail);
  const [otp, setOtp] = useState("");
  const [resendMessage, setResendMessage] = useState("");
  const [resendError, setResendError] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleVerifyOtp = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedOtp = String(otp || "").trim();

    if (!normalizedEmail) {
      setVerifyError("Please enter your registered email.");
      return;
    }

    if (!normalizedOtp) {
      setVerifyError("Please enter the OTP code sent to your email.");
      return;
    }

    setVerifyError("");
    setResendError("");
    setResendMessage("");
    setIsVerifying(true);

    try {
      const response = await verifyOtp(normalizedEmail, normalizedOtp);
      setStatus("success");
      setMessage(response?.data?.message || "Email verified successfully. You can now login.");
      setTimeout(() => {
        navigate("/?verified=1", { replace: true });
      }, 1300);
    } catch (error) {
      setStatus("error");
      setVerifyError(
        error?.response?.data?.message ||
          error?.message ||
          "OTP verification failed. Please check your code and try again."
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setResendError("Please enter your registered email to resend OTP.");
      return;
    }

    setVerifyError("");
    setResendError("");
    setResendMessage("");
    setIsResending(true);

    try {
      const response = await resendOtp(normalizedEmail);
      setResendMessage(
        response?.data?.message || "OTP sent. Please check your email inbox."
      );
    } catch (error) {
      setResendError(
        error?.response?.data?.message ||
          error?.message ||
          "Could not resend OTP right now."
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="auth-page auth-page-register">
      <div className="auth-register-overlay" aria-hidden="true"></div>

      <div className="auth-container auth-container-register" role="status" aria-live="polite">
        {status === "success" ? <FaEnvelopeCircleCheck size={28} /> : <FaTriangleExclamation size={28} />}
        <h2>Email Verification</h2>
        <p className="auth-subtitle">{message}</p>

        {status === "success" ? (
          <>
            <button type="button" onClick={() => navigate("/?verified=1")}>Go to Login</button>
            <p className="auth-switch-text">
              Continue to <Link to="/?verified=1">sign in</Link> with your verified account.
            </p>
          </>
        ) : (
          <>
            <div className="input-group">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                autoComplete="email"
              />
            </div>

            <div className="input-group">
              <FaKey />
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter OTP"
                inputMode="numeric"
                autoComplete="one-time-code"
              />
            </div>

            <button type="button" disabled={isVerifying} onClick={handleVerifyOtp}>
              {isVerifying ? "Verifying..." : "Verify OTP"}
            </button>

            <button type="button" disabled={isResending} onClick={handleResend}>
              {isResending ? "Sending..." : "Resend OTP"}
            </button>

            {verifyError && <p className="auth-error">{verifyError}</p>}
            {resendMessage && <p className="auth-success">{resendMessage}</p>}
            {resendError && <p className="auth-error">{resendError}</p>}

            <p className="auth-switch-text">
              Back to <Link to="/">Login</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default VerifyEmail;
