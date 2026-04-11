/**
 * Scoring Service - Calculates scores, pass/fail, domain breakdowns
 */
const ScoringService = (() => {
    const PASSING_SCORE = 700; // Out of 1000
    const PASSING_PCT = 0.70; // 70% threshold

    const DOMAIN_NAMES = {
        1: 'Security and Risk Management',
        2: 'Asset Security',
        3: 'Security Architecture and Engineering',
        4: 'Communication and Network Security',
        5: 'Identity and Access Management (IAM)',
        6: 'Security Assessment and Testing',
        7: 'Security Operations',
        8: 'Software Development Security'
    };

    // CISSP domain weights (approximate from ISC2)
    const DOMAIN_WEIGHTS = {
        1: 0.15,
        2: 0.10,
        3: 0.13,
        4: 0.13,
        5: 0.13,
        6: 0.12,
        7: 0.13,
        8: 0.11
    };

    /**
     * Calculate full results from answered questions
     */
    function calculateResults(questions, answers, mode) {
        let correctCount = 0;
        const domainBreakdown = {};

        // Initialize domain breakdown
        for (let d = 1; d <= 8; d++) {
            domainBreakdown[d] = { total: 0, correct: 0, name: DOMAIN_NAMES[d] };
        }

        questions.forEach((q, i) => {
            const userAnswer = answers[i];
            const isCorrect = userAnswer === q.correctAnswer;
            if (isCorrect) correctCount++;

            domainBreakdown[q.domain].total++;
            if (isCorrect) domainBreakdown[q.domain].correct++;
        });

        const totalQuestions = questions.length;
        const pctCorrect = totalQuestions > 0 ? correctCount / totalQuestions : 0;

        // Calculate scaled score (0-1000)
        let scaledScore;
        if (mode === 'exam') {
            // Weighted scoring for exam mode
            let weightedScore = 0;
            let totalWeight = 0;

            Object.entries(domainBreakdown).forEach(([d, data]) => {
                if (data.total > 0) {
                    const domainPct = data.correct / data.total;
                    const weight = DOMAIN_WEIGHTS[d];
                    weightedScore += domainPct * weight;
                    totalWeight += weight;
                }
            });

            const normalizedScore = totalWeight > 0 ? weightedScore / totalWeight : 0;
            // Scale to 200-1000 range (CISSP-like)
            scaledScore = Math.round(200 + normalizedScore * 800);
        } else {
            scaledScore = Math.round(200 + pctCorrect * 800);
        }

        const passed = scaledScore >= PASSING_SCORE;

        return {
            totalQuestions,
            correctCount,
            incorrectCount: totalQuestions - correctCount,
            pctCorrect: Math.round(pctCorrect * 100),
            scaledScore,
            passed,
            domainBreakdown,
            mode
        };
    }

    function getDomainName(domain) {
        return DOMAIN_NAMES[domain] || `Domain ${domain}`;
    }

    function getDomainNames() {
        return { ...DOMAIN_NAMES };
    }

    function getDomainWeights() {
        return { ...DOMAIN_WEIGHTS };
    }

    return {
        calculateResults,
        getDomainName,
        getDomainNames,
        getDomainWeights,
        PASSING_SCORE,
        PASSING_PCT
    };
})();
