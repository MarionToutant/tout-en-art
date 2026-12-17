import hooligalImg from '../media/previews/hooligal.webp';
import radioJulyImg from '../media/previews/radio-july.webp';
import seagullImg from '../media/previews/seagull.webp';
import concertImg from '../media/previews/concert.webp';
import envulminuresImg from '../media/previews/envulminures-white.webp';
import imaginaryWorldImg from '../media/previews/imaginary-world.webp';
import limogesImg from '../media/previews/limoges-white.webp';
import montrealImg from '../media/previews/montreal.webp';
import nafelsImg from '../media/previews/nafels.webp';
import parisImg from '../media/previews/paris-white.webp';
import snowImg from '../media/previews/snow.webp';
import dancerImg from '../media/previews/dancer-clean.webp';
import elephantsImg from '../media/previews/elephants.webp';
import grandmotherImg from '../media/previews/grandmother.webp';
import type { Section } from '../types/bubble';
import gonzaloImg from '../media/previews/gonzalo.webp';
import cassetteImg from '../media/previews/cassette.webp';
import sodaCanImg from '../media/previews/soda-can-white.webp';
import unknownPortraitImg from '../media/previews/unknown-portrait.webp';
import radioJulyShirtsImg from '../media/previews/t-shirts-radio-july.webp';
import radioJulyStickersImg from '../media/previews/radio-july-stickers-white.webp';
import camilleAndCharlesImg from '../media/previews/camille-and-charles-white.webp';
import claudiusImg from '../media/previews/claudius-white.webp';
import organicFormsImg from '../media/previews/organic-forms-white.webp';
import islandHouseImg from '../media/previews/island-house.webp';
import coloredIntestinesImg from '../media/previews/colored-intestines-white.webp';
import saintAndButterfliesImg from '../media/previews/saint-and-butterflies-white.webp';
import liveTechnoPosterImg from '../media/previews/live-techno-poster.webp';
import nyeCollaboratifImg from '../media/previews/nye-collaboratif-2026.webp';
import hooligalThumb from '../media/thumbs/hooligal.webp';
import radioJulyThumb from '../media/thumbs/radio-july.webp';
import seagullThumb from '../media/thumbs/seagull.webp';
import concertThumb from '../media/thumbs/concert.webp';
import envulminuresThumb from '../media/thumbs/envulminures-white.webp';
import imaginaryWorldThumb from '../media/thumbs/imaginary-world.webp';
import limogesThumb from '../media/thumbs/limoges-white.webp';
import montrealThumb from '../media/thumbs/montreal.webp';
import nafelsThumb from '../media/thumbs/nafels.webp';
import parisThumb from '../media/thumbs/paris-white.webp';
import snowThumb from '../media/thumbs/snow.webp';
import dancerThumb from '../media/thumbs/dancer-clean.webp';
import elephantsThumb from '../media/thumbs/elephants.webp';
import grandmotherThumb from '../media/thumbs/grandmother.webp';
import gonzaloThumb from '../media/thumbs/gonzalo.webp';
import cassetteThumb from '../media/thumbs/cassette.webp';
import sodaCanThumb from '../media/thumbs/soda-can-white.webp';
import unknownPortraitThumb from '../media/thumbs/unknown-portrait.webp';
import radioJulyShirtsThumb from '../media/thumbs/t-shirts-radio-july.webp';
import radioJulyStickersThumb from '../media/thumbs/radio-july-stickers-white.webp';
import camilleAndCharlesThumb from '../media/thumbs/camille-and-charles-white.webp';
import claudiusThumb from '../media/thumbs/claudius-white.webp';
import organicFormsThumb from '../media/thumbs/organic-forms-white.webp';
import islandHouseThumb from '../media/thumbs/island-house.webp';
import coloredIntestinesThumb from '../media/thumbs/colored-intestines-white.webp';
import saintAndButterfliesThumb from '../media/thumbs/saint-and-butterflies-white.webp';
import liveTechnoPosterThumb from '../media/thumbs/live-techno-poster.webp';
import nyeCollaboratifThumb from '../media/thumbs/nye-collaboratif-2026.webp';

export const sections: Section[] = [
  {
    title: 'Animaux',
    coverMediaFile: seagullImg,
    coverThumbnailFile: seagullThumb,
    bubbles: [
      { mediaFile: elephantsImg, thumbnailFile: elephantsThumb, title: 'Éléphants', subtitle: "Peinture à l'huile au couteau", year: '2013' },
      { mediaFile: seagullImg, thumbnailFile: seagullThumb, title: 'Mouette', subtitle: 'Bombes de peinture', year: '2021' },
    ],
  },
  {
    title: 'Lieux',
    coverMediaFile: imaginaryWorldImg,
    coverThumbnailFile: imaginaryWorldThumb,
    bubbles: [
      { mediaFile: concertImg, thumbnailFile: concertThumb, title: 'Concert', subtitle: 'Acrylique sur toile', year: '2009' },
      { mediaFile: imaginaryWorldImg, thumbnailFile: imaginaryWorldThumb, title: 'Paysage fantastique', subtitle: 'Acrylique sur toile', year: '2013' },
      { mediaFile: parisImg, thumbnailFile: parisThumb, title: 'Vue de Paris', subtitle: 'Acrylique sur trois toiles', year: '2020' },
      { mediaFile: montrealImg, thumbnailFile: montrealThumb, title: 'Escaliers de Montréal', subtitle: 'Acrylique sur toile', year: '2012' },
      { mediaFile: limogesImg, thumbnailFile: limogesThumb, title: 'Limoges, rue de la Boucherie', subtitle: 'Acrylique sur deux toiles', year: '2012' },
      { mediaFile: nafelsImg, thumbnailFile: nafelsThumb, title: 'Montagne à Nafels', subtitle: 'Acrylique sur toile', year: '2011' },
      { mediaFile: snowImg, thumbnailFile: snowThumb, title: 'Neige au Québec', subtitle: 'Acrylique sur toile', year: '2011' },
      { mediaFile: islandHouseImg, thumbnailFile: islandHouseThumb, title: 'Maison sur l\'ile', subtitle: 'Feutre et aquarelle', year: '2026' },
    ],
  },
  {
    title: 'Portraits',
    coverMediaFile: claudiusImg,
    coverThumbnailFile: claudiusThumb,
    bubbles: [
      { mediaFile: dancerImg, thumbnailFile: dancerThumb, title: 'Danseuse', subtitle: 'Acrylique', year: '2012' },
      { mediaFile: grandmotherImg, thumbnailFile: grandmotherThumb, title: 'Mamie bergère', subtitle: 'Crayon', year: '2018' },
      { mediaFile: gonzaloImg, thumbnailFile: gonzaloThumb, title: 'Gonzalo', subtitle: 'Collage d\'aquarelle et paillettes', year: '2024' },
      { mediaFile: unknownPortraitImg, thumbnailFile: unknownPortraitThumb, title: 'Inconnue', subtitle: 'Feutre', year: '2024' },
      { mediaFile: camilleAndCharlesImg, thumbnailFile: camilleAndCharlesThumb, title: 'Camille et Charles', subtitle: 'Feutre et aquarelle', year: '2024' },
      { mediaFile: claudiusImg, thumbnailFile: claudiusThumb, title: 'Claudius', subtitle: 'Feutre et aquarelle', year: '2024' },
      { mediaFile: saintAndButterfliesImg, thumbnailFile: saintAndButterfliesThumb, title: 'Saint et papillons', subtitle: 'Collage', year: '2026' },
    ],
  },
  {
    title: 'Concepts',
    coverMediaFile: cassetteImg,
    coverThumbnailFile: cassetteThumb,
    bubbles: [
      { mediaFile: envulminuresImg, thumbnailFile: envulminuresThumb, title: 'Envulminures', subtitle: 'Feutre', year: '2023' },
      { mediaFile: cassetteImg, thumbnailFile: cassetteThumb, title: 'Cassette', subtitle: 'Feutre et aquarelle', year: '2024' },
      { mediaFile: sodaCanImg, thumbnailFile: sodaCanThumb, title: 'Canette', subtitle: 'Feutre et aquarelle', year: '2024' },
      { mediaFile: organicFormsImg, thumbnailFile: organicFormsThumb, title: 'Formes organiques', subtitle: 'Feutre et aquarelle', year: '2026' },
      { mediaFile: coloredIntestinesImg, thumbnailFile: coloredIntestinesThumb, title: 'Intestins colorés', subtitle: 'Feutre et aquarelle', year: '2026' },
    ],
  },
  {
    title: 'Lettrages',
    coverMediaFile: radioJulyImg,
    coverThumbnailFile: radioJulyThumb,
    bubbles: [
      { mediaFile: radioJulyImg, thumbnailFile: radioJulyThumb, title: 'Radio July', subtitle: 'Bombe de peinture', year: '2023' },
      { mediaFile: hooligalImg, thumbnailFile: hooligalThumb, title: 'Hooligal', subtitle: 'Bombe de peinture', year: '2022' },
      { mediaFile: radioJulyShirtsImg, thumbnailFile: radioJulyShirtsThumb, title: 'T-shirts Radio July', subtitle: 'Feutre pour vêtement', year: '2025' },
      { mediaFile: radioJulyStickersImg, thumbnailFile: radioJulyStickersThumb, title: 'Autocollants Radio July', year: '2025' },
    ],
  },
  {
    title: 'Affiches',
    coverMediaFile: liveTechnoPosterImg,
    coverThumbnailFile: liveTechnoPosterThumb,
    bubbles: [
      { mediaFile: liveTechnoPosterImg, thumbnailFile: liveTechnoPosterThumb, title: 'Live Techno à La Récré', year: '2026' },
      { mediaFile: nyeCollaboratifImg, thumbnailFile: nyeCollaboratifThumb, title: 'NYE Collaboratif', year: '2026' },
    ],
  },
];
