import { useEffect, useRef } from 'react';

interface GridCell {
  readonly x: number;
  readonly y: number;
}

type Direction = 0 | 1 | 2 | 3;

interface SnakeLine {
  readonly id: number;
  readonly dashLength: number;
  readonly dashGap: number;
  readonly opacity: number;
  cells: GridCell[];
  transitionPath: GridCell[];
  direction: Direction;
  isTransitioning: boolean;
  stalledSteps: number;
}

const gridSize = 16;
const stepInterval = 240;
const directions = [0, 1, 2, 3] as const;

const vectors: Record<Direction, GridCell> = {
  0: { x: 0, y: -1 },
  1: { x: 1, y: 0 },
  2: { x: 0, y: 1 },
  3: { x: -1, y: 0 },
};

const leftTurns: Record<Direction, Direction> = { 0: 3, 1: 0, 2: 1, 3: 2 };
const rightTurns: Record<Direction, Direction> = { 0: 1, 1: 2, 2: 3, 3: 0 };

const randomInteger = (minimum: number, maximum: number) => (
  Math.floor(Math.random() * (maximum - minimum + 1)) + minimum
);

const getCellKey = (cell: GridCell, columns: number) => cell.y * columns + cell.x;

function createSnakeLine(id: number, columns: number, rows: number, occupied: Map<number, number>) {
  const maximumLength = Math.min(36, columns, rows);
  const minimumLength = Math.min(16, maximumLength);
  if (maximumLength < 2) {
    return null;
  }

  for (let attempt = 0; attempt < 500; attempt += 1) {
    const direction = directions[randomInteger(0, directions.length - 1)];
    const vector = vectors[direction];
    const length = randomInteger(minimumLength, maximumLength);
    const head = {
      x: randomInteger(0, columns - 1),
      y: randomInteger(0, rows - 1),
    };
    const cells: GridCell[] = [];
    let collides = false;

    for (let offset = length - 1; offset >= 0; offset -= 1) {
      const cell = {
        x: head.x - vector.x * offset,
        y: head.y - vector.y * offset,
      };
      if (
        cell.x < 0
        || cell.x >= columns
        || cell.y < 0
        || cell.y >= rows
        || occupied.has(getCellKey(cell, columns))
      ) {
        collides = true;
        break;
      }
      cells.push(cell);
    }

    if (collides) {
      continue;
    }

    const line: SnakeLine = {
      id,
      cells,
      direction,
      dashLength: randomInteger(140, 240),
      dashGap: randomInteger(20, 50),
      opacity: 0.18 + Math.random() * 0.12,
      transitionPath: cells,
      stalledSteps: 0,
      isTransitioning: false,
    };
    cells.forEach((cell) => occupied.set(getCellKey(cell, columns), id));
    return line;
  }

  return null;
}

function createSnakeLines(columns: number, rows: number) {
  const occupied = new Map<number, number>();
  const lines: SnakeLine[] = [];
  const targetCount = Math.min(40, Math.max(8, Math.floor((columns * rows) / 140)));

  for (let id = 0; id < targetCount; id += 1) {
    const line = createSnakeLine(id, columns, rows, occupied);
    if (line) {
      lines.push(line);
    }
  }

  return { lines, occupied };
}

function getPreferredDirections(direction: Direction) {
  const left = leftTurns[direction];
  const right = rightTurns[direction];
  const randomTurn = Math.random();
  const preferred = randomTurn < 0.12
    ? left
    : randomTurn < 0.24
      ? right
      : direction;

  return [...new Set([preferred, direction, left, right])];
}

function moveSnakeLine(line: SnakeLine, occupied: Map<number, number>, columns: number, rows: number) {
  const previousCells = line.cells;
  const tail = previousCells[0];
  const head = previousCells[previousCells.length - 1];
  const tailKey = getCellKey(tail, columns);

  for (const direction of getPreferredDirections(line.direction)) {
    const vector = vectors[direction];
    const nextCell = { x: head.x + vector.x, y: head.y + vector.y };
    if (nextCell.x < 0 || nextCell.x >= columns || nextCell.y < 0 || nextCell.y >= rows) {
      continue;
    }

    const nextKey = getCellKey(nextCell, columns);
    const owner = occupied.get(nextKey);
    const followsVacatingTail = owner === line.id && nextKey === tailKey;
    if (owner !== undefined && !followsVacatingTail) {
      continue;
    }

    line.transitionPath = [...previousCells, nextCell];
    line.cells = [...previousCells.slice(1), nextCell];
    occupied.set(nextKey, line.id);
    line.direction = direction;
    line.isTransitioning = true;
    line.stalledSteps = 0;
    return true;
  }

  line.transitionPath = line.cells;
  line.isTransitioning = false;
  line.stalledSteps += 1;
  return false;
}

function respawnSnakeLine(line: SnakeLine, occupied: Map<number, number>, columns: number, rows: number) {
  line.cells.forEach((cell) => occupied.delete(getCellKey(cell, columns)));
  const replacement = createSnakeLine(line.id, columns, rows, occupied);
  if (replacement) {
    return replacement;
  }

  line.cells.forEach((cell) => occupied.set(getCellKey(cell, columns), line.id));
  line.stalledSteps = 0;
  return line;
}

interface CanvasPoint {
  readonly x: number;
  readonly y: number;
}

const toCanvasPoint = (cell: GridCell): CanvasPoint => ({
  x: (cell.x + 0.5) * gridSize,
  y: (cell.y + 0.5) * gridSize,
});

function getPointAlongPath(path: readonly GridCell[], distance: number): CanvasPoint {
  let remainingDistance = Math.max(0, Math.min(distance, (path.length - 1) * gridSize));

  for (let index = 0; index < path.length - 1; index += 1) {
    const from = path[index];
    const to = path[index + 1];
    const segmentLength = (Math.abs(to.x - from.x) + Math.abs(to.y - from.y)) * gridSize;
    if (remainingDistance <= segmentLength) {
      const progress = segmentLength === 0 ? 0 : remainingDistance / segmentLength;
      return {
        x: (from.x + (to.x - from.x) * progress + 0.5) * gridSize,
        y: (from.y + (to.y - from.y) * progress + 0.5) * gridSize,
      };
    }

    remainingDistance -= segmentLength;
  }

  return toCanvasPoint(path[path.length - 1]);
}

function getSnakePathPoints(line: SnakeLine, progress: number): CanvasPoint[] {
  if (!line.isTransitioning) {
    return line.cells.map(toCanvasPoint);
  }

  const startDistance = progress * gridSize;
  const endDistance = startDistance + (line.cells.length - 1) * gridSize;
  const points = [getPointAlongPath(line.transitionPath, startDistance)];
  let pathDistance = 0;

  for (let index = 1; index < line.transitionPath.length - 1; index += 1) {
    const previous = line.transitionPath[index - 1];
    const current = line.transitionPath[index];
    pathDistance += (Math.abs(current.x - previous.x) + Math.abs(current.y - previous.y)) * gridSize;
    if (pathDistance > startDistance && pathDistance < endDistance) {
      points.push(toCanvasPoint(current));
    }
  }

  points.push(getPointAlongPath(line.transitionPath, endDistance));
  return points;
}

function drawRoundedPath(
  context: CanvasRenderingContext2D,
  points: readonly CanvasPoint[],
  cornerRadius: number,
) {
  if (points.length < 2) {
    return;
  }

  const corners = [points[0]];
  for (let index = 1; index < points.length - 1; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const next = points[index + 1];
    const incomingX = current.x - previous.x;
    const incomingY = current.y - previous.y;
    const outgoingX = next.x - current.x;
    const outgoingY = next.y - current.y;
    const crossProduct = incomingX * outgoingY - incomingY * outgoingX;
    const dotProduct = incomingX * outgoingX + incomingY * outgoingY;

    if (Math.abs(crossProduct) > 0.01 || dotProduct < 0) {
      corners.push(current);
    }
  }
  corners.push(points[points.length - 1]);

  context.moveTo(corners[0].x, corners[0].y);
  for (let index = 1; index < corners.length - 1; index += 1) {
    const previous = corners[index - 1];
    const current = corners[index];
    const next = corners[index + 1];
    const incomingLength = Math.hypot(current.x - previous.x, current.y - previous.y);
    const outgoingLength = Math.hypot(next.x - current.x, next.y - current.y);
    const incomingX = current.x - previous.x;
    const incomingY = current.y - previous.y;
    const outgoingX = next.x - current.x;
    const outgoingY = next.y - current.y;
    const crossProduct = incomingX * outgoingY - incomingY * outgoingX;
    const dotProduct = incomingX * outgoingX + incomingY * outgoingY;
    const radius = Math.min(cornerRadius, incomingLength / 2, outgoingLength / 2);

    if (Math.abs(crossProduct) > 0.01 && dotProduct >= 0 && radius > 0) {
      context.arcTo(current.x, current.y, next.x, next.y, radius);
    } else {
      context.lineTo(current.x, current.y);
    }
  }
  context.lineTo(corners[corners.length - 1].x, corners[corners.length - 1].y);
}

interface ISnakeLinesBackgroundProps {
  readonly isMotionReduced: boolean;
}

export default function SnakeLinesBackground({ isMotionReduced }: ISnakeLinesBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) {
      return undefined;
    }

    let width = 0;
    let height = 0;
    let columns = 0;
    let rows = 0;
    let lines: SnakeLine[] = [];
    let occupied = new Map<number, number>();
    let cornerRadius = 12;
    let stepStartedAt = performance.now();

    const updateCornerRadius = () => {
      const bubble = canvas.parentElement?.querySelector<HTMLElement>('.bubble');
      if (!bubble) {
        return;
      }

      const bounds = bubble.getBoundingClientRect();
      const radiusValues = window.getComputedStyle(bubble).borderTopLeftRadius.trim().split(/\s+/);
      const resolveRadius = (value: string, referenceSize: number) => {
        const numericValue = Number.parseFloat(value);
        if (!Number.isFinite(numericValue)) {
          return null;
        }
        return value.endsWith('%') ? numericValue * referenceSize / 100 : numericValue;
      };
      const horizontalRadius = resolveRadius(radiusValues[0], bounds.width);
      const verticalRadius = resolveRadius(radiusValues[1] ?? radiusValues[0], bounds.height);

      cornerRadius = horizontalRadius !== null && verticalRadius !== null
        ? Math.min(horizontalRadius, verticalRadius)
        : Math.min(44, Math.max(12, Math.min(bounds.width, bounds.height) * 0.25));
    };

    const draw = (timestamp = performance.now()) => {
      context.clearRect(0, 0, width, height);
      context.lineWidth = 2;
      context.lineCap = 'round';
      context.lineJoin = 'round';
      const progress = isMotionReduced
        ? 1
        : Math.max(0, Math.min((timestamp - stepStartedAt) / stepInterval, 1));

      for (const line of lines) {
        const points = getSnakePathPoints(line, progress);
        if (points.length < 2) {
          continue;
        }

        context.beginPath();
        drawRoundedPath(context, points, cornerRadius);
        context.setLineDash([line.dashLength, line.dashGap]);
        context.strokeStyle = `rgba(160, 165, 170, ${line.opacity})`;
        context.stroke();
      }

      context.setLineDash([]);
    };

    const drawAfterSceneChange = () => {
      updateCornerRadius();
      if (isMotionReduced) {
        draw();
      }
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      updateCornerRadius();
      if (width === 0 || height === 0) {
        return;
      }

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      columns = Math.max(1, Math.floor(width / gridSize));
      rows = Math.max(1, Math.floor(height / gridSize));
      ({ lines, occupied } = createSnakeLines(columns, rows));
      stepStartedAt = performance.now();
      draw(stepStartedAt);
    };

    const moveLines = () => {
      occupied = new Map<number, number>();
      lines.forEach((line) => {
        line.cells.forEach((cell) => occupied.set(getCellKey(cell, columns), line.id));
      });

      for (let index = 0; index < lines.length; index += 1) {
        let line = lines[index];
        if (!moveSnakeLine(line, occupied, columns, rows) && line.stalledSteps >= 8) {
          line = respawnSnakeLine(line, occupied, columns, rows);
          lines[index] = line;
        }
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    const mutationObserver = new MutationObserver(drawAfterSceneChange);
    resizeObserver.observe(canvas);
    if (canvas.parentElement) {
      mutationObserver.observe(canvas.parentElement, { childList: true, subtree: true });
    }
    resize();

    let animationFrame: number | null = null;
    let movementTimer: number | null = null;
    if (!isMotionReduced) {
      const animate = (timestamp: number) => {
        draw(timestamp);
        animationFrame = window.requestAnimationFrame(animate);
      };
      animationFrame = window.requestAnimationFrame(animate);
      movementTimer = window.setInterval(() => {
        stepStartedAt = performance.now();
        moveLines();
      }, stepInterval);
    }

    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      if (movementTimer !== null) {
        window.clearInterval(movementTimer);
      }
      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
      }
    };
  }, [isMotionReduced]);

  return <canvas ref={canvasRef} className="snake-lines-background" aria-hidden="true" />;
}
