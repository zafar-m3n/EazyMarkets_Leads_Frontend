import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import token from "@/lib/utilities";
import { dashboardPath } from "@/utils/rolePaths";

const PrivateRoute = ({ children, allowedRoles }) => {
  const { pathname } = useLocation();

  if (!token.isAuthenticated() || token.isExpired()) {
    token.logout();
    return <Navigate to="/login" replace />;
  }

  const user = token.getUserData();
  const role = user?.role?.value;

  if (user?.must_change_password && pathname !== "/change-password") {
    return <Navigate to="/change-password" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={dashboardPath(role)} replace />;
  }

  return children;
};

export default PrivateRoute;
