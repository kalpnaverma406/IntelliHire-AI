import React, { useEffect, useState, useRef } from 'react'
import maleVideo from "../assets/videos/male.ai.mp4"
import { motion } from "motion/react"
import femaleVideo from "../assets/videos/female.ai.mp4"
import Timer from './Timer'
import { FaMicrophone, FaMicrophoneSlash } from 'react-icons/fa'
import axios from "axios"
import { ServerUrl } from '../config'
import { BsArrowRight } from 'react-icons/bs'

function Step2Interview({ interviewData, onFinish }) {
  const { interviewId, questions, userName } = interviewData

  const [isIntroPhase, setIsIntroPhase] = useState(true)
  const [isMicOn, setIsMicOn] = useState(true)
  const [isAIPlaying, setIsAIPlaying] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answer, setAnswer] = useState("")
  const [feedback, setFeedback] = useState("")
  const [timeLeft, setTimeLeft] = useState(
    questions[0]?.timeLimit || 60
  )

  const [selectedVoice, setSelectedVoice] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [voiceGender, setVoiceGender] = useState("female")
  const [subtitle, setSubtitle] = useState("")

  const recognitionRef = useRef(null)
  const isMicOnRef = useRef(true)
  const isAIPlayingRef = useRef(false)
  const isSubmittingRef = useRef(false)
  const hasFeedbackRef = useRef(false)
  const isRecognitionRunningRef = useRef(false)
  const restartTimerRef = useRef(null)
  const isMountedRef = useRef(true)
  const videoRef = useRef(null)

  const currentQuestion = questions[currentIndex]

  const videoSource =
    voiceGender === "male" ? maleVideo : femaleVideo


  // CLEAR PENDING RESTART
  const clearMicRestart = () => {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current)
      restartTimerRef.current = null
    }
  }


  // AUTOMATIC MICROPHONE RESTART
  const scheduleMicRestart = () => {
    clearMicRestart()

    if (
      !isMountedRef.current ||
      !isMicOnRef.current ||
      isAIPlayingRef.current ||
      isSubmittingRef.current ||
      hasFeedbackRef.current ||
      !recognitionRef.current
    ) {
      return
    }

    restartTimerRef.current = setTimeout(() => {
      restartTimerRef.current = null

      if (
        !isMountedRef.current ||
        !isMicOnRef.current ||
        isAIPlayingRef.current ||
        isSubmittingRef.current ||
        hasFeedbackRef.current
      ) {
        return
      }

      if (isRecognitionRunningRef.current) {
        return
      }

      try {
        recognitionRef.current?.start()
      } catch (error) {
        // Browser may still be closing the previous recognition session.
        // Try again after a short delay.
        if (
          isMicOnRef.current &&
          !isAIPlayingRef.current &&
          !isSubmittingRef.current &&
          !hasFeedbackRef.current
        ) {
          restartTimerRef.current = setTimeout(() => {
            restartTimerRef.current = null
            scheduleMicRestart()
          }, 500)
        }
      }
    }, 500)
  }


  // LOAD VOICES
  useEffect(() => {
    if (!window.speechSynthesis) return

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices()

      if (!voices.length) return

      const femaleVoice = voices.find(v =>
        v.name.toLowerCase().includes("zira") ||
        v.name.toLowerCase().includes("samantha") ||
        v.name.toLowerCase().includes("female")
      )

      if (femaleVoice) {
        setSelectedVoice(femaleVoice)
        setVoiceGender("female")
        return
      }

      const maleVoice = voices.find(v =>
        v.name.toLowerCase().includes("david") ||
        v.name.toLowerCase().includes("mark") ||
        v.name.toLowerCase().includes("male")
      )

      if (maleVoice) {
        setSelectedVoice(maleVoice)
        setVoiceGender("male")
        return
      }

      setSelectedVoice(voices[0])
      setVoiceGender("female")
    }

    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices

    return () => {
      window.speechSynthesis.onvoiceschanged = null
    }
  }, [])


  // MICROPHONE INITIALIZATION
  useEffect(() => {
    isMountedRef.current = true

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      console.log("Speech Recognition is not supported in this browser.")
      return
    }

    const recognition = new SpeechRecognition()

    recognition.lang = "en-US"
    recognition.continuous = true
    recognition.interimResults = false

    recognition.onstart = () => {
      isRecognitionRunningRef.current = true
      console.log("Microphone started")
    }

    recognition.onresult = (event) => {
      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        if (event.results[i].isFinal) {
          const transcript = event.results[i][0].transcript

          setAnswer(prev =>
            prev ? prev + " " + transcript : transcript
          )
        }
      }
    }

    recognition.onerror = (event) => {
      console.log("Microphone error:", event.error)

      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      ) {
        isMicOnRef.current = false
        setIsMicOn(false)
        clearMicRestart()
      }
    }

    // Browser can automatically stop recognition after silence.
    // Restart it when the user still wants the microphone ON.
    recognition.onend = () => {
      isRecognitionRunningRef.current = false

      console.log("Microphone recognition ended")

      if (
        isMicOnRef.current &&
        !isAIPlayingRef.current &&
        !isSubmittingRef.current &&
        !hasFeedbackRef.current
      ) {
        scheduleMicRestart()
      }
    }

    recognitionRef.current = recognition

    // Start microphone automatically.
    if (isMicOnRef.current) {
      scheduleMicRestart()
    }

    return () => {
      isMountedRef.current = false
      clearMicRestart()

      recognition.onend = null
      recognition.onstart = null
      recognition.onresult = null
      recognition.onerror = null

      try {
        recognition.abort()
      } catch (error) {
        console.log("Recognition cleanup:", error)
      }

      recognitionRef.current = null
      isRecognitionRunningRef.current = false
    }
  }, [])


  // START MICROPHONE
  const startMic = () => {
    if (
      !isMicOnRef.current ||
      isAIPlayingRef.current ||
      isSubmittingRef.current ||
      hasFeedbackRef.current
    ) {
      return
    }

    if (isRecognitionRunningRef.current) {
      return
    }

    scheduleMicRestart()
  }


  // STOP MICROPHONE
  const stopMic = () => {
    clearMicRestart()

    if (!recognitionRef.current) return

    try {
      recognitionRef.current.stop()
    } catch (error) {
      console.log("Microphone stop:", error)
    }
  }


  // SPEAK FUNCTION
  const speakText = (text) => {
    return new Promise((resolve) => {
      if (!window.speechSynthesis || !selectedVoice) {
        resolve()
        return
      }

      window.speechSynthesis.cancel()

      const humanText = text
        .replace(/,/g, ",...")
        .replace(/\./g, ". ...")

      const utterance = new SpeechSynthesisUtterance(humanText)

      utterance.voice = selectedVoice
      utterance.rate = 0.92
      utterance.pitch = 1.05
      utterance.volume = 1

      utterance.onstart = () => {
        isAIPlayingRef.current = true
        setIsAIPlaying(true)

        // Stop microphone while AI is speaking.
        stopMic()

        videoRef.current?.play()
      }

      utterance.onend = () => {
        videoRef.current?.pause()

        if (videoRef.current) {
          videoRef.current.currentTime = 0
        }

        isAIPlayingRef.current = false
        setIsAIPlaying(false)

        // Restart microphone after AI finishes speaking.
        if (
          isMicOnRef.current &&
          !isSubmittingRef.current &&
          !hasFeedbackRef.current
        ) {
          scheduleMicRestart()
        }

        setTimeout(() => {
          setSubtitle("")
          resolve()
        }, 300)
      }

      utterance.onerror = (event) => {
        console.log("Speech error:", event.error)

        isAIPlayingRef.current = false
        setIsAIPlaying(false)

        if (
          isMicOnRef.current &&
          !isSubmittingRef.current &&
          !hasFeedbackRef.current
        ) {
          scheduleMicRestart()
        }

        resolve()
      }

      setSubtitle(text)
      window.speechSynthesis.speak(utterance)
    })
  }


  // INTRO AND QUESTION SPEAKING
  useEffect(() => {
    if (!selectedVoice) return

    let cancelled = false

    const runIntro = async () => {
      if (isIntroPhase) {
        await speakText(
          `Hi ${userName}, it's great to meet you today. I hope you're feeling confident and ready.`
        )

        if (cancelled) return

        await speakText(
          "I'll ask you a few questions. Just answer naturally, and take your time. Let's begin."
        )

        if (cancelled) return

        setIsIntroPhase(false)

      } else if (currentQuestion) {
        await new Promise(resolve =>
          setTimeout(resolve, 800)
        )

        if (cancelled) return

        if (currentIndex === questions.length - 1) {
          await speakText(
            "Alright, this one might be a bit more challenging."
          )

          if (cancelled) return
        }

        await speakText(currentQuestion.question)

        if (cancelled) return

        if (isMicOnRef.current) {
          scheduleMicRestart()
        }
      }
    }

    runIntro()

    return () => {
      cancelled = true
    }
  }, [selectedVoice, isIntroPhase, currentIndex])


  // TIMER
  useEffect(() => {
    if (isIntroPhase || !currentQuestion) return

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }

        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [isIntroPhase, currentIndex])


  // RESET TIMER FOR NEXT QUESTION
  useEffect(() => {
    if (!isIntroPhase && currentQuestion) {
      setTimeLeft(currentQuestion.timeLimit || 60)
    }
  }, [currentIndex])


  // MANUAL MICROPHONE ON/OFF
  const toggleMic = () => {
    if (isMicOnRef.current) {
      // User manually turns microphone OFF.
      isMicOnRef.current = false
      setIsMicOn(false)

      clearMicRestart()
      stopMic()

    } else {
      // User manually turns microphone ON.
      isMicOnRef.current = true
      setIsMicOn(true)

      startMic()
    }
  }


  // SUBMIT ANSWER
  const submitAnswer = async () => {
    if (
      isSubmittingRef.current ||
      isSubmitting ||
      !currentQuestion
    ) {
      return
    }

    isSubmittingRef.current = true
    stopMic()
    setIsSubmitting(true)

    try {
      const result = await axios.post(
        ServerUrl + "/api/interview/submit-answer",
        {
          interviewId,
          questionIndex: currentIndex,
          answer,
          timeTaken: currentQuestion.timeLimit - timeLeft
        },
        { withCredentials: true }
      )

      hasFeedbackRef.current = true

      setFeedback(result.data.feedback)
      setIsSubmitting(false)
      isSubmittingRef.current = false

      speakText(result.data.feedback)

    } catch (error) {
      console.log(error)

      isSubmittingRef.current = false
      setIsSubmitting(false)

      if (isMicOnRef.current) {
        scheduleMicRestart()
      }
    }
  }


  // NEXT QUESTION
  const handleNext = async () => {
    setAnswer("")
    setFeedback("")
    hasFeedbackRef.current = false

    if (currentIndex + 1 >= questions.length) {
      finishInterview()
      return
    }

    await speakText(
      "Alright, let's move to next question."
    )

    setCurrentIndex(prev => prev + 1)

    if (isMicOnRef.current) {
      scheduleMicRestart()
    }
  }


  // FINISH INTERVIEW
  const finishInterview = async () => {
    isMicOnRef.current = false
    setIsMicOn(false)

    clearMicRestart()
    stopMic()

    try {
      const result = await axios.post(
        ServerUrl + "/api/interview/finish",
        { interviewId },
        { withCredentials: true }
      )

      console.log(result.data)
      onFinish(result.data)

    } catch (error) {
      console.log(error)
    }
  }


  // AUTO SUBMIT WHEN TIME ENDS
  useEffect(() => {
    if (isIntroPhase || !currentQuestion) return

    if (
      timeLeft === 0 &&
      !isSubmitting &&
      !feedback
    ) {
      submitAnswer()
    }
  }, [timeLeft])


  // CLEANUP
  useEffect(() => {
    return () => {
      isMountedRef.current = false
      isMicOnRef.current = false

      clearMicRestart()

      if (recognitionRef.current) {
        recognitionRef.current.onend = null

        try {
          recognitionRef.current.abort()
        } catch (error) {
          console.log(error)
        }
      }

      if (window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])


  return (
    <div className='min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-6'>

      <div className='w-full max-w-350 min-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col lg:flex-row overflow-hidden'>

        {/* Video Section */}

        <div className='w-full lg:w-[35%] bg-white flex flex-col items-center p-6 space-y-6 border-r border-gray-200'>

          <div className='w-full max-w-md rounded-2xl overflow-hidden shadow-xl'>
            <video
              src={videoSource}
              key={videoSource}
              ref={videoRef}
              muted
              playsInline
              preload="auto"
              className="w-full h-auto object-cover"
            />
          </div>

          {/* Subtitle */}

          {subtitle && (
            <div className='w-full max-w-md bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm'>
              <p className='text-gray-700 text-sm sm:text-base font-medium text-center leading-relaxed'>
                {subtitle}
              </p>
            </div>
          )}

          {/* Timer */}

          <div className='w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-md p-6 space-y-5'>

            <div className='flex justify-between items-center'>
              <span className='text-sm text-gray-500'>
                Interview Status
              </span>

              {isAIPlaying && (
                <span className='text-sm font-semibold text-emerald-600'>
                  AI Speaking
                </span>
              )}
            </div>

            <div className="h-px bg-gray-200"></div>

            <div className='flex justify-center'>
              <Timer
                timeLeft={timeLeft}
                totalTime={currentQuestion?.timeLimit}
              />
            </div>

            <div className="h-px bg-gray-200"></div>

            <div className='grid grid-cols-2 gap-6 text-center'>
              <div>
                <span className='block text-2xl font-bold text-emerald-600'>
                  {currentIndex + 1}
                </span>

                <span className='block text-xs text-gray-400'>
                  Current Questions
                </span>
              </div>

              <div>
                <span className='block text-2xl font-bold text-emerald-600'>
                  {questions.length}
                </span>

                <span className='block text-xs text-gray-400'>
                  Total Questions
                </span>
              </div>
            </div>
          </div>
        </div>


        {/* Interview Section */}

        <div className='flex-1 flex flex-col p-4 sm:p-6 md:p-8 relative'>

          <h2 className='text-xl sm:text-2xl font-bold text-emerald-600 mb-6'>
            AI Smart Interview
          </h2>

          {!isIntroPhase && (
            <div className='relative mb-6 bg-gray-50 p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm'>

              <p className='text-xs sm:text-sm text-gray-400 mb-2'>
                Question {currentIndex + 1} of {questions.length}
              </p>

              <div className='text-base sm:text-lg font-semibold text-gray-800 leading-relaxed'>
                {currentQuestion?.question}
              </div>
            </div>
          )}

          <textarea
            placeholder="Type your answer here...."
            onChange={(e) => setAnswer(e.target.value)}
            value={answer}
            className="flex-1 min-h-40 bg-gray-100 p-4 sm:p-6 rounded-2xl resize-none outline-none border border-gray-200 focus:ring-2 focus:ring-emerald-500 transition text-gray-800"
          />


          {!feedback ? (

            <div className='flex items-center gap-4 mt-6'>

              <motion.button
                onClick={toggleMic}
                whileTap={{ scale: 0.9 }}
                className='w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-full bg-black text-white shadow-lg'
              >
                {isMicOn
                  ? <FaMicrophone size={20} />
                  : <FaMicrophoneSlash size={20} />
                }
              </motion.button>


              <motion.button
                onClick={submitAnswer}
                disabled={isSubmitting}
                whileTap={{ scale: 0.95 }}
                className='flex-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 sm:py-4 rounded-2xl shadow-lg hover:opacity-90 transition font-semibold disabled:bg-gray-500'
              >
                {isSubmitting ? "Submitting..." : "Submit Answer"}
              </motion.button>

            </div>

          ) : (

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className='mt-6 bg-emerald-50 border border-emerald-200 p-5 rounded-2xl shadow-sm'
            >

              <p className='text-emerald-700 font-medium mb-4'>
                {feedback}
              </p>

              <button
                onClick={handleNext}
                className='w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 rounded-xl shadow-md hover:opacity-90 transition flex items-center justify-center gap-1'
              >
                Next Question <BsArrowRight size={18} />
              </button>

            </motion.div>
          )}

        </div>
      </div>
    </div>
  )
}

export default Step2Interview