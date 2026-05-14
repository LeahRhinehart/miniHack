class Minesweeper {
    constructor(rows, cols, mines) {
        this.rows = rows;
        this.cols = cols;
        this.mineCount = mines;
        this.board = [];
        this.revealed = [];
        this.flagged = [];
        this.gameOver = false;
        this.won = false;
        this.startTime = null;
        this.timerInterval = null;
        this.firstClick = true;
        this.initGame();
    }

    initGame() {
        this.board = Array(this.rows).fill(null).map(() => Array(this.cols).fill(0));
        this.revealed = Array(this.rows).fill(null).map(() => Array(this.cols).fill(false));
        this.flagged = Array(this.rows).fill(null).map(() => Array(this.cols).fill(false));
        this.gameOver = false;
        this.won = false;
        this.firstClick = true;
        this.startTime = null;
        if (this.timerInterval) clearInterval(this.timerInterval);
    }

    placeMines(excludeRow, excludeCol) {
        let placed = 0;
        while (placed < this.mineCount) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);

            if ((row !== excludeRow || col !== excludeCol) && this.board[row][col] !== 'M') {
                this.board[row][col] = 'M';
                placed++;
            }
        }
        this.calculateNumbers();
    }

    calculateNumbers() {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.board[r][c] !== 'M') {
                    this.board[r][c] = this.countAdjacentMines(r, c);
                }
            }
        }
    }

    countAdjacentMines(row, col) {
        let count = 0;
        for (let r = row - 1; r <= row + 1; r++) {
            for (let c = col - 1; c <= col + 1; c++) {
                if (r >= 0 && r < this.rows && c >= 0 && c < this.cols && this.board[r][c] === 'M') {
                    count++;
                }
            }
        }
        return count;
    }

    getAdjacentCells(row, col) {
        const adjacent = [];
        for (let r = row - 1; r <= row + 1; r++) {
            for (let c = col - 1; c <= col + 1; c++) {
                if (r >= 0 && r < this.rows && c >= 0 && c < this.cols && (r !== row || c !== col)) {
                    adjacent.push([r, c]);
                }
            }
        }
        return adjacent;
    }

    revealCell(row, col) {
        if (this.gameOver || this.won || this.revealed[row][col]) return false;

        if (this.firstClick) {
            this.placeMines(row, col);
            this.firstClick = false;
            this.startTimer();
        }

        if (this.flagged[row][col]) return false;

        this.revealed[row][col] = true;

        if (this.board[row][col] === 'M') {
            this.gameOver = true;
            this.revealAllMines();
            return true;
        }

        if (this.board[row][col] === 0) {
            this.floodFill(row, col);
        }

        this.checkWin();
        return true;
    }

    floodFill(row, col) {
        const queue = [[row, col]];
        const visited = new Set();

        while (queue.length > 0) {
            const [r, c] = queue.shift();
            const key = `${r},${c}`;

            if (visited.has(key)) continue;
            visited.add(key);

            if (this.revealed[r][c]) continue;
            this.revealed[r][c] = true;

            if (this.board[r][c] === 0) {
                for (const [nr, nc] of this.getAdjacentCells(r, c)) {
                    if (!visited.has(`${nr},${nc}`)) {
                        queue.push([nr, nc]);
                    }
                }
            }
        }
    }

    revealAllMines() {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.board[r][c] === 'M') {
                    this.revealed[r][c] = true;
                }
            }
        }
    }

    toggleFlag(row, col) {
        if (this.gameOver || this.won || this.revealed[row][col]) return false;

        if (this.firstClick) {
            this.placeMines(row, col);
            this.firstClick = false;
            this.startTimer();
        }

        this.flagged[row][col] = !this.flagged[row][col];
        return true;
    }

    checkWin() {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.board[r][c] !== 'M' && !this.revealed[r][c]) {
                    return;
                }
            }
        }
        this.won = true;
        this.stopTimer();
    }

    startTimer() {
        this.startTime = Date.now();
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            document.getElementById('timer').textContent = elapsed;
        }, 100);
    }

    stopTimer() {
        if (this.timerInterval) clearInterval(this.timerInterval);
    }

    getRemainingFlags() {
        const flaggedCount = this.flagged.reduce((sum, row) => sum + row.filter(f => f).length, 0);
        return Math.max(0, this.mineCount - flaggedCount);
    }
}

let game;
const difficulties = {
    easy: { rows: 8, cols: 8, mines: 10 },
    medium: { rows: 12, cols: 12, mines: 30 },
    hard: { rows: 16, cols: 16, mines: 99 }
};

function initializeGame() {
    const difficulty = document.getElementById('difficulty').value;
    const { rows, cols, mines } = difficulties[difficulty];
    game = new Minesweeper(rows, cols, mines);
    renderBoard();
    updateGameInfo();
}

function renderBoard() {
    const boardElement = document.getElementById('gameBoard');
    boardElement.innerHTML = '';
    boardElement.style.gridTemplateColumns = `repeat(${game.cols}, 1fr)`;

    for (let r = 0; r < game.rows; r++) {
        for (let c = 0; c < game.cols; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = r;
            cell.dataset.col = c;

            if (game.revealed[r][c]) {
                cell.classList.add('revealed');
                if (game.board[r][c] === 'M') {
                    cell.classList.add('mine');
                    cell.textContent = '💣';
                } else if (game.board[r][c] === 0) {
                    cell.classList.add('empty');
                    cell.textContent = '';
                } else {
                    cell.classList.add(`cell-number-${game.board[r][c]}`);
                    cell.textContent = game.board[r][c];
                }
            } else if (game.flagged[r][c]) {
                cell.classList.add('flagged');
                cell.innerHTML = '<span class="flag-icon">🚩</span>';
            }

            cell.addEventListener('click', (e) => {
                e.preventDefault();
                game.revealCell(r, c);
                renderBoard();
                updateGameInfo();
                checkGameStatus();
            });

            cell.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                game.toggleFlag(r, c);
                renderBoard();
                updateGameInfo();
            });

            boardElement.appendChild(cell);
        }
    }
}

function updateGameInfo() {
    document.getElementById('flagCount').textContent = game.getRemainingFlags();
}

function checkGameStatus() {
    const statusElement = document.getElementById('status');
    if (game.gameOver) {
        statusElement.textContent = '💣 Game Over!';
        statusElement.style.color = 'var(--danger-color)';
        game.stopTimer();
    } else if (game.won) {
        statusElement.textContent = '🎉 You Won!';
        statusElement.style.color = 'var(--success-color)';
        game.stopTimer();
    } else {
        statusElement.textContent = 'Playing';
        statusElement.style.color = 'var(--primary-color)';
    }
}

document.getElementById('newGameBtn').addEventListener('click', initializeGame);
document.getElementById('difficulty').addEventListener('change', initializeGame);

initializeGame();