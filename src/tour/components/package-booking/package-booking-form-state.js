import { useFieldArray } from 'react-hook-form';
import * as yup from 'yup';
import { dateFormatter } from '../../../shared/utils/dateFormatter';
import { configs } from '../../tour-configs/config';
import {
  isNumber,
  maxTwoDigitsAfterDecimal
} from '../../tour-utils/helperUtils';

export const packageBookingFormDefaultValues = {
  invoiceAddress: null,
  bookingDate: dateFormatter(new Date()),
  mobileNumber: null,
  bookingEmail: null,
  bookingName: null,
  tourCode: null,
  tourPackageId: null,
  tourName: null,
  tourLocation: null,
  inquiryLocation: null,
  tourDirection: null,
  travelMode: '',
  packageMode: '',
  noOfNights: null,
  noOfDays: null,
  activityDuration: null,
  journeyDate: null,
  isHajjUmrah: false,
  tourDescription: '',
  paymentInstruction: '',
  remarks: '',
  refundPolicyId: '',
  childPolicies: '',
  otherPolicy: '',
  packageCostPrice: null,
  packagePriceAfterDefaultMarkup: null,
  currentMarkup: null,
  totalPackageSalesPrice: null,
  discountType: 1,
  currentMarkupType: 2,
  discount: null,

  travelerInformation: [
    {
      name: '',
      mobileNumber: '',
      emailAddress: '',
      nidCardNumber: '',
      gender: null,
      age: null
    }
  ],
  childAges: []
};

export function getPackageBookingFormSchema() {
  // const maxNumberOfDigitsRegex = /^\d{0,18}(\.\d{1,2})?$/; // Max 18 digits before the decimal and max 2 digits after the decimal
  // const maxNumberOfDigitsRegex = new RegExp(
  //   '^\\d{0,' + configs.MAX_INPUT_DIGIT.toString().length + '}(\\.\\d{1,2})?$'
  // );
  const maxGlobalNumberOfDigitsRegex = new RegExp(
    '^\\d{0,' + configs.MAX_INPUT_DIGIT.toString().length + '}(\\.\\d*)?$'
  );
  // const maxGlobalNumberOfDigitsTest = {
  //   name: 'Max global digits test',
  //   message: 'Must be less than 10000000',
  //   test: (value) =>
  //     value === undefined ? true : maxGlobalNumberOfDigitsRegex.test(value)
  // };

  const maxFiveDigitsRegex = /^\d{0,5}(\.\d*)?$/;
  // const maxFiveDigitsTest = {
  //   name: 'Max global digits test',
  //   message: 'Must be less than 100000',
  //   test: (value) =>
  //     value === undefined ? true : maxFiveDigitsRegex.test(value)
  // };

  const maxThreeDigitsRegex = /^\d{0,3}(\.\d*)?$/;
  // const maxThreeDigitsTest = {
  //   name: 'Max global digits test',
  //   message: 'Must be less than 1000',
  //   test: (value) =>
  //     value === undefined ? true : maxThreeDigitsRegex.test(value)
  // };

  const maxTwoDecimalPointsRegex = new RegExp('^(\\d*)?(\\.\\d{1,2})?$');
  // const maxTwoDecimalPointsTest = {
  //   name: 'Max global digits test',
  //   message: 'Must not exceed two fraction digits',
  //   test: (value) =>
  //     value === undefined ? true : maxTwoDecimalPointsRegex.test(value)
  // };

  const travelerSchema = yup.array().of(
    yup.object().shape({
      name: yup.string().max(150, 'Maximum 150 characters').notRequired(),
      mobileNumber: yup
        .string()
        .max(15, 'Maximum 15 digits')
        .matches(/^[0-9\,\-\+\(\)\s]*$/gm, 'Invalid character used') //eslint-disable-line
        .notRequired(),
      emailAddress: yup
        .string()
        .max(100, 'Maximum 100 characters')
        .email('Not a valid Email Address')
        .notRequired(),
      nidCardNumber: yup
        .string()
        .max(20, 'Maximum 20 characters')
        .notRequired(),
      age: yup
        .number()
        .min(1, 'Minimum age is 1')
        .max(999, 'Maximum age is 999')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Please enter a number')
        .notRequired(),
      gender: yup.number().typeError('').notRequired()
    })
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return yup.object().shape(
    {
      // booking customer info
      invoiceAddress: yup
        .string()
        .max(255, 'Must be within 255 characters')
        .required('Invoice address is required'),
      bookingDate: yup
        .date()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid date')
        .when(['journeyDate'], {
          is: (journeyDate) => journeyDate,
          then: (schema) =>
            schema.test({
              name: 'booking-date-less-equal-to-journey-date',
              test: (value, context) => {
                const bookingDate = value;
                const journeyDate = context.parent.journeyDate;

                if (bookingDate && journeyDate) {
                  // test
                  return (
                    dateFormatter(bookingDate) <= dateFormatter(journeyDate)
                  );
                } else {
                  // don't test and just let it pass
                  return true;
                }
              },
              message: 'Booking date must not exceed journey date'
            }),
          otherwise: (schema) => schema
        })
        .required('Booking date is required'),
      mobileNumber: yup
        .string()
        .matches(/^[0-9\,\-\+\(\)\s]*$/gm, 'Invalid character used') //eslint-disable-line
        .max(15, 'Maximum 15 characters')
        .required('Mobile number is required'),
      bookingEmail: yup
        .string()
        .email('Email is not properly formatted')
        .required('Customer email is required'),
      bookingName: yup
        .string()
        .max(100, 'Must be within 100 characters')
        .required('Customer name is required'),

      // booking information
      tourCode: yup.string().notRequired(),
      tourPackageId: yup.number().notRequired(), // for payload use only
      tourName: yup
        .string()
        .max(200, 'Maximum 200 characters')
        .required('Holiday name is required'),
      tourLocation: yup.mixed().required('Holiday location is required'),
      inquiryLocation: yup.mixed().when(['tourLocation'], {
        is: (tourLocation) => tourLocation,
        then: (schema) => schema.notRequired(),
        otherwise: (schema) => schema.required()
      }), // for payload use only
      tourDirection: yup
        .string()
        .oneOf(['IN_BOUND', 'OUT_BOUND'], 'Select an option')
        .required('Holiday direction is required'),
      travelMode: yup
        .string()
        .oneOf(['WITH_FLIGHT', 'WITHOUT_FLIGHT'], 'Select an option')
        .required('Travel mode is required'),
      packageMode: yup
        .string()
        .oneOf(['NIGHT_STAY', 'ACTIVITY_BASED'], 'Select an option')
        .required('Package mode is required'),
      noOfNights: yup
        .number()
        .min(1, 'Minimum number of nights is 1')
        .max(999, 'Maximum 999 nights')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid data')
        .when(['activityDuration'], {
          is: (activityDuration) => activityDuration,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.required('Number of nights is required')
        }),
      // tourAudiences: yup
      //   .array()
      //   .of(
      //     yup.object().shape({
      //       value: yup.number().required('Must have at least 1 item')
      //     })
      //   )
      //   .notRequired(),
      //  .min(1, 'Must have at least 1 item'),
      noOfDays: yup
        .number()
        .min(2, 'Minimum number of days is 2')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid data')
        .when(['activityDuration'], {
          is: (activityDuration) => activityDuration,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) => schema.required('Number of days is required')
        }),
      activityDuration: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Activity duration is required')
        .max(24, 'Maximum duration is 24 hours')
        .when(['noOfNights', 'noOfDays'], {
          is: (noOfNights, noOfDays) => noOfNights && noOfDays,
          then: (schema) => schema.notRequired(),
          otherwise: (schema) =>
            schema.required('Activity duration is required')
        }),
      journeyDate: yup
        .date()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid date')
        .test((value, context) =>
          context.options.context?.bookingNumber
            ? true
            : value < today
              ? context.createError({
                message: 'Journey date can not be any previous date'
              })
              : true
        )
        // .min(today, 'Journey date can not be any previous date')
        .when(['bookingDate'], {
          is: (bookingDate) => bookingDate,
          then: (schema) =>
            schema.test({
              name: 'journey-date-greater-equal-to-booking-date',
              test: (value, context) => {
                const journeyDate = value;
                const bookingDate = context.parent.bookingDate;

                if (journeyDate && bookingDate) {
                  // test
                  return (
                    dateFormatter(journeyDate) >= dateFormatter(bookingDate)
                  );
                } else {
                  // don't test and just let it pass
                  return true;
                }
              },
              message: 'Journey date must not be less than booking date'
            }),
          otherwise: (schema) => schema
        })
        .required('Journey date is required'),
      isHajjUmrah: yup.boolean().notRequired(),
      tourDescription: yup
        .string()
        .max(200, 'Maximum 200 characters')
        .required('Holiday Highlights is required'),
      paymentInstruction: yup
        .string()
        .max(1000, 'Maximum 1000 characters')
        .notRequired(),
      remarks: yup.string().max(1000, 'Maximum 1000 characters').notRequired(),
      // booking policy
      refundPolicyId: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .notRequired(),
      childPolicies: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .notRequired(),
      // childPolicies: yup
      //   .array()
      //   .of(
      //     yup.object().shape({
      //       label: yup.string().notRequired(),
      //       value: yup.number().notRequired()
      //     })
      //   )
      //   .notRequired(),
      // otherPolicy: yup
      //   .string()
      //   .test('max-trimmed-length', 'Maximum 1000 characters', (value) => {
      //     if (!value) return true;
      //     const plainText = value.replace(/<[^>]*>/g, '').replace(/\s+/g, '');
      //     return plainText.length <= 1000;
      //   })
      //   .notRequired(),

      // PAX validation 
      perAdultPrice: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .positive('Please input more than zero')
        // .test(maxGlobalNumberOfDigitsTest)
        // .test(maxTwoDecimalPointsTest)
        .test({
          name: 'Max global digits test',
          message: 'Must be less than 10000000',
          test: (value) =>
            isNumber(value) ? maxGlobalNumberOfDigitsRegex.test(value) : true
        })
        .test({
          name: 'Max global digits test',
          message: 'Must not exceed two fraction digits',
          test: (value) =>
            isNumber(value) ? maxTwoDecimalPointsRegex.test(value) : true
        }),
      perChildPrice: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .positive('Please input more than zero')
        // .test(maxGlobalNumberOfDigitsTest)
        // .test(maxTwoDecimalPointsTest)
        .test({
          name: 'Max global digits test',
          message: 'Must be less than 10000000',
          test: (value) =>
            isNumber(value) ? maxGlobalNumberOfDigitsRegex.test(value) : true
        })
        .test({
          name: 'Max global digits test',
          message: 'Must not exceed two fraction digits',
          test: (value) =>
            isNumber(value) ? maxTwoDecimalPointsRegex.test(value) : true
        }),
      perInfantPrice: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .positive('Please input more than zero')
        // .test(maxGlobalNumberOfDigitsTest)
        // .test(maxTwoDecimalPointsTest)
        .test({
          name: 'Max global digits test',
          message: 'Must be less than 10000000',
          test: (value) =>
            isNumber(value) ? maxGlobalNumberOfDigitsRegex.test(value) : true
        })
        .test({
          name: 'Max global digits test',
          message: 'Must not exceed two fraction digits',
          test: (value) =>
            isNumber(value) ? maxTwoDecimalPointsRegex.test(value) : true
        }),

      // travelers information
      travelerInformation: travelerSchema,
      childAges: yup.array().of(
        yup.object().shape({
          age: yup
            .number()
            .transform((val, orig) => (orig == '' ? undefined : val))
            .required('Child age is required')
        })
      ),

      // payment details
      packageCostPrice: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .positive('Please input more than zero')
        // .test(maxGlobalNumberOfDigitsTest)
        // .test(maxTwoDecimalPointsTest)
        .test({
          name: 'Max global digits test',
          message: 'Must be less than 10000000',
          test: (value) =>
            isNumber(value) ? maxGlobalNumberOfDigitsRegex.test(value) : true
        })
        .test({
          name: 'Max global digits test',
          message: 'Must not exceed two fraction digits',
          test: (value) =>
            isNumber(value) ? maxTwoDecimalPointsRegex.test(value) : true
        })
        .required('Package cost price is required'),
      packagePriceAfterDefaultMarkup: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .notRequired(),
      currentMarkupType: yup.number().notRequired(),
      currentMarkup: yup
        .number()
        .min(0, 'Minimum 0')
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .when(['currentMarkupType'], {
          is: (currentMarkupType) => currentMarkupType === 1,
          then: (schema) =>
            schema
              .test({
                name: 'Max global digits test',
                message: 'Must be less than 100000',
                test: (value) =>
                  isNumber(value) ? maxFiveDigitsRegex.test(value) : true
              })
              .test({
                name: 'Max global digits test',
                message: 'Must not exceed two fraction digits',
                test: (value) =>
                  isNumber(value) ? maxTwoDecimalPointsRegex.test(value) : true
              }),
          otherwise: (schema) =>
            schema
              .test({
                name: 'Max global digits test',
                message: 'Must be less than 1000',
                test: (value) =>
                  isNumber(value) ? maxThreeDigitsRegex.test(value) : true
              })
              .test({
                name: 'Max global digits test',
                message: 'Must not exceed two fraction digits',
                test: (value) =>
                  isNumber(value) ? maxTwoDecimalPointsRegex.test(value) : true
              })
        })
        .notRequired(),
      totalPackageSalesPrice: yup
        .number()
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .notRequired(),
      discountType: yup.number().notRequired(),
      discount: yup
        .number()
        .min(0, 'Minimum 0')
        .when(['discountType'], {
          is: (discountType) => discountType === 1,
          then: (schema) =>
            schema
              .test({
                name: 'Max global digits test',
                message: 'Must be less than 100000',
                test: (value) =>
                  isNumber(value) ? maxFiveDigitsRegex.test(value) : true
              })
              .test({
                name: 'Max global digits test',
                message: 'Must not exceed two fraction digits',
                test: (value) =>
                  isNumber(value) ? maxTwoDecimalPointsRegex.test(value) : true
              }),
          otherwise: (schema) =>
            schema.max(100, 'Maximum 100').test({
              name: 'Max global digits test',
              message: 'Must not exceed two fraction digits',
              test: (value) =>
                isNumber(value) ? maxTwoDecimalPointsRegex.test(value) : true
            })
        })
        .transform((val, orig) => (orig == '' ? undefined : val))
        .typeError('Invalid Data')
        .notRequired()
    },
    [
      ['activityDuration', 'noOfNights'],
      ['activityDuration', 'noOfDays'],
      ['bookingDate', 'journeyDate']
    ]
  );
}

export function getTravelerArray(formControl) {
  return useFieldArray({
    name: 'travelerInformation',
    control: formControl
  });
}

export function getChildAgesArray(formControl) {
  return useFieldArray({
    name: 'childAges',
    control: formControl
  });
}

// For now, this function does not clear the package code dropdown
export function resetTourPackageFormFields(resetField = () => { }) {
  const fieldsToReset = [
    'tourLocation',
    'inquiryLocation',

    'travelMode',
    'packageFor',
    'noOfNights',
    'activityDuration',

    'tourName',
    'tourDirection',
    'packageMode',
    'noOfDays',

    'tourDescription',
    'paymentInstruction',
    'remarks'
  ];
  fieldsToReset.forEach((field) => {
    resetField(field);
  });
}

export function setTourPackageFormSection(
  data,
  setValue = () => { },
  locations = [],
  trigger = () => { }
) {
  setValue('isHajjUmrah', data?.isHajjUmrahPackage ? true : false);

  // booking information
  if (data?.tourPackageId && data?.packageCode) {
    // when package is not custom
    setValue('tourPackageId', data?.tourPackageId);
    setValue('tourCode', data?.packageCode);
  } else if (!data?.tourPackageId && data?.packageCode) {
    // when the package is custom
    setValue('tourPackageId', data?.packageCode);
    setValue('tourCode', data?.packageCode);
  }

  if (data?.locationId && data?.inquiryLocation) {
    // when location is not custom
    setValue('tourLocation', data?.locationId);
    setValue('inquiryLocation', data?.inquiryLocation);
  } else if (!data?.locationId && data?.inquiryLocation) {
    // when location is custom
    setValue('tourLocation', data?.inquiryLocation);
    setValue('inquiryLocation', data?.inquiryLocation);
  } else if (data?.locationId && !data?.inquiryLocation) {
    // for single tour-package api response, where inquiryLocation is not present
    setValue('tourLocation', data?.locationId);
    const selectedLocation = locations?.find(
      (location) => location?.value === data?.locationId
    );
    if (selectedLocation?.value) {
      setValue('inquiryLocation', selectedLocation?.label);
    }
  }
  setValue('travelMode', data?.travelMode);
  setValue('noOfNights', data?.noOfNights);
  setValue('activityDuration', data?.activityDuration);

  setValue('tourName', data?.packageName);
  setValue('tourDirection', data?.tourDirection);
  setValue('packageMode', data?.packageMode ? data?.packageMode : 'NIGHT_STAY');
  setValue('noOfDays', data?.noOfDays);

  setValue('tourDescription', data?.tourDescription || '');
  setValue('paymentInstruction', data?.paymentInstruction || '');
  setValue('remarks', data?.remarks || '');

  const fieldsToReValidate = [
    'tourCode',
    'tourLocation',
    'travelMode',
    'packageFor',
    'noOfNights',
    'activityDuration',
    'tourName',
    'tourDirection',
    'packageMode',
    'noOfDays',
    'tourDescription'
  ];
  trigger && trigger(fieldsToReValidate);
}

const getTotalPAXValue = (data) => {
  const adultCount = data?.noOfAdults;
  const childCouunt = data?.noOfChilds;
  const infantCount = data?.noOfInfants;

  const perAdultPrice = parseInt(data?.perAdultPrice);
  const perChildPrice = parseInt(data?.perChildPrice);
  const perInfantPrice = parseInt(data?.perInfantPrice);

  const totalAmount = (adultCount * perAdultPrice) + (childCouunt * perChildPrice) + (infantCount * perInfantPrice);
  return totalAmount;
}

export function setPackageBookingForm(
  data,
  setValue = () => { },
  locations = []
) {
  // booking customer info
  setValue('bookingName', data?.name);
  setValue('bookingEmail', data?.email);
  setValue('invoiceAddress', data?.address);
  data?.bookingDate && setValue('bookingDate', data?.bookingDate);
  setValue('mobileNumber', data?.mobileNumber);

  setTourPackageFormSection(data, setValue, locations);
  setValue('journeyDate', data?.journeyDate);

  // traveler information
  // booking data, where the travelerInformation property is present
  if (data?.travellerInformation?.length > 0) {
    const travelerList = data?.travellerInformation;
    // const travelerProcessed = {
    //   name: travelerList[0]?.name,
    //   mobileNumber: travelerList[0]?.mobileNumber,
    //   emailAddress: travelerList[0]?.email,
    //   nidCardNumber: travelerList[0]?.identityInformation,
    //   age: travelerList[0]?.age,
    //   gender: travelerList[0]?.gender?.value
    // };
    // if (data?.noOfTravellers > 0) {
    //   setValue(`travelerInformation.${0}`, travelerProcessed);
    // }

    // Setting all the travelers from the response at once
    setValue(
      `travelerInformation`,
      travelerList.map((traveler) => ({
        name: traveler?.name,
        mobileNumber: traveler?.mobileNumber,
        emailAddress: traveler?.email,
        nidCardNumber: traveler?.identityInformation,
        age: traveler?.age,
        gender: traveler?.gender?.value
      }))
    );
  }

  // booking policy
  setValue('otherPolicy', data?.otherPolicy);
  setValue('refundPolicyId', data?.refundPolicyId);
  setValue('childPolicies', data?.childPolicies);

  // payment section
  setValue(
    'perPersonCostPrice',
    maxTwoDigitsAfterDecimal({ number: data?.perPersonCost })
  );
  setValue(
    'packageSalesPriceWeb',
    maxTwoDigitsAfterDecimal({ number: data?.packageSalesPriceWeb })
  );
  setValue(
    'packageCostPrice',
    maxTwoDigitsAfterDecimal({ number: data?.packageTotalCostPrice })
  );
  setValue(
    'currentMarkup',
    maxTwoDigitsAfterDecimal({ number: data?.currentMarkup })
  );
  setValue(
    'totalPackageSalesPrice',
    maxTwoDigitsAfterDecimal({ number: data?.packageSalesPrice })
  );
  setValue('discount', maxTwoDigitsAfterDecimal({ number: data?.discount }));
  setValue('totalPaid', maxTwoDigitsAfterDecimal({ number: data?.totalPaid }));

  setValue('discountType', data?.isDiscountInPercentage ? 2 : 1);
  if (data?.bookingNumber !== null) {
    setValue(
      'currentMarkupType',
      data?.isCurrentMarkUpBookingInPercentage === true ||
        data?.isCurrentMarkUpBookingInPercentage === null
        ? 2
        : 1
    );
  } else if (data?.bookingNumber === null) {
    setValue(
      'currentMarkupType',
      data?.isPackageCurrentMarkUpInPercentage === true ||
        data?.isPackageCurrentMarkUpInPercentage === null
        ? 2
        : 1
    );
  }
  setValue('perAdultPrice', data?.perAdultPrice)
  setValue('perChildPrice', data?.perChildPrice)
  setValue('perInfantPrice', data?.perInfantPrice)

  setValue('totalPAXPrice', getTotalPAXValue(data))
}
