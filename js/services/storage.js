/**
 * Storage Service - Handles localStorage persistence for sessions & stats
 */
const StorageService = (() => {
    const KEYS = {
        SESSIONS: 'cissp_sessions',
        CURRENT: 'cissp_current_session',
        SETTINGS: 'cissp_settings'
    };

    function getSessions() {
        try {
            const data = localStorage.getItem(KEYS.SESSIONS);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    }

    function saveSession(session) {
        const sessions = getSessions();
        sessions.unshift(session);
        // Keep last 50 sessions
        if (sessions.length > 50) sessions.length = 50;
        localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
    }

    function clearSessions() {
        localStorage.removeItem(KEYS.SESSIONS);
    }

    function saveCurrentExam(state) {
        localStorage.setItem(KEYS.CURRENT, JSON.stringify(state));
    }

    function getCurrentExam() {
        try {
            const data = localStorage.getItem(KEYS.CURRENT);
            return data ? JSON.parse(data) : null;
        } catch {
            return null;
        }
    }

    function clearCurrentExam() {
        localStorage.removeItem(KEYS.CURRENT);
    }

    function getSettings() {
        try {
            const data = localStorage.getItem(KEYS.SETTINGS);
            return data ? JSON.parse(data) : { theme: 'light' };
        } catch {
            return { theme: 'light' };
        }
    }

    function saveSettings(settings) {
        localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    }

    /**
     * Compute aggregate stats from all saved sessions
     */
    function getStats() {
        const sessions = getSessions();
        if (sessions.length === 0) return null;

        let totalQuestions = 0;
        let totalCorrect = 0;
        let examCount = 0;
        let trainingCount = 0;
        const domainStats = {};

        for (let d = 1; d <= 8; d++) {
            domainStats[d] = { total: 0, correct: 0 };
        }

        sessions.forEach(s => {
            totalQuestions += s.totalQuestions;
            totalCorrect += s.correctCount;
            if (s.mode === 'exam') examCount++;
            else trainingCount++;

            if (s.domainBreakdown) {
                Object.entries(s.domainBreakdown).forEach(([d, data]) => {
                    domainStats[d].total += data.total;
                    domainStats[d].correct += data.correct;
                });
            }
        });

        // Find weak domains (below 65% with at least 5 questions attempted)
        const weakDomains = [];
        Object.entries(domainStats).forEach(([d, data]) => {
            if (data.total >= 5) {
                const pct = Math.round((data.correct / data.total) * 100);
                if (pct < 65) {
                    weakDomains.push({ domain: parseInt(d), pct, total: data.total });
                }
            }
        });
        weakDomains.sort((a, b) => a.pct - b.pct);

        return {
            totalSessions: sessions.length,
            examCount,
            trainingCount,
            totalQuestions,
            totalCorrect,
            overallPct: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
            domainStats,
            weakDomains,
            sessions
        };
    }

    return {
        getSessions,
        saveSession,
        clearSessions,
        saveCurrentExam,
        getCurrentExam,
        clearCurrentExam,
        getSettings,
        saveSettings,
        getStats
    };
})();
