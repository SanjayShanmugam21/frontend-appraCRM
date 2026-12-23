import apiClient from "./apiClient";

export const getLeads = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== "" && value !== undefined && value !== null
    )
  );
  const response = await apiClient.get("/leads", { params: cleanParams });
  // Backend envelope: { success, message, data: { leads, pagination } }
  return response.data.data;
};

export const getLeadById = async (id) => {
  const response = await apiClient.get(`/leads/${id}`);
  return response.data.data.lead;
};

export const createLead = async (payload) => {
  const response = await apiClient.post("/leads", payload);
  return response.data.data.lead;
};

export const updateLead = async (id, payload) => {
  const response = await apiClient.patch(`/leads/${id}`, payload);
  return response.data.data.lead;
};

export const updateLeadStage = async (id, stage) => {
  const response = await apiClient.patch(`/leads/${id}/stage`, { stage });
  return response.data.data.lead;
};

export const archiveLead = async (id) => {
  const response = await apiClient.patch(`/leads/${id}/archive`);
  return response.data.data.lead;
};

export const getLeadNotes = async (leadId) => {
  const response = await apiClient.get(`/leads/${leadId}/notes`);
  return response.data.data.notes;
};

export const addLeadNote = async (leadId, note) => {
  const response = await apiClient.post(`/leads/${leadId}/notes`, { note });
  return response.data.data.note;
};

export const getLeadActivities = async (leadId, params = {}) => {
  const response = await apiClient.get(`/leads/${leadId}/activities`, { params });
  return response.data.data.activities;
};

export const getPipeline = async () => {
  const response = await apiClient.get("/pipeline");
  return response.data.data;
};
