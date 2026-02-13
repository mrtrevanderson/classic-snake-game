import {
  createInitialState,
  placeFood,
  queueDirection,
  stepGame,
} from "./snake.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message} (expected ${expected}, got ${actual})`);
  }
}

function runTests() {
  const results = [];

  function test(name, fn) {
    try {
      fn();
      results.push({ name, ok: true });
    } catch (error) {
      results.push({ name, ok: false, error: error.message });
    }
  }

  test("moves one step in direction each tick", () => {
    let state = createInitialState({ cols: 8, rows: 8 }, () => 0);
    const headX = state.snake[0].x;
    state = stepGame(state, () => 0);
    assertEqual(state.snake[0].x, headX + 1, "Head should move right");
  });

  test("rejects immediate reverse direction", () => {
    let state = createInitialState({ cols: 8, rows: 8 }, () => 0);
    state = queueDirection(state, "left");
    state = stepGame(state, () => 0);
    assertEqual(state.direction, "right", "Direction should remain right");
  });

  test("grows and increments score when eating food", () => {
    let state = createInitialState({ cols: 8, rows: 8 }, () => 0);
    const head = state.snake[0];
    state = {
      ...state,
      food: { x: head.x + 1, y: head.y },
    };
    const oldLength = state.snake.length;

    state = stepGame(state, () => 0);

    assertEqual(state.snake.length, oldLength + 1, "Snake should grow by one");
    assertEqual(state.score, 1, "Score should increment by one");
  });

  test("sets game over on wall collision", () => {
    let state = createInitialState({ cols: 4, rows: 4 }, () => 0);
    state = {
      ...state,
      snake: [
        { x: 3, y: 2 },
        { x: 2, y: 2 },
        { x: 1, y: 2 },
      ],
      direction: "right",
      pendingDirection: "right",
      food: { x: 0, y: 0 },
    };

    state = stepGame(state, () => 0);
    assertEqual(state.status, "gameover", "Status should be gameover after wall hit");
  });

  test("sets game over on self collision", () => {
    const state = {
      cols: 6,
      rows: 6,
      snake: [
        { x: 2, y: 2 },
        { x: 2, y: 1 },
        { x: 3, y: 1 },
        { x: 3, y: 2 },
      ],
      direction: "up",
      pendingDirection: "right",
      food: { x: 5, y: 5 },
      score: 0,
      status: "running",
    };

    const next = stepGame(state, () => 0);
    assertEqual(next.status, "gameover", "Status should be gameover after self hit");
  });

  test("food placement avoids snake cells", () => {
    const snake = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
    ];
    const food = placeFood(snake, 3, 3, () => 0);
    assert(!(food.x === 0 && food.y === 0), "Food should not spawn on snake");
    assert(!(food.x === 1 && food.y === 0), "Food should not spawn on snake");
    assert(!(food.x === 2 && food.y === 0), "Food should not spawn on snake");
  });

  return results;
}

const results = runTests();
const failed = results.filter((result) => !result.ok);

const pre = document.createElement("pre");
pre.textContent = results
  .map((result) => (result.ok ? `PASS ${result.name}` : `FAIL ${result.name}: ${result.error}`))
  .join("\n");

document.body.appendChild(pre);

document.title = failed.length === 0 ? "Tests passing" : "Tests failing";
