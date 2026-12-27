
import API from "./api";

// GET DASHBOARD STATISTICS
export const getDashboardStats = async () => {
  const response = await API.get("/dashboard/stats");
  return response.data;
};

// GET ACTIVE QUEUE
export const getQueue = async () => {
  const response = await API.get("/queue");
  return response.data;
};

// SERVE NEXT CUSTOMER
export const serveNext = async () => {
  const response = await API.put("/queue/serve-next");
  return response.data;
};

// COMPLETE CUSTOMER
export const completeToken = async (id) => {
  const response = await API.put(`/queue/complete/${id}`);
  return response.data;
};

// GET QUEUE HISTORY
export const getQueueHistory = async () => {
  const response = await API.get("/queue/history");
  return response.data;
};

// GET ALL USERS
export const getAllUsers = async () => {
  const response = await API.get("/users");
  return response.data;
};

// SEARCH USERS
export const searchUsers = async (keyword) => {
  const response = await API.get(
    `/users/search?keyword=${encodeURIComponent(keyword)}`
  );
  return response.data;
};

// UPDATE USER ROLE
export const updateUserRole = async (id, role) => {
  const response = await API.put(`/users/${id}/role`, {
    role
  });
  return response.data;
};

// DELETE USER
export const deleteUser = async (id) => {
  const response = await API.delete(`/users/${id}`);
  return response.data;
};

// GET SETTINGS
export const getSettings = async () => {
  const response = await API.get("/settings");
  return response.data;
};

// UPDATE SETTINGS
export const updateSettings = async (settingsData) => {
  const response = await API.put("/settings", settingsData);
  return response.data;
};

export default {
  getDashboardStats,
  getQueue,
  serveNext,
  completeToken,
  getQueueHistory,
  getAllUsers,
  searchUsers,
  updateUserRole,
  deleteUser,
  getSettings,
  updateSettings
};
