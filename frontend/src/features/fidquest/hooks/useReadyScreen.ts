import { useEffect, useState } from 'react';
import { GAME_TIPS } from '../constants/gameTips';

export function useReadyScreen(onStartGame: () => void) {
  const [gameStarted, setGameStarted] = useState(false);
  const [visibleTipIndex, setVisibleTipIndex] = useState(0);

  useEffect(() => {
    if (!gameStarted) return;

    const interval = setInterval(() => {
      setVisibleTipIndex((i) => (i + 1) % GAME_TIPS.length);
    }, 7000);

    return () => clearInterval(interval);
  }, [gameStarted]);

  const startGame = () => {
    setGameStarted(true);
    onStartGame();
  };

  return { gameStarted, visibleTipIndex, startGame};
}