const quizData = [
    // LEVEL 1 (Easy)
    {
        level: 1,
        questions: [
            { question: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Tech Modern Language", "Home Tool Management Language"], answer: "Hyper Text Markup Language" },
            { question: "Which is not a JavaScript framework?", options: ["React", "Angular", "Bootstrap"], answer: "Bootstrap" }
        ]
    },
    // LEVEL 2 (Medium)
    {
        level: 2,
        questions: [
            { question: "What is the scope of a 'let' variable?", options: ["Global scope", "Function scope", "Block scope"], answer: "Block scope" },
            { question: "Which CSS property is used for text color?", options: ["color", "background-color", "text-style"], answer: "color" }
        ]
    }
    // Add more levels/questions...
];

const TIME_PER_QUESTION = 15; // In seconds
const HIGH_SCORE_KEY = 'quizHighScore';

// State Variables
let currentLevelIndex = 0;
let currentQuestionIndex = 0;
let score = 0;
let timer;
let timeLeft;
let questionAnswered = false;

// DOM Elements
const levelEl = document.getElementById('current-level');
const timerEl = document.getElementById('timer');
const questionTextEl = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const nextBtn = document.getElementById('next-btn');
const questionArea = document.getElementById('question-area');
const scoreArea = document.getElementById('score-area');
const finalScoreEl = document.getElementById('final-score');
const highScoreEl = document.getElementById('high-score');
const startNewBtn = document.getElementById('start-new-btn');

// --- Helper Functions ---

/**
 * 1. Score Logic: Get and Display High Score using localStorage
 */
const getHighScore = () => {
    // Advanced JS: Nullish Coalescing (??)
    const storedScore = localStorage.getItem(HIGH_SCORE_KEY) ?? 0;
    return parseInt(storedScore);
};

const updateHighScore = (newScore) => {
    const currentHighScore = getHighScore();
    if (newScore > currentHighScore) {
        localStorage.setItem(HIGH_SCORE_KEY, newScore);
    }
    highScoreEl.textContent = `High Score: ${getHighScore()}`;
};

// --- Timer Logic --- 

const startTimer = () => {
    timeLeft = TIME_PER_QUESTION;
    timerEl.textContent = `Time: ${timeLeft}s`;

    // Clear any existing timer to prevent duplicates
    clearInterval(timer); 

    timer = setInterval(() => {
        timeLeft--;
        timerEl.textContent = `Time: ${timeLeft}s`;

        if (timeLeft <= 0) {
            clearInterval(timer);
            // Automatically move to the next question if time runs out
            handleAnswer(null); 
        }
    }, 1000);
};

// --- Main Quiz Flow ---

const loadQuestion = () => {
    // Check for level completion or quiz completion
    if (currentLevelIndex >= quizData.length) {
        endQuiz();
        return;
    }
    
    const currentLevel = quizData[currentLevelIndex];
    if (currentQuestionIndex >= currentLevel.questions.length) {
        // Move to the next level
        currentLevelIndex++;
        currentQuestionIndex = 0;
        loadQuestion(); // Recursive call to load the first question of the new level
        return;
    }

    // Reset for the new question
    questionAnswered = false;
    nextBtn.disabled = true;
    optionsContainer.innerHTML = '';
    
    // Update UI elements
    levelEl.textContent = `Level: ${currentLevelIndex + 1}`;
    startTimer();

    const currentQuestion = currentLevel.questions[currentQuestionIndex];
    questionTextEl.textContent = currentQuestion.question;

    // Advanced JS: Array.forEach() to dynamically create options
    currentQuestion.options.forEach(option => {
        const button = document.createElement('button');
        button.textContent = option;
        // Advanced JS: Arrow Function and Event Listener
        button.addEventListener('click', () => handleAnswer(option, currentQuestion.answer, button));
        optionsContainer.appendChild(button);
    });
};


const handleAnswer = (selectedOption, correctAnswer, clickedButton) => {
    // Prevent multiple answers
    if (questionAnswered) return;
    questionAnswered = true;
    clearInterval(timer); // Stop the timer

    // Disable all option buttons
    Array.from(optionsContainer.children).forEach(btn => btn.disabled = true);

    nextBtn.disabled = false;

    if (selectedOption === correctAnswer) {
        score += 10; // Score Logic
        if (clickedButton) clickedButton.classList.add('correct');
    } else {
        // Penalty or just no score, and highlight the correct answer
        if (clickedButton) clickedButton.classList.add('incorrect');
        // Advanced JS: Find the correct button using Array.find()
        const correctBtn = Array.from(optionsContainer.children).find(btn => btn.textContent === correctAnswer);
        if (correctBtn) correctBtn.classList.add('correct');
    }

    // Prepare for the next question
    currentQuestionIndex++;
};


const endQuiz = () => {
    clearInterval(timer);
    questionArea.classList.add('hidden');
    scoreArea.classList.remove('hidden');

    finalScoreEl.textContent = `Your Final Score: ${score}`;
    
    // Update and display High Score (localStorage)
    updateHighScore(score);
};

// --- Initialization and Event Listeners ---

const initQuiz = () => {
    // Reset state
    currentLevelIndex = 0;
    currentQuestionIndex = 0;
    score = 0;
    
    // Update UI
    questionArea.classList.remove('hidden');
    scoreArea.classList.add('hidden');
    timerEl.textContent = `Time: ${TIME_PER_QUESTION}s`;
    updateHighScore(0); // Load high score on start
    loadQuestion();
};

nextBtn.addEventListener('click', loadQuestion);
startNewBtn.addEventListener('click', initQuiz);

// Start the quiz when the page loads
initQuiz();