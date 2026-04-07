import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FaEnvelopeCircleCheck, FaTriangleExclamation } from "react-icons/fa6";
import { resendVerificationEmail, verifyEmailToken } from "../services/authService";

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";
  const presetEmail = useMemo(() => (searchParams.get("email") || "").trim().toLowerCase(), [searchParams]);

  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Verifying your email...");
  const [email, setEmail] = useState(presetEmail);
  const [resendMessage, setResendMessage] = useState("");
  const [resendError, setResendError] = useState("");
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const executeVerification = async () => {
      if (!token) {
        setStatus("error");
        setMessage("Verification token is missing or invalid.");
        return;
      }

      try {
        const response = await verifyEmailToken(token);
        setStatus("success");
        setMessage(response?.data?.message || "Your email has been verified. You can now login.");
      } catch (error) {
        setStatus("error");
        setMessage(
          error?.response?.data?.message ||
            error?.message ||
            "Email verification failed. Your link may be expired or already used."
        );
      }
    };

    executeVerification();
  }, [token]);

  const handleResend = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setResendError("Please enter your registered email to resend verification.");
      return;
    }

    setResendError("");
    setResendMessage("");
    setIsResending(true);

    try {
      const response = await resendVerificationEmail(normalizedEmail);
      setResendMessage(
        response?.data?.message || "Verification email sent. Please check your inbox."
      );
    } catch (error) {
      setResendError(
        error?.response?.data?.message ||
          error?.message ||
          "Could not resend verification email right now."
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

            <button type="button" disabled={isResending} onClick={handleResend}>
              {isResending ? "Sending..." : "Resend Verification Email"}
            </button>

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
