import { useState, useCallback } from "react";
import { Navigate, useNavigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import * as authService from "../services/authService";
import {
  validateEmail,
  validateOtp,
  validateNewPassword,
  validateConfirmPassword,
  sanitizeDigitsOnly,
  blockNonDigitKeys,
  mapServerErrors,
} from "../utils/validators";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import ErrorMessage from "../components/common/ErrorMessage";
import Loader from "../components/common/Loader";
import Modal from "../components/common/Modal";

function ForgotPasswordModal({ isOpen, onClose, initialEmail = "" }) {
  const [step, setStep] = useState("email"); // email | otp | reset | done
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleClose = useCallback(() => {
    setStep("email");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setShowNewPassword(false);
    setError("");
    setInfo("");
    setFieldErrors({});
    onClose();
  }, [onClose]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    const emailError = validateEmail(email, { required: true });
    if (emailError) {
      setFieldErrors({ email: emailError });
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    setFieldErrors({});
    setLoading(true);
    try {
      const res = await authService.forgotPassword({ email: trimmedEmail });
      setEmail(trimmedEmail);
      setInfo(res.message || "A 4-digit OTP has been sent to your email.");
      setStep("otp");
    } catch (err) {
      setFieldErrors(mapServerErrors(err.errors));
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    const otpError = validateOtp(otp);
    if (otpError) {
      setFieldErrors({ otp: otpError });
      return;
    }

    setFieldErrors({});
    setLoading(true);
    try {
      await authService.verifyOtp({ email, otp: otp.trim() });
      setInfo("OTP verified. Please choose a new password.");
      setStep("reset");
    } catch (err) {
      setFieldErrors(mapServerErrors(err.errors));
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    const nextErrors = {};
    const passError = validateNewPassword(newPassword);
    const confirmError = validateConfirmPassword(newPassword, confirmPassword);
    if (passError) nextErrors.newPassword = passError;
    if (confirmError) nextErrors.confirmPassword = confirmError;

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    try {
      await authService.resetPassword({
        email,
        otp: otp.trim(),
        newPassword,
      });
      setStep("done");
    } catch (err) {
      setFieldErrors(mapServerErrors(err.errors));
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const titleMap = {
    email: "Forgot Password",
    otp: "Enter 4-Digit OTP",
    reset: "Set New Password",
    done: "Password Reset Complete",
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={titleMap[step]}
      subtitle={
        step === "email"
          ? "We'll send a 4-digit verification code to your admin email."
          : step === "otp"
          ? `Check ${email} for your 4-digit OTP code.`
          : step === "reset"
          ? "Choose a strong password (minimum 8 characters)."
          : ""
      }
      size="sm"
    >
      <ErrorMessage message={error} onDismiss={() => setError("")} />

      {info && step !== "done" && (
        <div
          className="alert border-0 rounded-3 small mb-3"
          style={{
            backgroundColor: "var(--crm-light-green)",
            color: "var(--crm-dark-green)",
          }}
        >
          <i className="bi bi-check-circle-fill me-2" />
          {info}
        </div>
      )}

      {step === "email" && (
        <form onSubmit={handleSendOtp} noValidate>
          <Input
            name="resetEmail"
            type="email"
            label="Admin Email"
            icon="bi-envelope"
            placeholder="admin@appratech.com"
            maxLength={150}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError("email");
            }}
            onBlur={() =>
              setFieldErrors((prev) => ({
                ...prev,
                email: validateEmail(email, { required: true }),
              }))
            }
            error={fieldErrors.email}
            required
          />
          <div className="d-flex justify-content-end gap-2 mt-4">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" loading={loading} icon="bi-send">
              Send OTP
            </Button>
          </div>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={handleVerifyOtp} noValidate>
          <Input
            name="otp"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            label="4-Digit OTP"
            placeholder="0000"
            value={otp}
            onChange={(e) => {
              setOtp(sanitizeDigitsOnly(e.target.value, 4));
              clearFieldError("otp");
            }}
            onKeyDown={blockNonDigitKeys}
            error={fieldErrors.otp}
            className="mb-2"
            style={{
              letterSpacing: "0.45em",
              textAlign: "center",
              fontSize: "1.35rem",
              fontWeight: 700,
            }}
            required
          />
          <div className="d-flex justify-content-between align-items-center mb-4">
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-crm-secondary text-decoration-none"
              onClick={() => {
                setError("");
                setInfo("");
                setFieldErrors({});
                setStep("email");
              }}
            >
              Change email
            </button>
            <button
              type="button"
              className="btn btn-link btn-sm p-0 fw-medium text-decoration-none"
              disabled={loading}
              onClick={handleSendOtp}
            >
              Resend OTP
            </button>
          </div>
          <Button type="submit" fullWidth loading={loading} icon="bi-shield-check">
            Verify OTP
          </Button>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={handleResetPassword} noValidate>
          <Input
            name="newPassword"
            type={showNewPassword ? "text" : "password"}
            label="New Password"
            icon="bi-lock"
            placeholder="Minimum 8 characters"
            maxLength={128}
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              clearFieldError("newPassword");
            }}
            onBlur={() =>
              setFieldErrors((prev) => ({
                ...prev,
                newPassword: validateNewPassword(newPassword),
              }))
            }
            error={fieldErrors.newPassword}
            required
            rightSlot={
              <button
                type="button"
                className="btn btn-sm p-0 border-0 text-crm-muted"
                onClick={() => setShowNewPassword((prev) => !prev)}
                aria-label={showNewPassword ? "Hide password" : "Show password"}
              >
                <i
                  className={`bi ${showNewPassword ? "bi-eye-slash" : "bi-eye"}`}
                />
              </button>
            }
          />
          <Input
            name="confirmPassword"
            type={showNewPassword ? "text" : "password"}
            label="Confirm New Password"
            icon="bi-lock-fill"
            placeholder="Re-enter new password"
            maxLength={128}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              clearFieldError("confirmPassword");
            }}
            onBlur={() =>
              setFieldErrors((prev) => ({
                ...prev,
                confirmPassword: validateConfirmPassword(
                  newPassword,
                  confirmPassword
                ),
              }))
            }
            error={fieldErrors.confirmPassword}
            required
          />
          <Button
            type="submit"
            fullWidth
            loading={loading}
            icon="bi-check2-circle"
            className="mt-2"
          >
            Update Password
          </Button>
        </form>
      )}

      {step === "done" && (
        <div className="text-center py-2">
          <div
            className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
            style={{
              width: "56px",
              height: "56px",
              backgroundColor: "var(--crm-light-green)",
              color: "var(--crm-dark-green)",
            }}
          >
            <i className="bi bi-check-lg fs-3" />
          </div>
          <p className="text-crm-secondary small mb-4">
            Your password has been updated. Sign in with your new password.
          </p>
          <Button fullWidth onClick={handleClose}>
            Back to Sign In
          </Button>
        </div>
      )}
    </Modal>
  );
}

function Login() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [showForgotModal, setShowForgotModal] = useState(false);

  if (isLoading) {
    return <Loader fullScreen message="Checking authentication..." />;
  }

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || "/";
    return <Navigate to={redirectTo} replace />;
  }

  const validateForm = () => {
    const errors = {};
    const emailError = validateEmail(email, { required: true });
    if (emailError) errors.email = emailError;
    if (!password) errors.password = "Password is required";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim().toLowerCase(), password });
      const redirectTo = location.state?.from?.pathname || "/";
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setFieldErrors(mapServerErrors(err.errors));
      setApiError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-stretch"
      style={{ backgroundColor: "var(--crm-bg)" }}
    >
      {/* Left Brand Panel (Desktop) */}
      <div
        className="d-none d-lg-flex flex-column justify-content-between p-5 text-white"
        style={{
          width: "44%",
          maxWidth: "520px",
          backgroundColor: "var(--crm-dark-green)",
        }}
      >
        <div className="d-flex align-items-center gap-3">
          <span
            className="crm-brand-mark"
            style={{ width: "42px", height: "42px", fontSize: "1.15rem" }}
          >
            A
          </span>
          <div>
            <div className="fw-bold fs-5 lh-1">Appra CRM</div>
            <div className="small" style={{ color: "rgba(255,255,255,0.7)" }}>
              Sales & Lead Management
            </div>
          </div>
        </div>

        <div className="my-auto py-4">
          <h1 className="display-6 fw-bold mb-3" style={{ lineHeight: 1.2 }}>
            Track every enquiry from first call to closed deal.
          </h1>
          <p className="mb-4" style={{ color: "rgba(255,255,255,0.78)" }}>
            A calm, focused workspace for managing leads, team assignments,
            follow-up schedules, and pipeline stages in one place.
          </p>

          <div className="d-flex flex-column gap-3 small">
            {[
              { icon: "bi-kanban", text: "Six-stage visual sales pipeline" },
              {
                icon: "bi-calendar-check",
                text: "Daily, overdue, and upcoming follow-up tracking",
              },
              {
                icon: "bi-clock-history",
                text: "Complete lead notes and activity history",
              },
            ].map((item) => (
              <div key={item.text} className="d-flex align-items-center gap-3">
                <span
                  className="rounded-2 d-inline-flex align-items-center justify-content-center"
                  style={{
                    width: "34px",
                    height: "34px",
                    backgroundColor: "rgba(255,255,255,0.12)",
                  }}
                >
                  <i className={`bi ${item.icon}`} />
                </span>
                <span style={{ color: "rgba(255,255,255,0.9)" }}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="small" style={{ color: "rgba(255,255,255,0.55)" }}>
          Admin-only access · Secured with JWT authentication
        </div>
      </div>

      {/* Right Login Card */}
      <div className="flex-grow-1 d-flex align-items-center justify-content-center p-4">
        <div className="w-100" style={{ maxWidth: "430px" }}>
          <div className="d-flex d-lg-none align-items-center gap-2 mb-4 justify-content-center">
            <span
              className="crm-brand-mark"
              style={{
                backgroundColor: "var(--crm-dark-green)",
                border: "none",
              }}
            >
              A
            </span>
            <span className="fw-bold fs-4 text-crm-dark-green">Appra CRM</span>
          </div>

          <div className="crm-card p-4 p-sm-5">
            <div className="mb-4">
              <h2 className="h4 fw-bold mb-1">Welcome back</h2>
              <p className="text-crm-secondary small mb-0">
                Sign in with your administrator account to continue.
              </p>
            </div>

            <ErrorMessage
              message={apiError}
              onDismiss={() => setApiError("")}
            />

            <form onSubmit={handleSubmit} noValidate>
              <Input
                name="email"
                type="email"
                label="Admin Email"
                icon="bi-envelope"
                placeholder="admin@appratech.com"
                autoComplete="email"
                maxLength={150}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: "" }));
                  }
                }}
                onBlur={() =>
                  setFieldErrors((prev) => ({
                    ...prev,
                    email: validateEmail(email, { required: true }),
                  }))
                }
                error={fieldErrors.email}
                required
              />

              <Input
                name="password"
                type={showPassword ? "text" : "password"}
                label="Password"
                icon="bi-lock"
                placeholder="Enter your password"
                autoComplete="current-password"
                maxLength={128}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: "" }));
                  }
                }}
                onBlur={() =>
                  setFieldErrors((prev) => ({
                    ...prev,
                    password: password ? "" : "Password is required",
                  }))
                }
                error={fieldErrors.password}
                required
                rightSlot={
                  <button
                    type="button"
                    className="btn btn-sm p-0 border-0 text-crm-muted"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    <i
                      className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}
                    />
                  </button>
                }
              />

              <div className="d-flex justify-content-end mb-4">
                <button
                  type="button"
                  className="btn btn-link btn-sm p-0 fw-medium text-decoration-none"
                  style={{ color: "var(--crm-green)" }}
                  onClick={() => setShowForgotModal(true)}
                >
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                fullWidth
                loading={submitting}
                icon="bi-box-arrow-in-right"
              >
                Sign In
              </Button>
            </form>
          </div>
        </div>
      </div>

      {showForgotModal && (
        <ForgotPasswordModal
          isOpen={showForgotModal}
          onClose={() => setShowForgotModal(false)}
          initialEmail={email}
        />
      )}
    </div>
  );
}

export default Login;
