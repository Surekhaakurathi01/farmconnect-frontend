import { apiClient, extractResponseData } from "./apiClient";

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();
const normalizeRole = (role) => (role || "").toUpperCase();

const toUserResponse = (user) => ({
  id: user.id,
  name: user.fullName || user.name || "",
  email: normalizeEmail(user.email),
  role: normalizeRole(user.role),
  isEmailVerified:
    typeof user.isEmailVerified === "boolean"
      ? user.isEmailVerified
      : typeof user.emailVerified === "boolean"
        ? user.emailVerified
        : true,
  accountStatus: String(user.accountStatus || user.status || "ACTIVE").toUpperCase(),
  isAuthorized:
    typeof user.isAuthorized === "boolean"
      ? user.isAuthorized
      : String(user.accountStatus || user.status || "ACTIVE").toUpperCase() === "ACTIVE",
  profile: user.profile || {},
});

const toAuthResponse = (responseData, fallbackUser = null) => {
  const user = responseData?.user || responseData || fallbackUser || {};
  const normalizedUser = toUserResponse(user);

  const requiresEmailVerification =
    typeof responseData?.requiresEmailVerification === "boolean"
      ? responseData.requiresEmailVerification
      : normalizedUser.isEmailVerified === false;

  return {
    data: {
      user: normalizedUser,
      token: responseData?.token || responseData?.accessToken || null,
      message: responseData?.message || "",
      requiresEmailVerification,
    },
  };
};

const buildApiPayload = (user) => {
  return {
    fullName: String(user.fullName || user.name || "").trim(),
    email: normalizeEmail(user.email || ""),
    password: user.password,
    phone: String(user.phone || "").trim(),
    location: String(user.location || "").trim(),
    role: normalizeRole(user.role || "FARMER"),
  };
};

export const registerUser = async (user) => {
  const apiPayload = buildApiPayload(user);
  const response = await apiClient.post("/api/auth/register", apiPayload, { skipAuth: true, timeout: 30000 });
  return toAuthResponse(extractResponseData(response), apiPayload);
};

export const loginUser = async (credentials) => {
  const apiPayload = {
    email: normalizeEmail(credentials.email || ""),
    password: credentials.password,
  };
  const response = await apiClient.post("/api/auth/login", apiPayload, { skipAuth: true });
  return toAuthResponse(extractResponseData(response));
};

export const resendOtp = async (email) => {
  const normalizedEmail = normalizeEmail(email || "");
  return apiClient.post("/api/auth/resend-otp", null, {
    params: { email: normalizedEmail },
    skipAuth: true,
  });
};

export const verifyOtp = async (email, otp) => {
  const normalizedEmail = normalizeEmail(email || "");
  const normalizedOtp = String(otp || "").trim();
  return apiClient.post("/api/auth/verify-otp", null, {
    params: { email: normalizedEmail, otp: normalizedOtp },
    skipAuth: true,
  });
};

export const resendVerificationEmail = resendOtp;
export const verifyEmailOtp = ({ email, otp }) => verifyOtp(email, otp);

export const verifyEmailToken = async (token) => {
  return apiClient.post("/api/auth/verify-email", { token }, { skipAuth: true });
};
