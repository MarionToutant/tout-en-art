import useLoadedImage from '../hooks/useLoadedImage';
import BubbleBase from './BubbleBase';

interface ICategoryBubbleProps {
  readonly title: string;
  readonly mediaFile: string;
  readonly isBursting?: boolean;
  readonly onClick: () => void;
}

export default function CategoryBubble({ title, mediaFile, isBursting = false, onClick }: ICategoryBubbleProps) {
  const { imageRef, isLoaded, onLoad } = useLoadedImage(mediaFile);
  const isImagePending = !isLoaded;

  return (
    <BubbleBase
      className={`category-bubble category-bubble--menu${isBursting ? ' category-bubble--burst' : ''}${isLoaded ? ' bubble--image-loaded' : ' bubble--image-pending'}`}
      onClick={onClick}
      aria-label={`Ouvrir la catégorie ${title}`}
      aria-hidden={isImagePending}
      tabIndex={isImagePending ? -1 : undefined}
    >
      <img ref={imageRef} className="bubble-image" src={mediaFile} alt="" draggable={false} loading="eager" decoding="async" onLoad={onLoad} />
      <span className="category-bubble__scrim" aria-hidden="true" />
      <span className="category-bubble__label">{title}</span>
    </BubbleBase>
  );
}
