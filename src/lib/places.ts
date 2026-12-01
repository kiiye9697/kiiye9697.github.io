import images from './place-media.json';

/** Curated photography and official game media, not personal captures. */
export const placeImages = images;
export const featuredPlaces = images.filter(image => image.featured);
