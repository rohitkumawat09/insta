import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import instance from "../../axios";
import { AuthContext } from "../context/AuthContext";
import "./InstagramPost.css";

import { IoMdHome } from "react-icons/io";
import { FaSearch, FaFacebookMessenger } from "react-icons/fa";
import { MdExplore, MdOutlineSlowMotionVideo } from "react-icons/md";
import { IoIosNotifications } from "react-icons/io";
import { BsCloudUpload } from "react-icons/bs";
import { ImProfile } from "react-icons/im";
import { BiSolidLogOut } from "react-icons/bi";
import { CgDetailsMore } from "react-icons/cg";
import { BsCameraReelsFill } from "react-icons/bs";
import { LuMessageSquareText } from "react-icons/lu";
import { MdDashboard } from "react-icons/md";
const InstagramPost = () => {
  const { isLoggedIn, setIsLoggedIn } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await instance.post("/logout");
      setIsLoggedIn(false);
      navigate("/login");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <div className="insta-root">
      <aside className="insta-sidebar">
        <div className="insta-logo">Instagram</div>
        <nav className="insta-nav">
          <div>
            <span><IoMdHome /></span>
            {isLoggedIn ? <Link to="/">Home</Link> : <Link to="/">Register</Link>}
          </div>

          <div>
            <span><FaSearch /></span> Search
          </div>

          {isLoggedIn && (
            <>
              <div>
                <span><MdExplore /></span>
                <Link to="/Explore">Explore</Link>
              </div>
              <div>
                <span><BsCameraReelsFill /></span>
                <Link to="/Reels">Reels</Link>
              </div>
              <div>
                <span><LuMessageSquareText /></span>
                <Link to="/Messages">Messages</Link>
              </div>
            
            </>
          )}

          {!isLoggedIn && (
            <>
              <div><Link to="/login">Login</Link></div>
              <div><Link to="/forgot-password">Forgot Password</Link></div>
            </>
          )}

          <div>
            <span><IoIosNotifications /></span> Notifications
          </div>
          <div>
            <span><BsCloudUpload /></span>
            
            <Link to="/Upload">Upload</Link> 
          </div>

            <div>
                <span><MdDashboard /></span>
                <Link to="/Dashboard">Dashboard</Link>
              </div>
          <div>
            <span><ImProfile /></span> Profile
          </div>
          <div>
            <span><CgDetailsMore /></span> More
          </div>

          {isLoggedIn && (
            <div onClick={handleLogout} style={{ cursor: "pointer" }}>
              <span><BiSolidLogOut /></span> Logout
            </div>
          )}
        </nav>
      </aside>
    </div>
  );
};

export default InstagramPost;

