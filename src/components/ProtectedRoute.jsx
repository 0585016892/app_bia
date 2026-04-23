import { Navigate } from "react-router-dom";
import { isLogin } from "../utils/auth";

export default function ProtectedRoute({ children }) {
  if (!isLogin()) {
    return <Navigate to="/" />;
  }

  return children;
}