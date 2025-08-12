import * as yup from 'yup';
const TrialBalanceReportSchema = yup
  .object({
    fromDate: yup.string().required('Form Date is Required'),
    // fromDate: yup.date().required('Form Date is Required'),
    // .nullable()
    // .default(undefined),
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

export default TrialBalanceReportSchema;

