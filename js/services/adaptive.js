/**
 * Adaptive Engine - Simulates CISSP CAT-style adaptive difficulty
 */
const AdaptiveEngine = (() => {
    // Difficulty levels mapped to numeric values
    const DIFF_VALUES = { easy: 1, medium: 2, hard: 3 };
    const DIFF_NAMES = { 1: 'easy', 2: 'medium', 3: 'hard' };

    let currentDiffLevel = 2; // Start at medium
    let consecutiveCorrect = 0;
    let consecutiveIncorrect = 0;
    let questionHistory = [];
    let usedQuestionIds = new Set();

    function reset() {
        currentDiffLevel = 2;
        consecutiveCorrect = 0;
        consecutiveIncorrect = 0;
        questionHistory = [];
        usedQuestionIds = new Set();
    }

    /**
     * Update difficulty based on answer correctness
     */
    function updateDifficulty(isCorrect) {
        questionHistory.push({ difficulty: currentDiffLevel, correct: isCorrect });

        if (isCorrect) {
            consecutiveCorrect++;
            consecutiveIncorrect = 0;
            // Increase difficulty after 2 consecutive correct
            if (consecutiveCorrect >= 2 && currentDiffLevel < 3) {
                currentDiffLevel++;
                consecutiveCorrect = 0;
            }
        } else {
            consecutiveIncorrect++;
            consecutiveCorrect = 0;
            // Decrease difficulty after 2 consecutive incorrect
            if (consecutiveIncorrect >= 2 && currentDiffLevel > 1) {
                currentDiffLevel--;
                consecutiveIncorrect = 0;
            }
        }
    }

    /**
     * Select next question from pool based on current difficulty
     * For full exam mode - picks from all domains
     */
    function selectNextQuestion(questionPool) {
        const targetDiff = DIFF_NAMES[currentDiffLevel];
        const available = questionPool.filter(q => !usedQuestionIds.has(q.id));

        if (available.length === 0) return null;

        // Try to find a question at the target difficulty
        let candidates = available.filter(q => q.difficulty === targetDiff);

        // If not enough at target difficulty, include adjacent
        if (candidates.length === 0) {
            if (currentDiffLevel === 3) {
                candidates = available.filter(q => q.difficulty === 'medium');
            } else if (currentDiffLevel === 1) {
                candidates = available.filter(q => q.difficulty === 'medium');
            } else {
                candidates = available;
            }
        }

        if (candidates.length === 0) candidates = available;

        // Balance domain coverage
        const domainCounts = {};
        questionHistory.forEach(h => {
            // Count from used questions
        });
        usedQuestionIds.forEach(id => {
            const q = questionPool.find(qq => qq.id === id);
            if (q) {
                domainCounts[q.domain] = (domainCounts[q.domain] || 0) + 1;
            }
        });

        // Sort candidates to prefer under-represented domains
        candidates.sort((a, b) => {
            const countA = domainCounts[a.domain] || 0;
            const countB = domainCounts[b.domain] || 0;
            return countA - countB;
        });

        // Pick from top candidates with some randomness
        const topN = Math.min(5, candidates.length);
        const idx = Math.floor(Math.random() * topN);
        const selected = candidates[idx];
        usedQuestionIds.add(selected.id);
        return selected;
    }

    /**
     * Select questions for training mode
     */
    function selectTrainingQuestions(questionPool, domain, count, difficulty) {
        let filtered = questionPool.filter(q => q.domain === domain);

        if (difficulty !== 'mixed') {
            filtered = filtered.filter(q => q.difficulty === difficulty);
        }

        // Shuffle
        for (let i = filtered.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
        }

        return filtered.slice(0, count);
    }

    /**
     * Determine if exam should end (CAT logic)
     * Returns true if we have enough confidence in pass/fail
     */
    function shouldEndExam(answeredCount, minQuestions, maxQuestions) {
        if (answeredCount >= maxQuestions) return true;
        if (answeredCount < minQuestions) return false;

        // After minimum, use a probabilistic model
        // Check if performance is clearly pass or fail
        const recent = questionHistory.slice(-20);
        if (recent.length < 20) return false;

        const recentCorrect = recent.filter(h => h.correct).length;
        const recentPct = recentCorrect / recent.length;

        // Strong confidence thresholds
        if (recentPct >= 0.85 || recentPct <= 0.35) {
            // Add some randomness to simulate CAT variability
            return Math.random() < 0.3;
        }

        return false;
    }

    function getCurrentDifficulty() {
        return DIFF_NAMES[currentDiffLevel];
    }

    function getAverageDifficulty() {
        if (questionHistory.length === 0) return 'N/A';
        const avg = questionHistory.reduce((sum, h) => sum + h.difficulty, 0) / questionHistory.length;
        if (avg < 1.5) return 'Easy';
        if (avg < 2.5) return 'Medium';
        return 'Hard';
    }

    function getHistory() {
        return questionHistory;
    }

    return {
        reset,
        updateDifficulty,
        selectNextQuestion,
        selectTrainingQuestions,
        shouldEndExam,
        getCurrentDifficulty,
        getAverageDifficulty,
        getHistory
    };
})();
