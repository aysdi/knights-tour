// User interface: draws the board and reacts to clicks.
// The puzzle logic itself is in solver.js.

// All squares visited so far. The knight stands on the last one.
let path = [];
let animationTimeout = null;

const boardElement = document.querySelector(".board");
const resetButton = document.getElementById("reset-button");
const undoButton = document.getElementById("undo-button");
const solveButton = document.getElementById("solve-button");
const speedSlider = document.getElementById("speed-slider");
const counter = document.getElementById("counter");
const messageBox = document.getElementById("message");

const knight = createImage("assets/pixel-knight.png", "knight");

createBoard();
render();

boardElement.addEventListener("click", (event) => {
    const square = event.target.closest(".square");
    if (!square || animationTimeout) return;

    // the first square is free to choose, after that only legal moves count
    if (path.length > 0 && !square.classList.contains("highlight")) return;

    path.push({ row: Number(square.dataset.row), col: Number(square.dataset.col) });
    render();
    checkGameState();
});

resetButton.addEventListener("click", () => {
    stopAnimation();
    path = [];
    clearMessage();
    render();
});

undoButton.addEventListener("click", () => {
    path.pop();
    clearMessage();
    render();
});

solveButton.addEventListener("click", () => {
    const result = solveTour(path);

    if (result.status === "solved") {
        clearMessage();
        animateTour(result.path);
    } else if (result.status === "impossible") {
        showMessage("no solution exists from this position. try undo.");
    } else {
        showMessage("no solution found in time. try undo.");
    }
});

function createBoard() {
    for (let row = BOARD_SIZE - 1; row >= 0; row--) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const square = document.createElement("div");
            square.classList.add("square", (row + col) % 2 ? "black" : "white");

            square.dataset.row = row;
            square.dataset.col = col;
            square.dataset.pos = String.fromCharCode(65 + col) + (row + 1);

            boardElement.appendChild(square);
        }
    }
}

// Redraws everything that depends on the current path.
function render() {
    document.querySelectorAll(".move-number, .highlight-overlay").forEach(element => element.remove());
    document.querySelectorAll(".square").forEach(square => square.classList.remove("visited", "highlight"));
    knight.remove();

    path.forEach((position, index) => {
        const square = getSquare(position);
        square.classList.add("visited");

        if (index === path.length - 1) {
            square.appendChild(knight);
        } else {
            const label = document.createElement("span");
            label.classList.add("move-number");
            label.textContent = index + 1;
            square.appendChild(label);
        }
    });

    if (!animationTimeout) {
        currentLegalMoves().forEach(position => {
            const square = getSquare(position);
            square.classList.add("highlight");
            square.appendChild(createImage("assets/highlightViable.png", "highlight-overlay"));
        });
    }

    const playing = path.length > 0 && !animationTimeout;
    boardElement.classList.toggle("has-knight", path.length > 0);
    undoButton.classList.toggle("hidden", !playing);
    solveButton.classList.toggle("hidden", !playing || isComplete());
    counter.textContent = `${path.length} / ${BOARD_SIZE * BOARD_SIZE}`;
}

function currentLegalMoves() {
    if (path.length === 0) return [];

    const visited = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(false));
    path.forEach(({ row, col }) => { visited[row][col] = true; });

    const { row, col } = path[path.length - 1];
    return getLegalMoves(visited, row, col);
}

function isComplete() {
    return path.length === BOARD_SIZE * BOARD_SIZE;
}

function checkGameState() {
    if (isComplete()) {
        showMessage("the knight has completed his tour!", true);
    } else if (currentLegalMoves().length === 0) {
        showMessage("no more legal moves. try undo or reset.");
    }
}

// Plays the missing moves one by one, the moves already made stay on the board.
function animateTour(solution) {
    function moveNext() {
        path.push(solution[path.length]);

        animationTimeout = isComplete() ? null : setTimeout(moveNext, getAnimationDelay());
        render();

        if (isComplete()) checkGameState();
    }

    moveNext();
}

// The slider value is the number of moves per second.
// It is read before every move, so it also works while the animation is running.
function getAnimationDelay() {
    return 1000 / Number(speedSlider.value);
}

function stopAnimation() {
    clearTimeout(animationTimeout);
    animationTimeout = null;
}

function getSquare({ row, col }) {
    return document.querySelector(`.square[data-row="${row}"][data-col="${col}"]`);
}

function createImage(src, className) {
    const image = document.createElement("img");
    image.src = src;
    image.alt = "";
    image.classList.add(className);
    return image;
}

function showMessage(text, isSuccess = false) {
    messageBox.textContent = text;
    messageBox.classList.toggle("success", isSuccess);
    messageBox.classList.toggle("error", !isSuccess);
}

function clearMessage() {
    messageBox.textContent = "";
}
