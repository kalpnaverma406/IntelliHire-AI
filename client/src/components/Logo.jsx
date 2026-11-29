import React from 'react'
import { BsRobot } from "react-icons/bs";

// Shared brand mark. Fixed square icon + single-line wordmark so it can never
// stretch inside flex/grid parents.
function Logo({ showText = true, hideTextOnMobile = false, className = "" }) {
  return (
    <div className={`flex items-center gap-2.5 shrink-0 ${className}`}>
      <span className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black text-white'>
        <BsRobot size={16} />
      </span>
      {showText && (
        <span className={`text-base font-semibold leading-none whitespace-nowrap text-gray-900
          ${hideTextOnMobile ? "hidden sm:inline" : ""}`}>
          IntelliHire AI
        </span>
      )}
    </div>
  )
}

export default Logo
