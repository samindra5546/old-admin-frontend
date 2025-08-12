import * as yup from 'yup';
const chequeMgmtBankAccountAddSchema = yup
  .object({
    bankId: yup.string().min(1, 'Choose a Bank').required('Bank is required'),
    bankBranchId: yup.string().trim().required('Branch name is required'),
    accountFor: yup.string().trim().required('This field is required'),
    bankAccountTypeId: yup
      .string()
      .trim()
      .required('Please select your account type'),
    accountNo: yup.string().trim().required('This field is required'),
    bankAccountNo: yup
      .string()
      .trim()
      .required('Account number is required')
      .max(30, 'Maximum 30 characters allowed'),
    bankAccountName: yup
      .string()
      .trim()
      .required('Account name is required')
      .max(35, 'Maximum 35 characters allowed')
  })
  .required();

export default chequeMgmtBankAccountAddSchema;

