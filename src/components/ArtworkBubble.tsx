import type { BubbleData } from '../types/bubble';
import useLoadedImage from '../hooks/useLoadedImage';
import BubbleBase from './BubbleBase';

interface IArtworkBubbleProps extends BubbleData {
  readonly isSelected: boolean;
  readonly onSelect: () => void;
}

export default function ArtworkBubble({ mediaFile, thumbnailFile, title, subtitle, year, isSelected, onSelect }: IArtworkBubbleProps) {
  const thumbnailSource = thumbnailFile ?? mediaFile;
  const { imageRef: photoRef, isLoaded, onLoad } = useLoadedImage(thumbnailSource);
  const accessibleLabel = [title, subtitle, year].filter(Boolean).join(', ') || 'Œuvre';

  return (
    <BubbleBase
      className={`artwork-button${isLoaded ? ' bubble--image-loaded' : ' bubble--image-pending'}`}
      onClick={onSelect}
      aria-label={`Afficher l’aperçu de ${accessibleLabel}`}
      aria-haspopup="dialog"
      aria-controls="artwork-preview"
      aria-pressed={isSelected}
      aria-hidden={!isLoaded}
      tabIndex={isLoaded ? undefined : -1}
    >
      <img ref={photoRef} className="bubble-image artwork-photo" src={thumbnailSource} alt="" draggable={false} loading="eager" decoding="async" onLoad={onLoad} />
    </BubbleBase>
  );
}
