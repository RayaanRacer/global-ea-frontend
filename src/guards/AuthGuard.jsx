import { Navigate, Outlet } from "react-router-dom";
import Cookies from "js-cookie";

const AuthType = "user";

const ProtectedRoute = () => {
  const token = Cookies.get(AuthType + "-accessToken");

  return token ? <Outlet /> : <Navigate to="/" replace />;
};

export default ProtectedRoute;
