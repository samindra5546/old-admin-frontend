import * as yup from 'yup';
import { configs } from '../../../tour/tour-configs/config';

export const visaBookingSchema = yup.object({
  inquiryNumber: yup.object().required('Request ID is required'),
  dateOfInquiry: yup.string().required('Request date is required'),
  bookingDate: yup.string(),
  preferredJourneyDate: yup
    .string()
    .required('preferred date of journey is required'),
  visaServiceName: yup
    .string()
    .trim()
    .required('Visa service name is required'),
  visaEntryTypeName: yup.string().trim().required('Entry type is required'),
  visaModeId: yup
    .number()
    .typeError('Visa mode is required')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0, 'Visa mode  is required')
    .required('Visa mode is required'),
  visaTypeId: yup
    .number()
    .typeError('Visa type is required')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0, 'Visa type is required')
    .required('Visa type is required'),
  supplierId: yup
    .number()
    .typeError('Supplier name is required')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0, 'Supplier name is required')
    .required('Supplier name is required'),
  countryName: yup.string().trim().required('Country is required'),
  contactName: yup.string().required('Customer name is required'),
  phoneNumber: yup.string().required('Phone number is required'),
  email: yup.string().trim().required('Email is required'),
  passportDeliveryMode: yup
    .number()
    .typeError('Passport delivery mode is required')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0, 'Passport delivery mode is required')
    .required('Passport delivery mode is required'),
  courierAddress: yup.string().when('passportDeliveryMode', {
    is: (val) => val == 2,
    then: (schema) => schema.required('Courier address is required'),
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
    .max(999, 'Terms and conditions cannot be more than 999 character')
    .nullable(),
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
  totalSupplierCost: yup
    .number()
    .typeError('Total supplier cost must be number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .max(
      configs.MAX_INPUT_DIGIT,
      `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
    )
    .min(0, 'Minimum value should be 0')
    .required('Total supplier cost is required'),
  totalVisaFeeBooking: yup
    .number()
    .typeError('Visa fee must be number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .max(
      configs.MAX_INPUT_DIGIT,
      `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
    )
    .min(0, 'Minimum value should be 0')
    .required('Visa fee is required'),
  totalServiceChargeBooking: yup
    .number()
    .typeError('Service charge must be number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .max(
      configs.MAX_INPUT_DIGIT,
      `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
    )
    .min(0, 'Minimum value should be 0')
    .required('Service charge is required'),
  convinienceFeeBooking: yup
    .number()
    .typeError('Convenience fee must be number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .max(
      configs.MAX_INPUT_DIGIT,
      `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
    )
    .min(0, 'Minimum value should be 0')
    .optional(),
  courierFeeBooking: yup
    .number()
    .typeError('Courier fee must be number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .max(
      configs.MAX_INPUT_DIGIT,
      `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
    )
    .min(0, 'Minimum value should be 0')
    .optional(),
  otherFeeBooking: yup
    .number()
    .typeError('Other fee must be number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .max(
      configs.MAX_INPUT_DIGIT,
      `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
    )
    .min(0, 'Minimum value should be 0')
    .optional(),
  totalSellingPriceWithoutDiscBooking: yup
    .number()
    .typeError('Total selling price must be number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .optional(),
  discountInAmount: yup
    .number()
    .typeError('Discount in amount must be number')
    .transform((val, orig) => (orig == '' ? 0 : val))
    .min(0, 'Discount in amount must be greater than or equal to 0')
    .max(
      configs.MAX_INPUT_DIGIT,
      `Maximum value should be ${configs.MAX_INPUT_DIGIT}`
    )
    .min(0, 'Minimum value should be 0')
    // .test(
    //   'min-gross-margin-check',
    //   `Gross margin should not be negative value by discount`,
    //   function (value) {
    //     return this.parent.grossMargin >= 0;
    //   }
    // )
    .optional(),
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

