// COMPILE-TIME envs
export const ON_PRODUCTION = import.meta.env.PROD ?? false;
export const ENCRYPTION_SECRET_KEY =
  import.meta.env.VITE_ENCRYPTION_SECRET_KEY || 'BZVhSEsOi1g5sqrorAWKZULxkZ2d2NBQ';

// DEV server URLs (Vite envs take prority, fallback to runtime)
export const DEV_AUTH_ADMIN_BASE_URL = import.meta.env.VITE_AUTH_ADMIN_BASE_URL;
export const DEV_INSURANCE_ADMIN_BASE_URL = import.meta.env.VITE_INSURANCE_ADMIN_BASE_URL;
export const DEV_GROUPFARE_ADMIN_BASE_URL = import.meta.env.VITE_GROUPFARE_ADMIN_BASE_URL;
export const DEV_GREETINGS_ADMIN_BASE_URL = import.meta.env.VITE_GREETINGS_ADMIN_BASE_URL;
export const DEV_CRM_ADMIN_BASE_URL = import.meta.env.VITE_CRM_ADMIN_BASE_URL;
export const DEV_CMS_ADMIN_BASE_URL = import.meta.env.VITE_CMS_ADMIN_BASE_URL;
export const DEV_COD_ADMIN_BASE_URL = import.meta.env.VITE_FLIGHT_ADMIN_BASE_URL;
export const DEV_FLIGHT_ADMIN_BASE_URL = import.meta.env.VITE_FLIGHT_ADMIN_BASE_URL;
export const DEV_ADMIN_PANEL_BASE_URL = import.meta.env.VITE_ADMIN_PANEL_BASE_URL;
export const DEV_TOUR_ADMIN_BASE_URL = import.meta.env.VITE_TOUR_BASE_URL;
export const DEV_VISA_ADMIN_BASE_URL = import.meta.env.VITE_VISA_BASE_URL;
export const DEV_HOTEL_ADMIN_BASE_URL = import.meta.env.VITE_HOTEL_BASE_URL;
