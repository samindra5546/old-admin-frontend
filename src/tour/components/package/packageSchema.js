import * as yup from 'yup';
import { isValidFileType } from '../../tour-utils/validation';

import { configs } from '../../tour-configs/config';

export const packageStepOneSchema = yup
  .object({
    packageCode: yup
      .string()
      .trim()
      .required('Tour code is required')
      .max(5, 'Tour code length must be less or equal to 5')
      .matches(/^\S*$/, 'Tour code cannot contain spaces'),
    packageName: yup
      .string()
      .trim()
      .required('Package name is required')
      .max(200, 'Package name should be less than 200 characters'),
    locationId: yup
      .number()
      .typeError('Location is required')
      .required('Location is required'),
    tourDirection: yup.string().trim().required('Tour direction is required'),
    countryId: yup
      .number()
      .transform((val, orig) => (orig == '' ? 0 : val))
      .notRequired(),
    cityId: yup
      .number()
      .transform((val, orig) => (orig == '' ? 0 : val))
      .notRequired(),
    packageCategory: yup
      .array()
      .of(
        yup.object().shape({
          value: yup
            .number()
            .required('Package category must have at least 1 item')
        })
      )
      .required('Package category is required')
      .min(1, 'Package category must have at least 1 item'),
    packageTag: yup
      .array()
      .of(
        yup.object().shape({
          value: yup.number().required('Package tag must have at least 1 item')
        })
      )
      .required('Package tag is required')
      .min(1, 'Package tag must have at least 1 item'),
    suitableFor: yup.string().trim().required('Suitable for is required'),
    travelMode: yup.string().trim().required('Travel mode is required'),
    packageMode: yup.string().trim().required('Package mode is required'),
    noOfNights: yup
      .number()
      .transform((val, orig) => (orig == '' ? 0 : val))
      .nullable()
      .max(32766, `Maximum value should be 32766 nights`)
      .typeError('No of night should be number')
      .when('packageMode', {
        is: (v) => v == 'NIGHT_STAY',
        then: (schema) =>
          schema
            .min(1, 'Minimum value should be 1 Night ')
            .required('No of nights is required')
      }),
    noOfDays: yup
      .number()
      .nullable()
      .transform((val, orig) => (orig == '' ? 0 : val))
      .when('packageMode', {
        is: (v) => v == 'NIGHT_STAY',
        then: (schema) =>
          schema
            .min(2, 'Minimum value should be 2 Days ')
            .max(32767, `Maximum value should be 32767 days`)
            .required('No of days is required')
      }),
    activityDuration: yup
      .number()
      .typeError('Duration must be a number')
      .nullable()
      .optional()
      .when('packageMode', {
        is: (v) => v != 'NIGHT_STAY',
        then: (schema) =>
          schema
            .min(1, 'Activity duration must be greater than or equal to 1')
            .max(24, 'Activity duration must be less than or equal to 24')
            .required('Duration is required')
      }),
    packageStartDate: yup.string().nullable(),
    packageEndDate: yup
      .string()
      .nullable()
      .when('packageStartDate', (packageStartDate, schema) => {
        return schema.test({
          test: function (packageEndDate) {
            if (
              Array.isArray(packageStartDate)
                ? !packageStartDate?.[0]
                : !packageStartDate
            )
              return true;
            if (packageStartDate == packageEndDate) return true;
            const startDateObj = new Date(packageStartDate);
            const endDateObj = new Date(packageEndDate);

            return startDateObj <= endDateObj;
          },
          message: 'End date must be equal to or after the start date'
        });
      }),
    selectionOfDays: yup
      .array()
      .of(
        yup.object().shape({
          label: yup.string(),
          value: yup.string()
        })
      )
      .min(1, 'Select at least one day')
      .required('Tour operation days is required'),
    salesChannel: yup
      .number()
      .required('Sales channel is required')
      .typeError('Select a sales channel'),
    packageBookingMethod: yup
      .number()
      .typeError('Package booking method is required')
      .required(),
    image: yup
      .array()
      .of(
        yup.object().shape({
          file: yup
            .mixed()
            .test('is-valid-type', 'Not valid image type', (value) => {
              if (typeof value === 'string') return true;
              return isValidFileType(
                value && value.name.toLowerCase(),
                'image'
              );
            })
            .test(
              'is-valid-size',
              `Max allowed size is ${configs.MAX_IMAGE_SIZE / 1024 / 1024} MB`,
              (value) => {
                if (typeof value === 'string') return true;
                return value && value.size <= configs.MAX_IMAGE_SIZE;
              }
            )
            .test(
              'imageDimensions',
              'Image dimensions must be at least 240x88 px',
              async (file) => {
                if (!file) return true; // If no file is provided, don't perform the validation.
                if (typeof file === 'string') return true;
                const img = new Image();
                img.src = URL.createObjectURL(file);
                return new Promise((resolve) => {
                  img.onload = () => {
                    if (!img.width || !img.height) resolve(false); // Ensure that the width and height properties exist.

                    // Define your criteria for width and height here.
                    const minWidth = 240;
                    const minHeight = 88;

                    resolve(img.width >= minWidth && img.height >= minHeight);
                  };
                });
              }
            )
            .required('Image required'),
          isActive: yup.boolean().nullable(),
          position: yup.string().when('file', {
            is: (v) => v !== '',
            then: (schema) => schema.required('Image position is required')
          })
        })
      )
      // .test(
      //   'minimum-image-count',
      //   'At least one image is required',
      //   (images) => images?.findIndex((image) => !!image?.file?.path) !== -1
      // )
      .test(
        'unique-cover-position',
        '* only one item can have the "COVER" position, and at least one item must have the "COVER" position with active status',
        (value) => {
          const coverCount = value.filter(
            (item) => item.position == 2 && item.isActive
          ).length;
          return coverCount === 1;
        }
      )
      .min(1, 'At least one image is required'),
    brochurePath: yup
      .mixed()
      .nullable()
      .test(
        'is-valid-size',
        `Max allowed size is ${configs.MAX_PDF_SIZE / 1024 / 1024} MB`,
        (value) => {
          if (!value) return true;
          if (typeof value === 'string') return true;
          return value && value.size <= configs.MAX_PDF_SIZE;
        }
      ),
    videoLink: yup
      .string()
      .optional()
      .nullable()
      .max(
        configs.MAX_INPUT_TEXT,
        `Maximum character should be ${configs.MAX_INPUT_TEXT}`
      )
  })
  .required();

