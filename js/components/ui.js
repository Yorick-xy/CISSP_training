/**
 * UI Components - DOM manipulation and rendering helpers
 */
const UI = (() => {
    // Cache DOM elements
    const els = {};

    function init() {
        els.header = document.getElementById('app-header');
        els.timerDisplay = document.getElementById('timer-display');
        els.timerValue = document.getElementById('timer-value');
        els.progressText = document.getElementById('progress-text');
        els.progressBarContainer = document.getElementById('progress-bar-container');
        els.progressBar = document.getElementById('progress-bar');
        els.themeToggle = document.getElementById('theme-toggle');
        els.themeIcon = document.getElementById('theme-icon');

        // Screens
        els.screenWelcome = document.getElementById('screen-welcome');
        els.screenTrainingConfig = document.getElementById('screen-training-config');
        els.screenExam = document.getElementById('screen-exam');
        els.screenResults = document.getElementById('screen-results');
        els.screenReview = document.getElementById('screen-review');
        els.screenStats = document.getElementById('screen-stats');

        // Welcome
        els.btnFullExam = document.getElementById('btn-full-exam');
        els.btnDomainTraining = document.getElementById('btn-domain-training');
        els.btnViewStats = document.getElementById('btn-view-stats');

        // Training Config
        els.btnBackWelcome = document.getElementById('btn-back-welcome');
        els.domainGrid = document.getElementById('domain-grid');
        els.customCount = document.getElementById('custom-count');
        els.toggleTimer = document.getElementById('toggle-timer');
        els.toggleFeedback = document.getElementById('toggle-feedback');
        els.btnStartTraining = document.getElementById('btn-start-training');

        // Exam
        els.questionDomain = document.getElementById('question-domain');
        els.questionDifficulty = document.getElementById('question-difficulty');
        els.btnMarkReview = document.getElementById('btn-mark-review');
        els.questionText = document.getElementById('question-text');
        els.answerChoices = document.getElementById('answer-choices');
        els.feedbackPanel = document.getElementById('feedback-panel');
        els.feedbackResult = document.getElementById('feedback-result');
        els.feedbackExplanation = document.getElementById('feedback-explanation');
        els.btnPrev = document.getElementById('btn-prev');
        els.btnNext = document.getElementById('btn-next');
        els.btnSubmitExam = document.getElementById('btn-submit-exam');
        els.questionPalette = document.getElementById('question-palette');
        els.btnEndExam = document.getElementById('btn-end-exam');
        els.examSidebar = document.getElementById('exam-sidebar');

        // Results
        els.resultBadge = document.getElementById('result-badge');
        els.scoreRing = document.getElementById('score-ring');
        els.scorePercent = document.getElementById('score-percent');
        els.scoreFraction = document.getElementById('score-fraction');
        els.scaledScore = document.getElementById('scaled-score');
        els.timeTaken = document.getElementById('time-taken');
        els.avgDifficulty = document.getElementById('avg-difficulty');
        els.domainBars = document.getElementById('domain-bars');
        els.btnReviewAnswers = document.getElementById('btn-review-answers');
        els.btnNewExam = document.getElementById('btn-new-exam');
        els.btnResultsStats = document.getElementById('btn-results-stats');

        // Review
        els.btnBackResults = document.getElementById('btn-back-results');
        els.reviewList = document.getElementById('review-list');

        // Stats
        els.btnBackHome = document.getElementById('btn-back-home');
        els.statsContent = document.getElementById('stats-content');
        els.btnClearStats = document.getElementById('btn-clear-stats');

        // Modal
        els.modalOverlay = document.getElementById('modal-overlay');
        els.modalTitle = document.getElementById('modal-title');
        els.modalMessage = document.getElementById('modal-message');
        els.modalCancel = document.getElementById('modal-cancel');
        els.modalConfirm = document.getElementById('modal-confirm');
    }

    function showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const screen = document.getElementById(`screen-${screenId}`);
        if (screen) screen.classList.add('active');

        // Show/hide header
        if (screenId === 'welcome') {
            els.header.classList.add('hidden');
            els.progressBarContainer.classList.add('hidden');
        } else {
            els.header.classList.remove('hidden');
        }
    }

    function showTimer(show) {
        els.timerDisplay.classList.toggle('hidden', !show);
    }

    function updateTimer(seconds) {
        els.timerValue.textContent = TimerService.formatTime(seconds);
        els.timerDisplay.classList.remove('warning', 'danger');
        if (seconds <= 300) {
            els.timerDisplay.classList.add('danger');
        } else if (seconds <= 1800) {
            els.timerDisplay.classList.add('warning');
        }
    }

    function showProgress(show) {
        els.progressText.classList.toggle('hidden', !show);
        els.progressBarContainer.classList.toggle('hidden', !show);
    }

    function updateProgress(current, total) {
        els.progressText.textContent = `Q ${current}/${total}`;
        const pct = total > 0 ? (current / total) * 100 : 0;
        els.progressBar.style.width = `${pct}%`;
    }

    function renderDomainGrid(domains, onSelect) {
        els.domainGrid.innerHTML = '';
        Object.entries(domains).forEach(([num, name]) => {
            const btn = document.createElement('button');
            btn.className = 'domain-btn';
            btn.dataset.domain = num;
            btn.innerHTML = `<span class="domain-num">${num}</span><span>${name}</span>`;
            btn.addEventListener('click', () => {
                document.querySelectorAll('.domain-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                onSelect(parseInt(num));
            });
            els.domainGrid.appendChild(btn);
        });
    }

    function renderQuestion(question, selectedAnswer, showFeedback, isMarked) {
        els.questionDomain.textContent = question.domainName;
        els.questionDifficulty.textContent = question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1);
        els.questionDifficulty.className = `difficulty-badge ${question.difficulty}`;
        els.questionText.textContent = question.question;

        // Mark for review button
        els.btnMarkReview.classList.toggle('marked', isMarked);
        els.btnMarkReview.innerHTML = isMarked ? '&#9733; Marked for Review' : '&#9734; Mark for Review';

        // Render choices
        els.answerChoices.innerHTML = '';
        const letters = ['A', 'B', 'C', 'D'];
        question.choices.forEach((choice, idx) => {
            const option = document.createElement('div');
            option.className = 'answer-option';
            option.dataset.index = idx;

            // Strip leading letter prefix if present (e.g., "A. ")
            let choiceText = choice;
            if (/^[A-D]\.\s/.test(choice)) {
                choiceText = choice.substring(3);
            }

            if (selectedAnswer === idx) {
                option.classList.add('selected');
            }

            if (showFeedback && selectedAnswer !== null && selectedAnswer !== undefined) {
                option.classList.add('disabled');
                if (idx === question.correctAnswer) {
                    option.classList.add('correct');
                } else if (idx === selectedAnswer) {
                    option.classList.add('incorrect');
                }
            }

            option.innerHTML = `
                <span class="answer-letter">${letters[idx]}</span>
                <span class="answer-text">${choiceText}</span>
            `;
            els.answerChoices.appendChild(option);
        });

        // Feedback panel
        if (showFeedback && selectedAnswer !== null && selectedAnswer !== undefined) {
            const isCorrect = selectedAnswer === question.correctAnswer;
            els.feedbackPanel.classList.remove('hidden', 'correct', 'incorrect');
            els.feedbackPanel.classList.add(isCorrect ? 'correct' : 'incorrect');
            els.feedbackResult.textContent = isCorrect ? 'Correct!' : `Incorrect - The correct answer is ${letters[question.correctAnswer]}`;
            els.feedbackExplanation.textContent = question.explanation;
        } else {
            els.feedbackPanel.classList.add('hidden');
        }
    }

    function renderPalette(totalQuestions, answers, markedQuestions, currentIndex, onNavigate) {
        els.questionPalette.innerHTML = '';
        for (let i = 0; i < totalQuestions; i++) {
            const btn = document.createElement('button');
            btn.className = 'palette-btn';
            btn.textContent = i + 1;

            if (i === currentIndex) btn.classList.add('current');
            else if (markedQuestions.has(i)) btn.classList.add('marked');
            else if (answers[i] !== undefined && answers[i] !== null) btn.classList.add('answered');

            btn.addEventListener('click', () => onNavigate(i));
            els.questionPalette.appendChild(btn);
        }
    }

    function renderResults(results, timeTakenSeconds, avgDifficulty) {
        // Pass/Fail badge
        els.resultBadge.className = `result-badge ${results.passed ? 'pass' : 'fail'}`;
        els.resultBadge.textContent = results.passed ? 'PASSED' : 'NOT PASSED';

        // Score circle
        const pct = results.pctCorrect;
        const circumference = 2 * Math.PI * 54; // r=54
        const offset = circumference - (pct / 100) * circumference;
        els.scoreRing.style.stroke = results.passed ? 'var(--success)' : 'var(--danger)';
        // Animate after a small delay
        setTimeout(() => {
            els.scoreRing.style.strokeDashoffset = offset;
        }, 100);

        els.scorePercent.textContent = `${pct}%`;
        els.scoreFraction.textContent = `${results.correctCount}/${results.totalQuestions}`;
        els.scaledScore.textContent = `${results.scaledScore} / 1000`;
        els.timeTaken.textContent = TimerService.formatTime(timeTakenSeconds);
        els.avgDifficulty.textContent = avgDifficulty;

        // Domain breakdown bars
        els.domainBars.innerHTML = '';
        for (let d = 1; d <= 8; d++) {
            const data = results.domainBreakdown[d];
            if (data.total === 0) continue;

            const domainPct = Math.round((data.correct / data.total) * 100);
            const barClass = domainPct >= 70 ? 'good' : domainPct >= 50 ? 'okay' : 'poor';

            const item = document.createElement('div');
            item.className = 'domain-bar-item';
            item.innerHTML = `
                <span class="domain-bar-label" title="${data.name}">${data.name}</span>
                <div class="domain-bar-track">
                    <div class="domain-bar-fill ${barClass}" style="width: 0%"></div>
                </div>
                <span class="domain-bar-value">${domainPct}%</span>
            `;
            els.domainBars.appendChild(item);

            // Animate bar
            setTimeout(() => {
                item.querySelector('.domain-bar-fill').style.width = `${domainPct}%`;
            }, 200 + d * 100);
        }
    }

    function renderReview(questions, answers, filter) {
        els.reviewList.innerHTML = '';
        const letters = ['A', 'B', 'C', 'D'];

        questions.forEach((q, i) => {
            const userAnswer = answers[i];
            const isCorrect = userAnswer === q.correctAnswer;
            const isMarked = q._marked;

            if (filter === 'incorrect' && isCorrect) return;
            if (filter === 'marked' && !isMarked) return;

            const item = document.createElement('div');
            item.className = `review-item ${isCorrect ? 'correct' : 'incorrect'}`;

            let answersHtml = '';
            q.choices.forEach((choice, idx) => {
                let cls = 'review-answer';
                let choiceText = choice;
                if (/^[A-D]\.\s/.test(choice)) {
                    choiceText = choice.substring(3);
                }

                if (idx === userAnswer && idx === q.correctAnswer) {
                    cls += ' user-correct';
                } else if (idx === q.correctAnswer) {
                    cls += ' correct-answer';
                } else if (idx === userAnswer) {
                    cls += ' user-selected';
                }

                answersHtml += `<div class="${cls}">${letters[idx]}. ${choiceText}</div>`;
            });

            item.innerHTML = `
                <div class="review-q-header">
                    <span class="review-q-num">Q${i + 1}</span>
                    <span class="domain-badge">${q.domainName}</span>
                    <span class="difficulty-badge ${q.difficulty}">${q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1)}</span>
                    ${isMarked ? '<span class="difficulty-badge" style="background:var(--warning-light);color:var(--warning)">Marked</span>' : ''}
                </div>
                <div class="review-q-text">${q.question}</div>
                <div class="review-answers">${answersHtml}</div>
                <div class="review-explanation">${q.explanation}</div>
            `;
            els.reviewList.appendChild(item);
        });

        if (els.reviewList.children.length === 0) {
            els.reviewList.innerHTML = '<div class="stats-empty">No questions match this filter.</div>';
        }
    }

    function renderStats(stats) {
        if (!stats) {
            els.statsContent.innerHTML = '<div class="stats-empty">No exam sessions recorded yet. Complete an exam or training session to see your stats here.</div>';
            return;
        }

        let html = `
            <div class="stats-grid">
                <div class="stat-card">
                    <span class="stat-value">${stats.totalSessions}</span>
                    <span class="stat-label">Total Sessions</span>
                </div>
                <div class="stat-card">
                    <span class="stat-value">${stats.totalQuestions}</span>
                    <span class="stat-label">Questions Answered</span>
                </div>
                <div class="stat-card">
                    <span class="stat-value">${stats.overallPct}%</span>
                    <span class="stat-label">Overall Accuracy</span>
                </div>
            </div>
        `;

        // Domain performance
        html += '<div class="domain-breakdown"><h3>Domain Performance</h3><div class="domain-bars">';
        for (let d = 1; d <= 8; d++) {
            const data = stats.domainStats[d];
            if (data.total === 0) continue;
            const pct = Math.round((data.correct / data.total) * 100);
            const barClass = pct >= 70 ? 'good' : pct >= 50 ? 'okay' : 'poor';
            html += `
                <div class="domain-bar-item">
                    <span class="domain-bar-label">${ScoringService.getDomainName(d)}</span>
                    <div class="domain-bar-track">
                        <div class="domain-bar-fill ${barClass}" style="width: ${pct}%"></div>
                    </div>
                    <span class="domain-bar-value">${pct}% (${data.correct}/${data.total})</span>
                </div>
            `;
        }
        html += '</div></div>';

        // Weak domains
        if (stats.weakDomains.length > 0) {
            html += '<div class="weak-domains"><h3>Recommended Training</h3>';
            stats.weakDomains.forEach(w => {
                html += `
                    <div class="weak-domain-item">
                        <span>Domain ${w.domain}: ${ScoringService.getDomainName(w.domain)} (${w.pct}%)</span>
                        <span class="weak-recommend" data-domain="${w.domain}">Train Now</span>
                    </div>
                `;
            });
            html += '</div>';
        }

        // Recent sessions
        html += '<div class="stats-sessions"><h3>Recent Sessions</h3>';
        stats.sessions.slice(0, 10).forEach(s => {
            const date = new Date(s.timestamp).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
            const modeLabel = s.mode === 'exam' ? 'Full Exam' : `Training: D${s.domain}`;
            const scoreClass = s.passed ? 'pass' : 'fail';
            html += `
                <div class="session-item">
                    <div class="session-info">
                        <span class="session-mode">${modeLabel}</span>
                        <span class="session-date">${date}</span>
                    </div>
                    <span class="session-score ${scoreClass}">${s.scaledScore}/1000</span>
                </div>
            `;
        });
        html += '</div>';

        els.statsContent.innerHTML = html;
    }

    function showModal(title, message) {
        return new Promise((resolve) => {
            els.modalTitle.textContent = title;
            els.modalMessage.textContent = message;
            els.modalOverlay.classList.remove('hidden');

            const handleConfirm = () => {
                cleanup();
                resolve(true);
            };
            const handleCancel = () => {
                cleanup();
                resolve(false);
            };
            const cleanup = () => {
                els.modalOverlay.classList.add('hidden');
                els.modalConfirm.removeEventListener('click', handleConfirm);
                els.modalCancel.removeEventListener('click', handleCancel);
            };

            els.modalConfirm.addEventListener('click', handleConfirm);
            els.modalCancel.addEventListener('click', handleCancel);
        });
    }

    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        els.themeIcon.innerHTML = theme === 'dark' ? '&#9728;' : '&#9790;';
    }

    function getElement(key) {
        return els[key];
    }

    return {
        init,
        showScreen,
        showTimer,
        updateTimer,
        showProgress,
        updateProgress,
        renderDomainGrid,
        renderQuestion,
        renderPalette,
        renderResults,
        renderReview,
        renderStats,
        showModal,
        setTheme,
        getElement
    };
})();
