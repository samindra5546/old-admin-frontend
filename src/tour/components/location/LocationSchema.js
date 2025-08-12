import * as yup from 'yup';
import { isValidFileType } from '../../tour-utils/validation';
//location create schema
const MAX_IMAGE_SIZE = 2097152;

// const locationContentSchema = yup.object().shape({
//   file: yup
//     .mixed()
//     .notRequired()
//     .test(
//       'isFile',
//       'File is Required',
//       (value) => !value || value instanceof File
//     )
// });

const pointOfInterestSchema = yup.object({
  poiName: yup
    .string()
    .max(255, 'Point of interest name should not exceed 255 character')
    .required('Name Required'),
  description: yup.string().nullable(),
  isActive: yup.boolean(),
  pointsOfInterestContents: yup.array().of(
    yup.object().shape({
      file: yup
        .mixed()
        .required('Image required')
        .test('is-valid-type', 'Not valid image type', (value) =>
          isValidFileType(value && value.name.toLowerCase(), 'image')
        )
        .test(
          'is-valid-size',
          `Max allowed size is ${MAX_IMAGE_SIZE / 1024 / 1024} MB`,
          (value) => value && value.size <= MAX_IMAGE_SIZE
        ),

      // videoLink: yup.string().nullable(),
      position: yup.string().when('file', {
        is: (file) => file && file instanceof File,
        then: () => yup.string().required('Position is required'),
        otherwise: () => yup.string().notRequired()
      })
    })
  )
});
const locationSetupSchema = yup
  .object({
    locationName: yup
      .string()
      .trim()
      .max(100, 'Location name cannot exceed 100 character')
      .required('Location name is required'),
    locationCode: yup
      .string()
      // .trim()
      .transform((val, orig) => (orig == '' ? undefined : val))
      .matches(/^[^\s]{3}$/, 'Invalid location code')
      .required('Location code is required'),
    description: yup
      .string()
      .trim()
      .max(500, 'Description must not exceed 500 characters')
      .nullable(),
    localCurrency: yup
      .string()
      .max(30, 'local currency cannot be larger than 30 character')
      .trim()
      .nullable(),
    localLanguage: yup
      .string()
      .max(100, 'language cannot be larger than 100 character')
      .trim()
      .nullable(),
    latitude: yup.string().nullable(),
    longitude: yup.string().nullable(),
    locationMapLink: yup
      .string()
      .test(
        'is-valid-osm-link',
        'Invalid google map link',
        (value) => !!value && isValidGoogleMapLink(value)
      )
      .required('Location map link is required'),
    weather: yup.string().nullable(),
    isActive: yup.boolean(),
    tagSorts: yup.array().of(
      yup.object().shape({
        tagIdentifierId: yup.string(),
        sortOrder: yup.string()
        // .number().transform((_, val) => (val === '' ? null : Number(val)))
      })
    ),
    countryId: yup
      .mixed()
      .required('Country is required')
      .test('is-valid-country', 'Country is required', (value) => {
        // reject empty strings and empty objects
        if (
          value === '' ||
          (typeof value === 'object' && Object.keys(value).length === 0)
        ) {
          return false;
        }
        return true;
      }),
    cityId: yup.mixed().required('City is required'),
    locationImage: yup
      .object({
        file: yup
          .mixed()
          .required('Location image is required')
          .test('isFile', 'Location image must be a file', (value) => {
            return value instanceof File;
          })
      })
      .required('Location image object is required'),
    pointsOfInterests: yup
      .array()
      .of(pointOfInterestSchema)
      .nullable()
      .default([])
  })
  .required();

export default locationSetupSchema;

/**
 * Validates if a given URL is a valid OpenStreetMap (OSM) link.
 *
 * This function checks two types of OSM links:
 * 1. **Long Links**: Links with detailed map data including latitude (`mlat`), longitude (`mlon`),
 *    and optionally a hash specifying zoom level.
 *    Example: https://www.openstreetmap.org/?mlat=23.775&mlon=90.385#map=14/23.775/90.385
 *
 * 2. **Short Links**: Compact links ending with a valid shortcode or marker format.
 *    Example: https://osm.org/go/5AFxcwZQ- or https://osm.org/go/5AFxcwZQ-?m=
 *
 * @param {string} mapLink - The OpenStreetMap link to validate.
 * @returns {boolean} `true` if the URL is a valid OpenStreetMap link; otherwise, `false`.
 *
 * @example
 * isValidOpenStreetMapLink('https://www.openstreetmap.org/?mlat=23.775&mlon=90.385#map=14/23.775/90.385');
 * Returns: true
 *
 * @example
 * isValidOpenStreetMapLink('https://osm.org/go/5AFxcwZQ-?m=');
 * Returns: true
 *
 * @example
 * isValidOpenStreetMapLink('https://invalid.url');
 * Returns: false
 */
function isValidOpenStreetMapLink(mapLink) {
  try {
    // Parse the input string as a URL object
    const url = new URL(mapLink);

    // Check if the hostname matches valid OpenStreetMap domains
    if (
      url.hostname === 'www.openstreetmap.org' ||
      url.hostname === 'osm.org'
    ) {
      // Validate long links for "www.openstreetmap.org"
      if (url.hostname === 'www.openstreetmap.org') {
        // Ensure the URL contains either mlat/mlon parameters or a map hash
        // Latitude parameter
        const mlat = url.searchParams.get('mlat');
        // Longitude parameter
        const mlon = url.searchParams.get('mlon');
        // Check for valid map hash
        const hash = url.hash.startsWith('#map=');
        // Valid if either mlat/mlon or map hash exists
        return (mlat && mlon) || hash;
      }

      // Validate short links for "osm.org"
      if (url.hostname === 'osm.org') {
        // Regular expression for short link format
        const shortCodeRegex = /^\/go\/[A-Za-z0-9_~\-]+(\?m=)?$/;
        // Ensure path matches regex
        return shortCodeRegex.test(url.pathname);
      }
    }

    // Return false if no conditions match
    return false;
  } catch (e) {
    // Return false for invalid or unparsable URLs
    return false;
  }
}

export const isValidGoogleMapLink = (mapLink) => {
  try {
    // Parse the input string as a URL object
    const url = new URL(mapLink);

    // Check if the hostname matches valid Google Maps domains
    const validHosts = ['www.google.com', 'maps.google.com', 'maps.app.goo.gl'];
    if (!validHosts.includes(url.hostname)) {
      return false;
    }

    // Validate the path and parameters based on the hostname
    if (url.hostname === 'www.google.com') {
      // Ensure the path starts with "/maps"
      return url.pathname.startsWith('/maps');
    }

    if (url.hostname === 'maps.google.com') {
      // Ensure the path is not empty
      return url.pathname.length > 1;
    }

    if (url.hostname === 'maps.app.goo.gl') {
      // Ensure the path exists (short links typically have a path like "/eRWz9XYuRi77pVo7A")
      return url.pathname.length > 1;
    }

    return false; // Return false if none of the conditions match
  } catch (e) {
    // Return false for invalid or unparsable URLs
    return false;
  }
};
