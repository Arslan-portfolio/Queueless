
import API from "./api";

// GENERATE TOKEN
export const generateToken = async (data) => {
  const response = await API.post("/tokens/generate", data);

  return response.data;
};

// GET MY TOKENS
export const getMyTokens = async () => {
  const response = await API.get("/tokens/my-tokens");

  return response.data;
};

// GET TOKEN STATUS
export const getTokenStatus = async (id) => {
  const response = await API.get(`/tokens/status/${id}`);

  return response.data;
};

// CANCEL TOKEN
export const cancelToken = async (id) => {
  const response = await API.put(`/tokens/cancel/${id}`);

  return response.data;
};

export default {
  generateToken,
  getMyTokens,
  getTokenStatus,
  cancelToken
};
