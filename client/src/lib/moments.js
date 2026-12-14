// Keep in step with MOMENT_TAGS in server/models/Moment.js
export const MOMENT_TAGS = ["Fight", "Funny", "Emotional", "Romance", "Plot twist", "Art"];

export const momentPlace = ({ chapter, page }) =>
  page ? `Ch. ${chapter}, page ${page}` : `Ch. ${chapter}`;
