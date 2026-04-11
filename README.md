# CISSP Exam Simulator

A professional-grade, frontend-only web application for CISSP certification preparation. Supports full exam simulation and domain-specific training modes with adaptive difficulty.

## Features

- **Full Exam Mode** - Simulates the real CISSP CAT exam (125-175 adaptive questions, 4-hour timer)
- **Domain Training Mode** - Focus on any of the 8 domains with configurable count, difficulty, timer, and feedback
- **Adaptive Difficulty Engine** - Questions adjust based on performance
- **Detailed Results** - Scaled score (0-1000), pass/fail indicator, domain breakdown
- **Answer Review** - Review all answers with detailed explanations
- **Performance Stats** - Historical tracking, weak domain detection, recommended training
- **Dark Mode** - Eye-friendly dark theme
- **Keyboard Shortcuts** - A-D to answer, N/P to navigate, M to mark
- **localStorage Persistence** - All data stored locally in browser

## All 8 CISSP Domains

1. Security and Risk Management
2. Asset Security
3. Security Architecture and Engineering
4. Communication and Network Security
5. Identity and Access Management (IAM)
6. Security Assessment and Testing
7. Security Operations
8. Software Development Security

## Local Usage

Just open `index.html` in a browser:

```bash
# Option 1: Direct open
xdg-open index.html

# Option 2: Simple Python HTTP server
python3 -m http.server 8000
# Then browse to http://localhost:8000
```

No build step, no dependencies, no backend required.

## GitHub Pages Deployment

1. Push to your GitHub repository
2. Go to **Settings** &rarr; **Pages**
3. Source: Select branch (e.g. `main`)
4. Folder: `/ (root)`
5. Save - your app will be live at `https://<user>.github.io/<repo>/`

## Project Structure

```
/
|-- index.html              # Main HTML shell
|-- css/
|   `-- styles.css          # All styles (light/dark theme)
|-- data/
|   `-- questions.js        # Question database (240 original questions, 30 per domain)
|-- js/
|   |-- app.js              # Main application controller
|   |-- services/
|   |   |-- adaptive.js     # Adaptive difficulty engine
|   |   |-- scoring.js      # Scoring and pass/fail logic
|   |   |-- storage.js      # localStorage persistence
|   |   `-- timer.js        # Countdown timer service
|   `-- components/
|       `-- ui.js           # UI rendering helpers
`-- README.md
```

## Disclaimer

All questions in this simulator are **original** and written specifically for this project. No copyrighted exam content from ISC2 or any commercial prep source is used. Questions are designed to match CISSP-style thinking and difficulty for educational purposes only.

This tool is for study preparation - passing this simulator does not guarantee passing the real CISSP exam.
