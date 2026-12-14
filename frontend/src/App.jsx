import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [activePage, setActivePage] = useState('Home')
  const [notes, setNotes] = useState('')
  const [serverStatus, setServerStatus] = useState('Connecting...')
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')
  const [quiz, setQuiz] = useState([])
  const [questionCount, setQuestionCount] = useState(10)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [score, setScore] = useState(0)
  const [quizFinished, setQuizFinished] = useState(false)
  const [quizLoading, setQuizLoading] = useState(false)
  const [quizError, setQuizError] = useState('')
  const [tutorQuestion, setTutorQuestion] = useState('')
  const [tutorLevel, setTutorLevel] = useState('Beginner')
  const [tutorMessages, setTutorMessages] = useState([])
  const [tutorLoading, setTutorLoading] = useState(false)
  const [tutorError, setTutorError] = useState('')
  const [useStudyNotes, setUseStudyNotes] = useState(true)
  const [flashcards, setFlashcards] = useState([])
  const [cardCount, setCardCount] = useState(10)
  const [currentCard, setCurrentCard] = useState(0)
  const [cardFlipped, setCardFlipped] = useState(false)
  const [learnedCards, setLearnedCards] = useState([])
  const [revisionCards, setRevisionCards] = useState([])
  const [flashcardLoading, setFlashcardLoading] = useState(false)
  const [flashcardError, setFlashcardError] = useState('')
  
  
  const [studyHistory, setStudyHistory] = useState(() => {
    try {
       const saved = JSON.parse(
         localStorage.getItem('aiStudyHistory') || '[]'
    )

    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
})

const [historySearch, setHistorySearch] = useState('')
const [historyFilter, setHistoryFilter] = useState('All')
const [selectedHistory, setSelectedHistory] = useState(null)
const [historyError, setHistoryError] = useState('')
const [quizHistoryId, setQuizHistoryId] = useState(null)
const [tutorHistoryId, setTutorHistoryId] = useState(null)
const [flashcardHistoryId, setFlashcardHistoryId] = useState(null)

const [exam, setExam] = useState([])
const [examQuestionCount, setExamQuestionCount] = useState(20)
const [examDifficulty, setExamDifficulty] = useState('Mixed')
const [examDuration, setExamDuration] = useState(30)
const [examDeadline, setExamDeadline] = useState(null)
const [examTimeLeft, setExamTimeLeft] = useState(0)
const [examCurrentQuestion, setExamCurrentQuestion] = useState(0)
const [examAnswers, setExamAnswers] = useState({})
const [examFlagged, setExamFlagged] = useState([])
const [examStarted, setExamStarted] = useState(false)
const [examFinished, setExamFinished] = useState(false)
const [examLoading, setExamLoading] = useState(false)
const [examError, setExamError] = useState('')
const [examScore, setExamScore] = useState(0)
const [examSourceNotes, setExamSourceNotes] = useState('')

// Study Planner states
const [studyTasks, setStudyTasks] = useState(() => {
  try {
    const saved = JSON.parse(
      localStorage.getItem('aiStudyTasks') || '[]'
    )
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
})

const [plannerSubject, setPlannerSubject] = useState('')
const [plannerTopic, setPlannerTopic] = useState('')
const [plannerDate, setPlannerDate] = useState('')
const [plannerExamDate, setPlannerExamDate] = useState('')
const [plannerTime, setPlannerTime] = useState('')
const [plannerDuration, setPlannerDuration] = useState(60)
const [plannerPriority, setPlannerPriority] = useState('Medium')
const [plannerFilter, setPlannerFilter] = useState('All')
const [plannerError, setPlannerError] = useState('')
const [plannerLoading, setPlannerLoading] = useState(false)
const [plannerEditingId, setPlannerEditingId] = useState(null)

// AI Study Plan Generator states
const [aiPlannerSubjects, setAiPlannerSubjects] = useState('')
const [aiPlannerStartDate, setAiPlannerStartDate] = useState('')
const [aiPlannerExamDate, setAiPlannerExamDate] = useState('')
const [aiPlannerDailyHours, setAiPlannerDailyHours] = useState(2)
const [aiPlannerStartTime, setAiPlannerStartTime] = useState('09:00')
const [aiPlannerUseNotes, setAiPlannerUseNotes] = useState(false)
const [aiGeneratedPlan, setAiGeneratedPlan] = useState([])
const [aiPlannerError, setAiPlannerError] = useState('')
  const features = [
    'Upload Materials',
    'Summarize Notes',
    'Generate Quiz',
    'AI Tutor',
    'Flashcards',
    'Study History',
    'Exam Simulator',
    'Study Planner'
  ]



// Examination countdown and automatic submission
useEffect(() => {
  if (!examStarted || examFinished || !examDeadline) {
    return
  }

  let submitted = false

  const updateTimer = () => {
    if (submitted) return

    const remaining = Math.max(
      0,
      Math.ceil((examDeadline - Date.now()) / 1000)
    )

    setExamTimeLeft(remaining)

    if (remaining === 0) {
      submitted = true
      handleSubmitExam(true)
    }
  }

  const timer = setInterval(updateTimer, 1000)

  updateTimer()

  return () => clearInterval(timer)

}, [
  examStarted,
  examFinished,
  examDeadline,
  examAnswers,
  examFlagged
])

// Automatically save flashcard progress
useEffect(() => {
  if (flashcards.length === 0) return
  if (!flashcardHistoryId) return

  setStudyHistory(previous =>
    previous.map(activity =>
      activity.id === flashcardHistoryId
        ? {
            ...activity,
            content: {
              ...activity.content,
              flashcards,
              learnedCards,
              revisionCards,
              currentCard
            },
            updatedAt: new Date().toISOString()
          }
        : activity
    )
  )
}, [
  flashcardHistoryId,
  flashcards,
  learnedCards,
  revisionCards,
  currentCard
])
// Automatically save study history
useEffect(() => {
  try {
    localStorage.setItem(
      'aiStudyHistory',
      JSON.stringify(studyHistory)
    )

    setHistoryError('')
  } catch {
    setHistoryError(
      'Unable to save history. Browser storage may be full or unavailable.'
    )
  }
}, [studyHistory])

  // Check backend connection
  useEffect(() => {
    const checkServer = async () => {
      try {
        const response = await fetch(
          API_BASE_URL + '/api/health'
        )

        if (!response.ok) {
          throw new Error('Connection failed')
        }

        const data = await response.json()

        setServerStatus(
          data.status === 'online' ? 'Online' : 'Offline'
        )
      } catch {
        setServerStatus('Offline')
      }
    }

    checkServer()

    const interval = setInterval(checkServer, 5000)

    return () => clearInterval(interval)
  }, [])

  // Generate AI summary
  const handleSummarize = async () => {
    if (!notes.trim()) {
      setError('Please enter your lecture notes.')
      return
    }

    setLoading(true)
    setError('')
    setSummary('')
    setCopied(false)

    try {
      const response = await fetch(
        'http://localhost:5000/api/summarize',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ notes })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || 'Unable to generate summary.'
        )
      }

      if (!data.summary) {
        throw new Error('No summary was returned.')
      }

      setSummary(data.summary)
 saveStudyActivity(
  'Summary',
  notes.trim().slice(0, 60),
  {
    notes,
    summary: data.summary
  }
)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }


// Upload and extract lecture materials
const handleUpload = async () => {
  if (!selectedFile) {
    setUploadMessage('Please select a file first.')
    return
  }

  if (selectedFile.size > 10 * 1024 * 1024) {
    setUploadMessage('File must be smaller than 10 MB.')
    return
  }

  setUploading(true)
  setUploadMessage('Processing your file...')

  try {
    const formData = new FormData()
    formData.append('file', selectedFile)

    const response = await fetch(
      'http://localhost:5000/api/upload',
      {
        method: 'POST',
        body: formData
      }
    )

    const data = await response.json()

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || 'File upload failed.'
      )
    }

    setNotes(data.text)
    setSummary('')
    setError('')

    if (data.text.length > 30000) {
      setUploadMessage(
        'File extracted successfully. Please shorten the text to 30000 characters before summarizing.'
      )
    } else {
      setUploadMessage(
        `Successfully processed ${data.fileName}.`
      )
    }

  } catch (err) {
    setUploadMessage(err.message)
  } finally {
    setUploading(false)
  }
}


// Generate AI Quiz
const handleGenerateQuiz = async () => {
  if (!notes.trim()) {
    setQuizError('Please enter your study materials.')
    return
  }

  setQuizLoading(true)
  setQuizError('')
  setQuiz([])
  setCurrentQuestion(0)
  setSelectedAnswer(null)
  setScore(0)
  setQuizFinished(false)

  try {
    const response = await fetch(
      'http://localhost:5000/api/quiz',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          notes,
          questionCount
        })
      }
    )

    const data = await response.json()

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || 'Unable to generate quiz.'
      )
    }

    setQuiz(data.quiz)
const activityId = saveStudyActivity(
  'Quiz',
  notes.trim().slice(0, 60),
  {
    notes,
    quiz: data.quiz,
    score: 0,
    totalQuestions: data.quiz.length,
    completed: false
  }
)

setQuizHistoryId(activityId)
  } catch (err) {
    setQuizError(err.message)
  } finally {
    setQuizLoading(false)
  }
}

// Check selected answer
const handleAnswer = (answerIndex) => {
  if (selectedAnswer !== null || quizFinished) return

  setSelectedAnswer(answerIndex)

  if (answerIndex === quiz[currentQuestion].correctAnswer) {
    setScore(previousScore => previousScore + 1)
  }
}

// Move to the next question
const handleNextQuestion = () => {
  if (selectedAnswer === null || quizFinished) return

  if (currentQuestion < quiz.length - 1) {
    setCurrentQuestion(currentQuestion + 1)
    setSelectedAnswer(null)
  } else {
    setQuizFinished(true)

    const quizResults = {
      notes,
      quiz,
      score,
      totalQuestions: quiz.length,
      completed: true,
      percentage: Math.round(
        (score / quiz.length) * 100
      )
    }

    // Update existing quiz history
    if (quizHistoryId) {
      updateStudyActivity(
        quizHistoryId,
        quizResults
      )
    } else {
      // Create a new record if history was deleted
      const activityId = saveStudyActivity(
        'Quiz',
        notes.trim().slice(0, 60),
        quizResults
      )

      setQuizHistoryId(activityId)
    }
  }
}
// Restart existing quiz
const handleRestartQuiz = () => {
  setCurrentQuestion(0)
  setSelectedAnswer(null)
  setScore(0)
  setQuizFinished(false)
}


// Send a question to the AI Tutor
const handleTutorQuestion = async () => {
  if (!tutorQuestion.trim() || tutorLoading) return

  const question = tutorQuestion.trim()

  setTutorLoading(true)
  setTutorError('')
  setTutorQuestion('')

  const userMessage = {
    role: 'user',
    content: question
  }

  setTutorMessages(previous => [
    ...previous,
    userMessage
  ])

  try {
    const response = await fetch(
      'http://localhost:5000/api/tutor',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          question,
          notes: useStudyNotes ? notes : '',
          level: tutorLevel,
          history: tutorMessages.slice(-10)
        })
      }
    )

    const data = await response.json()

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || 'Unable to generate an answer.'
      )
    }

    const updatedMessages = [
      ...tutorMessages,
      userMessage,
      {
        role: 'assistant',
        content: data.answer
      }
    ]

    setTutorMessages(updatedMessages)

    const conversationData = {
      messages: updatedMessages,
      level: tutorLevel
    }

    if (tutorHistoryId) {
      updateStudyActivity(
        tutorHistoryId,
        conversationData
      )
    } else {
      const activityId = saveStudyActivity(
        'AI Tutor',
        question.slice(0, 60),
        conversationData
      )

      setTutorHistoryId(activityId)
    }

  } catch (err) {
    setTutorError(err.message)
    setTutorMessages(tutorMessages)
    setTutorQuestion(question)
  } finally {
    setTutorLoading(false)
  }
}

// Clear AI Tutor conversation

const handleClearChat = () => {
  if (tutorLoading) return

  setTutorMessages([])
  setTutorQuestion('')
  setTutorError('')
  setTutorHistoryId(null)
}


// Generate AI Flashcards
const handleGenerateFlashcards = async () => {
  if (flashcardLoading) return

  if (!notes.trim()) {
    setFlashcardError('Please enter your study materials.')
    return
  }

  setFlashcardLoading(true)
  setFlashcardError('')
  setFlashcards([])
  setFlashcardHistoryId(null)
  setCurrentCard(0)
  setCardFlipped(false)
  setLearnedCards([])
  setRevisionCards([])

  try {
    const response = await fetch(
      'http://localhost:5000/api/flashcards',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          notes,
          cardCount
        })
      }
    )

    const data = await response.json()

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || 'Unable to generate flashcards.'
      )
    }

    const generatedCards = data.flashcards.map(
      (card, index) => ({
        ...card,
        id: index
      })
    )

    setFlashcards(generatedCards)

    const activityId = saveStudyActivity(
      'Flashcards',
      notes.trim().slice(0, 60),
      {
        notes,
        flashcards: generatedCards,
        learnedCards: [],
        revisionCards: [],
        currentCard: 0
      }
    )

    setFlashcardHistoryId(activityId)

  } catch (err) {
    setFlashcardError(err.message)
  } finally {
    setFlashcardLoading(false)
  }
}
// Flip current flashcard
const handleFlipCard = () => {
  ensureFlashcardHistory()
  setCardFlipped(previous => !previous)
}

// Next flashcard
const handleNextCard = () => {
  ensureFlashcardHistory()
  if (currentCard < flashcards.length - 1) {
    setCurrentCard(previous => previous + 1)
    setCardFlipped(false)
  }
}

// Previous flashcard
const handlePreviousCard = () => {
  ensureFlashcardHistory()
  if (currentCard > 0) {
    setCurrentCard(previous => previous - 1)
    setCardFlipped(false)
  }
}

// Mark flashcard as learned
const handleLearnedCard = () => {
  if (!flashcards.length) return

  const cardId = flashcards[currentCard].id

  setLearnedCards(previous => [
    ...new Set([...previous, cardId])
  ])

  setRevisionCards(previous =>
    previous.filter(id => id !== cardId)
  )
}

// Mark flashcard for revision
const handleRevisionCard = () => {
  ensureFlashcardHistory()
  if (!flashcards.length) return

  const cardId = flashcards[currentCard].id

  setRevisionCards(previous => [
    ...new Set([...previous, cardId])
  ])

  setLearnedCards(previous =>
    previous.filter(id => id !== cardId)
  )
}

// Shuffle flashcards
const handleShuffleCards = () => {
  ensureFlashcardHistory()
  const shuffled = [...flashcards]

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))

    ;[shuffled[i], shuffled[j]] =
      [shuffled[j], shuffled[i]]
  }

  setFlashcards(shuffled)
  setCurrentCard(0)
  setCardFlipped(false)
}

// Restart flashcard session
const handleRestartCards = () => {
  setCurrentCard(0)
  setCardFlipped(false)
  setLearnedCards([])
  setRevisionCards([])
}


// Save a study activity
const saveStudyActivity = (type, title, content) => {
  const activity = {
    id: crypto.randomUUID(),
    type,
    title,
    content,
    date: new Date().toISOString()
  }

  setStudyHistory(previous => [
    activity,
    ...previous
  ])

  return activity.id
}

// Update an existing study activity
const updateStudyActivity = (id, content) => {
  setStudyHistory(previous =>
    previous.map(activity =>
      activity.id === id
        ? {
            ...activity,
            content,
            updatedAt: new Date().toISOString()
          }
        : activity
    )
  )
}


// Delete individual study history
const handleDeleteHistory = (id) => {
  if (!window.confirm('Delete this study activity?')) return

  setStudyHistory(previous =>
    previous.filter(activity => activity.id !== id)
  )

  setSelectedHistory(previous =>
    previous?.id === id ? null : previous
  )

  // Reset deleted activity references
  setQuizHistoryId(previous =>
    previous === id ? null : previous
  )

  setTutorHistoryId(previous =>
    previous === id ? null : previous
  )

  setFlashcardHistoryId(previous =>
    previous === id ? null : previous
  )
}

const handleClearHistory = () => {
  if (!window.confirm(
    'Are you sure you want to delete all study history?'
  )) return

  // Clear all saved study activities
  setStudyHistory([])
  setSelectedHistory(null)

  // Reset all saved activity references
  setQuizHistoryId(null)
  setTutorHistoryId(null)
  setFlashcardHistoryId(null)

  // Reset history filters and errors
  setHistorySearch('')
  setHistoryFilter('All')
  setHistoryError('')
}
// Search and filter study history
const filteredHistory = studyHistory.filter(activity => {
  const matchesFilter =
    historyFilter === 'All' ||
    activity.type === historyFilter

  const matchesSearch = (
    activity.title + ' ' + activity.type
  ).toLowerCase().includes(
    historySearch.toLowerCase()
  )

  return matchesFilter && matchesSearch
})


// Reopen a saved study activity
const handleOpenHistory = (activity) => {
  const content = activity.content

  setSelectedHistory(null)

  switch (activity.type) {

    case 'Summary':
      setNotes(content.notes || '')
      setSummary(content.summary || '')
      setError('')
      setCopied(false)
      setActivePage('Summarize Notes')
      break

    case 'Quiz':
      setNotes(content.notes || '')
      setQuiz(content.quiz || [])
      setQuestionCount(content.totalQuestions || 10)
      setScore(content.score || 0)
      setCurrentQuestion(0)
      setSelectedAnswer(null)
      setQuizFinished(content.completed || false)
      setQuizHistoryId(activity.id)
      setQuizError('')
      setActivePage('Generate Quiz')
      break

    case 'AI Tutor':
      setTutorMessages(content.messages || [])
      setTutorLevel(content.level || 'Beginner')
      setTutorHistoryId(activity.id)
      setTutorQuestion('')
      setTutorError('')
      setUseStudyNotes(false)
      setActivePage('AI Tutor')
      break

    case 'Flashcards':
      setNotes(content.notes || '')
      setFlashcards(content.flashcards || [])
      setCardCount(content.flashcards?.length || 10)
      setLearnedCards(content.learnedCards || [])
      setRevisionCards(content.revisionCards || [])
      setCurrentCard(content.currentCard || 0)
      setCardFlipped(false)
      setFlashcardHistoryId(activity.id)
      setFlashcardError('')
      setActivePage('Flashcards')
      break

    default:
      case 'Exam':
  if (examStarted || examLoading) {
    window.alert(
      'Please finish your current examination first.'
    )
    break
  }

  setNotes(content.notes || '')
  setExamSourceNotes(content.notes || '')
  setExam(content.exam || [])
  setExamAnswers(content.answers || {})
  setExamFlagged(content.flagged || [])
  setExamScore(content.score || 0)
  setExamQuestionCount(content.totalQuestions || 20)
  setExamDifficulty(content.difficulty || 'Mixed')
  setExamDuration(content.duration || 30)
  setExamCurrentQuestion(0)
  setExamDeadline(null)
  setExamTimeLeft(0)
  setExamStarted(false)
  setExamFinished(true)
  setExamError('')
  setActivePage('Exam Simulator')
  break
      break
  }
}


// Study performance statistics
const completedQuizzes = studyHistory.filter(
  activity =>
    activity.type === 'Quiz' &&
    activity.content.completed
)

const averageQuizScore = completedQuizzes.length
  ? Math.round(
      completedQuizzes.reduce(
        (total, activity) =>
          total + (activity.content.percentage || 0),
        0
      ) / completedQuizzes.length
    )
  : 0

const totalLearnedCards = studyHistory
  .filter(activity => activity.type === 'Flashcards')
  .reduce(
    (total, activity) =>
      total + (activity.content.learnedCards?.length || 0),
    0
  )

const totalSummaries = studyHistory.filter(
  activity => activity.type === 'Summary'
).length

const totalTutorSessions = studyHistory.filter(
  activity => activity.type === 'AI Tutor'
).length

const completedExams = studyHistory.filter(
  activity =>
    activity.type === 'Exam' &&
    activity.content.completed
)

const averageExamScore = completedExams.length
  ? Math.round(
      completedExams.reduce(
        (total, activity) =>
          total + (activity.content.percentage || 0),
        0
      ) / completedExams.length
    )
  : 0


// Generate and start an examination
const handleGenerateExam = async () => {
  if (!notes.trim() || examLoading || examStarted) return

  setExamLoading(true)
  setExamError('')
  setExam([])
  setExamAnswers({})
  setExamFlagged([])
  setExamCurrentQuestion(0)
  setExamFinished(false)
  setExamScore(0)
  setExamStarted(false)
  setExamDeadline(null)

  try {
    const response = await fetch(
      'http://localhost:5000/api/exam',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          notes,
          questionCount: examQuestionCount,
          difficulty: examDifficulty
        })
      }
    )

    const data = await response.json()

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || 'Unable to generate examination.'
      )
    }

    setExam(data.exam)
    setExamSourceNotes(notes)
    setExamTimeLeft(examDuration * 60)
    setExamDeadline(
      Date.now() + examDuration * 60 * 1000
    )
    setExamStarted(true)

  } catch (err) {
    setExamError(err.message)
  } finally {
    setExamLoading(false)
  }
}

// Select or change an examination answer
const handleExamAnswer = (answerIndex) => {
  if (
    !examStarted ||
    examFinished ||
    Date.now() >= examDeadline
  ) return

  setExamAnswers(previous => ({
    ...previous,
    [examCurrentQuestion]: answerIndex
  }))
}

// Navigate between examination questions
const handleExamNavigation = (index) => {
  if (index >= 0 && index < exam.length) {
    setExamCurrentQuestion(index)
  }
}

// Flag or unflag a question
const handleFlagQuestion = () => {
  if (!examStarted || examFinished) return

  setExamFlagged(previous =>
    previous.includes(examCurrentQuestion)
      ? previous.filter(
          index => index !== examCurrentQuestion
        )
      : [...previous, examCurrentQuestion]
  )
}

// Submit and grade examination
const handleSubmitExam = (automatic = false) => {
  if (!examStarted || examFinished) return

  if (!automatic && !window.confirm(
    'Are you sure you want to submit your examination?'
  )) {
    return
  }

  const correctAnswers = exam.reduce(
    (total, question, index) =>
      total + (
        examAnswers[index] === question.correctAnswer
          ? 1
          : 0
      ),
    0
  )

  const percentage = Math.round(
    correctAnswers / exam.length * 100
  )

  setExamScore(correctAnswers)
  setExamFinished(true)
  setExamStarted(false)
  setExamDeadline(null)

  saveStudyActivity(
    'Exam',
    examSourceNotes.trim().slice(0, 60),
    {
      notes: examSourceNotes,
      exam,
      answers: examAnswers,
      flagged: examFlagged,
      score: correctAnswers,
      totalQuestions: exam.length,
      percentage,
      difficulty: examDifficulty,
      duration: examDuration,
      completed: true,
      automaticSubmission: automatic
    }
  )
}

// Reset examination
const handleResetExam = () => {
  if (examStarted) return

  setExam([])
  setExamAnswers({})
  setExamFlagged([])
  setExamCurrentQuestion(0)
  setExamStarted(false)
  setExamFinished(false)
  setExamDeadline(null)
  setExamTimeLeft(0)
  setExamScore(0)
  setExamError('')
}

// Format examination countdown
const formatExamTime = (seconds) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60

  return `${String(minutes).padStart(2, '0')}:${String(
    remainingSeconds
  ).padStart(2, '0')}`
}



// Automatically submit when examination time expires
useEffect(() => {
  if (
    examStarted &&
    !examFinished &&
    examDeadline &&
    examTimeLeft === 0 &&
    Date.now() >= examDeadline
  ) {
    handleSubmitExam(true)
  }
}, [
  examTimeLeft,
  examStarted,
  examFinished,
  examDeadline
])
// Convert study time into minutes
const plannerTimeToMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

// Detect overlapping study sessions
const findStudyConflict = (
  newTask,
  existingTasks,
  excludeId = null
) => {
  const newStart = plannerTimeToMinutes(newTask.time)
  const newEnd = newStart + Number(newTask.duration)

  return existingTasks.find(task => {
    if (
      task.id === excludeId ||
      task.date !== newTask.date
    ) {
      return false
    }

    const existingStart = plannerTimeToMinutes(task.time)
    const existingEnd =
      existingStart + Number(task.duration)

    return (
      newStart < existingEnd &&
      newEnd > existingStart
    )
  })
}

// Reset study planner form
const resetPlannerForm = () => {
  setPlannerSubject('')
  setPlannerTopic('')
  setPlannerDate('')
  setPlannerExamDate('')
  setPlannerTime('')
  setPlannerDuration(60)
  setPlannerPriority('Medium')
  setPlannerEditingId(null)
  setPlannerError('')
}

// Add or update a study task
const handleSaveStudyTask = () => {
  setPlannerError('')

  if (
    !plannerSubject.trim() ||
    !plannerTopic.trim() ||
    !plannerDate ||
    !plannerTime
  ) {
    setPlannerError(
      'Please complete all required fields.'
    )
    return
  }

  if (
    !Number.isInteger(Number(plannerDuration)) ||
    Number(plannerDuration) < 5 ||
    Number(plannerDuration) > 720
  ) {
    setPlannerError(
      'Study duration must be between 5 and 720 minutes.'
    )
    return
  }

  if (plannerExamDate && plannerDate > plannerExamDate) {
    setPlannerError(
      'Study date cannot be after the examination date.'
    )
    return
  }

  const taskData = {
    subject: plannerSubject.trim(),
    topic: plannerTopic.trim(),
    date: plannerDate,
    examDate: plannerExamDate,
    time: plannerTime,
    duration: Number(plannerDuration),
    priority: plannerPriority
  }

  // Prevent study sessions from extending beyond midnight
const sessionEnd =
  plannerTimeToMinutes(taskData.time) + taskData.duration

if (sessionEnd > 1440) {
  setPlannerError(
    'Study sessions cannot extend beyond midnight.'
  )
  return
}

// Check for scheduling conflicts
const conflict = findStudyConflict(
  taskData,
  studyTasks,
  plannerEditingId
)

if (conflict) {
  setPlannerError(
    `Scheduling conflict with ${conflict.subject} - ${conflict.topic} at ${conflict.time} on ${conflict.date}.`
  )
  return
}

  if (plannerEditingId) {
    setStudyTasks(previous =>
      previous.map(task =>
        task.id === plannerEditingId
          ? { ...task, ...taskData }
          : task
      )
    )
  } else {
    setStudyTasks(previous => [
      ...previous,
      {
        id: crypto.randomUUID(),
        ...taskData,
        completed: false,
        createdAt: new Date().toISOString()
      }
    ])
  }

  resetPlannerForm()
}
// Edit an existing study task
const handleEditStudyTask = (task) => {
  setPlannerSubject(task.subject)
  setPlannerTopic(task.topic)
  setPlannerDate(task.date)
  setPlannerExamDate(task.examDate || '')
  setPlannerTime(task.time)
  setPlannerDuration(task.duration)
  setPlannerPriority(task.priority)
  setPlannerEditingId(task.id)
  setPlannerError('')
}

// Delete a study task
const handleDeleteStudyTask = (id) => {
  if (!window.confirm('Delete this study task?')) {
    return
  }

  setStudyTasks(previous =>
    previous.filter(task => task.id !== id)
  )

  if (plannerEditingId === id) {
    resetPlannerForm()
  }
}

// Mark a study task as completed or pending
const handleToggleStudyTask = (id) => {
  setStudyTasks(previous =>
    previous.map(task =>
      task.id === id
        ? {
            ...task,
            completed: !task.completed,
            completedAt: !task.completed
              ? new Date().toISOString()
              : null
          }
        : task
    )
  )
}

// Delete all completed study tasks
const handleClearCompletedTasks = () => {
  if (!window.confirm('Delete all completed study tasks?')) {
    return
  }

  if (
    studyTasks.some(
      task => task.id === plannerEditingId && task.completed
    )
  ) {
    resetPlannerForm()
  }

  setStudyTasks(previous =>
    previous.filter(task => !task.completed)
  )
}
// Study Planner statistics
const totalStudyTasks = studyTasks.length

const completedStudyTasks = studyTasks.filter(
  task => task.completed
).length

const pendingStudyTasks =
  totalStudyTasks - completedStudyTasks

const studyProgress = totalStudyTasks
  ? Math.round(
      (completedStudyTasks / totalStudyTasks) * 100
    )
  : 0

const totalStudyMinutes = studyTasks.reduce(
  (total, task) => total + Number(task.duration),
  0
)

const completedStudyMinutes = studyTasks
  .filter(task => task.completed)
  .reduce(
    (total, task) => total + Number(task.duration),
    0
  )

// Filter and sort study tasks
const filteredStudyTasks = studyTasks
  .filter(task => {
    if (plannerFilter === 'Completed') {
      return task.completed
    }

    if (plannerFilter === 'Pending') {
      return !task.completed
    }

    if (plannerFilter === 'High Priority') {
      return task.priority === 'High'
    }

    return true
  })
  .sort((a, b) =>
    `${a.date}T${a.time}`.localeCompare(
      `${b.date}T${b.time}`
    )
  )

  // Generate AI study plan
const handleGenerateStudyPlan = async () => {
  if (plannerLoading) return

  setAiPlannerError('')

  if (
    !aiPlannerSubjects.trim() ||
    !aiPlannerStartDate ||
    !aiPlannerExamDate ||
    !aiPlannerStartTime
  ) {
    setAiPlannerError('Please complete all required fields.')
    return
  }

  if (aiPlannerStartDate >= aiPlannerExamDate) {
    setAiPlannerError(
      'Examination date must be after the start date.'
    )
    return
  }

  if (
    !Number.isFinite(Number(aiPlannerDailyHours)) ||
    Number(aiPlannerDailyHours) < 0.5 ||
    Number(aiPlannerDailyHours) > 12
  ) {
    setAiPlannerError(
      'Daily study hours must be between 0.5 and 12.'
    )
    return
  }

  setPlannerLoading(true)
  setAiGeneratedPlan([])

  try {
    const response = await fetch(
      'http://localhost:5000/api/study-plan',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          subjects: aiPlannerSubjects.trim(),
          startDate: aiPlannerStartDate,
          examDate: aiPlannerExamDate,
          dailyHours: Number(aiPlannerDailyHours),
          startTime: aiPlannerStartTime,
          notes: aiPlannerUseNotes ? notes : ''
        })
      }
    )

    const data = await response.json()

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || 'Unable to generate study plan.'
      )
    }

    if (!Array.isArray(data.plan) || !data.plan.length) {
      throw new Error('No study tasks were generated.')
    }

    setAiGeneratedPlan(data.plan)

  } catch (error) {
    setAiPlannerError(error.message)
  } finally {
    setPlannerLoading(false)
  }
}

// Accept and save AI-generated study plan
const handleAcceptStudyPlan = () => {
  if (!aiGeneratedPlan.length || plannerLoading) return
 setAiPlannerError('')

// Check generated tasks against existing study tasks
for (const task of aiGeneratedPlan) {
  const conflict = findStudyConflict(
    task,
    studyTasks
  )

  if (conflict) {
    setAiPlannerError(
      `Scheduling conflict: ${task.subject} - ${task.topic} overlaps with ${conflict.subject} - ${conflict.topic} at ${conflict.time} on ${conflict.date}. Please adjust your existing schedule or generate another study plan.`
    )

    return
  }
}
   
  if (!window.confirm(
    `Add ${aiGeneratedPlan.length} tasks to your study schedule?`
  )) return

  const newTasks = aiGeneratedPlan.map(task => ({
    ...task,
    id: crypto.randomUUID(),
    completed: false,
    createdAt: new Date().toISOString()
  }))

  setStudyTasks(previous => [
    ...previous,
    ...newTasks
  ])

  setAiGeneratedPlan([])
  setAiPlannerError('')
  setPlannerFilter('All')

  window.alert(
    `${newTasks.length} study tasks added successfully!`
  )
}

// Discard AI-generated study plan
const handleDiscardStudyPlan = () => {
  if (plannerLoading) return

  setAiGeneratedPlan([])
  setAiPlannerError('')
}

// Reset AI Study Planner form
const handleResetAiPlanner = () => {
  if (plannerLoading) return

  setAiPlannerSubjects('')
  setAiPlannerStartDate('')
  setAiPlannerExamDate('')
  setAiPlannerDailyHours(2)
  setAiPlannerStartTime('09:00')
  setAiPlannerUseNotes(false)
  setAiGeneratedPlan([])
  setAiPlannerError('')
}

// Recover flashcard history when studying resumes
const ensureFlashcardHistory = () => {
  if (flashcardHistoryId || flashcards.length === 0) {
    return
  }

  const activityId = saveStudyActivity(
    'Flashcards',
    notes.trim().slice(0, 60) || 'Flashcard Session',
    {
      notes,
      flashcards,
      learnedCards,
      revisionCards,
      currentCard
    }
  )

  setFlashcardHistoryId(activityId)
}

  // Copy generated summary
  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
    } catch {
      setError('Unable to copy the summary.')
    }
  }

  return (
    <div className="app">

      <header>
        <h1>AI Study Assistant</h1>
        <p>Study smarter, learn faster.</p>

        <div className="server-status">
          <span
            className={`status-dot ${
              serverStatus === 'Online'
                ? 'online'
                : 'offline'
            }`}
          ></span>

          Server: {serverStatus}
        </div>
      </header>

      <main>
        {activePage === 'Home' ? (
          <>
            <h2>Welcome to your AI Study Assistant</h2>

            <p>
              Upload your lecture materials, generate quizzes,
              summarize notes and understand difficult concepts.
            </p>

            <div className="features">
              {features.map((feature) => (
                <button
                  key={feature}
                  onClick={() => setActivePage(feature)}
                >
                  {feature}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="study-section">

            <button
              className="back-button"
              onClick={() => setActivePage('Home')}
            >
              Back to Dashboard
            </button>

            <h2>{activePage}</h2>

            {activePage === 'Upload Materials' ? (
              <div className="upload-area">

                <h3>Upload your lecture materials</h3>

                
<input
  type="file"
  accept=".pdf,.docx,.txt"
  disabled={uploading}
  onChange={(e) => {
    setSelectedFile(e.target.files[0] || null)
    setUploadMessage('')
  }}
/>

<button
  className="action-button"
  onClick={handleUpload}
  disabled={
    !selectedFile ||
    uploading ||
    serverStatus !== 'Online'
  }
>
  {uploading ? 'Processing File...' : 'Upload and Extract'}
</button>

{uploadMessage && (
  <p className="upload-message" role="status">
    {uploadMessage}
  </p>
)}


                <p>Or paste your lecture notes below.</p>

                <textarea
                  placeholder="Paste your lecture notes here..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                <button
                  className="action-button"
                  disabled={!notes.trim()}
                  onClick={() => setActivePage('Summarize Notes')}
                >
                  Continue
                </button>

              </div>

            ) : activePage === 'Summarize Notes' ? (

              <div className="upload-area">

                <h3>AI Lecture Summarizer</h3>

                <p>
                  Paste your lecture notes and let AI simplify
                  them into clear and understandable study material.
                </p>

                <textarea
                  placeholder="Enter your lecture notes here..."
                  value={notes}
                  maxLength={30000}
                  disabled={loading}
                  onChange={(e) => setNotes(e.target.value)}
                />

                <p className="character-count">
                  {notes.length} / 30000 characters
                </p>

                <button
                  className="action-button"
                  onClick={handleSummarize}
                  disabled={
                    loading ||
                    !notes.trim() ||
                    serverStatus !== 'Online'
                  }
                >
                  {loading
                    ? 'Generating Summary...'
                    : 'Generate Summary'}
                </button>

                {error && (
                  <div className="error-message" role="alert">
                    {error}
                  </div>
                )}

                {loading && (
                  <p className="loading-message" role="status">
                    AI is analyzing your lecture notes.
                    Please wait...
                  </p>
                )}

                {summary && (
                  <div className="summary-result">

                    <div className="summary-header">
                      <h3>Generated Summary</h3>

                      <button
                        className="copy-button"
                        onClick={copySummary}
                      >
                        {copied ? 'Copied!' : 'Copy Summary'}
                      </button>
                    </div>

                   <div className="summary-content markdown-content">
                     <ReactMarkdown remarkPlugins={[remarkGfm]}>
  {summary}
</ReactMarkdown>
                    </div>

                  </div>
                )}

              </div>

) : activePage === 'Generate Quiz' ? (
  <div className="upload-area">

    <h3>AI Quiz Generator</h3>

    <p>
      Turn your lecture materials into interactive quizzes.
    </p>

    <textarea
      placeholder="Paste your study materials here..."
      value={notes}
      maxLength={30000}
      disabled={quizLoading}
      onChange={(e) => setNotes(e.target.value)}
    />

    <div className="quiz-settings">
      <label>Number of questions:</label>

      <select
        value={questionCount}
        disabled={quizLoading}
        onChange={(e) =>
          setQuestionCount(Number(e.target.value))
        }
      >
        <option value={5}>5 Questions</option>
        <option value={10}>10 Questions</option>
        <option value={15}>15 Questions</option>
        <option value={20}>20 Questions</option>
        <option value={25}>25 Questions</option>
        <option value={30}>30 Questions</option>
      </select>
    </div>

    <button
      className="action-button"
      onClick={handleGenerateQuiz}
      disabled={
        quizLoading ||
        !notes.trim() ||
        serverStatus !== 'Online'
      }
    >
      {quizLoading
        ? 'Generating Quiz...'
        : 'Generate Quiz'}
    </button>

    {quizError && (
      <div className="error-message">
        {quizError}
      </div>
    )}

    {quizLoading && (
      <p className="loading-message">
        AI is preparing your questions. Please wait...
      </p>
    )}

    {quiz.length > 0 && !quizFinished && (
      <div className="quiz-container">

        <div className="quiz-header">
          <h3>
            Question {currentQuestion + 1} of {quiz.length}
          </h3>

          <span>Score: {score}</span>
        </div>

        <div className="quiz-progress">
          <div
            className="quiz-progress-fill"
            style={{
              width: `${((currentQuestion + 1) / quiz.length) * 100}%`
            }}
          />
        </div>

        <h3 className="quiz-question">
          {quiz[currentQuestion].question}
        </h3>

        <div className="quiz-options">
          {quiz[currentQuestion].options.map(
            (option, index) => (
              <button
                key={index}
                disabled={selectedAnswer !== null}
                className={`quiz-option ${
                  selectedAnswer !== null &&
                  index === quiz[currentQuestion].correctAnswer
                    ? 'correct'
                    : selectedAnswer === index
                      ? 'incorrect'
                      : ''
                }`}
                onClick={() => handleAnswer(index)}
              >
                {String.fromCharCode(65 + index)}. {option}
              </button>
            )
          )}
        </div>

        {selectedAnswer !== null && (
          <div className="answer-feedback">

            <h3
              className={
                selectedAnswer === quiz[currentQuestion].correctAnswer
                  ? 'correct-text'
                  : 'incorrect-text'
              }
            >
              {selectedAnswer === quiz[currentQuestion].correctAnswer
                ? 'Correct Answer!'
                : 'Incorrect Answer'}
            </h3>

            <p>
              {quiz[currentQuestion].explanation}
            </p>

            <button
              className="action-button"
              onClick={handleNextQuestion}
            >
              {currentQuestion + 1 === quiz.length
                ? 'View Results'
                : 'Next Question'}
            </button>

          </div>
        )}

      </div>
    )}

    {quizFinished && (
      <div className="quiz-results">

        <h2>Quiz Completed!</h2>

        <div className="final-score">
          {Math.round((score / quiz.length) * 100)}%
        </div>

        <p>Total Questions: {quiz.length}</p>

        <p className="correct-text">
          Correct Answers: {score}
        </p>

        <p className="incorrect-text">
          Incorrect Answers: {quiz.length - score}
        </p>

        <button
          className="action-button"
          onClick={handleRestartQuiz}
        >
          Restart Quiz
        </button>

      </div>
    )}

  </div>

) : activePage === 'AI Tutor' ? (
  <div className="upload-area">

    <h3>AI Study Tutor</h3>

    <p>
      Your personal AI-powered learning assistant.
    </p>

    <div className="tutor-settings">

      <label>Learning Level:</label>

      <select
        value={tutorLevel}
        disabled={tutorLoading}
        onChange={(e) => setTutorLevel(e.target.value)}
      >
        <option value="Beginner">Beginner</option>
        <option value="Intermediate">Intermediate</option>
        <option value="Advanced">Advanced</option>
      </select>

      <button
        className="clear-chat-button"
        onClick={handleClearChat}
        disabled={tutorLoading}
      >
        Clear Chat
      </button>

    </div>

    <label className="study-notes-option">
      <input
        type="checkbox"
        checked={useStudyNotes}
        disabled={tutorLoading}
        onChange={(e) => setUseStudyNotes(e.target.checked)}
      />
      Use my lecture notes as reference
    </label>

    <div className="chat-container">

      {tutorMessages.length === 0 && (
        <div className="chat-welcome">

          <h2>How can I help you today?</h2>

          <p>
            Ask me anything about your studies.
          </p>

          <div className="suggested-questions">

            {[
              'Explain a difficult concept',
              'Give me a practical example',
              'Explain my lecture notes',
              'Help me prepare for an exam'
            ].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => setTutorQuestion(suggestion)}
              >
                {suggestion}
              </button>
            ))}

          </div>

        </div>
      )}

      {tutorMessages.map((message, index) => (
  <div
    key={index}
    className={`chat-message ${message.role}`}
  >
    <div className="message-author">
      {message.role === 'user' ? 'You' : 'AI Tutor'}
    </div>

    <div className="message-content">
      {message.role === 'assistant' ? (
        <div className="markdown-content">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.content}
          </ReactMarkdown>
        </div>
      ) : (
        message.content
      )}
    </div>
  </div>
))}

      {tutorLoading && (
        <div className="chat-message assistant">
          <div className="message-author">
            AI Tutor
          </div>
          <p className="loading-message">
            Thinking...
          </p>
        </div>
      )}

    </div>

    {tutorError && (
      <div className="error-message">
        {tutorError}
      </div>
    )}

    <div className="chat-input-area">

      <textarea
        placeholder="Ask your AI Tutor a question..."
        value={tutorQuestion}
        maxLength={5000}
        disabled={tutorLoading}
        onChange={(e) => setTutorQuestion(e.target.value)}
        onKeyDown={(e) => {
          if (
            e.key === 'Enter' &&
            !e.shiftKey &&
            !e.nativeEvent.isComposing
          ) {
            e.preventDefault()

            if (serverStatus === 'Online') {
              handleTutorQuestion()
            }
          }
        }}
      />

      <button
        className="action-button"
        onClick={handleTutorQuestion}
        disabled={
          tutorLoading ||
          !tutorQuestion.trim() ||
          serverStatus !== 'Online'
        }
      >
        {tutorLoading ? 'Thinking...' : 'Send Message'}
      </button>

    </div>

  </div>

) : activePage === 'Flashcards' ? (
  <div className="upload-area">

    <h3>AI Flashcard Generator</h3>

    <p>
      Turn your lecture materials into interactive
      flashcards and improve your memory.
    </p>

    <textarea
      placeholder="Paste your study materials here..."
      value={notes}
      maxLength={30000}
      disabled={flashcardLoading}
      onChange={(e) => setNotes(e.target.value)}
    />

    <div className="quiz-settings">

      <label>Number of flashcards:</label>

      <select
        value={cardCount}
        disabled={flashcardLoading}
        onChange={(e) =>
          setCardCount(Number(e.target.value))
        }
      >
        <option value={5}>5 Flashcards</option>
        <option value={10}>10 Flashcards</option>
        <option value={15}>15 Flashcards</option>
        <option value={20}>20 Flashcards</option>
        <option value={25}>25 Flashcards</option>
        <option value={30}>30 Flashcards</option>
      </select>

    </div>

    <button
      className="action-button"
      onClick={handleGenerateFlashcards}
      disabled={
        flashcardLoading ||
        !notes.trim() ||
        serverStatus !== 'Online'
      }
    >
      {flashcardLoading
        ? 'Generating Flashcards...'
        : 'Generate Flashcards'}
    </button>

    {flashcardError && (
      <div className="error-message">
        {flashcardError}
      </div>
    )}

    {flashcardLoading && (
      <p className="loading-message">
        AI is preparing your flashcards. Please wait...
      </p>
    )}

    {flashcards.length > 0 && (
      <div className="flashcard-workspace">

        <div className="flashcard-statistics">

          <div className="flashcard-stat">
            <h2>{flashcards.length}</h2>
            <p>Total Cards</p>
          </div>

          <div className="flashcard-stat correct-text">
            <h2>{learnedCards.length}</h2>
            <p>Learned</p>
          </div>

          <div className="flashcard-stat revision-text">
            <h2>{revisionCards.length}</h2>
            <p>Needs Revision</p>
          </div>

          <div className="flashcard-stat">
            <h2>
              {flashcards.length -
                learnedCards.length -
                revisionCards.length}
            </h2>
            <p>Remaining</p>
          </div>

        </div>

        <p>
          Learning Progress: {
            Math.round(
              learnedCards.length /
              flashcards.length * 100
            )
          }%
        </p>

        <div className="quiz-progress">
          <div
            className="flashcard-progress-fill"
            style={{
              width: `${learnedCards.length / flashcards.length * 100}%`
            }}
          />
        </div>

        <div className="flashcard-counter">
          Card {currentCard + 1} of {flashcards.length}
        </div>

        <button
          className={`flashcard ${
            cardFlipped ? 'flipped' : ''
          }`}
          onClick={handleFlipCard}
        >

          <span className="flashcard-label">
            {cardFlipped ? 'ANSWER' : 'QUESTION'}
          </span>

          <span className="flashcard-content">
            {cardFlipped
              ? flashcards[currentCard].answer
              : flashcards[currentCard].question}
          </span>

          <span className="flashcard-hint">
            Click to flip
          </span>

        </button>

        <div className="flashcard-status">

          {learnedCards.includes(
            flashcards[currentCard].id
          ) ? (
            <p className="correct-text">
              Marked as Learned
            </p>
          ) : revisionCards.includes(
            flashcards[currentCard].id
          ) ? (
            <p className="revision-text">
              Marked for Revision
            </p>
          ) : (
            <p>Not reviewed yet</p>
          )}

        </div>

        <div className="flashcard-navigation">

          <button
            onClick={handlePreviousCard}
            disabled={currentCard === 0}
          >
            Previous
          </button>

          <button
            onClick={handleNextCard}
            disabled={
              currentCard === flashcards.length - 1
            }
          >
            Next
          </button>

        </div>

        <div className="flashcard-actions">

          <button
            className="revision-button"
            onClick={handleRevisionCard}
          >
            Needs Revision
          </button>

          <button
            className="learned-button"
            onClick={handleLearnedCard}
          >
            Mark as Learned
          </button>

        </div>

        <div className="flashcard-navigation">

          <button onClick={handleShuffleCards}>
            Shuffle Cards
          </button>

          <button onClick={handleRestartCards}>
            Restart Session
          </button>

        </div>

        {learnedCards.length === flashcards.length && (
          <div className="flashcard-completed">
            <h2>Congratulations!</h2>
            <p>You have mastered all your flashcards.</p>
          </div>
        )}

      </div>
    )}

  </div>

) : activePage === 'Study History' ? (
  <div className="upload-area">

    <h3>Your Study History</h3>

    <p>
      Review your previous study sessions and track
      your academic progress.
    </p>

    {historyError && (
      <div className="error-message">
        {historyError}
      </div>
    )}

    <div className="history-statistics">

      <div className="history-stat">
        <h2>{studyHistory.length}</h2>
        <p>Total Study Sessions</p>
      </div>

      <div className="history-stat">
        <h2>{totalSummaries}</h2>
        <p>Lecture Summaries</p>
      </div>

      <div className="history-stat">
        <h2>{completedQuizzes.length}</h2>
        <p>Completed Quizzes</p>
      </div>

      <div className="history-stat">
        <h2>
          {completedQuizzes.length
            ? `${averageQuizScore}%`
            : 'N/A'}
        </h2>
        <p>Average Quiz Score</p>
      </div>

      <div className="history-stat">
        <h2>{totalLearnedCards}</h2>
        <p>Flashcards Learned</p>
      </div>

      <div className="history-stat">
        <h2>{totalTutorSessions}</h2>
        <p>Tutor Conversations</p>
      </div>
      <div className="history-stat">
  <h2>{completedExams.length}</h2>
  <p>Completed Examinations</p>
</div>

<div className="history-stat">
  <h2>
    {completedExams.length
      ? `${averageExamScore}%`
      : 'N/A'}
  </h2>
  <p>Average Exam Score</p>
</div>

    </div>

    <div className="history-controls">

      <input
        type="search"
        placeholder="Search study history..."
        value={historySearch}
        onChange={(e) =>
          setHistorySearch(e.target.value)
        }
      />

      <select
        value={historyFilter}
        onChange={(e) =>
          setHistoryFilter(e.target.value)
        }
      >
        <option value="All">All Activities</option>
<option value="Summary">Summaries</option>
<option value="Quiz">Quizzes</option>
<option value="AI Tutor">AI Tutor</option>
<option value="Flashcards">Flashcards</option>
<option value="Exam">Examinations</option>
</select>

      <button
        className="clear-chat-button"
        onClick={handleClearHistory}
        disabled={studyHistory.length === 0}
      >
        Clear History
      </button>

    </div>

<div className="history-stat">
  <h2>{completedExams.length}</h2>
  <p>Completed Examinations</p>
</div>

<div className="history-stat">
  <h2>
    {completedExams.length
      ? `${averageExamScore}%`
      : 'N/A'}
  </h2>
  <p>Average Exam Score</p>
</div>

    <h3>Recent Study Activities</h3>

    {filteredHistory.length === 0 ? (
      <div className="history-empty">
        <h3>No study activities found</h3>
        <p>
          Generate summaries, quizzes, flashcards
          or chat with your AI Tutor to get started.
        </p>
      </div>
    ) : (
      <div className="history-list">

        {filteredHistory.map(activity => (
          <div
            className="history-item"
            key={activity.id}
          >

            <div className="history-details">

              <span className="history-type">
                {activity.type}
              </span>

              <h3>{activity.title}</h3>

              <p>
                {new Date(
                  activity.date
                ).toLocaleString()}
              </p>

              {activity.type === 'Quiz' && (
                <p>
                  {activity.content.completed
                    ? `Score: ${activity.content.percentage}%`
                    : 'Quiz not completed'}
                </p>
              )}
{activity.type === 'Exam' && (
  <div>
    <p>
      Score: {activity.content.percentage}%
    </p>

    <p>
      Difficulty: {activity.content.difficulty}
    </p>

    <p>
      Correct Answers: {activity.content.score}
      /{activity.content.totalQuestions}
    </p>

    <p>
      Duration: {activity.content.duration} minutes
    </p>

    <p>
      Submission: {
        activity.content.automaticSubmission
          ? 'Automatic'
          : 'Manual'
      }
    </p>
  </div>
)}
              {activity.type === 'Flashcards' && (
                <p>
                  {activity.content.learnedCards?.length || 0}
                  {' / '}
                  {activity.content.flashcards?.length || 0}
                  {' cards learned'}
                </p>
              )}

              {activity.type === 'AI Tutor' && (
                <p>
                  {activity.content.messages?.length || 0}
                  {' messages'}
                </p>
              )}

            </div>

            <div className="history-actions">

              <button
                className="history-open-button"
                onClick={() =>
                  handleOpenHistory(activity)
                }
              >
                Open
              </button>

              <button
                className="history-delete-button"
                onClick={() =>
                  handleDeleteHistory(activity.id)
                }
              >
                Delete
              </button>

            </div>

          </div>
        ))}

      </div>
    )}

  </div>

) : activePage === 'Exam Simulator' ? (
  <div className="upload-area">

    <h3>AI Exam Simulator</h3>

    <p>
      Prepare for your examinations under realistic
      timed examination conditions.
    </p>

    {!examStarted && !examFinished && (
      <div className="exam-setup">

        <textarea
          placeholder="Paste your examination study materials..."
          value={notes}
          maxLength={30000}
          disabled={examLoading}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="exam-settings">

          <div className="exam-setting">
            <label>Number of Questions</label>

            <select
              value={examQuestionCount}
              disabled={examLoading}
              onChange={(e) =>
                setExamQuestionCount(Number(e.target.value))
              }
            >
              {[10, 20, 30, 40, 50].map(count => (
                <option key={count} value={count}>
                  {count} Questions
                </option>
              ))}
            </select>
          </div>

          <div className="exam-setting">
            <label>Difficulty Level</label>

            <select
              value={examDifficulty}
              disabled={examLoading}
              onChange={(e) =>
                setExamDifficulty(e.target.value)
              }
            >
              {['Easy', 'Medium', 'Hard', 'Mixed'].map(level => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>

          <div className="exam-setting">
            <label>Examination Duration</label>

            <select
              value={examDuration}
              disabled={examLoading}
              onChange={(e) =>
                setExamDuration(Number(e.target.value))
              }
            >
              {[1, 10, 15, 20, 30, 45, 60, 90, 120].map(time => (
                <option key={time} value={time}>
                  {time} {time === 1 ? 'Minute' : 'Minutes'}
                </option>
              ))}
            </select>
          </div>

        </div>

        <button
          className="action-button"
          onClick={handleGenerateExam}
          disabled={
            examLoading ||
            !notes.trim() ||
            serverStatus !== 'Online'
          }
        >
          {examLoading
            ? 'Preparing Examination...'
            : 'Start Examination'}
        </button>

      </div>
    )}

    {examError && (
      <div className="error-message">
        {examError}
      </div>
    )}

    {examLoading && (
      <p className="loading-message">
        AI is preparing your examination questions.
        Please wait...
      </p>
    )}

    {examStarted && exam.length > 0 && (
      <div className="exam-workspace">

        <div className="exam-header">

          <div>
            <h3>Examination in Progress</h3>
            <p>Difficulty: {examDifficulty}</p>
          </div>

          <div className={`exam-timer ${
            examTimeLeft <= 60 ? 'timer-warning' : ''
          }`}>
            <span>Time Remaining</span>
            <h2>{formatExamTime(examTimeLeft)}</h2>
          </div>

        </div>

        <div className="exam-statistics">

          <span>
            Answered: {Object.keys(examAnswers).length}
            /{exam.length}
          </span>

          <span>
            Unanswered: {
              exam.length - Object.keys(examAnswers).length
            }
          </span>

          <span>
            Flagged: {examFlagged.length}
          </span>

        </div>

        <div className="exam-question-grid">

          {exam.map((question, index) => (
            <button
              key={index}
              className={`exam-number ${
                examCurrentQuestion === index
                  ? 'current'
                  : ''
              } ${
                examAnswers[index] !== undefined
                  ? 'answered'
                  : ''
              } ${
                examFlagged.includes(index)
                  ? 'flagged'
                  : ''
              }`}
              onClick={() =>
                handleExamNavigation(index)
              }
            >
              {index + 1}
            </button>
          ))}

        </div>

        <div className="exam-legend">
          <span>Green: Answered</span>
          <span>Orange: Flagged</span>
          <span>Purple outline: Current</span>
        </div>

        <div className="exam-question-panel">

          <h3>
            Question {examCurrentQuestion + 1}
            {' of '}{exam.length}
          </h3>

          <h3 className="quiz-question">
            {exam[examCurrentQuestion].question}
          </h3>

          <div className="quiz-options">

            {exam[examCurrentQuestion].options.map(
              (option, index) => (
                <button
                  key={index}
                  className={`quiz-option ${
                    examAnswers[examCurrentQuestion] === index
                      ? 'exam-selected'
                      : ''
                  }`}
                  onClick={() =>
                    handleExamAnswer(index)
                  }
                >
                  {String.fromCharCode(65 + index)}. {option}
                </button>
              )
            )}

          </div>

          <button
            className="exam-flag-button"
            onClick={handleFlagQuestion}
          >
            {examFlagged.includes(examCurrentQuestion)
              ? 'Remove Flag'
              : 'Flag for Review'}
          </button>

          <div className="flashcard-navigation">

            <button
              disabled={examCurrentQuestion === 0}
              onClick={() =>
                handleExamNavigation(examCurrentQuestion - 1)
              }
            >
              Previous Question
            </button>

            <button
              disabled={
                examCurrentQuestion === exam.length - 1
              }
              onClick={() =>
                handleExamNavigation(examCurrentQuestion + 1)
              }
            >
              Next Question
            </button>

          </div>

        </div>

        <button
          className="exam-submit-button"
          onClick={() => handleSubmitExam(false)}
        >
          Submit Examination
        </button>

      </div>
    )}

    {examFinished && exam.length > 0 && (
      <div className="exam-results">

        <h2>Examination Completed!</h2>

        <div className="final-score">
          {Math.round(examScore / exam.length * 100)}%
        </div>

        <div className="history-statistics">

          <div className="history-stat">
            <h2>{exam.length}</h2>
            <p>Total Questions</p>
          </div>

          <div className="history-stat">
            <h2>{examScore}</h2>
            <p>Correct Answers</p>
          </div>

          <div className="history-stat">
            <h2>
              {Object.keys(examAnswers).length - examScore}
            </h2>
            <p>Incorrect Answers</p>
          </div>

          <div className="history-stat">
            <h2>
              {exam.length - Object.keys(examAnswers).length}
            </h2>
            <p>Unanswered</p>
          </div>

        </div>

        <h3>Examination Corrections</h3>

        {exam.map((question, index) => (
          <div
            key={index}
            className="exam-correction"
          >

            <h3>
              {index + 1}. {question.question}
            </h3>

            <p className={
              examAnswers[index] === question.correctAnswer
                ? 'correct-text'
                : 'incorrect-text'
            }>
              Your Answer: {
                examAnswers[index] === undefined
                  ? 'Not answered'
                  : question.options[examAnswers[index]]
              }
            </p>

            <p className="correct-text">
              Correct Answer: {
                question.options[question.correctAnswer]
              }
            </p>

            <p>
              Explanation: {question.explanation}
            </p>

          </div>
        ))}

        <button
          className="action-button"
          onClick={handleResetExam}
        >
          Start New Examination
        </button>

      </div>
    )}

  </div>
) : activePage === 'Study Planner' ? (
  <div className="planner-workspace">

   <div className="planner-header">
  <p>Organize your study schedule and track your progress.</p>
</div>

    <div className="planner-stats">

      <div className="planner-stat">
        <h2>{totalStudyTasks}</h2>
        <p>Total Tasks</p>
      </div>

      <div className="planner-stat">
        <h2>{completedStudyTasks}</h2>
        <p>Completed Tasks</p>
      </div>

      <div className="planner-stat">
        <h2>{pendingStudyTasks}</h2>
        <p>Pending Tasks</p>
      </div>

      <div className="planner-stat">
        <h2>{(totalStudyMinutes / 60).toFixed(1)}h</h2>
        <p>Planned Study</p>
      </div>

      <div className="planner-stat">
        <h2>{(completedStudyMinutes / 60).toFixed(1)}h</h2>
        <p>Completed Study</p>
      </div>

      <div className="planner-stat">
        <h2>{studyProgress}%</h2>
        <p>Study Progress</p>
      </div>

    </div>

    <div className="planner-progress">
      <div className="planner-progress-header">
        <h3>Overall Study Progress</h3>
        <span>{studyProgress}%</span>
      </div>

      <div className="planner-progress-track">
        <div
          className="planner-progress-fill"
          style={{ width: `${studyProgress}%` }}
        />
      </div>
    </div>

   <div className="planner-form">

  <h3>
    {plannerEditingId ? 'Edit Study Task' : 'Add Study Task'}
  </h3>

  <div className="planner-form-grid">

    <div className="planner-field">
      <label>Subject *</label>
      <input
        type="text"
        placeholder="e.g. Database Systems"
        value={plannerSubject}
        onChange={e => setPlannerSubject(e.target.value)}
      />
    </div>

    <div className="planner-field">
      <label>Topic *</label>
      <input
        type="text"
        placeholder="e.g. SQL and ER Diagrams"
        value={plannerTopic}
        onChange={e => setPlannerTopic(e.target.value)}
      />
    </div>

    <div className="planner-field">
      <label>Study Date *</label>
      <input
        type="date"
        value={plannerDate}
        onChange={e => setPlannerDate(e.target.value)}
      />
    </div>

    <div className="planner-field">
      <label>Examination Date (Optional)</label>
      <input
        type="date"
        value={plannerExamDate}
        onChange={e => setPlannerExamDate(e.target.value)}
      />
    </div>

    <div className="planner-field">
      <label>Starting Time *</label>
      <input
        type="time"
        value={plannerTime}
        onChange={e => setPlannerTime(e.target.value)}
      />
    </div>

    <div className="planner-field">
      <label>Study Duration (Minutes)</label>
      <input
        type="number"
        min="5"
        max="720"
        value={plannerDuration}
        onChange={e => setPlannerDuration(e.target.value)}
      />
    </div>

    <div className="planner-field">
      <label>Priority</label>
      <select
        value={plannerPriority}
        onChange={e => setPlannerPriority(e.target.value)}
      >
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>
    </div>

  </div>

  {plannerError && (
    <p className="planner-error">{plannerError}</p>
  )}

  <div className="planner-form-actions">

    <button
      type="button"
      className="planner-save-btn"
      onClick={handleSaveStudyTask}
    >
      {plannerEditingId ? 'Update Task' : '+ Add Study Task'}
    </button>

    <button
      type="button"
      className="planner-cancel-btn"
      onClick={resetPlannerForm}
    >
      {plannerEditingId ? 'Cancel Editing' : 'Clear Form'}
    </button>

  </div>

</div>

    <div className="planner-schedule">

  <div className="planner-schedule-header">
    <h3>My Study Schedule</h3>

    <div className="planner-controls">
      <select
        value={plannerFilter}
        onChange={e => setPlannerFilter(e.target.value)}
      >
        <option value="All">All Tasks</option>
        <option value="Completed">Completed</option>
        <option value="Pending">Pending</option>
        <option value="High Priority">High Priority</option>
      </select>

      <button
        type="button"
        className="planner-delete-btn"
        onClick={handleClearCompletedTasks}
        disabled={completedStudyTasks === 0}
      >
        Clear Completed
      </button>
    </div>
  </div>

  {filteredStudyTasks.length === 0 ? (
    <div className="planner-empty">
      <h3>No study tasks found</h3>
      <p>Add a study task or change your filter.</p>
    </div>
  ) : (
    <div className="planner-task-list">

      {filteredStudyTasks.map(task => (
        <div
          key={task.id}
          className={`planner-task ${
            task.completed ? 'planner-task-completed' : ''
          }`}
        >

          <div className="planner-task-header">
            <h3>{task.subject}</h3>

            <span
              className={`planner-priority ${task.priority.toLowerCase()}`}
            >
              {task.priority} Priority
            </span>
          </div>

          <p className="planner-task-topic">
            {task.topic}
          </p>

          <div className="planner-task-details">
            <p>Study Date: {task.date}</p>
            <p>Starting Time: {task.time}</p>
            <p>Duration: {task.duration} minutes</p>

            {task.examDate && (
              <p>Examination Date: {task.examDate}</p>
            )}

            <p>
              Status: {task.completed ? 'Completed' : 'Pending'}
            </p>
          </div>

          <div className="planner-task-actions">

            <button
              type="button"
              className="planner-complete-btn"
              onClick={() => handleToggleStudyTask(task.id)}
            >
              {task.completed ? 'Mark as Pending' : 'Mark as Completed'}
            </button>

            <button
              type="button"
              className="planner-edit-btn"
              onClick={() => handleEditStudyTask(task)}
            >
              Edit
            </button>

            <button
              type="button"
              className="planner-delete-btn"
              onClick={() => handleDeleteStudyTask(task.id)}
            >
              Delete
            </button>

          </div>

        </div>
      ))}

    </div>
  )}

</div>

    {/* AI Study Plan Generator */}
<div className="planner-ai">

  <div className="planner-ai-header">
    <h3>✨ AI Study Plan Generator</h3>
    <p>
      Generate a personalized study schedule based on
      your subjects, examination date and available time.
    </p>
  </div>

  <div className="planner-ai-form">

    <div className="planner-field">
      <label>Subjects and Topics *</label>

      <textarea
        placeholder="e.g. Database Systems - SQL, ER Diagrams, Python - Functions and Loops"
        value={aiPlannerSubjects}
        onChange={(e) =>
          setAiPlannerSubjects(e.target.value)
        }
        maxLength={5000}
        rows={5}
        disabled={plannerLoading}
      />
    </div>

    <div className="planner-form-grid">

      <div className="planner-field">
        <label>Start Date *</label>
        <input
          type="date"
          value={aiPlannerStartDate}
          onChange={(e) =>
            setAiPlannerStartDate(e.target.value)
          }
          disabled={plannerLoading}
        />
      </div>

      <div className="planner-field">
        <label>Examination Date *</label>
        <input
          type="date"
          value={aiPlannerExamDate}
          onChange={(e) =>
            setAiPlannerExamDate(e.target.value)
          }
          disabled={plannerLoading}
        />
      </div>

      <div className="planner-field">
        <label>Daily Study Hours *</label>
        <input
          type="number"
          min="0.5"
          max="12"
          step="0.5"
          value={aiPlannerDailyHours}
          onChange={(e) =>
            setAiPlannerDailyHours(e.target.value)
          }
          disabled={plannerLoading}
        />
      </div>

      <div className="planner-field">
        <label>Preferred Starting Time *</label>
        <input
          type="time"
          value={aiPlannerStartTime}
          onChange={(e) =>
            setAiPlannerStartTime(e.target.value)
          }
          disabled={plannerLoading}
        />
      </div>

    </div>

    <label className="planner-ai-checkbox">
      <input
        type="checkbox"
        checked={aiPlannerUseNotes}
        onChange={(e) =>
          setAiPlannerUseNotes(e.target.checked)
        }
        disabled={plannerLoading}
      />
      Include uploaded study materials
    </label>

    {aiPlannerUseNotes && (
      <p className="planner-ai-note">
        {notes.trim()
          ? `${notes.length.toLocaleString()} characters of study materials available.`
          : 'No study materials available. Upload materials first.'}
      </p>
    )}

    {aiPlannerError && (
      <p className="planner-error">
        {aiPlannerError}
      </p>
    )}

    <div className="planner-form-actions">

      <button
        type="button"
        className="planner-save-btn"
        onClick={handleGenerateStudyPlan}
        disabled={
          plannerLoading ||
          serverStatus !== 'Online' ||
          (aiPlannerUseNotes && !notes.trim())
        }
      >
        {plannerLoading
          ? 'Generating Study Plan...'
          : '✨ Generate AI Study Plan'}
      </button>

      <button
        type="button"
        className="planner-cancel-btn"
        onClick={handleResetAiPlanner}
        disabled={plannerLoading}
      >
        Reset Form
      </button>

    </div>

  </div>

  {aiGeneratedPlan.length > 0 && (

    <div className="planner-ai-preview">

      <h3>Your Personalized Study Plan</h3>

      <p>
        Review your generated schedule before adding
        it to your Study Planner.
      </p>

      <div className="planner-stats">

        <div className="planner-stat">
          <h2>{aiGeneratedPlan.length}</h2>
          <p>Generated Tasks</p>
        </div>

        <div className="planner-stat">
          <h2>
            {
              new Set(
                aiGeneratedPlan.map(task => task.date)
              ).size
            }
          </h2>
          <p>Study Days</p>
        </div>

        <div className="planner-stat">
          <h2>
            {(
              aiGeneratedPlan.reduce(
                (total, task) => total + task.duration,
                0
              ) / 60
            ).toFixed(1)}h
          </h2>
          <p>Total Study Hours</p>
        </div>

      </div>

      <div className="planner-task-list">

        {aiGeneratedPlan.map((task, index) => (

          <div
            key={index}
            className="planner-task"
          >

            <div className="planner-task-header">

              <h3>{task.subject}</h3>

              <span
                className={`planner-priority ${task.priority.toLowerCase()}`}
              >
                {task.priority} Priority
              </span>

            </div>

            <p className="planner-task-topic">
              {task.topic}
            </p>

            <div className="planner-task-details">
              <p>Study Date: {task.date}</p>
              <p>Starting Time: {task.time}</p>
              <p>Duration: {task.duration} minutes</p>
              <p>Examination Date: {task.examDate}</p>
            </div>

          </div>

        ))}

      </div>

      <div className="planner-form-actions">

        <button
          type="button"
          className="planner-save-btn"
          onClick={handleAcceptStudyPlan}
        >
          ✓ Accept and Save Study Plan
        </button>

        <button
          type="button"
          className="planner-delete-btn"
          onClick={handleDiscardStudyPlan}
        >
          Discard Study Plan
        </button>

      </div>

    </div>

  )}

</div>

  </div>
            ) : (

              <div className="upload-area">
               
                <p>This is your {activePage} workspace.</p>

                <textarea
                  placeholder="Enter your study material here..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

            )}

          </div>
        )}
      </main>

      <footer>
        <p>AI Study Assistant © 2026</p>
      </footer>

    </div>
  )
}

export default App
