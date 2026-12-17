import { useCallback, useLayoutEffect, useRef } from 'react';
import Matter from 'matter-js';
import type { FloatingFieldItem } from '../types/floatingField';

interface IUseFloatingFieldOptions {
  readonly items: readonly FloatingFieldItem[];
  readonly isMotionReduced: boolean;
}

interface FloatingBodyState {
  readonly body: Matter.Body;
  readonly element: HTMLDivElement;
  width: number;
  height: number;
}

interface Size {
  readonly width: number;
  readonly height: number;
}

interface ProtectedBounds {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

const wallThickness = 64;
const fieldMargin = 10;
const smallScreenBubbleMargin = 4;
const titleZonePadding = 3;
const physicsStep = 1000 / 60;
const bubbleSpeed = 0.06;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getSize(element: HTMLElement): Size {
  return {
    width: element.offsetWidth || element.getBoundingClientRect().width,
    height: element.offsetHeight || element.getBoundingClientRect().height,
  };
}

export default function useFloatingField({ items, isMotionReduced }: IUseFloatingFieldOptions) {
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const itemElements = useRef(new Map<string, HTMLDivElement>());
  const currentItems = useRef(items);
  currentItems.current = items;
  const itemSignature = items.map((item) => `${item.id}:${item.kind}`).join('|');

  const registerElement = useCallback((id: string, element: HTMLDivElement | null) => {
    if (element) {
      itemElements.current.set(id, element);
    } else {
      itemElements.current.delete(id);
    }
  }, []);

  useLayoutEffect(() => {
    const field = fieldRef.current;
    const definitions = currentItems.current;
    if (!field || definitions.length === 0) {
      return undefined;
    }

    const engine = Matter.Engine.create();
    engine.gravity.x = 0;
    engine.gravity.y = 0;
    engine.gravity.scale = 0;
    engine.positionIterations = 8;
    engine.velocityIterations = 6;

    const bodyStates = new Map<string, FloatingBodyState>();
    let motionIsReduced = isMotionReduced;
    let fieldWidth = field.clientWidth;
    let fieldHeight = field.clientHeight;
    let walls: Matter.Body[] = [];
    let titleObstacle: Matter.Body | null = null;
    const titleElement = field.closest('.home-shell')?.querySelector<HTMLElement>('.top-bar__lockup') ?? null;
    const measureTitleBounds = (): ProtectedBounds | null => {
      if (!titleElement) {
        return null;
      }

      const titleRect = titleElement.getBoundingClientRect();
      const fieldRect = field.getBoundingClientRect();
      return {
        left: titleRect.left - fieldRect.left - titleZonePadding,
        right: titleRect.right - fieldRect.left + titleZonePadding,
        top: titleRect.top - fieldRect.top - titleZonePadding,
        bottom: titleRect.bottom - fieldRect.top + titleZonePadding,
      };
    };
    let titleBounds = measureTitleBounds();
    let animationFrame: number | null = null;
    let previousFrameTime = 0;
    let accumulatedTime = 0;
    const syncTitleObstacle = () => {
      if (titleObstacle) {
        Matter.Composite.remove(engine.world, titleObstacle);
        titleObstacle = null;
      }

      titleBounds = measureTitleBounds();
      if (!titleBounds) {
        return;
      }

      titleObstacle = Matter.Bodies.rectangle(
        (titleBounds.left + titleBounds.right) / 2,
        (titleBounds.top + titleBounds.bottom) / 2,
        titleBounds.right - titleBounds.left,
        titleBounds.bottom - titleBounds.top,
        { isStatic: true, restitution: 1, friction: 0, frictionAir: 0 },
      );
      Matter.Composite.add(engine.world, titleObstacle);
    };

    const getBubbleMargin = () => (fieldWidth <= 640 ? smallScreenBubbleMargin : fieldMargin);

    const getConstrainedPosition = (
      width: number,
      height: number,
      position: Matter.Vector,
    ): Matter.Vector => {
      const margin = getBubbleMargin();
      const minimumX = width / 2 + margin;
      const maximumX = fieldWidth - width / 2 - margin;
      const minimumY = height / 2 + margin;
      const maximumY = fieldHeight - height / 2 - margin;
      const constrainedPosition = {
        x: minimumX <= maximumX ? clamp(position.x, minimumX, maximumX) : fieldWidth / 2,
        y: minimumY <= maximumY ? clamp(position.y, minimumY, maximumY) : fieldHeight / 2,
      };
      const protectedBounds: ProtectedBounds[] = titleBounds ? [titleBounds] : [];

      const overlapsProtectedZone = (candidate: Matter.Vector) => protectedBounds.some((bounds) => (
        candidate.x + width / 2 > bounds.left
        && candidate.x - width / 2 < bounds.right
        && candidate.y + height / 2 > bounds.top
        && candidate.y - height / 2 < bounds.bottom
      ));

      if (!overlapsProtectedZone(constrainedPosition)) {
        return constrainedPosition;
      }

      const candidates = protectedBounds.flatMap((bounds) => [
        { x: bounds.left - width / 2, y: constrainedPosition.y },
        { x: bounds.right + width / 2, y: constrainedPosition.y },
        { x: constrainedPosition.x, y: bounds.top - height / 2 },
        { x: constrainedPosition.x, y: bounds.bottom + height / 2 },
      ]).map((candidate) => ({
        x: minimumX <= maximumX ? clamp(candidate.x, minimumX, maximumX) : fieldWidth / 2,
        y: minimumY <= maximumY ? clamp(candidate.y, minimumY, maximumY) : fieldHeight / 2,
      })).filter((candidate) => (
        candidate.x - width / 2 >= margin
        && candidate.x + width / 2 <= fieldWidth - margin
        && candidate.y - height / 2 >= margin
        && candidate.y + height / 2 <= fieldHeight - margin
        && !overlapsProtectedZone(candidate)
      ));

      return candidates.reduce((nearest, candidate) => {
        const nearestDistance = (nearest.x - constrainedPosition.x) ** 2 + (nearest.y - constrainedPosition.y) ** 2;
        const candidateDistance = (candidate.x - constrainedPosition.x) ** 2 + (candidate.y - constrainedPosition.y) ** 2;
        return candidateDistance < nearestDistance ? candidate : nearest;
      }, candidates[0] ?? constrainedPosition);
    };

    const getMotionBounds = (width: number, height: number): ProtectedBounds => {
      const isSmallScreen = fieldWidth <= 640;
      const margin = getBubbleMargin();
      const horizontalInset = isSmallScreen
        ? 0
        : fieldWidth >= 1440
          ? fieldWidth * 0.04
          : fieldWidth * 0.06;
      const topInset = Math.max(fieldHeight * 0.14, (titleBounds?.bottom ?? 0) + fieldMargin);
      const bottomInset = isSmallScreen ? 0 : fieldHeight * 0.06;
      const minimumX = Math.max(width / 2 + margin, horizontalInset + width / 2);
      const maximumX = Math.min(fieldWidth - width / 2 - margin, fieldWidth - horizontalInset - width / 2);
      const minimumY = Math.max(height / 2 + margin, topInset + height / 2);
      const maximumY = Math.min(fieldHeight - height / 2 - margin, fieldHeight - bottomInset - height / 2);
      return {
        left: minimumX <= maximumX ? minimumX : fieldWidth / 2,
        right: minimumX <= maximumX ? maximumX : fieldWidth / 2,
        top: minimumY <= maximumY ? minimumY : fieldHeight / 2,
        bottom: minimumY <= maximumY ? maximumY : fieldHeight / 2,
      };
    };

    const getMotionConstrainedPosition = (
      width: number,
      height: number,
      position: Matter.Vector,
    ): Matter.Vector => {
      const fieldPosition = getConstrainedPosition(width, height, position);
      const motionBounds = getMotionBounds(width, height);
      return {
        x: clamp(fieldPosition.x, motionBounds.left, motionBounds.right),
        y: clamp(fieldPosition.y, motionBounds.top, motionBounds.bottom),
      };
    };

    const keepBodyInMotionZone = (state: FloatingBodyState) => {
      const bounds = getMotionBounds(state.width, state.height);
      const { x: currentX, y: currentY } = state.body.position;
      const { x: currentVelocityX, y: currentVelocityY } = state.body.velocity;
      let nextX = currentX;
      let nextY = currentY;
      let nextVelocityX = currentVelocityX;
      let nextVelocityY = currentVelocityY;

      if (currentX < bounds.left) {
        nextX = bounds.left;
        nextVelocityX = Math.abs(currentVelocityX);
      } else if (currentX > bounds.right) {
        nextX = bounds.right;
        nextVelocityX = -Math.abs(currentVelocityX);
      }

      if (currentY < bounds.top) {
        nextY = bounds.top;
        nextVelocityY = Math.abs(currentVelocityY);
      } else if (currentY > bounds.bottom) {
        nextY = bounds.bottom;
        nextVelocityY = -Math.abs(currentVelocityY);
      }

      if (nextX !== currentX || nextY !== currentY) {
        Matter.Body.setPosition(state.body, { x: nextX, y: nextY });
      }
      if (nextVelocityX !== currentVelocityX || nextVelocityY !== currentVelocityY) {
        Matter.Body.setVelocity(state.body, { x: nextVelocityX, y: nextVelocityY });
      }
    };

    const drawBodies = () => {
      bodyStates.forEach((state) => {
        const width = state.element.offsetWidth;
        const height = state.element.offsetHeight;
        if (width > 0 && height > 0 && (Math.abs(width - state.width) >= 1 || Math.abs(height - state.height) >= 1)) {
          Matter.Body.scale(state.body, width / state.width, height / state.height);
          state.width = width;
          state.height = height;
        }

        keepBodyInMotionZone(state);
        const targetPosition = getMotionConstrainedPosition(state.width, state.height, state.body.position);

        if (Math.abs(state.body.position.x - targetPosition.x) > 0.1 || Math.abs(state.body.position.y - targetPosition.y) > 0.1) {
          Matter.Body.setPosition(state.body, targetPosition);
        }

        state.element.style.transform = `translate3d(${state.body.position.x - state.width / 2}px, ${state.body.position.y - state.height / 2}px, 0)`;
      });
    };

    const movingDefinitions = definitions;
    const movingSizes = movingDefinitions.map((item) => {
      const element = itemElements.current.get(item.id);
      return element ? getSize(element) : { width: 1, height: 1 };
    });
    const maximumDimension = Math.max(1, ...movingSizes.map((size) => Math.max(size.width, size.height)));
    const initialMotionBounds = getMotionBounds(maximumDimension, maximumDimension);
    const motionWidth = Math.max(0, initialMotionBounds.right - initialMotionBounds.left);
    const motionHeight = Math.max(0, initialMotionBounds.bottom - initialMotionBounds.top);
    const columnSpacing = maximumDimension * 1.2;
    const columnCapacity = Math.max(1, Math.floor(motionWidth / columnSpacing) + 1);
    const desiredColumnCount = movingDefinitions.length <= columnCapacity
      ? movingDefinitions.length
      : Math.ceil(movingDefinitions.length / 2);
    const columnCount = Math.max(1, Math.min(8, columnCapacity, desiredColumnCount));
    const rowCount = Math.max(1, Math.ceil(movingDefinitions.length / columnCount));

    const createWalls = () => {
      const options = { isStatic: true, restitution: 1, friction: 0, frictionAir: 0 };
      return [
        Matter.Bodies.rectangle(fieldWidth / 2, -wallThickness / 2, fieldWidth + wallThickness * 2, wallThickness, options),
        Matter.Bodies.rectangle(fieldWidth / 2, fieldHeight + wallThickness / 2, fieldWidth + wallThickness * 2, wallThickness, options),
        Matter.Bodies.rectangle(-wallThickness / 2, fieldHeight / 2, wallThickness, fieldHeight + wallThickness * 2, options),
        Matter.Bodies.rectangle(fieldWidth + wallThickness / 2, fieldHeight / 2, wallThickness, fieldHeight + wallThickness * 2, options),
      ];
    };

    const addWalls = () => {
      walls = createWalls();
      Matter.Composite.add(engine.world, walls);
    };

    const removeWalls = () => {
      walls.forEach((wall) => Matter.Composite.remove(engine.world, wall));
      walls = [];
    };

    definitions.forEach((item, itemIndex) => {
      const element = itemElements.current.get(item.id);
      if (!element) {
        return;
      }

      const size = getSize(element);
      const column = itemIndex % columnCount;
      const row = Math.floor(itemIndex / columnCount);
      const itemsInRow = Math.min(columnCount, movingDefinitions.length - row * columnCount);
      const rowWidth = (itemsInRow - 1) * columnSpacing;
      const rowOffset = (motionWidth - rowWidth) / 2;
      const centerX = initialMotionBounds.left + rowOffset + column * columnSpacing;
      const centerY = initialMotionBounds.top + ((row + 0.5) / rowCount) * motionHeight;

      const body = Matter.Bodies.rectangle(centerX, centerY, size.width, size.height, {
        restitution: 0.96,
        friction: 0,
        frictionAir: 0,
        inertia: Infinity,
      });

      if (!motionIsReduced) {
        const angle = (itemIndex + 1) * 2.399;
        Matter.Body.setVelocity(body, { x: Math.cos(angle) * bubbleSpeed, y: Math.sin(angle) * bubbleSpeed });
      }

      bodyStates.set(item.id, {
        body,
        element,
        width: size.width,
        height: size.height,
      });
      Matter.Composite.add(engine.world, body);
    });

    syncTitleObstacle();
    addWalls();
    drawBodies();

    const keepBubblesMoving = () => {
      bodyStates.forEach((state) => {
        const { body } = state;
        if (body.isStatic) {
          return;
        }
        const speed = Math.hypot(body.velocity.x, body.velocity.y);
        if (Math.abs(speed - bubbleSpeed) < 0.001) {
          return;
        }
        const angle = speed > 0.001 ? Math.atan2(body.velocity.y, body.velocity.x) : (body.id + 1) * 2.399;
        Matter.Body.setVelocity(body, { x: Math.cos(angle) * bubbleSpeed, y: Math.sin(angle) * bubbleSpeed });
      });
    };

    const animate = (time: number) => {
      if (motionIsReduced) {
        animationFrame = null;
        drawBodies();
        return;
      }

      const elapsed = previousFrameTime === 0 ? physicsStep : Math.min(time - previousFrameTime, 100);
      previousFrameTime = time;
      accumulatedTime += elapsed;
      while (accumulatedTime >= physicsStep) {
        Matter.Engine.update(engine, physicsStep);
        keepBubblesMoving();
        accumulatedTime -= physicsStep;
      }
      drawBodies();
      animationFrame = window.requestAnimationFrame(animate);
    };

    const startAnimation = () => {
      if (animationFrame === null && !motionIsReduced) {
        previousFrameTime = 0;
        accumulatedTime = 0;
        animationFrame = window.requestAnimationFrame(animate);
      }
    };

    const resizeField = () => {
      const nextWidth = field.clientWidth;
      const nextHeight = field.clientHeight;
      if (nextWidth < 1 || nextHeight < 1) {
        return;
      }

      const fieldSizeChanged = nextWidth !== fieldWidth || nextHeight !== fieldHeight;
      if (fieldSizeChanged) {
        removeWalls();
        fieldWidth = nextWidth;
        fieldHeight = nextHeight;
      }
      syncTitleObstacle();
      if (fieldSizeChanged) {
        addWalls();
      }

      bodyStates.forEach((state) => {
        keepBodyInMotionZone(state);
        Matter.Body.setPosition(
          state.body,
          getMotionConstrainedPosition(state.width, state.height, state.body.position),
        );
      });

      drawBodies();
    };

    const resizeItems = new ResizeObserver(drawBodies);
    bodyStates.forEach(({ element }) => resizeItems.observe(element));
    const resizeFieldObserver = new ResizeObserver(resizeField);
    resizeFieldObserver.observe(field);
    window.addEventListener('resize', resizeField);

    if (!motionIsReduced) {
      startAnimation();
    }

    return () => {
      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
      }
      window.removeEventListener('resize', resizeField);
      resizeItems.disconnect();
      resizeFieldObserver.disconnect();
      Matter.Engine.clear(engine);
      bodyStates.forEach(({ element }) => {
        element.style.transform = '';
      });
    };
  }, [isMotionReduced, itemSignature]);

  return { fieldRef, registerElement };
}
