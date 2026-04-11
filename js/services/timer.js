/**
 * Timer Service - Countdown timer for exam mode
 */
const TimerService = (() => {
    let totalSeconds = 0;
    let remainingSeconds = 0;
    let intervalId = null;
    let onTickCallback = null;
    let onExpireCallback = null;
    let elapsedSeconds = 0;

    function start(durationSeconds, onTick, onExpire) {
        stop();
        totalSeconds = durationSeconds;
        remainingSeconds = durationSeconds;
        elapsedSeconds = 0;
        onTickCallback = onTick;
        onExpireCallback = onExpire;

        intervalId = setInterval(() => {
            remainingSeconds--;
            elapsedSeconds++;

            if (onTickCallback) {
                onTickCallback(remainingSeconds, totalSeconds);
            }

            if (remainingSeconds <= 0) {
                stop();
                if (onExpireCallback) onExpireCallback();
            }
        }, 1000);

        // Initial tick
        if (onTickCallback) {
            onTickCallback(remainingSeconds, totalSeconds);
        }
    }

    function stop() {
        if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
        }
    }

    function getElapsed() {
        return elapsedSeconds;
    }

    function getRemaining() {
        return remainingSeconds;
    }

    function isRunning() {
        return intervalId !== null;
    }

    function formatTime(seconds) {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    return {
        start,
        stop,
        getElapsed,
        getRemaining,
        isRunning,
        formatTime
    };
})();
