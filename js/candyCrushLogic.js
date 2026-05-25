setTimeout (checkAuth,300);

const rows = 9;
const cols = 8;
const itemTypes = 7;
let currTile;
let otherTile;
let score = 0;

const userEmail = localStorage.getItem("currentUserEmail");
const users = getUsers();
const currentUser = users.find(u => u.email === localStorage.getItem("currentUserEmail"));
let maxScore = currentUser.maxScore || 0;
const maxScoreDisplay = document.getElementById("maxScoreVal");
maxScoreDisplay.innerHTML = maxScore;

document.addEventListener("DOMContentLoaded", displayGreeting);

const imagesMap = {
    1: '../images/1.png',
    2: '../images/2.png',
    3: '../images/3.png',
    4: '../images/4.png',
    5: '../images/5.png',
    6: '../images/6.png',
    7: '../images/7.png'
}

const gameBoard = document.getElementById("gameBoard");
let board = [];

function createBoard() {
    board = [];
    for (let r = 0; r < rows; r++) {
        board[r] = [];
        for (let c = 0; c < cols; c++) {
            const randomIndex = Math.floor(Math.random() * itemTypes) + 1;
            board[r][c] = randomIndex;
        }
    }
    buildBoard();
    gameStep();
    updateDisplay();
}

function buildBoard() {
    gameBoard.innerHTML = "";
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const itemsGame = document.createElement("img");
            itemsGame.src = imagesMap[board[r][c]];
            itemsGame.classList.add("itemsGame");
            itemsGame.id = r + "-" + c;

            itemsGame.draggable = true;
            itemsGame.addEventListener("dragstart", dragStart);
            itemsGame.addEventListener("dragover", e => e.preventDefault());
            itemsGame.addEventListener("drop", dragDrop);
            itemsGame.addEventListener("dragend", dragEnd);

            gameBoard.appendChild(itemsGame);
        }
    }
}

function dragStart() {
    currTile = this;
}

function dragDrop() {
    otherTile = this;
}

function dragEnd() {
    if (!otherTile || !currTile || currTile === otherTile)
        return;

    let rCurr = parseInt(currTile.id.split("-")[0]);
    let cCurr = parseInt(currTile.id.split("-")[1]);
    let rOth = parseInt(otherTile.id.split("-")[0]);
    let cOth = parseInt(otherTile.id.split("-")[1]);

    let isAround = (
        (Math.abs(rCurr - rOth) === 1 && cCurr === cOth) ||
        (Math.abs(cCurr - cOth) === 1 && rCurr === rOth)
    );

    if (isAround) {
        swapTiles(rCurr, cCurr, rOth, cOth);

        if (
            getMatchList(rCurr, cCurr, true).length || getMatchList(rCurr, cCurr, false).length ||
            getMatchList(rOth, cOth, true).length || getMatchList(rOth, cOth, false).length
        ) {
            gameStep();
            resetTimer();
            updateDisplay();
        } else {
            swapTiles(rCurr, cCurr, rOth, cOth);
            updateDisplay();
        }
    }
    currTile = null;
    otherTile = null;
}

function swapTiles(r1, c1, r2, c2) {
    let temp = board[r1][c1];
    board[r1][c1] = board[r2][c2];
    board[r2][c2] = temp;
}

function updateDisplay() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const itemsGame = document.getElementById(r + "-" + c);
            const value = board[r][c];
            if (value) {
                itemsGame.src = imagesMap[value];
                itemsGame.style.visibility = "visible";
                itemsGame.classList.remove("fadeOut");
            }
            else {
                itemsGame.style.visibility = "hidden";
                itemsGame.classList.add("fadeOut");
            }
        }
    }
}

function getMatchList(localRow, localCol, isVertical) {
    let r = localRow;
    let c = localCol;
    let matchList = [];
    let thisCandy = board[r][c];
    if (thisCandy === null)
        return [];
    matchList.push({ r, c });
    [1, -1].forEach(direction => {
        r = localRow;
        c = localCol;
        while (true) {
            isVertical ? r += direction : c += direction;
            if (r < 0 || c < 0 || r >= rows || c >= cols) break;
            if (thisCandy === board[r][c])
                matchList.push({ r, c });
            else
                break;
        }
    });
    return matchList.length >= 3 ? matchList : [];
}

function checkAndRemoveMatches() {
    let found = false;
    let marked = [];

    for (let r = 0; r < rows; r++) {
        marked[r] = [];
        for (let c = 0; c < cols; c++) {
            marked[r][c] = false;
        }
    }

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            [true, false].forEach(isVertical =>
                getMatchList(r, c, isVertical).forEach(e => marked[e.r][e.c] = true)
            );
        }
    }

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (marked[r][c]) {
                board[r][c] = null;
                let candyImg = document.getElementById(r + "-" + c);
                candyImg.src = '';
                found = true;
            }
        }
    }
    return found;
}

function dropCandies() {
    for (let c = 0; c < cols; c++) {
        let emptySpaces = 0;
        for (let r = rows - 1; r >= 0; r--) {
            if (board[r][c] === null) {
                emptySpaces++;
                score += 10;
            }
            else if (emptySpaces > 0) {
                board[r + emptySpaces][c] = board[r][c];
                board[r][c] = null;
            }
        }
    }
    updateScoreDisplay();
    updateDisplay();
}

function fillEmptySpaces() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (board[r][c] === null) {
                board[r][c] = Math.floor(Math.random() * itemTypes) + 1;
            }
        }
    }
    updateDisplay();
}

function updateScoreDisplay() {
    let scoreElement = document.getElementById("scoreVal");
    if (scoreElement) {
        scoreElement.innerHTML = score;
    }

    if (score > maxScore) {
        maxScore = score;
        syncHighScoreToUsersArray(maxScore);
        let maxScoreElement = document.getElementById("maxScoreVal");
        if (maxScoreElement) {
            maxScoreElement.innerHTML = maxScore;
        }
    }
}

function gameStep() {
    if (checkAndRemoveMatches()) {
        updateDisplay();
        setTimeout(() => {
            dropCandies();
            setTimeout(() => {
                fillEmptySpaces();
                gameStep();
            }, 400);
        }, 300);
    }
}

let timeLeft = 30;
let timerInterval;
const totalTime = 30;

const progressCircle = document.querySelector('.progress');
const timeDisplay = document.getElementById('timeLeft');

function startTimer() {
    clearInterval(timerInterval);
    timeLeft = totalTime;
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        timeLeft--;

        if (timeLeft <= 0) {
            timeLeft = 0;
            clearInterval(timerInterval);
            updateTimerDisplay();
            showGameOver();
            return;
        }

        updateTimerDisplay();
    }, 1000);
}

function updateTimerDisplay() {
    timeDisplay.innerText = timeLeft;

    if (timeLeft <= 10) {
        timeDisplay.classList.add('critical');
        progressCircle.classList.add('criticalCircle');
    } else {
        timeDisplay.classList.remove('critical');
        progressCircle.classList.remove('criticalCircle');
    }
}

const instructionsModal = document.getElementById("instructionsModal");
const helpBtn = document.getElementById("helpBtn");
const closeBtn = document.querySelector(".closeBtn");
const closeModalBtn = document.getElementById("closeModalBtn");

helpBtn.onclick = function () {
    instructionsModal.style.display = "flex";
    clearInterval(timerInterval);
}

const hideModal = () => {
    instructionsModal.style.display = "none";
    startTimer();
}

closeBtn.onclick = hideModal;
closeModalBtn.onclick = hideModal;

window.onclick = function (event) {
    if (event.target == instructionsModal) {
        hideModal();
    }
}

function showGameOver() {
    const topThree = getTopThreeScores();
    const listContainer = document.getElementById('leaderboardList');
    const yourScore=document.getElementById('currUserScore');
    yourScore.innerHTML="Your Score:  "+score+" pts";

    if (listContainer) {
        listContainer.innerHTML = '';
        topThree.forEach((user, index) => {
            const row = document.createElement('div');
            row.className = 'leaderboardRow';
            row.innerHTML = `
                <span>${user.name}</span>
                <span class="scoreBold">${user.maxScore || 0} pts</span>
            `;
            listContainer.appendChild(row);
        });
    }
    const endScreen = document.getElementById('endGameScreen');
    if (endScreen) {
        endScreen.style.display = 'flex';
        setTimeout(() => {
            endScreen.classList.add('showScreen');
        }, 10);
    }
}

function resetTimer() {
    startTimer();
}

startTimer();
createBoard();