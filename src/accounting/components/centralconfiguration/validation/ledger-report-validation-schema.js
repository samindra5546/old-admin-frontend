import * as yup from 'yup';
const LedgerReportSchema = yup
  .object({
    accountName: yup.string().required('Account Name is Required'),
    accountNumber: yup
      .string()
      .required('Account Number is Required')
      .min(8, 'Please enter correct Account Number')
      .max(8, 'Please enter correct Account Number'),
    fromDate: yup.string().required('Form Date is Required'),
    // fromDate: yup.date().required('Form Date is Required'),
    // .nullable()
    // .default(undefined)
    toDate: yup.string().required('To Date is Required')
    // toDate: yup.date().required('To Date is Required')
    // .nullable()
    // .default(undefined)
  })
  .required()
  .test(
    'dateValidation',
    '"From Date" is greater than "To Date"',
    (values) => !(new Date(values.fromDate) > new Date(values.toDate))
  );

export default LedgerReportSchema;

