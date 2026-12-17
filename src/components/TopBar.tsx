import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

interface ITopBarProps {
  readonly title: string;
  readonly activeSectionTitle?: string;
  readonly onHomeClick: () => void;
}

export default function TopBar({ title, activeSectionTitle, onHomeClick }: ITopBarProps) {
  return (
    <Box component="header" className="top-bar">
      <Box className="top-bar__lockup">
        <Typography component="h1" variant="h1" className="top-bar__title">
          {title}
        </Typography>
        {activeSectionTitle ? (
          <Box component="nav" className="top-bar__breadcrumb" aria-label="Fil d’Ariane">
            <button type="button" className="top-bar__breadcrumb-home" onClick={onHomeClick}>
              Catégories
            </button>
            <span className="top-bar__breadcrumb-separator" aria-hidden="true">/</span>
            <span className="top-bar__breadcrumb-current" aria-current="page">{activeSectionTitle}</span>
          </Box>
        ) : null}
      </Box>
    </Box>
  );
}
