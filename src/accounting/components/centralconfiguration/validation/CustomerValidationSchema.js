import * as yup from 'yup';
const CustomerValidationSchema = yup
  .object({
    customerName: yup
      .string()
      .trim()
      .max(100, 'Maximum 100 characters allowed')
      .required('This field is mandatory'),
    address: yup.string().trim().max(500, 'Maximum 500 characters allowed'),
    customerGroupId: yup.string().trim().required('This field is mandatory'),
    agencyCode: yup.string().required("Agency Code is mandatory"),
    emailAddress: yup
      .string()
      .nullable()
      .trim()
      .max(100, 'Maximum 100 characters allowed'),
    // .email('Invalid email format') // Basic email validation
    //   .matches(
    //     /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    //     'Invalid email format'
    //   ),
    mobileNumber: yup
    .string()
    .trim()
    .matches(/^(?:\+880|880|0)(13|14|15|16|17|18|19)\d{8}$/, {
      message: 'Invalid phone number format',
      excludeEmptyString: true
    }),
    zoneCode: yup.string().trim().max(10, 'Maximum 10 digits allowed'),
    zoneName: yup.string().trim().max(100, 'Maximum 100 characters allowed')
  })
  .required();
export default CustomerValidationSchema;

