document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const instructions = document.getElementById('instructions');
    const ruleDisplay = document.getElementById('rule-display');
    const challengeDisplay = document.getElementById('challenge-display');
    const targetKeyDisplay = document.getElementById('target-key');
    const realKeyDisplay = document.getElementById('real-key'); // This will be repurposed to show only one key
    const timerBar = document.getElementById('timer-bar');
    const timerContainer = document.getElementById('timer-container');
    const scoreDisplay = document.getElementById('score-display');
    const startButton = document.getElementById('start-button');
    const gameOverScreen = document.getElementById('game-over-screen');
    const finalScore = document.getElementById('final-score');
    const restartButton = document.getElementById('restart-button');

    // Game Constants
    const keys = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const initialTime = 2500; // 2.5 seconds for more pressure
    const GameMode = {
        NORMAL: 'NORMAL', // Press the key shown
        REVERSE: 'REVERSE'  // Do NOT press the key shown
    };

    // Game State
    let score = 0;
    let timerInterval;
    let currentChallenge = { key: '', mode: GameMode.NORMAL };
    let turnsUntilSwitch = 0;

    // --- UI Text --- //
    const ruleText = {
        [GameMode.NORMAL]: '規則：按下指定的按鍵',
        [GameMode.REVERSE]: '規則：<span style="color: #ff3b30;">不要</span> 按下指定的按鍵！'
    };

    // --- Event Listeners --- //
    startButton.addEventListener('click', startGame);
    restartButton.addEventListener('click', startGame);
    document.addEventListener('keydown', handleKeyPress);

    function startGame() {
        score = 0;
        updateScoreDisplay();
        currentChallenge.mode = GameMode.NORMAL;
        setTurnsUntilSwitch();

        // Update UI
        startButton.classList.add('hidden');
        gameOverScreen.classList.add('hidden');
        instructions.classList.remove('hidden');
        challengeDisplay.classList.remove('hidden');
        timerContainer.classList.remove('hidden');
        
        // Hide the second key display from the old game
        document.querySelector('.key-instruction:nth-child(2)').classList.add('hidden');
        targetKeyDisplay.parentElement.querySelector('span').textContent = '按鍵';

        updateRuleDisplay();
        generateNewChallenge();
    }

    function generateNewChallenge() {
        // Check if it's time to switch the rule
        turnsUntilSwitch--;
        if (turnsUntilSwitch <= 0) {
            switchRule();
        }

        const randomKey = keys[Math.floor(Math.random() * keys.length)];
        currentChallenge.key = randomKey;

        // Update display (only one key now)
        targetKeyDisplay.textContent = randomKey;

        resetTimer();
        startTimer();
    }

    function handleKeyPress(event) {
        if (challengeDisplay.classList.contains('hidden')) return;

        const keyPressed = event.key.toUpperCase();
        if (!keys.includes(keyPressed)) return; // Ignore non-alpha keys

        let isCorrect = false;
        if (currentChallenge.mode === GameMode.NORMAL) {
            isCorrect = (keyPressed === currentChallenge.key);
        } else { // REVERSE mode
            isCorrect = (keyPressed !== currentChallenge.key);
        }

        if (isCorrect) {
            score++;
            updateScoreDisplay();
            generateNewChallenge();
        } else {
            endGame();
        }
    }

    function switchRule() {
        currentChallenge.mode = (currentChallenge.mode === GameMode.NORMAL) ? GameMode.REVERSE : GameMode.NORMAL;
        setTurnsUntilSwitch();
        updateRuleDisplay(true); // Pass true to trigger animation
    }

    function setTurnsUntilSwitch() {
        // Switch rule in the next 3 to 7 turns
        turnsUntilSwitch = Math.floor(Math.random() * 5) + 3;
    }

    function updateRuleDisplay(isSwitching = false) {
        ruleDisplay.innerHTML = ruleText[currentChallenge.mode];
        if (isSwitching) {
            ruleDisplay.classList.add('rule-flash');
            // Remove class after animation ends to allow re-triggering
            setTimeout(() => ruleDisplay.classList.remove('rule-flash'), 600);
        }
    }

    function startTimer() {
        let currentTime = initialTime;
        const startTime = Date.now();
        timerInterval = setInterval(() => {
            const elapsedTime = Date.now() - startTime;
            const remainingTime = initialTime - elapsedTime;
            const width = (remainingTime / initialTime) * 100;
            timerBar.style.width = `${Math.max(0, width)}%`;

            if (width < 25) timerBar.style.backgroundColor = '#ff3b30';
            else if (width < 50) timerBar.style.backgroundColor = '#ff9500';
            else timerBar.style.backgroundColor = '#34c759';

            if (remainingTime <= 0) {
                endGame();
            }
        }, 10);
    }

    function resetTimer() {
        clearInterval(timerInterval);
    }

    function endGame() {
        clearInterval(timerInterval);
        challengeDisplay.classList.add('hidden');
        timerContainer.classList.add('hidden');
        gameOverScreen.classList.remove('hidden');
        instructions.textContent = '你被自己的習慣打臉啦！';
        finalScore.textContent = score;
    }

    function updateScoreDisplay() {
        scoreDisplay.textContent = `分數：${score}`;
    }
});