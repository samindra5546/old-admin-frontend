import * as yup from 'yup';
const LedgerReportSchema = yup
  .object({
    accountName: yup.string().required('Account Name is Required'),
    accountNumber: yup
      .string()
      .required('Account Number is Required')
      .min(8, 'Please enter correct Account Number')
      .max(8, 'Please enter correct Account Number'),
    fromDate: yup.date().required('Form Date is Required'),
    // .nullable()
    // .default(undefined)
    toDate: yup.date().required('To Date is Required')
    // .nullable()
    // .default(undefined)
  })
  .required();

export default LedgerReportSchema;

