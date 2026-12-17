import Box from '@mui/material/Box';
import ArtworkBubble from './ArtworkBubble';
import ArtworkPreview from './ArtworkPreview';
import CategoryBubble from './CategoryBubble';
import FloatingField, { type FloatingFieldItem } from './FloatingField';
import SnakeLinesBackground from './SnakeLinesBackground';
import TopBar from './TopBar';
import { sections } from '../data/bubbles';
import useArtworkSelection from '../hooks/useArtworkSelection';
import useCategoryNavigation from '../hooks/useCategoryNavigation';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion';
import '../styles/BubbleScene.css';

export default function Home() {
  const isMotionReduced = usePrefersReducedMotion();
  const { activeSection, burstingSectionIndex, openSection, returnToCategories } = useCategoryNavigation(isMotionReduced);
  const { clearSelection, selectedArtwork, toggleArtwork } = useArtworkSelection();

  const returnToMenu = () => {
    returnToCategories();
    clearSelection();
  };

  const floatingItems: FloatingFieldItem[] = activeSection
    ? activeSection.bubbles.map((bubble) => ({
        id: `artwork:${bubble.mediaFile}`,
        kind: 'artwork' as const,
        role: 'listitem' as const,
        content: (
          <ArtworkBubble
            {...bubble}
            isSelected={selectedArtwork === bubble.mediaFile}
            onSelect={() => toggleArtwork(bubble.mediaFile)}
          />
        ),
      }))
    : sections.map((section, sectionIndex) => ({
      id: `category:${section.title}`,
      kind: 'category' as const,
      content: (
        <CategoryBubble
          title={section.title}
          mediaFile={section.coverThumbnailFile ?? section.coverMediaFile ?? section.bubbles[0].thumbnailFile ?? section.bubbles[0].mediaFile}
          isBursting={burstingSectionIndex === sectionIndex}
          onClick={() => openSection(sectionIndex)}
        />
      ),
    }));

  return (
    <Box component="main" className="home-shell">
      <SnakeLinesBackground isMotionReduced={isMotionReduced} />
      <TopBar
        title="TOUT-EN-ART"
        activeSectionTitle={activeSection?.title}
        onHomeClick={returnToMenu}
      />
      <Box
        className={`gallery-scene${selectedArtwork !== null ? ' gallery-scene--preview-open' : ''}`}
        aria-hidden={selectedArtwork !== null}
      >
        <Box
          component="section"
          className={`field-stage${activeSection ? ' field-stage--artworks' : ''}`}
          aria-label={activeSection ? activeSection.title : 'Catégories'}
          key={activeSection?.title ?? 'categories'}
        >
          <FloatingField
            items={floatingItems}
            ariaLabel={activeSection ? `Œuvres de ${activeSection.title}` : 'Catégories'}
            isMotionReduced={isMotionReduced}
            className={activeSection ? 'artwork-field' : 'category-field'}
            role={activeSection ? 'list' : 'region'}
            onBackgroundClick={clearSelection}
          />
        </Box>
      </Box>
      <ArtworkPreview
        artwork={activeSection?.bubbles.find((bubble) => bubble.mediaFile === selectedArtwork) ?? null}
        onClose={clearSelection}
      />
    </Box>
  );
}
