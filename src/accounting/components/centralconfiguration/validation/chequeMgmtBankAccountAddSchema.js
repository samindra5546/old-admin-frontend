import * as yup from 'yup';
const chequeMgmtBankAccountAddSchema = yup
  .object({
    bankId: yup.string().min(1, 'Choose a Bank').required(),
    bankBranchId: yup.string().trim().required('Branch name is required'),
    bankAccountTypeId: yup
      .string()
      .trim()
      .required('Please select your account type'),
    chartofAccountId: yup
      .string()
      .trim()
      .required('Subsidiary Ledger is required'),
    bankAccountNo: yup.string().trim().required('Account number is required'),
    bankAccountName: yup.string().trim().required('Account name is required')
  })
  .required();

export default chequeMgmtBankAccountAddSchema;

