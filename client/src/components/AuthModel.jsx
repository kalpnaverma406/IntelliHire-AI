import React, { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useSelector } from 'react-redux'
import { FaTimes } from "react-icons/fa";
import Auth from "../pages/Auth";

// Centered sign-in dialog. Rendered through a portal into <body> so it is
// always positioned relative to the viewport, whichever component opens it.
function AuthModel({ onClose }) {
  const { userData } = useSelector((state) => state.user)
  const closeRef = useRef(onClose)
  useEffect(() => { closeRef.current = onClose }, [onClose])

  // Close automatically once the user is signed in.
  useEffect(() => {
    if (userData) closeRef.current?.()
  }, [userData])

  // Escape to close + lock background scroll while open.
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") closeRef.current?.() }
    document.addEventListener("keydown", onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [])

  return createPortal(
    <div
      className='fixed inset-0 z-[999] overflow-y-auto bg-black/30 backdrop-blur-sm'
      onClick={() => closeRef.current?.()}>
      <div className='flex min-h-full items-center justify-center p-4'>
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in"
          className='relative w-full max-w-md'
          onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => closeRef.current?.()}
            aria-label="Close"
            className='absolute top-4 right-4 sm:top-5 sm:right-5 z-10 p-1 text-gray-800 hover:text-black'>
            <FaTimes size={18} />
          </button>
          <Auth isModel={true} />
        </div>
      </div>
    </div>,
    document.body
  )
}

export default AuthModel
