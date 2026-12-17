import CloseRounded from '@mui/icons-material/CloseRounded';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useEffect, useRef, type MouseEvent as ReactMouseEvent } from 'react';
import type { BubbleData } from '../types/bubble';

interface IArtworkPreviewProps {
  readonly artwork: BubbleData | null;
  readonly onClose: () => void;
}

export default function ArtworkPreview({ artwork, onClose }: IArtworkPreviewProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!artwork) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key === 'Tab') {
        event.preventDefault();
        closeButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [artwork, onClose]);

  if (!artwork) {
    return null;
  }

  const handleOverlayClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="artwork-preview" onClick={handleOverlayClick}>
      <section
        id="artwork-preview"
        className="artwork-preview__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="artwork-preview-title"
      >
        <IconButton
          ref={closeButtonRef}
          className="artwork-preview__close"
          aria-label="Fermer l’aperçu"
          onClick={onClose}
        >
          <CloseRounded />
        </IconButton>
        <figure className="artwork-preview__figure">
          <img
            className="artwork-preview__image"
            src={artwork.mediaFile}
            alt={artwork.title ?? 'Œuvre'}
            draggable={false}
            decoding="async"
            fetchPriority="high"
          />
          <figcaption className="artwork-preview__caption">
            {artwork.title ? (
              <Typography component="h2" id="artwork-preview-title" className="artwork-preview__title">
                {artwork.title}
              </Typography>
            ) : null}
            {artwork.subtitle ? <span>{artwork.subtitle}</span> : null}
            {artwork.year ? <span>{artwork.year}</span> : null}
          </figcaption>
        </figure>
      </section>
    </div>
  );
}
