import * as yup from 'yup';
const CurrencyValidationSchema = yup
  .object({
    currencyName: yup.string().trim().required('Name of  Currency is required'),
    currencyCode: yup
      .string()
      .max(3, 'Currency Code cannot be more than 3 characters')
      .required('Currency Code is required')
      .matches(/^[A-Z]*$/, 'Currency Code must contain only capital letters'),

    currencySymbol: yup
      .string()
      .max(10, 'Symbol can not be more than 10 characters'),
    // currencyUnitName: yup.string(),
    currencyUnitName: yup
      .string()
      .trim()
      .matches(/^[A-Za-z]+$/, 'Currency Unit Name can only contain letters')
      .max(200, 'Sub Unit can not be more than 200 characters'),
    currencySubUnitName: yup
      .string()
      .trim()
      .required('Sub Unit is required')
      .matches(/^[A-Za-z]+$/, 'Sub Unit can only contain letters')
      .max(20, 'Sub Unit can not be more than 20 characters'),
    isActive: yup.boolean(),
    baseCurrYn: yup.boolean()
  })
  .required();

export default CurrencyValidationSchema;

