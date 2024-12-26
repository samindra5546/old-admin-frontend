import * as yup from 'yup';

const chequeMgmtBankBranchAddSchema = (bankData) => {
  let selections = bankData?.data?.map((item = {}) => `${item?.id}`);

  return yup
    .object({
      branchName: yup
        .string()
        .trim()
        .required('Branch name is required')
        .max(200, 'Branch name can not be more than 200 characters'),
      bankId: yup
        // .mixed()
        // .oneOf(selections ?? [], 'Choose a Bank')
        .string()
        .min(1, 'Choose a Bank')
        .required(),
      email: yup.string().trim().email('Invalid email format').nullable(),
      mobileNo: yup
        .string()
        .trim()
        .matches(/^(?:\+880|880|0)(13|14|15|16|17|18|19)\d{8}$/, {
          message: 'Invalid phone number format',
          excludeEmptyString: true
        })
        .nullable(),
      routingNumber: yup
        .string()
        .trim()
        .required('Bank Routing Number is required')
        .max(200, 'Routing Number can not be more than 200 characters'),
      landPhoneNo: yup
        .string()
        .trim()
        .max(20, 'Land phone number can not be more than 20 characters')
        .nullable(),
      fax: yup
        .string()
        .trim()
        .max(20, 'Fax number can not be more than 20 characters')
        .nullable(),
      website: yup
        .string()
        .trim()
        .max(200, 'Website address can not be more than 200 characters')
        .nullable(),
      postalCode: yup
        .string()
        .trim()
        .max(10, 'Postal Code can not be more than 10 characters')
        .nullable(),
      address: yup
        .string()
        .trim()
        .max(200, 'Address can not be more than 200 characters')
        .required('Address can not be empty')
    })
    .required();
};

export default chequeMgmtBankBranchAddSchema;
