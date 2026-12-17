import { useCallback, useState } from 'react';

export default function useArtworkSelection() {
  const [selectedArtwork, setSelectedArtwork] = useState<string | null>(null);

  const toggleArtwork = useCallback((mediaFile: string) => {
    setSelectedArtwork((currentArtwork) => currentArtwork === mediaFile ? null : mediaFile);
  }, []);

  const clearSelection = useCallback(() => setSelectedArtwork(null), []);

  return {
    clearSelection,
    selectedArtwork,
    toggleArtwork,
  };
}
