/**
 * Business constants for La Yunta. Change them here and the whole site
 * (pages, emails, admin) picks them up.
 */
export const SITE_NAME = "La Yunta";

/** Price per person, paid in cash at the meeting point. */
export const PRICE_USD = 50;

/** The group meets this many minutes before the milonga's beginner class. */
export const MEETING_LEAD_MINUTES = 30;

/** Length of the beginner class given by the milonga. */
export const CLASS_DURATION_MINUTES = 60;

/** Reference group size. Bookings are NOT capped (people cancel), this is only a guide in the admin. */
export const TARGET_GROUP_SIZE = 10;

/** Max people a single booking can bring. */
export const MAX_PARTY_SIZE = 10;

export const TIME_ZONE = "America/Argentina/Buenos_Aires";

export const HOST = {
  name: "Iris",
  languages: {
    en: ["Spanish", "English", "a little French"],
    es: ["español", "inglés", "un poquito de francés"],
    pt: ["espanhol", "inglês", "um pouco de francês"],
  },
} as const;
