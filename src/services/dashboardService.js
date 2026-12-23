import apiClient from "./apiClient";

export const getDashboard = async () => {
  const response = await apiClient.get("/dashboard");
  // Backend envelope: { success, message, data: { summary, leadSourceBreakdown, pipelineStageBreakdown, definitions } }
  return response.data.data;
};
