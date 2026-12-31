import React, { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from "axios"
import { ServerUrl } from '../config'
import { FaArrowLeft, FaTrash, FaCheck, FaTimes } from 'react-icons/fa'

function InterviewHistory() {
    const [interviews, setInterviews] = useState([])
    const [selectedIds, setSelectedIds] = useState([])
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    const navigate = useNavigate()

    const pressTimer = useRef(null)
    const longPressTriggered = useRef(false)

    useEffect(() => {
        const getMyInterviews = async () => {
            try {
                const result = await axios.get(
                    ServerUrl + "/api/interview/get-interview",
                    { withCredentials: true }
                )

                setInterviews(result.data)

            } catch (error) {
                console.log(error)
            }
        }

        getMyInterviews()

        return () => {
            clearTimeout(pressTimer.current)
        }
    }, [])

    const isSelectionMode = selectedIds.length > 0

    // SELECT OR UNSELECT INTERVIEW
    const toggleSelection = (id) => {
        setSelectedIds(prev =>
            prev.includes(id)
                ? prev.filter(selectedId => selectedId !== id)
                : [...prev, id]
        )
    }

    // LONG PRESS TO START SELECTION
    const handlePointerDown = (id) => {
        longPressTriggered.current = false

        clearTimeout(pressTimer.current)

        pressTimer.current = setTimeout(() => {
            longPressTriggered.current = true

            setSelectedIds(prev =>
                prev.includes(id) ? prev : [...prev, id]
            )
        }, 500)
    }

    const handlePointerEnd = () => {
        clearTimeout(pressTimer.current)
    }

    // CARD CLICK
    const handleCardClick = (id) => {
        if (longPressTriggered.current) {
            longPressTriggered.current = false
            return
        }

        if (isSelectionMode) {
            toggleSelection(id)
        } else {
            navigate(`/report/${id}`)
        }
    }

    // SELECT ALL
    const handleSelectAll = () => {
        if (selectedIds.length === interviews.length) {
            setSelectedIds([])
        } else {
            setSelectedIds(interviews.map(item => item._id))
        }
    }

    // DELETE SELECTED INTERVIEWS
    const handleDeleteSelected = async () => {
        if (selectedIds.length === 0) return

        setIsDeleting(true)
        setErrorMessage("")

        const idsToDelete = [...selectedIds]

        const results = await Promise.allSettled(
            idsToDelete.map(id =>
                axios.delete(
                    ServerUrl + "/api/interview/delete-interview/" + id,
                    { withCredentials: true }
                )
            )
        )

        const successfulIds = idsToDelete.filter(
            (id, index) => results[index].status === "fulfilled"
        )

        const failedCount = results.length - successfulIds.length

        setInterviews(prev =>
            prev.filter(item => !successfulIds.includes(item._id))
        )

        setSelectedIds(prev =>
            prev.filter(id => !successfulIds.includes(id))
        )

        setIsDeleting(false)
        setShowDeleteConfirm(false)

        if (failedCount > 0) {
            setErrorMessage(
                `${successfulIds.length} interview(s) deleted. ${failedCount} could not be deleted. Please try again.`
            )
        }
    }

    return (
        <div className='min-h-screen bg-linear-to-br from-gray-50 to-emerald-50 px-0 py-6 sm:py-10'>
            <div className='w-[92vw] lg:w-[70vw] max-w-6xl mx-auto'>

                {/* HEADER */}
                <div className='mb-8 w-full flex items-start gap-4 flex-wrap'>

                    <button
                        onClick={() => navigate("/")}
                        className='mt-1 p-3 rounded-full bg-white shadow hover:shadow-md transition'
                    >
                        <FaArrowLeft className='text-gray-800' />
                    </button>

                    <div className='flex-1'>
                        <h1 className='text-2xl sm:text-3xl font-bold text-gray-800'>
                            Interview History
                        </h1>

                        <p className='text-gray-500 mt-2'>
                            Track your past interviews and performance reports
                        </p>
                    </div>
                </div>

                {/* SELECTION OPTIONS */}
                {isSelectionMode && (
                    <div className='bg-white rounded-xl shadow-sm p-4 mb-5 flex flex-wrap items-center justify-between gap-3'>

                        <p className='font-semibold text-gray-700'>
                            {selectedIds.length} Selected
                        </p>

                        <div className='flex items-center gap-3 flex-wrap'>

                            <button
                                onClick={handleSelectAll}
                                className='text-sm font-medium text-emerald-700 hover:text-emerald-900'
                            >
                                {selectedIds.length === interviews.length
                                    ? "Deselect All"
                                    : "Select All"}
                            </button>

                            <button
                                onClick={() => setSelectedIds([])}
                                className='text-sm font-medium text-gray-500 hover:text-gray-700'
                            >
                                Cancel
                            </button>

                            <button
                                onClick={() => setShowDeleteConfirm(true)}
                                className='flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition'
                            >
                                <FaTrash size={13} />
                                Delete Selected
                            </button>

                        </div>
                    </div>
                )}

                {/* ERROR MESSAGE */}
                {errorMessage && (
                    <div className='mb-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm'>
                        {errorMessage}
                    </div>
                )}

                {/* INTERVIEW LIST */}
                {interviews.length > 0 ? (

                    <div className='grid gap-4 sm:gap-6'>

                        {interviews.map((item) => {
                            const isSelected = selectedIds.includes(item._id)

                            return (
                                <div
                                    key={item._id}
                                    onPointerDown={() => handlePointerDown(item._id)}
                                    onPointerUp={handlePointerEnd}
                                    onPointerLeave={handlePointerEnd}
                                    onPointerCancel={handlePointerEnd}
                                    onContextMenu={(e) => e.preventDefault()}
                                    onClick={() => handleCardClick(item._id)}
                                    className={`relative bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer border-2 select-none
                                        ${isSelected
                                            ? "border-emerald-500 bg-emerald-50"
                                            : "border-gray-100"}`}
                                >

                                    {/* SELECTION TICK */}
                                    {isSelectionMode && (
                                        <div className={`absolute top-4 right-4 w-7 h-7 rounded-full border-2 flex items-center justify-center
                                            ${isSelected
                                                ? "bg-emerald-500 border-emerald-500 text-white"
                                                : "border-gray-300 bg-white"}`}
                                        >
                                            {isSelected && <FaCheck size={13} />}
                                        </div>
                                    )}

                                    <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>

                                        <div className='pr-8'>
                                            <h3 className="text-lg font-semibold text-gray-800">
                                                {item.role}
                                            </h3>

                                            <p className="text-gray-500 text-sm mt-1">
                                                {item.experience} · {item.mode}
                                            </p>

                                            <p className="text-xs text-gray-400 mt-2">
                                                {new Date(item.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>

                                        <div className='flex items-center justify-between md:justify-end gap-4 sm:gap-6'>

                                            {/* SCORE */}
                                            <div className="text-right">
                                                <p className='text-xl font-bold text-emerald-600'>
                                                    {item.finalScore || 0}/10
                                                </p>

                                                <p className="text-xs text-gray-400">
                                                    Overall Score
                                                </p>
                                            </div>

                                            {/* STATUS BADGE */}
                                            <span className={`px-4 py-1 rounded-full text-xs font-medium
                                                ${item.status === "completed"
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : "bg-yellow-100 text-yellow-700"}`}>
                                                {item.status}
                                            </span>

                                        </div>
                                    </div>
                                </div>
                            )
                        })}

                    </div>

                ) : (

                    <div className='bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center text-gray-500'>
                        No interviews yet. Complete an interview and it will show up here.
                    </div>

                )}

            </div>

            {/* CUSTOM DELETE CONFIRMATION POPUP */}
            {showDeleteConfirm && (
                <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4'>

                    <div className='bg-white w-full max-w-md rounded-2xl shadow-2xl p-6'>

                        <div className='flex items-center justify-between mb-4'>
                            <h2 className='text-xl font-bold text-gray-800'>
                                Confirm Delete
                            </h2>

                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                disabled={isDeleting}
                                className='text-gray-400 hover:text-gray-700'
                            >
                                <FaTimes size={18} />
                            </button>
                        </div>

                        <p className='text-gray-600 mb-6'>
                            Are you sure you want to delete {selectedIds.length} selected interview(s)?
                        </p>

                        <div className='flex justify-end gap-3'>

                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                disabled={isDeleting}
                                className='px-5 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition'
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleDeleteSelected}
                                disabled={isDeleting}
                                className='px-5 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition disabled:opacity-60'
                            >
                                {isDeleting ? "Deleting..." : "OK, Delete"}
                            </button>

                        </div>

                    </div>
                </div>
            )}
        </div>
    )
}

export default InterviewHistory