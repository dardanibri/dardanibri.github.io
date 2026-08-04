// Zentrale Bildauswahl für die Einblicke-Galerie.
// Reihenfolge, Bildtexte und Dateien können hier angepasst werden.
const galleryAssets = import.meta.glob('../images/web/insight-*.{jpg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function getGalleryAssetUrl(baseName, width, format) {
  return galleryAssets[`../images/web/${baseName}-${width}.${format}`];
}

export const galleryItems = [
  {
    id: 'presentation',
    caption: 'Präsentation und Wissensvermittlung',
    alt: 'Dardan Ibri bei einer Präsentation vor einer Gruppe',
    baseName: 'insight-presentation',
    src: getGalleryAssetUrl('insight-presentation', 960, 'jpg'),
    widths: [640, 960, 1440],
    width: 960,
    height: 720,
  },
  {
    id: 'training',
    caption: 'Austausch mit Teilnehmenden',
    alt: 'Dardan Ibri im Austausch mit Teilnehmenden an einem Besprechungstisch',
    baseName: 'insight-training',
    src: getGalleryAssetUrl('insight-training', 960, 'jpg'),
    widths: [640, 960, 1200],
    width: 960,
    height: 1280,
  },
  {
    id: 'workshop',
    caption: 'Training und praktische Anwendung',
    alt: 'Dardan Ibri in einem praxisnahen Workshop mit einer kleinen Gruppe',
    baseName: 'insight-workshop',
    src: getGalleryAssetUrl('insight-workshop', 960, 'jpg'),
    widths: [640, 960, 1440],
    width: 960,
    height: 720,
  },
  {
    id: 'dialogue',
    caption: 'Dialog und Perspektiven',
    alt: 'Dardan Ibri im Dialog mit Teilnehmenden in einer kleinen Runde',
    baseName: 'insight-dialogue',
    src: getGalleryAssetUrl('insight-dialogue', 960, 'jpg'),
    widths: [640, 960, 1440],
    width: 960,
    height: 720,
  },
  {
    id: 'audience',
    caption: 'Präsenz und klare Vermittlung',
    alt: 'Dardan Ibri während einer Präsentation',
    baseName: 'insight-audience',
    src: getGalleryAssetUrl('insight-audience', 960, 'jpg'),
    widths: [640, 960, 1440],
    width: 960,
    height: 1280,
  },
  {
    id: 'application',
    caption: 'Lernen im Austausch',
    alt: 'Dardan Ibri bei einer Schulung mit Teilnehmenden in einem Seminarraum',
    baseName: 'insight-application',
    src: getGalleryAssetUrl('insight-application', 960, 'jpg'),
    widths: [640, 960, 1200],
    width: 960,
    height: 1707,
  },
  {
    id: 'event',
    caption: 'Inhalte verständlich vermitteln',
    alt: 'Dardan Ibri bei einer Präsentation vor einem Publikum in einem Veranstaltungsraum',
    baseName: 'insight-event',
    src: getGalleryAssetUrl('insight-event', 960, 'jpg'),
    widths: [640, 960, 1440],
    width: 960,
    height: 1280,
  },
  {
    id: 'team',
    caption: 'Gemeinsame Entwicklung',
    alt: 'Dardan Ibri gemeinsam mit einer vielfältigen Gruppe',
    baseName: 'insight-team',
    src: getGalleryAssetUrl('insight-team', 960, 'jpg'),
    widths: [640, 960, 1440],
    width: 960,
    height: 599,
  },
];
