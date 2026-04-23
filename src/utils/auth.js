export const getUser = () => {
  return JSON.parse(localStorage.getItem("user"));
};

export const isLogin = () => {
  return !!localStorage.getItem("accessToken");
};

export const logout = () => {
  localStorage.clear();
  window.location.href = "/";
};