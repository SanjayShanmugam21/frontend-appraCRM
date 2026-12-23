import apiClient from "./apiClient";

export const getTeamMembers = async (params = {}) => {
  const response = await apiClient.get("/team-members", { params });
  return response.data.data.teamMembers;
};

export const getTeamMemberById = async (id) => {
  const response = await apiClient.get(`/team-members/${id}`);
  return response.data.data.teamMember;
};

export const createTeamMember = async (payload) => {
  const response = await apiClient.post("/team-members", payload);
  return response.data.data.teamMember;
};

export const updateTeamMember = async (id, payload) => {
  const response = await apiClient.patch(`/team-members/${id}`, payload);
  return response.data.data.teamMember;
};

export const updateTeamMemberStatus = async (id, isActive) => {
  const response = await apiClient.patch(`/team-members/${id}/status`, {
    isActive,
  });
  return response.data.data.teamMember;
};
