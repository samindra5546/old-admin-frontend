import * as yup from 'yup';
const SupplierValidationSchema = yup
  .object({
    groupId: yup.string().trim().required('This field is mandatory'),
    emailAddress: yup
      .string()
      .trim()
      .nullable()
      .max(100, 'Maximum 100 characters allowed')
      .email('Invalid email format'), // Basic email validation
    // .matches(
    //   /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    //   'Invalid email format'
    // )
    name: yup
      .string()
      .trim()
      .max(100, 'Maximum 100 characters allowed')
      .required('Name is mandatory'),
    // mobileNumber: yup.string().trim().max(15, 'Maximum 15 digits allowed'),
    mobileNumber: yup
      .string()
      .trim()
      .matches(/^(?:\+880|880|0)(13|14|15|16|17|18|19)\d{8}$/, {
        message: 'Invalid phone number format',
        excludeEmptyString: true
      }),
    address: yup.string().trim().max(500, 'Maximum 500 characters allowed'),
    // .required('This field is mandatory')
    // chequeName: yup
    //   .string()
    //   .trim()
    //   .max(100, 'Maximum 100 characters allowed')
    //   .required('This field is mandatory'),
    supplierCode: yup.string().required('Supplier Code is mandatory')
  })
  .required();

export default SupplierValidationSchema;
