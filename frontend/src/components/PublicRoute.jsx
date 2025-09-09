import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const PublicRoute = ({ children }) => {
  const { isLoggedIn, loading } = useContext(AuthContext);

  if (loading) return <div>Loading...</div>; // ✅ wait for checkLogin

  if (isLoggedIn) return <Navigate to="/Instagram" />;

  return children;
};

export default PublicRoute;
