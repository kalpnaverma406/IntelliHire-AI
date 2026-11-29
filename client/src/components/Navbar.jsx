import React, { useEffect, useRef, useState } from 'react'
import { motion } from "framer-motion";
import { useDispatch, useSelector } from 'react-redux';
import { HiOutlineLogout } from "react-icons/hi";
import { FaUserAstronaut } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { signOut } from 'firebase/auth';
import { ServerUrl } from '../config';
import { auth } from '../utils/firebase';
import { setUserData } from '../redux/userSlice';
import AuthModel from "./AuthModel";
import Logo from "./Logo";

function Navbar() {
  const { userData } = useSelector((state) => state.user)
  const [showUserPopup, setShowUserPopup] = useState(false)
  const [showAuth, setShowAuth] = useState(false);
  const menuRef = useRef(null)
  const navigate = useNavigate()
  const dispatch = useDispatch()

  // Close the user menu when clicking elsewhere.
  useEffect(() => {
    if (!showUserPopup) return
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowUserPopup(false)
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [showUserPopup])

  const handleLogout = async () => {
    try {
      await axios.get(ServerUrl + "/api/auth/logout", { withCredentials: true })
      await signOut(auth).catch(() => { })
      dispatch(setUserData(null))
      setShowUserPopup(false)
      navigate("/")
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <div className='bg-[#f3f3f3] flex justify-center px-4 pt-4 sm:pt-6'>
      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className='w-full max-w-6xl bg-white rounded-[24px] shadow-sm border
        border-gray-200 px-4 sm:px-8 py-3 flex justify-between items-center relative'>

        <div className='cursor-pointer' onClick={() => navigate("/")}>
          <Logo hideTextOnMobile />
        </div>

        <div className='relative' ref={menuRef}>
          <button
            type="button"
            aria-label={userData ? "Account menu" : "Sign in"}
            onClick={() => {
              if (!userData) {
                setShowAuth(true)
                return;
              }
              setShowUserPopup(!showUserPopup);
            }}
            className='w-9 h-9 shrink-0 bg-black text-white rounded-full flex items-center justify-center
            font-semibold'>
            {userData?.name ? userData.name.slice(0, 1).toUpperCase()
              : <FaUserAstronaut size={16} />}
          </button>
          {showUserPopup && (
            <div className='absolute right-0 mt-3 w-52 bg-white shadow-xl border border-gray-200 rounded-xl p-4 z-50'>
              <p className='text-base text-blue-500 font-medium mb-1 truncate'>{userData?.name}</p>

              <button
                onClick={() => { setShowUserPopup(false); navigate("/history") }}
                className='w-full text-left text-sm py-2 hover:text-black text-gray-600'>
                Interview History</button>

              <button
                onClick={handleLogout}
                className='w-full text-left text-sm py-2 flex items-center gap-2 text-red-500'>
                <HiOutlineLogout size={16} />Logout</button>
            </div>
          )}
        </div>
      </motion.div>

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
    </div>
  )
}

export default Navbar
