import apiClient from "./apiClient";

export const getFollowUps = async (params = {}) => {
  const response = await apiClient.get("/follow-ups", { params });
  return response.data.data.followUps;
};

export const createFollowUp = async (payload) => {
  const response = await apiClient.post("/follow-ups", payload);
  return response.data.data.followUp;
};

export const updateFollowUp = async (id, payload) => {
  const response = await apiClient.patch(`/follow-ups/${id}`, payload);
  return response.data.data.followUp;
};

export const completeFollowUp = async (id) => {
  const response = await apiClient.patch(`/follow-ups/${id}/complete`);
  return response.data.data.followUp;
};
