const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function nextHead(head, direction) {
  const delta = DIRECTIONS[direction];
  return { x: head.x + delta.x, y: head.y + delta.y };
}

export function isInsideBoard(point, cols, rows) {
  return point.x >= 0 && point.x < cols && point.y >= 0 && point.y < rows;
}

export function isCollisionWithSnake(point, snake) {
  return snake.some((segment) => segment.x === point.x && segment.y === point.y);
}

export function placeFood(snake, cols, rows, random = Math.random) {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const available = [];

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        available.push({ x, y });
      }
    }
  }

  if (available.length === 0) {
    return null;
  }

  const index = Math.floor(random() * available.length);
  return available[index];
}

export function createInitialState(config = {}, random = Math.random) {
  const cols = config.cols ?? 20;
  const rows = config.rows ?? 20;
  const midX = Math.floor(cols / 2);
  const midY = Math.floor(rows / 2);
  const snake = [
    { x: midX, y: midY },
    { x: midX - 1, y: midY },
    { x: midX - 2, y: midY },
  ];

  return {
    cols,
    rows,
    snake,
    direction: "right",
    pendingDirection: "right",
    food: placeFood(snake, cols, rows, random),
    score: 0,
    status: "running",
  };
}

export function queueDirection(state, direction) {
  if (!DIRECTIONS[direction]) {
    return state;
  }

  if (OPPOSITE[state.direction] === direction) {
    return state;
  }

  return {
    ...state,
    pendingDirection: direction,
  };
}

export function stepGame(state, random = Math.random) {
  if (state.status !== "running") {
    return state;
  }

  const direction = state.pendingDirection;
  const head = state.snake[0];
  const newHead = nextHead(head, direction);

  if (!isInsideBoard(newHead, state.cols, state.rows)) {
    return {
      ...state,
      direction,
      status: "gameover",
    };
  }

  const willEat = state.food && newHead.x === state.food.x && newHead.y === state.food.y;
  const bodyToCheck = willEat ? state.snake : state.snake.slice(0, -1);

  if (isCollisionWithSnake(newHead, bodyToCheck)) {
    return {
      ...state,
      direction,
      status: "gameover",
    };
  }

  const nextSnake = willEat
    ? [newHead, ...state.snake]
    : [newHead, ...state.snake.slice(0, -1)];

  const nextFood = willEat
    ? placeFood(nextSnake, state.cols, state.rows, random)
    : state.food;

  return {
    ...state,
    snake: nextSnake,
    direction,
    pendingDirection: direction,
    food: nextFood,
    score: willEat ? state.score + 1 : state.score,
    status: nextFood ? "running" : "gameover",
  };
}

function bootstrap() {
  const board = document.getElementById("board");
  const scoreEl = document.getElementById("score");
  const statusEl = document.getElementById("status");
  const pauseBtn = document.getElementById("pause-btn");
  const restartBtn = document.getElementById("restart-btn");

  if (!board || !scoreEl || !statusEl || !pauseBtn || !restartBtn) {
    return;
  }

  let state = createInitialState();
  let paused = false;

  const cells = [];
  const totalCells = state.cols * state.rows;

  for (let i = 0; i < totalCells; i += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    board.appendChild(cell);
    cells.push(cell);
  }

  function setStatusText() {
    if (state.status === "gameover") {
      statusEl.textContent = "Game over";
      pauseBtn.disabled = true;
      pauseBtn.textContent = "Pause";
      return;
    }

    statusEl.textContent = paused ? "Paused" : "Running";
    pauseBtn.disabled = false;
    pauseBtn.textContent = paused ? "Resume" : "Pause";
  }

  function render() {
    for (const cell of cells) {
      cell.className = "cell";
    }

    for (const segment of state.snake) {
      const index = segment.y * state.cols + segment.x;
      if (cells[index]) {
        cells[index].classList.add("snake");
      }
    }

    if (state.food) {
      const foodIndex = state.food.y * state.cols + state.food.x;
      if (cells[foodIndex]) {
        cells[foodIndex].classList.add("food");
      }
    }

    scoreEl.textContent = String(state.score);
    setStatusText();
  }

  function restart() {
    state = createInitialState();
    paused = false;
    render();
  }

  function togglePause() {
    if (state.status !== "running") {
      return;
    }

    paused = !paused;
    render();
  }

  function handleDirection(direction) {
    if (state.status !== "running") {
      return;
    }

    state = queueDirection(state, direction);
  }

  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();

    if (key === "arrowup" || key === "w") {
      event.preventDefault();
      handleDirection("up");
    } else if (key === "arrowdown" || key === "s") {
      event.preventDefault();
      handleDirection("down");
    } else if (key === "arrowleft" || key === "a") {
      event.preventDefault();
      handleDirection("left");
    } else if (key === "arrowright" || key === "d") {
      event.preventDefault();
      handleDirection("right");
    } else if (key === " ") {
      event.preventDefault();
      togglePause();
    } else if (key === "r") {
      event.preventDefault();
      restart();
    }
  });

  const touchButtons = document.querySelectorAll("[data-dir]");
  for (const button of touchButtons) {
    button.addEventListener("click", () => {
      const dir = button.getAttribute("data-dir");
      if (dir) {
        handleDirection(dir);
      }
    });
  }

  pauseBtn.addEventListener("click", togglePause);
  restartBtn.addEventListener("click", restart);

  const tickMs = 130;
  setInterval(() => {
    if (paused || state.status !== "running") {
      return;
    }

    state = stepGame(state);
    render();
  }, tickMs);

  render();
}

if (typeof document !== "undefined") {
  bootstrap();
}
