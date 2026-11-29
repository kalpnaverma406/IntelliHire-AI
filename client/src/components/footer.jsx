import React from 'react'
import Logo from './Logo'

function Footer() {
  return (
    <div className='bg-[#f3f3f3] flex justify-center px-4 pt-6 pb-8 sm:pt-10 sm:pb-10'>
      <div className='w-full max-w-6xl bg-white rounded-[24px] shadow-sm
        border border-gray-200 py-8 px-4 text-center'>
        <div className='flex justify-center mb-3'>
          <Logo />
        </div>
        <p className='text-gray-500 text-sm max-w-xl mx-auto'>
          AI-powered interview preparation platform designed to improve
          communication skills, technical depth and professional confidence.
        </p>
      </div>
    </div>
  )
}

export default Footer
