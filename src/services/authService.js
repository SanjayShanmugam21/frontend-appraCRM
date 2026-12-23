import apiClient from "./apiClient";

export const login = async ({ email, password }) => {
  const response = await apiClient.post("/auth/login", { email, password });
  // Backend envelope: { success, message, data: { token, expiresIn, admin } }
  return response.data.data;
};

export const getProfile = async () => {
  const response = await apiClient.get("/auth/me");
  // Backend envelope: { success, message, data: { admin } }
  return response.data.data.admin;
};

export const forgotPassword = async ({ email }) => {
  const response = await apiClient.post("/auth/forgot-password", { email });
  return response.data;
};

export const verifyOtp = async ({ email, otp }) => {
  const response = await apiClient.post("/auth/verify-otp", { email, otp });
  return response.data;
};

export const resetPassword = async ({ email, otp, newPassword }) => {
  const response = await apiClient.post("/auth/reset-password", {
    email,
    otp,
    newPassword,
  });
  return response.data;
};
