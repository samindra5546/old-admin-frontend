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
      email: yup
        .string()
        .trim()
        .matches(/^[a-zA-Z0-9@.]+$ || ""/, 'Invalid email format')
        .max(200, 'Email can not be more than 200 characters'),
      mobileNo: yup
        .string()
        .trim()
        .matches(/^[0-9]+$ || ""/, 'Mobile No must contain only numbers')
        .max(20, 'Mobile number can not be more than 20 characters'),
      swiftCode: yup
        .string()
        .trim()
        .required('Bank Swift Code is required')
        .max(200, 'Swift Code can not be more than 200 characters'),
      landPhoneNo: yup
        .string()
        .trim()
        .max(20, 'Land phone number can not be more than 20 characters'),
      fax: yup
        .string()
        .trim()
        .max(20, 'Fax number can not be more than 20 characters'),
      website: yup
        .string()
        .trim()
        .max(200, 'Website address can not be more than 200 characters'),
      postalCode: yup
        .string()
        .trim()
        .max(10, 'Postal Code can not be more than 10 characters'),
      address: yup
        .string()
        .trim()
        .max(200, 'Youtube url can not be more than 200 characters')
        .required('Address can not be empty')
    })
    .required();
};

export default chequeMgmtBankBranchAddSchema;

