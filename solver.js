// Pure puzzle logic without any DOM access, so it can be tested with Node.

const BOARD_SIZE = 8;

const knightMoves = [
    [2, 1], [2, -1], [-2, 1], [-2, -1],
    [1, 2], [1, -2], [-1, 2], [-1, -2]
];

// All free squares the knight can reach from (row, col).
// "board" is a 2D array in which true means "already visited".
function getLegalMoves(board, row, col) {
    const moves = [];

    for (const [dx, dy] of knightMoves) {
        const newRow = row + dx;
        const newCol = col + dy;

        if (board[newRow]?.[newCol] === false) {
            moves.push({ row: newRow, col: newCol });
        }
    }

    return moves;
}

// Warnsdorff's rule: try the square with the fewest onward moves first.
function getSortedMoves(board, row, col) {
    return getLegalMoves(board, row, col)
        .map(move => ({ ...move, options: getLegalMoves(board, move.row, move.col).length }))
        .sort((a, b) => a.options - b.options);
}

// Checks whether the tour can no longer be finished from the current position.
// Every free square needs a way in and a way out, only the last one needs no
// way out. So a free square without neighbours, or two free squares with a
// single neighbour, make a full tour impossible.
function isDeadEnd(board, current) {
    let squaresWithOneNeighbour = 0;

    for (let row = 0; row < board.length; row++) {
        for (let col = 0; col < board.length; col++) {
            if (board[row][col]) continue;

            const nextToKnight = knightMoves.some(
                ([dx, dy]) => row + dx === current.row && col + dy === current.col
            );
            const neighbours = getLegalMoves(board, row, col).length + (nextToKnight ? 1 : 0);

            if (neighbours === 0) return true;
            if (neighbours === 1) squaresWithOneNeighbour++;
            if (squaresWithOneNeighbour > 1) return true;
        }
    }

    return false;
}

// Continues the given path until every square has been visited.
// Returns { status, path } with one of these statuses:
//   "solved"     - path contains the full tour, starting with the given moves
//   "impossible" - every option was checked, there is no solution
//   "unknown"    - stopped after maxSteps so that the browser does not freeze
function solveTour(startPath, size = BOARD_SIZE, maxSteps = 100000) {
    const board = Array.from({ length: size }, () => Array(size).fill(false));
    const path = startPath.map(({ row, col }) => ({ row, col }));
    path.forEach(({ row, col }) => { board[row][col] = true; });

    let steps = 0;

    function search() {
        if (path.length === size * size) return "solved";
        if (++steps > maxSteps) return "unknown";

        const current = path[path.length - 1];
        if (isDeadEnd(board, current)) return "impossible";

        for (const { row, col } of getSortedMoves(board, current.row, current.col)) {
            board[row][col] = true;
            path.push({ row, col });

            const status = search();
            if (status !== "impossible") return status;

            path.pop();
            board[row][col] = false;
        }

        return "impossible";
    }

    const status = search();
    return { status, path: status === "solved" ? path : null };
}

// Used by the tests. In the browser the functions are simply global.
if (typeof module !== "undefined") {
    module.exports = { BOARD_SIZE, getLegalMoves, isDeadEnd, solveTour };
}
