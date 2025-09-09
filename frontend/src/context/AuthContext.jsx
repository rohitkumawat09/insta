import React, { createContext, useState, useEffect } from "react";
import instance from "../../axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true); 

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const res = await instance.post("/refresh-token", {}, { withCredentials: true });
        if (res.data.accessToken) setIsLoggedIn(true);
        else setIsLoggedIn(false);
      } catch (err) {
        setIsLoggedIn(false);
        if (err.response?.status === 403) alert("Session expired. You have been logged out.");
      } finally {
        setLoading(false); 
      }
    };

    checkLogin();
  }, []);

  return (
    <AuthContext.Provider value={{ isLoggedIn, setIsLoggedIn, loading }}>
      {loading ? <div>Loading...</div> : children} 
    </AuthContext.Provider>
  );
};
