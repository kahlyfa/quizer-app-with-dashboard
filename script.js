// ==========================================
// QUIZ APP FUNCTIONALITY
// ==========================================

let questions = [];
let currentQuestionIndex = 0;
let userAnswers = [];
let startTime = null;
let timerInterval = null;
let userName = '';
let userEmail = '';

// Quiz time limit: 1 hour 20 minutes = 4800 seconds
const QUIZ_TIME_LIMIT = 4800;
let remainingTime = QUIZ_TIME_LIMIT;

// ==========================================
// INITIALIZE
// ==========================================

document.addEventListener('DOMContentLoaded', function() {
    loadQuestionsFromLocalStorage();
    setupEventListeners();
});

function setupEventListeners() {
    document.getElementById('startBtn').addEventListener('click', validateAndStartQuiz);
    document.getElementById('nextBtn').addEventListener('click', nextQuestion);
    document.getElementById('prevBtn').addEventListener('click', previousQuestion);
    document.getElementById('restartBtn').addEventListener('click', restartQuiz);
}

// ==========================================
// LOAD QUESTIONS FROM LOCALSTORAGE
// ==========================================

function loadQuestionsFromLocalStorage() {
    const questionsJSON = localStorage.getItem('quizQuestions');
    questions = questionsJSON ? JSON.parse(questionsJSON) : [];

    const questionCountElement = document.getElementById('questionCount');
    const startBtn = document.getElementById('startBtn');

    if (questions.length === 0) {
        questionCountElement.textContent = 'No questions available. Please add questions from the admin dashboard.';
        questionCountElement.classList.add('text-red-600');
        startBtn.disabled = true;
    } else {
        questionCountElement.textContent = `There are ${questions.length} question${questions.length > 1 ? 's' : ''} available for this quiz`;
        questionCountElement.classList.remove('text-red-600');
        questionCountElement.classList.add('text-indigo-600');
        startBtn.disabled = false;
    }
}

// ==========================================
// VALIDATE USER INFO AND START QUIZ
// ==========================================

function validateAndStartQuiz(e) {
    e.preventDefault();

    // Get user information
    userName = document.getElementById('userName').value.trim();
    userEmail = document.getElementById('userEmail').value.trim();

    // Validate fields
    if (!userName) {
        alert('Please enter your name or registration number.');
        document.getElementById('userName').focus();
        return;
    }

    if (!userEmail) {
        alert('Please enter your email address.');
        document.getElementById('userEmail').focus();
        return;
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(userEmail)) {
        alert('Please enter a valid email address.');
        document.getElementById('userEmail').focus();
        return;
    }

    // All validations passed, start quiz
    startQuiz();
}

// ==========================================
// START QUIZ
// ==========================================

function startQuiz() {
    if (questions.length === 0) {
        alert('No questions available!');
        return;
    }

    // Shuffle questions for randomness
    questions = shuffleArray(questions);

    // Reset state
    currentQuestionIndex = 0;
    userAnswers = new Array(questions.length).fill(null);
    startTime = Date.now();
    remainingTime = QUIZ_TIME_LIMIT;

    // Start timer
    startTimer();

    // Increment quiz attempts counter
    const attempts = parseInt(localStorage.getItem('quizAttempts') || '0');
    localStorage.setItem('quizAttempts', attempts + 1);

    // Show quiz screen
    document.getElementById('welcomeScreen').classList.add('hidden');
    document.getElementById('quizScreen').classList.remove('hidden');

    // Display first question
    displayQuestion();
}

// ==========================================
// TIMER WITH AUTO-SUBMIT
// ==========================================

function startTimer() {
    timerInterval = setInterval(() => {
        remainingTime--;

        // Calculate hours, minutes, seconds
        const hours = Math.floor(remainingTime / 3600);
        const minutes = Math.floor((remainingTime % 3600) / 60);
        const seconds = remainingTime % 60;

        // Format time display
        const timeDisplay = `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        const timerElement = document.getElementById('timer');
        timerElement.textContent = timeDisplay;

        // Update time bar
        const timeBarElement = document.getElementById('timeBar');
        const timePercentage = (remainingTime / QUIZ_TIME_LIMIT) * 100;
        timeBarElement.style.width = `${timePercentage}%`;

        // Get timer banner element
        const timerBanner = timerElement.closest('div.bg-gradient-to-r');

        // Change color when time is running out (less than 5 minutes)
        if (remainingTime <= 300 && remainingTime > 60) {
            // Orange/warning state
            timerBanner.className = 'mb-6 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-4 text-white shadow-lg animate-pulse';
        } else if (remainingTime <= 60) {
            // Red/critical state
            timerBanner.className = 'mb-6 bg-gradient-to-r from-red-600 to-red-700 rounded-xl p-4 text-white shadow-lg animate-pulse';
        }

        // Auto-submit when time expires
        if (remainingTime <= 0) {
            stopTimer();
            alert('Time is up! Your quiz will be automatically submitted.');
            finishQuiz();
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
    }
}

// ==========================================
// DISPLAY QUESTION
// ==========================================

function displayQuestion() {
    const question = questions[currentQuestionIndex];

    // Update question number and progress
    document.getElementById('questionNumber').textContent = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    document.getElementById('progressBar').style.width = `${progress}%`;

    // Display question text
    document.getElementById('questionText').textContent = question.question;

    // Display answer options
    const answerOptionsContainer = document.getElementById('answerOptions');
    answerOptionsContainer.innerHTML = '';

    const options = ['A', 'B', 'C', 'D'];
    options.forEach(optionKey => {
        const optionText = question.options[optionKey];
        const isSelected = userAnswers[currentQuestionIndex] === optionKey;

        const optionButton = document.createElement('button');
        optionButton.className = `w-full text-left p-5 rounded-xl border-2 transition transform hover:scale-102 ${
            isSelected
                ? 'border-indigo-500 bg-indigo-50 shadow-md'
                : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
        }`;

        optionButton.innerHTML = `
            <div class="flex items-center gap-4">
                <div class="flex-shrink-0 w-10 h-10 rounded-full ${
                    isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-600'
                } flex items-center justify-center font-bold">
                    ${optionKey}
                </div>
                <div class="flex-1 font-medium ${isSelected ? 'text-indigo-900' : 'text-gray-700'}">
                    ${escapeHtml(optionText)}
                </div>
                ${isSelected ? '<div class="text-indigo-600 text-2xl">✓</div>' : ''}
            </div>
        `;

        optionButton.addEventListener('click', () => selectAnswer(optionKey));
        answerOptionsContainer.appendChild(optionButton);
    });

    // Update navigation buttons
    document.getElementById('prevBtn').disabled = currentQuestionIndex === 0;

    const nextBtn = document.getElementById('nextBtn');
    if (currentQuestionIndex === questions.length - 1) {
        nextBtn.textContent = 'Finish';
        nextBtn.classList.add('bg-green-600', 'hover:bg-green-700');
        nextBtn.classList.remove('bg-indigo-600', 'hover:bg-indigo-700');
    } else {
        nextBtn.textContent = 'Next →';
        nextBtn.classList.remove('bg-green-600', 'hover:bg-green-700');
        nextBtn.classList.add('bg-indigo-600', 'hover:bg-indigo-700');
    }
}

// ==========================================
// SELECT ANSWER
// ==========================================

function selectAnswer(optionKey) {
    userAnswers[currentQuestionIndex] = optionKey;
    displayQuestion(); // Refresh to show selected state
}

// ==========================================
// NAVIGATION
// ==========================================

function nextQuestion() {
    // Check if current question is answered
    if (userAnswers[currentQuestionIndex] === null) {
        alert('Please answer the current question before proceeding to the next one.');
        return;
    }

    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
    } else {
        finishQuiz();
    }
}

function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayQuestion();
    }
}

// ==========================================
// FINISH QUIZ & SHOW RESULTS
// ==========================================

function finishQuiz() {
    stopTimer();

    // Calculate results
    let correctCount = 0;
    let wrongCount = 0;

    questions.forEach((question, index) => {
        if (userAnswers[index] === question.correctAnswer) {
            correctCount++;
        } else if (userAnswers[index] !== null) {
            wrongCount++;
        }
    });

    const unansweredCount = questions.length - (correctCount + wrongCount);
    const scorePercentage = Math.round((correctCount / questions.length) * 100);
    const timeTakenSeconds = QUIZ_TIME_LIMIT - remainingTime;
    const timeTakenDisplay = formatTimeTaken(timeTakenSeconds);

    // Update results screen
    document.getElementById('correctCount').textContent = correctCount;
    document.getElementById('wrongCount').textContent = wrongCount + unansweredCount;
    document.getElementById('scorePercentage').textContent = `${scorePercentage}%`;
    document.getElementById('timeTaken').textContent = timeTakenDisplay;
    document.getElementById('userInfo').textContent = `${userName} (${userEmail})`;

    // Set result title and icon based on score
    const resultIcon = document.getElementById('resultIcon');
    const resultTitle = document.getElementById('resultTitle');

    if (scorePercentage >= 80) {
        resultTitle.textContent = 'Excellent!';
        resultIcon.className = 'w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center bg-gradient-to-br from-green-400 to-green-600';
        resultIcon.innerHTML = `
            <svg class="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>
        `;
    } else if (scorePercentage >= 60) {
        resultTitle.textContent = 'Good Job!';
        resultIcon.className = 'w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600';
        resultIcon.innerHTML = `
            <svg class="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"></path>
            </svg>
        `;
    } else {
        resultTitle.textContent = 'Keep Practicing!';
        resultIcon.className = 'w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center bg-gradient-to-br from-yellow-400 to-orange-600';
        resultIcon.innerHTML = `
            <svg class="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
            </svg>
        `;
    }

    // Save quiz result
    saveQuizResult({
        userName,
        userEmail,
        correctCount,
        wrongCount: wrongCount + unansweredCount,
        scorePercentage,
        timeTaken: timeTakenSeconds,
        totalQuestions: questions.length,
        completedAt: new Date().toISOString()
    });

    // Show results screen
    document.getElementById('quizScreen').classList.add('hidden');
    document.getElementById('resultsScreen').classList.remove('hidden');
}

// ==========================================
// SAVE QUIZ RESULT
// ==========================================

function saveQuizResult(result) {
    const results = JSON.parse(localStorage.getItem('quizResults') || '[]');
    results.push(result);
    localStorage.setItem('quizResults', JSON.stringify(results));
}

// ==========================================
// RESTART QUIZ
// ==========================================

function restartQuiz() {
    // Clear user info
    document.getElementById('userName').value = '';
    document.getElementById('userEmail').value = '';

    loadQuestionsFromLocalStorage();
    document.getElementById('resultsScreen').classList.add('hidden');
    document.getElementById('welcomeScreen').classList.remove('hidden');
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatTimeTaken(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
        return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
        return `${minutes}m ${secs}s`;
    } else {
        return `${secs}s`;
    }
}
