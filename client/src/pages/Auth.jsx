import React, { useEffect, useState } from 'react'
import { IoSparkles } from "react-icons/io5";
import { motion } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup } from 'firebase/auth';
import { auth, provider } from '../utils/firebase';
import axios from "axios";
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ServerUrl } from '../config';
import { setUserData } from '../redux/userSlice';
import Logo from '../components/Logo';

const friendlyError = (error) => {
  const code = error?.code || "";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return "The Google window was closed before sign-in finished. Please try again.";
  }
  if (code === "auth/popup-blocked") {
    return "Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.";
  }
  if (code === "auth/unauthorized-domain") {
    return "This domain is not authorised in Firebase. Add it under Firebase Console > Authentication > Settings > Authorized domains.";
  }
  if (code === "auth/network-request-failed") {
    return "Network error. Check your internet connection and try again.";
  }
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.request && !error.response) {
    return "Cannot reach the server. Make sure the backend is running and the server URL is correct.";
  }
  return "Sign-in failed. Please try again.";
};

function Auth({ isModel = false, onSuccess }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { userData } = useSelector((state) => state.user)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Full-page /auth route: once signed in, go to the home page.
  useEffect(() => {
    if (!isModel && userData) {
      navigate("/", { replace: true })
    }
  }, [isModel, userData, navigate])

  const handleGoogleAuth = async () => {
    if (loading) return
    setLoading(true)
    setError("")
    try {
      const response = await signInWithPopup(auth, provider);
      const user = response.user
      const idToken = await user.getIdToken()

      const result = await axios.post(`${ServerUrl}/api/auth/google`,
        { idToken, name: user.displayName, email: user.email },
        { withCredentials: true });

      dispatch(setUserData(result.data));
      onSuccess?.()
    } catch (err) {
      console.error("Google auth failed:", err)
      setError(friendlyError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={isModel
      ? "w-full"
      : "min-h-screen bg-[#f3f3f3] flex items-center justify-center px-4 sm:px-6 py-10"}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`w-full mx-auto bg-white shadow-2xl border border-gray-200
          ${isModel ? "max-w-md p-6 sm:p-8 rounded-3xl" : "max-w-lg p-8 sm:p-12 rounded-[32px]"}`}>

        <div className='flex items-center justify-center mb-6'>
          <Logo />
        </div>

        <h1 className='text-2xl md:text-3xl font-semibold text-center leading-snug mb-4'>
          Continue with{" "}
          <span className='bg-green-100 text-green-600 px-3 py-1
            rounded-full inline-flex items-center gap-2 whitespace-nowrap'>
            <IoSparkles size={16} />
            AI Smart Interview
          </span>
        </h1>
        <p className='text-gray-500 text-center text-sm md:text-base leading-relaxed mb-6'>
          Sign in to start AI-powered mock interviews,
          track your progress, and unlock detailed performance insights.
        </p>

        {error && (
          <div role="alert"
            className='mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600'>
            {error}
          </div>
        )}

        <motion.button
          type="button"
          onClick={handleGoogleAuth}
          disabled={loading}
          whileHover={loading ? undefined : { opacity: 0.9, scale: 1.02 }}
          whileTap={loading ? undefined : { opacity: 1, scale: 0.98 }}
          className='w-full flex items-center justify-center gap-3 py-3 bg-black text-white
            rounded-full shadow-md disabled:opacity-60 disabled:cursor-not-allowed'>
          <FcGoogle size={20} />
          {loading ? "Signing in..." : "Continue with Google"}
        </motion.button>
      </motion.div>
    </div>
  );
}

export default Auth;
