/**
 * CISSP Exam Simulator - Main Application Controller
 */
const App = (() => {
    // Application state
    const state = {
        mode: null, // 'exam' or 'training'
        questions: [],
        answers: {},
        markedQuestions: new Set(),
        currentIndex: 0,
        totalQuestions: 0,
        config: {
            domain: null,
            questionCount: 10,
            difficulty: 'mixed',
            timerEnabled: false,
            feedbackEnabled: true
        },
        examStartTime: null,
        examEndTime: null,
        results: null
    };

    // Full exam settings
    const EXAM_MIN_QUESTIONS = 125;
    const EXAM_MAX_QUESTIONS = 175;
    const EXAM_DURATION = 4 * 60 * 60; // 4 hours in seconds

    function init() {
        UI.init();
        loadTheme();
        bindEvents();
        UI.showScreen('welcome');
    }

    function loadTheme() {
        const settings = StorageService.getSettings();
        UI.setTheme(settings.theme || 'light');
    }

    function bindEvents() {
        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

        // Welcome screen
        UI.getElement('btnFullExam').addEventListener('click', startFullExam);
        UI.getElement('btnDomainTraining').addEventListener('click', showTrainingConfig);
        UI.getElement('btnViewStats').addEventListener('click', showStats);

        // Training config
        UI.getElement('btnBackWelcome').addEventListener('click', () => UI.showScreen('welcome'));
        UI.getElement('btnStartTraining').addEventListener('click', startTraining);

        // Question count buttons
        document.querySelectorAll('.q-count').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.q-count').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const count = btn.dataset.count;
                if (count === 'custom') {
                    UI.getElement('customCount').classList.remove('hidden');
                    UI.getElement('customCount').focus();
                } else {
                    UI.getElement('customCount').classList.add('hidden');
                    state.config.questionCount = parseInt(count);
                }
            });
        });

        UI.getElement('customCount').addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            if (val >= 5 && val <= 100) {
                state.config.questionCount = val;
            }
        });

        // Difficulty buttons
        document.querySelectorAll('.difficulty').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.difficulty').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.config.difficulty = btn.dataset.diff;
            });
        });

        // Exam navigation
        UI.getElement('btnPrev').addEventListener('click', prevQuestion);
        UI.getElement('btnNext').addEventListener('click', nextQuestion);
        UI.getElement('btnMarkReview').addEventListener('click', toggleMark);
        UI.getElement('btnEndExam').addEventListener('click', confirmEndExam);
        UI.getElement('btnSubmitExam').addEventListener('click', confirmEndExam);

        // Answer selection - delegate
        document.getElementById('answer-choices').addEventListener('click', (e) => {
            const option = e.target.closest('.answer-option');
            if (!option || option.classList.contains('disabled')) return;
            selectAnswer(parseInt(option.dataset.index));
        });

        // Results
        UI.getElement('btnReviewAnswers').addEventListener('click', showReview);
        UI.getElement('btnNewExam').addEventListener('click', () => {
            resetState();
            UI.showScreen('welcome');
        });
        UI.getElement('btnResultsStats').addEventListener('click', showStats);

        // Review
        UI.getElement('btnBackResults').addEventListener('click', () => UI.showScreen('results'));
        document.querySelectorAll('.review-filter').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.review-filter').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                UI.renderReview(state.questions, state.answers, btn.dataset.filter);
            });
        });

        // Stats
        UI.getElement('btnBackHome').addEventListener('click', () => UI.showScreen('welcome'));
        UI.getElement('btnClearStats').addEventListener('click', async () => {
            const confirmed = await UI.showModal('Clear All Stats', 'This will permanently delete all your saved sessions and statistics. This action cannot be undone.');
            if (confirmed) {
                StorageService.clearSessions();
                showStats();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', handleKeyboard);
    }

    function handleKeyboard(e) {
        const examScreen = document.getElementById('screen-exam');
        if (!examScreen.classList.contains('active')) return;

        switch (e.key) {
            case 'ArrowRight':
            case 'n':
                nextQuestion();
                break;
            case 'ArrowLeft':
            case 'p':
                prevQuestion();
                break;
            case '1': case 'a': case 'A':
                selectAnswer(0);
                break;
            case '2': case 'b': case 'B':
                selectAnswer(1);
                break;
            case '3': case 'c': case 'C':
                selectAnswer(2);
                break;
            case '4': case 'd': case 'D':
                selectAnswer(3);
                break;
            case 'm':
                toggleMark();
                break;
        }
    }

    function toggleTheme() {
        const settings = StorageService.getSettings();
        const newTheme = settings.theme === 'dark' ? 'light' : 'dark';
        settings.theme = newTheme;
        StorageService.saveSettings(settings);
        UI.setTheme(newTheme);
    }

    // ===== Full Exam Mode =====
    function startFullExam() {
        resetState();
        state.mode = 'exam';

        // Get all questions
        const allQuestions = typeof QUESTIONS !== 'undefined' ? QUESTIONS : [];
        if (allQuestions.length === 0) {
            alert('No questions loaded. Please check the question database.');
            return;
        }

        // Adaptive engine will select questions one at a time
        AdaptiveEngine.reset();
        state.totalQuestions = EXAM_MAX_QUESTIONS;
        state.questions = [];
        state.examStartTime = Date.now();

        // Select first question
        const firstQ = AdaptiveEngine.selectNextQuestion(allQuestions);
        if (!firstQ) {
            alert('Could not select questions.');
            return;
        }
        state.questions.push(firstQ);

        // Setup UI
        UI.showScreen('exam');
        UI.showTimer(true);
        UI.showProgress(true);
        UI.updateProgress(1, state.totalQuestions);

        // Start timer
        TimerService.start(EXAM_DURATION, (remaining) => {
            UI.updateTimer(remaining);
        }, () => {
            endExam();
        });

        renderCurrentQuestion();
        renderPalette();
    }

    // ===== Domain Training Mode =====
    function showTrainingConfig() {
        UI.showScreen('training-config');
        UI.renderDomainGrid(ScoringService.getDomainNames(), (domain) => {
            state.config.domain = domain;
        });
    }

    function startTraining() {
        if (!state.config.domain) {
            alert('Please select a domain to train.');
            return;
        }

        // Check custom count
        const customBtn = document.querySelector('.q-count[data-count="custom"]');
        if (customBtn && customBtn.classList.contains('active')) {
            const val = parseInt(UI.getElement('customCount').value);
            if (!val || val < 5 || val > 100) {
                alert('Please enter a valid question count (5-100).');
                return;
            }
            state.config.questionCount = val;
        }

        state.config.timerEnabled = UI.getElement('toggleTimer').checked;
        state.config.feedbackEnabled = UI.getElement('toggleFeedback').checked;

        resetState();
        state.mode = 'training';

        const allQuestions = typeof QUESTIONS !== 'undefined' ? QUESTIONS : [];
        state.questions = AdaptiveEngine.selectTrainingQuestions(
            allQuestions,
            state.config.domain,
            state.config.questionCount,
            state.config.difficulty
        );

        if (state.questions.length === 0) {
            alert('No questions available for the selected domain and difficulty. Try a different configuration.');
            return;
        }

        state.totalQuestions = state.questions.length;
        state.examStartTime = Date.now();

        UI.showScreen('exam');
        UI.showProgress(true);
        UI.updateProgress(1, state.totalQuestions);

        if (state.config.timerEnabled) {
            // 2 minutes per question for training
            const duration = state.totalQuestions * 120;
            UI.showTimer(true);
            TimerService.start(duration, (remaining) => {
                UI.updateTimer(remaining);
            }, () => {
                endExam();
            });
        } else {
            UI.showTimer(false);
        }

        renderCurrentQuestion();
        renderPalette();
    }

    // ===== Question Navigation =====
    function renderCurrentQuestion() {
        const q = state.questions[state.currentIndex];
        if (!q) return;

        const userAnswer = state.answers[state.currentIndex];
        const isMarked = state.markedQuestions.has(state.currentIndex);
        const showFeedback = state.mode === 'training' && state.config.feedbackEnabled && userAnswer !== undefined && userAnswer !== null;

        UI.renderQuestion(q, userAnswer, showFeedback, isMarked);
        UI.updateProgress(state.currentIndex + 1, state.totalQuestions);

        // Show/hide nav buttons
        UI.getElement('btnPrev').style.display = state.currentIndex > 0 ? '' : 'none';

        const isLast = state.currentIndex === state.questions.length - 1;
        if (state.mode === 'exam') {
            // In exam mode, hide submit until near end; show next always
            const nearEnd = state.questions.length >= EXAM_MIN_QUESTIONS;
            UI.getElement('btnSubmitExam').classList.toggle('hidden', !isLast || !nearEnd);
            UI.getElement('btnNext').classList.toggle('hidden', isLast);
        } else {
            UI.getElement('btnSubmitExam').classList.toggle('hidden', !isLast);
            UI.getElement('btnNext').classList.toggle('hidden', isLast);
        }
    }

    function selectAnswer(index) {
        const q = state.questions[state.currentIndex];
        if (!q) return;

        // In training with feedback, don't allow changing after answered
        if (state.mode === 'training' && state.config.feedbackEnabled && state.answers[state.currentIndex] !== undefined) {
            return;
        }

        state.answers[state.currentIndex] = index;

        // In exam mode, update adaptive engine
        if (state.mode === 'exam') {
            const isCorrect = index === q.correctAnswer;
            AdaptiveEngine.updateDifficulty(isCorrect);
        }

        renderCurrentQuestion();
        renderPalette();
    }

    function nextQuestion() {
        if (state.mode === 'exam') {
            // In exam mode, we may need to generate the next question
            if (state.currentIndex === state.questions.length - 1) {
                // Check if exam should end
                const answeredCount = Object.keys(state.answers).length;
                if (AdaptiveEngine.shouldEndExam(answeredCount, EXAM_MIN_QUESTIONS, EXAM_MAX_QUESTIONS)) {
                    confirmEndExam();
                    return;
                }

                if (state.questions.length >= EXAM_MAX_QUESTIONS) {
                    confirmEndExam();
                    return;
                }

                // Generate next adaptive question
                const allQuestions = typeof QUESTIONS !== 'undefined' ? QUESTIONS : [];
                const nextQ = AdaptiveEngine.selectNextQuestion(allQuestions);
                if (!nextQ) {
                    confirmEndExam();
                    return;
                }
                state.questions.push(nextQ);
                state.totalQuestions = Math.max(state.totalQuestions, state.questions.length);
            }
        }

        if (state.currentIndex < state.questions.length - 1) {
            state.currentIndex++;
            renderCurrentQuestion();
            renderPalette();
        }
    }

    function prevQuestion() {
        if (state.currentIndex > 0) {
            state.currentIndex--;
            renderCurrentQuestion();
            renderPalette();
        }
    }

    function navigateToQuestion(index) {
        if (index >= 0 && index < state.questions.length) {
            state.currentIndex = index;
            renderCurrentQuestion();
            renderPalette();
        }
    }

    function toggleMark() {
        if (state.markedQuestions.has(state.currentIndex)) {
            state.markedQuestions.delete(state.currentIndex);
        } else {
            state.markedQuestions.add(state.currentIndex);
        }
        renderCurrentQuestion();
        renderPalette();
    }

    function renderPalette() {
        UI.renderPalette(state.questions.length, state.answers, state.markedQuestions, state.currentIndex, navigateToQuestion);
    }

    // ===== End Exam =====
    async function confirmEndExam() {
        const unanswered = state.questions.length - Object.keys(state.answers).length;
        let msg = 'Are you sure you want to submit your exam?';
        if (unanswered > 0) {
            msg += ` You have ${unanswered} unanswered question${unanswered > 1 ? 's' : ''}.`;
        }
        const confirmed = await UI.showModal('Submit Exam', msg);
        if (confirmed) endExam();
    }

    function endExam() {
        TimerService.stop();
        state.examEndTime = Date.now();
        const timeTaken = Math.floor((state.examEndTime - state.examStartTime) / 1000);

        // Tag marked questions
        state.questions.forEach((q, i) => {
            q._marked = state.markedQuestions.has(i);
        });

        // Calculate results
        state.results = ScoringService.calculateResults(state.questions, state.answers, state.mode);

        // Save session
        const session = {
            timestamp: new Date().toISOString(),
            mode: state.mode,
            domain: state.config.domain,
            totalQuestions: state.results.totalQuestions,
            correctCount: state.results.correctCount,
            pctCorrect: state.results.pctCorrect,
            scaledScore: state.results.scaledScore,
            passed: state.results.passed,
            domainBreakdown: state.results.domainBreakdown,
            timeTaken,
            difficulty: state.mode === 'exam' ? AdaptiveEngine.getAverageDifficulty() : state.config.difficulty
        };
        StorageService.saveSession(session);
        StorageService.clearCurrentExam();

        // Show results
        UI.showScreen('results');
        UI.showTimer(false);
        UI.showProgress(false);
        UI.renderResults(state.results, timeTaken, state.mode === 'exam' ? AdaptiveEngine.getAverageDifficulty() : state.config.difficulty);
    }

    function showReview() {
        UI.showScreen('review');
        // Reset filter
        document.querySelectorAll('.review-filter').forEach(b => b.classList.remove('active'));
        document.querySelector('.review-filter[data-filter="all"]').classList.add('active');
        UI.renderReview(state.questions, state.answers, 'all');
    }

    function showStats() {
        UI.showScreen('stats');
        const stats = StorageService.getStats();
        UI.renderStats(stats);

        // Bind "Train Now" buttons
        setTimeout(() => {
            document.querySelectorAll('.weak-recommend').forEach(btn => {
                btn.addEventListener('click', () => {
                    state.config.domain = parseInt(btn.dataset.domain);
                    state.config.questionCount = 25;
                    state.config.difficulty = 'mixed';
                    state.config.feedbackEnabled = true;
                    state.config.timerEnabled = false;
                    showTrainingConfig();
                    // Pre-select the domain
                    setTimeout(() => {
                        const domainBtn = document.querySelector(`.domain-btn[data-domain="${state.config.domain}"]`);
                        if (domainBtn) domainBtn.click();
                    }, 50);
                });
            });
        }, 100);
    }

    function resetState() {
        state.questions = [];
        state.answers = {};
        state.markedQuestions = new Set();
        state.currentIndex = 0;
        state.totalQuestions = 0;
        state.examStartTime = null;
        state.examEndTime = null;
        state.results = null;
        AdaptiveEngine.reset();
        TimerService.stop();

        // Reset score ring
        const scoreRing = document.getElementById('score-ring');
        if (scoreRing) scoreRing.style.strokeDashoffset = 339.29;
    }

    // Initialize when DOM is ready
    document.addEventListener('DOMContentLoaded', init);

    return { init };
})();
