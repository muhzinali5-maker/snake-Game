(() => {
  const GRID = 20;
  const CELL = 24;
  const SIZE = GRID * CELL;
  const TICK_MS = 110;

  const canvas = document.getElementById("board");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const overlay = document.getElementById("overlay");
  const finalScoreEl = document.getElementById("final-score");
  const restartBtn = document.getElementById("restart");

  canvas.width = SIZE;
  canvas.height = SIZE;

  const DIRS = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
  };

  let snake;
  let dir;
  let queuedDir;
  let food;
  let score;
  let alive;
  let lastTick;
  let rafId;

  function cellEquals(a, b) {
    return a.x === b.x && a.y === b.y;
  }

  function randomEmptyCell() {
    const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
    let x;
    let y;
    do {
      x = Math.floor(Math.random() * GRID);
      y = Math.floor(Math.random() * GRID);
    } while (occupied.has(`${x},${y}`));
    return { x, y };
  }

  function reset() {
    const mid = Math.floor(GRID / 2);
    snake = [
      { x: mid, y: mid },
      { x: mid - 1, y: mid },
      { x: mid - 2, y: mid },
    ];
    dir = { x: 1, y: 0 };
    queuedDir = dir;
    score = 0;
    alive = true;
    food = randomEmptyCell();
    lastTick = 0;
    scoreEl.textContent = "0";
    overlay.classList.add("hidden");
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function opposite(a, b) {
    return a.x === -b.x && a.y === -b.y;
  }

  function step() {
    dir = queuedDir;
    const head = snake[0];
    const next = {
      x: head.x + dir.x,
      y: head.y + dir.y,
    };

    const hitWall = next.x < 0 || next.x >= GRID || next.y < 0 || next.y >= GRID;
    const hitSelf = snake.some((part) => cellEquals(part, next));

    if (hitWall || hitSelf) {
      alive = false;
      finalScoreEl.textContent = String(score);
      overlay.classList.remove("hidden");
      restartBtn.focus();
      return;
    }

    snake.unshift(next);

    if (cellEquals(next, food)) {
      score += 10;
      scoreEl.textContent = String(score);
      food = randomEmptyCell();
    } else {
      snake.pop();
    }
  }

  function drawCell(x, y, fill, radius = 6) {
    const px = x * CELL;
    const py = y * CELL;
    const pad = 2;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(px + pad, py + pad, CELL - pad * 2, CELL - pad * 2, radius);
    ctx.fill();
  }

  function draw() {
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, SIZE, SIZE);

    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;
    for (let i = 1; i < GRID; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 0);
      ctx.lineTo(i * CELL, SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL);
      ctx.lineTo(SIZE, i * CELL);
      ctx.stroke();
    }

    drawCell(food.x, food.y, "#f43f5e", 10);

    snake.forEach((part, i) => {
      drawCell(part.x, part.y, i === 0 ? "#4ade80" : "#22c55e", i === 0 ? 8 : 5);
    });
  }

  function loop(time) {
    if (!alive) return;

    if (!lastTick) lastTick = time;
    if (time - lastTick >= TICK_MS) {
      step();
      lastTick = time;
    }

    draw();
    rafId = requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", (event) => {
    const nextDir = DIRS[event.key];
    if (!nextDir) return;

    event.preventDefault();
    if (!opposite(nextDir, dir)) {
      queuedDir = nextDir;
    }
  });

  restartBtn.addEventListener("click", reset);

  reset();
})();
