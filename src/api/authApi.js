import api from "./axios";

/* =========================
   LOGIN
========================= */
export const loginApi = async (email, password) => {
  const res = await api.post("/auth/login", {
    email,
    password,
  });

  return res.data;
};

/* =========================
   GET ME (PROFILE)
   👉 nên dùng /users/me (theo backend bạn)
========================= */
export const getMe = async () => {
  const res = await api.get("/auth/me");
  return res.data;
};

/* =========================
   LOGOUT
   👉 nếu bạn dùng JWT access token thì có thể không cần refreshToken
========================= */
export const logoutApi = async (refreshToken) => {
  const res = await api.post("/auth/logout", {
    refreshToken,
  });

  return res.data;
};

/* =========================
   CHANGE PASSWORD
========================= */
export const changePassword = async (data) => {
  const res = await api.post("/auth/change-password", data);
  console.log(res);
  
  return res.data;
};

/* =========================
   UPDATE PROFILE
========================= */
export const updateMe = async (data) => {
  const res = await api.put("/auth/me", data);
  return res.data;
};