import * as yup from 'yup';
import { maxTwoDecimalPlaces } from '../../../shared/utils/helperUtils';
import { configs } from '../../../tour/tour-configs/config';

const requiredNumberField = (fieldName) =>
  yup
    .number()
    .typeError(`${fieldName} is required`)
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0, `${fieldName} is required`)
    .required(`${fieldName} is required`);

const optionalNumberField = (fieldName) =>
  yup
    .number()
    .typeError(`${fieldName} must be a number`)
    .transform((val, orig) => (orig === '' || orig === null ? undefined : val))
    .max(
      configs.MAX_INPUT_DIGIT,
      `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
    )
    .min(0, 'Minimum value should be 0')
    .test(
      'max-two-decimal-places',
      `${fieldName} must have at most 2 decimal places`,
      (value) => value === undefined || maxTwoDecimalPlaces(value)
    )
    .optional()
    .nullable();

export const visaBookingSchema = yup.object({
  inquiryNumber: yup.string().optional().nullable(),
  // dateOfInquiry: yup.string().optional(),
  bookingDate: yup.string(),
  preferredJourneyDate: yup
    .string()
    .required('preferred date of journey is required'),
  visaServiceName: yup
    .string()
    .trim()
    .required('Visa service name is required'),
  visaEntryTypeName: yup.string().trim().required('Entry type is required'),
  // visaModeId: requiredNumberField('Visa mode'),
  // visaTypeId: requiredNumberField('Visa type'),
  supplierId: requiredNumberField('Supplier name'),
  countryName: yup.string().trim().optional(),
  contactName: yup.string().required('Customer name is required'),
  phoneNumber: yup
    .string()
    .required('Phone number is required')
    .matches(
      /^\+?\d+$/,
      'Phone number must contain only digits with an optional "+" at the beginning'
    )
    .max(15, 'Phone number must be at most 15 characters'),
  email: yup.string().trim().required('Email is required'),
  passportDeliveryMode: requiredNumberField('Passport delivery mode'),
  courierAddress: yup.string().when('passportDeliveryMode', {
    is: (val) => val == 2,
    then: (schema) =>
      schema
        .required('Courier address is required')
        .max(200, 'Courier address not more than 200 character'),
    otherwise: (schema) => schema.optional().nullable()
  }),
  visaServiceShortDescription: yup
    .string()
    .max(200, 'Visa service short description not more than 200 character')
    .required('Visa service short description is required'),
  noOfTravellers: yup
    .number()
    .typeError('No of travellers is required')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(
      1,
      'Please enter a valid number of travellers. The minimum allowed is 1.'
    )
    .required('No of travellers is required'),
  termsAndCondition: yup
    .string()
    .test(
      'max-trimmed-length',
      'Terms and condition can not be more than 999 characters',
      (value) => {
        if (!value) return true;
        const plainText = value.replace(/<[^>]*>/g, '').replace(/\s+/g, '');
        return plainText.length <= 999;
      }
    )
    .notRequired(),
  remarks: yup
    .string()
    .max(300, 'Remarks not more than 300 character')
    .nullable(),
  visaBookingTravellerInfo: yup
    .array()
    .of(
      yup.object().shape({
        travellerName: yup
          .string()
          .max(350, 'Traveller name should be maximum 350 character')
          .required('Traveller name is required'),
        dateOfBirth: yup.string().optional().nullable(),
        nationality: yup.string().optional().nullable(),
        passportNumber: yup
          .string()
          .max(50, 'Passport number should be maximum 50 character')
          .required('Passport number is required'),
        passportExpiryDate: yup.string().optional().nullable()
      })
    )
    .when('noOfTravellers', (noOfTravellers, schema) =>
      schema.min(
        noOfTravellers,
        `Travelers Information must have ${noOfTravellers} items`
      )
    ),
  perPersonPrice: yup
    .number()
    .typeError('Per person price must be number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .optional(),
  totalSupplierCost: optionalNumberField('Total supplier cost').required(
    'Total supplier cost is required'
  ),
  totalVisaFeeBooking: optionalNumberField('Visa fee').required(
    'Visa fee is required'
  ),
  totalServiceChargeBooking: optionalNumberField('Service charge').required(
    'Service charge is required'
  ),
  convinienceFeeBooking: optionalNumberField('Convenience fee'),
  courierFeeBooking: yup
    .number()
    .typeError(`Courier fee must be a number`)
    .when('passportDeliveryMode', {
      is: (val) => val == 2,
      then: (schema) =>
        schema
          .transform((val, orig) =>
            orig === '' || orig === null ? undefined : val
          )
          .max(
            configs.MAX_INPUT_DIGIT,
            `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
          )
          .min(0, 'Minimum value should be 0')
          .test(
            'max-two-decimal-places',
            `Courier fee must have at most 2 decimal places`,
            (value) => value === undefined || maxTwoDecimalPlaces(value)
          ),
      otherwise: (schema) => schema.optional().nullable()
    })
    .optional()
    .nullable(),
  otherFeeBooking: optionalNumberField('Other fee'),
  totalSellingPriceWithoutDiscBooking: yup
    .number()
    .typeError('Total selling price must be number')
    .transform((val, orig) => (orig === '' || orig === null ? undefined : val))
    .optional(),
  discountInAmount: optionalNumberField('Discount in amount').min(
    0,
    'Discount in amount must be greater than or equal to 0'
  ),
  netServiceAmountAfterDiscBooking: yup
    .number()
    .typeError('Net service amount must be number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0, 'Service amount must be greater than or equal to 0')
    .optional(),
  totalPaid: yup
    .number()
    .typeError('Total paid amount must be number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .optional(),
  totalDue: yup
    .number()
    .typeError('Total due amount must be number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .optional(),
  grossMargin: yup
    .number()
    .typeError('Gross margin must be number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0, 'Gross margin should be minimum 0')
    .optional()
});

