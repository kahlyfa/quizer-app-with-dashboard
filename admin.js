// ==========================================
// ADMIN DASHBOARD FUNCTIONALITY
// ==========================================

// Admin password (change this to your secure password)
const ADMIN_PASSWORD = 'admin123';

// Check if already logged in
document.addEventListener('DOMContentLoaded', function() {
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
    if (isLoggedIn === 'true') {
        showDashboard();
    }

    // Load and display questions
    loadQuestions();
    updateStats();
});

// ==========================================
// LOGIN FUNCTIONALITY
// ==========================================

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const password = document.getElementById('adminPassword').value;

    if (password === ADMIN_PASSWORD) {
        sessionStorage.setItem('adminLoggedIn', 'true');
        showDashboard();
        showToast('Login successful!');
    } else {
        alert('Incorrect password. Please try again.');
        document.getElementById('adminPassword').value = '';
    }
});

document.getElementById('logoutBtn').addEventListener('click', function() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('adminLoggedIn');
        location.reload();
    }
});

function showDashboard() {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('adminDashboard').classList.remove('hidden');
}

// ==========================================
// ADD QUESTION FUNCTIONALITY
// ==========================================

document.getElementById('addQuestionForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const questionText = document.getElementById('questionText').value.trim();
    const optionA = document.getElementById('optionA').value.trim();
    const optionB = document.getElementById('optionB').value.trim();
    const optionC = document.getElementById('optionC').value.trim();
    const optionD = document.getElementById('optionD').value.trim();
    const correctAnswerKey = document.getElementById('correctAnswer').value;

    // Validation
    if (!questionText || !optionA || !optionB || !optionC || !optionD || !correctAnswerKey) {
        alert('Please fill in all fields');
        return;
    }

    // Create question object
    const question = {
        id: Date.now(), // Unique ID based on timestamp
        question: questionText,
        options: {
            A: optionA,
            B: optionB,
            C: optionC,
            D: optionD
        },
        correctAnswer: correctAnswerKey,
        createdAt: new Date().toISOString()
    };

    // Get existing questions from localStorage
    const questions = getQuestions();

    // Add new question
    questions.push(question);

    // Save to localStorage
    saveQuestions(questions);

    // Show success message
    showToast('Question added successfully!');

    // Reset form
    document.getElementById('addQuestionForm').reset();

    // Reload questions display
    loadQuestions();
    updateStats();
});

// ==========================================
// LOAD AND DISPLAY QUESTIONS
// ==========================================

function loadQuestions() {
    const questions = getQuestions();
    const questionsList = document.getElementById('questionsList');
    const emptyState = document.getElementById('emptyState');

    // Clear current list
    questionsList.innerHTML = '';

    if (questions.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    // Display each question
    questions.forEach((q, index) => {
        const questionCard = createQuestionCard(q, index);
        questionsList.appendChild(questionCard);
    });
}

function createQuestionCard(question, index) {
    const card = document.createElement('div');
    card.className = 'border-2 border-gray-200 dark:border-gray-700 rounded-lg p-5 hover:border-indigo-500 transition';

    card.innerHTML = `
        <div class="flex items-start justify-between mb-4">
            <div class="flex-1">
                <div class="flex items-center gap-2 mb-2">
                    <span class="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold px-3 py-1 rounded text-sm">
                        Q${index + 1}
                    </span>
                    <span class="text-xs text-gray-500 dark:text-gray-400">
                        ${formatDate(question.createdAt)}
                    </span>
                </div>
                <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    ${escapeHtml(question.question)}
                </h3>
            </div>
            <button
                onclick="deleteQuestion(${question.id})"
                class="ml-4 p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                title="Delete question"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                </svg>
            </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div class="flex items-center gap-2 p-3 rounded-lg ${question.correctAnswer === 'A' ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-500' : 'bg-gray-50 dark:bg-gray-900/50'}">
                <span class="font-bold ${question.correctAnswer === 'A' ? 'text-green-600' : 'text-gray-600 dark:text-gray-400'}">A.</span>
                <span class="${question.correctAnswer === 'A' ? 'text-green-700 dark:text-green-400 font-medium' : 'text-gray-700 dark:text-gray-300'}">
                    ${escapeHtml(question.options.A)}
                </span>
                ${question.correctAnswer === 'A' ? '<span class="ml-auto text-green-600">✓</span>' : ''}
            </div>

            <div class="flex items-center gap-2 p-3 rounded-lg ${question.correctAnswer === 'B' ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-500' : 'bg-gray-50 dark:bg-gray-900/50'}">
                <span class="font-bold ${question.correctAnswer === 'B' ? 'text-green-600' : 'text-gray-600 dark:text-gray-400'}">B.</span>
                <span class="${question.correctAnswer === 'B' ? 'text-green-700 dark:text-green-400 font-medium' : 'text-gray-700 dark:text-gray-300'}">
                    ${escapeHtml(question.options.B)}
                </span>
                ${question.correctAnswer === 'B' ? '<span class="ml-auto text-green-600">✓</span>' : ''}
            </div>

            <div class="flex items-center gap-2 p-3 rounded-lg ${question.correctAnswer === 'C' ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-500' : 'bg-gray-50 dark:bg-gray-900/50'}">
                <span class="font-bold ${question.correctAnswer === 'C' ? 'text-green-600' : 'text-gray-600 dark:text-gray-400'}">C.</span>
                <span class="${question.correctAnswer === 'C' ? 'text-green-700 dark:text-green-400 font-medium' : 'text-gray-700 dark:text-gray-300'}">
                    ${escapeHtml(question.options.C)}
                </span>
                ${question.correctAnswer === 'C' ? '<span class="ml-auto text-green-600">✓</span>' : ''}
            </div>

            <div class="flex items-center gap-2 p-3 rounded-lg ${question.correctAnswer === 'D' ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-500' : 'bg-gray-50 dark:bg-gray-900/50'}">
                <span class="font-bold ${question.correctAnswer === 'D' ? 'text-green-600' : 'text-gray-600 dark:text-gray-400'}">D.</span>
                <span class="${question.correctAnswer === 'D' ? 'text-green-700 dark:text-green-400 font-medium' : 'text-gray-700 dark:text-gray-300'}">
                    ${escapeHtml(question.options.D)}
                </span>
                ${question.correctAnswer === 'D' ? '<span class="ml-auto text-green-600">✓</span>' : ''}
            </div>
        </div>
    `;

    return card;
}

// ==========================================
// DELETE QUESTION FUNCTIONALITY
// ==========================================

function deleteQuestion(questionId) {
    if (!confirm('Are you sure you want to delete this question?')) {
        return;
    }

    const questions = getQuestions();
    const filteredQuestions = questions.filter(q => q.id !== questionId);

    saveQuestions(filteredQuestions);
    showToast('Question deleted successfully!');
    loadQuestions();
    updateStats();
}

// Clear all questions
document.getElementById('clearAllBtn').addEventListener('click', function() {
    if (!confirm('Are you sure you want to delete ALL questions? This action cannot be undone!')) {
        return;
    }

    if (!confirm('This will permanently delete all questions. Are you absolutely sure?')) {
        return;
    }

    saveQuestions([]);
    showToast('All questions cleared!');
    loadQuestions();
    updateStats();
});

// ==========================================
// LOCALSTORAGE HELPER FUNCTIONS
// ==========================================

function getQuestions() {
    const questionsJSON = localStorage.getItem('quizQuestions');
    return questionsJSON ? JSON.parse(questionsJSON) : [];
}

function saveQuestions(questions) {
    localStorage.setItem('quizQuestions', JSON.stringify(questions));
    localStorage.setItem('lastModified', new Date().toISOString());
}

// ==========================================
// UPDATE STATISTICS
// ==========================================

function updateStats() {
    const questions = getQuestions();
    const attempts = localStorage.getItem('quizAttempts') || 0;
    const lastModified = localStorage.getItem('lastModified');

    document.getElementById('totalQuestionsCount').textContent = questions.length;
    document.getElementById('quizAttemptsCount').textContent = attempts;

    if (lastModified) {
        document.getElementById('lastModified').textContent = formatDate(lastModified);
    }
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function showToast(message) {
    const toast = document.getElementById('successToast');
    const toastMessage = document.getElementById('toastMessage');

    toastMessage.textContent = message;
    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

function formatDate(isoString) {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
