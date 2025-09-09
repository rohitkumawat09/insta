import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { First } from "./first";
import RegisterForm from "./pages/Register";
import LoginForm from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import LeftBaar from "./components/LeftBaar";
import UploadForm from"./components/UploadForm";
import MediaList from"./components/MediaList";
import "./App.css";
 
const router = createBrowserRouter([
  {
    path: "/",
    element: <First />,
    children: [
      { index: true, element: <PublicRoute><RegisterForm /></PublicRoute> },
      { path: "login", element: <PublicRoute><LoginForm /></PublicRoute> },
      { path: "forgot-password", element: <PublicRoute><ForgotPassword /></PublicRoute> },
      { path: "Instagram", element: <ProtectedRoute><LeftBaar /></ProtectedRoute>  },
      {
path: "upload", element: <ProtectedRoute><UploadForm /></ProtectedRoute> 
      },
      {
path: "Reels",
 element: <ProtectedRoute><MediaList /></ProtectedRoute>
      }
    ],
  },
]);

const App = () => (
  <AuthProvider>
    <RouterProvider router={router} />
  </AuthProvider>
);

export default App;
