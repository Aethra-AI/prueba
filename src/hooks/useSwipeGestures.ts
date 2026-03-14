import { useGesture } from '@use-gesture/react';

interface SwipeGestureOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number;
}

export function useSwipeGestures({
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  threshold = 50,
}: SwipeGestureOptions) {
  useGesture(
    {
      onDragEnd: ({ direction, distance, velocity }) => {
        // Verificar si es un swipe basado en distancia y velocidad
        if (distance > threshold && velocity > 0.5) {
          const [x, y] = direction;
          
          if (Math.abs(x) > Math.abs(y)) {
            // Swipe horizontal
            if (x > 0 && onSwipeLeft) {
              onSwipeLeft();
            } else if (x < 0 && onSwipeRight) {
              onSwipeRight();
            }
          } else {
            // Swipe vertical
            if (y > 0 && onSwipeUp) {
              onSwipeUp();
            } else if (y < 0 && onSwipeDown) {
              onSwipeDown();
            }
          }
        }
      },
    },
    {
      drag: {
        threshold: 10,
        axis: undefined, // Permitir en todas las direcciones
      },
    }
  );
}
