
import { apiRequest } from "./http";

export async function signupUser(formData) {
  return apiRequest("/accounts/register/", {
    method: "POST",
    body: JSON.stringify(formData),
  });
}

export async function loginUser(credentials) {
  const data = await apiRequest("/accounts/token/", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

  localStorage.setItem("accessToken", data.access);
  localStorage.setItem("refreshToken", data.refresh);
  return data;
}

export function logoutUser() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
}
