import { useFieldArray } from 'react-hook-form';
import * as yup from 'yup';
import { configs } from '../../../tour-configs/config.js';
import { isNumber } from '../../../tour-utils/helperUtils.js';

export function getServiceArray(formControl) {
    return useFieldArray({
        name: 'services', // Changed from 'serviceType' to 'services' for clarity
        control: formControl
    });
}
const maxGlobalNumberOfDigitsRegex = new RegExp(
    '^\\d{0,' + configs.MAX_INPUT_DIGIT.toString().length + '}(\\.\\d*)?$'
);

const maxTwoDecimalPointsRegex = new RegExp('^(\\d*)?(\\.\\d{1,2})?$');

export function getSupplierSettlemtSchema() {
    return yup.object().shape({
        supplierName: yup
            .string()
            .required('Supplier Name is required'),

        services: yup
            .array()
            .of(
                yup.object().shape({
                    serviceName: yup
                        .string()
                        .required('Service name is required'),
                    purchaseAmount: yup
                        .number()
                        .transform((val, orig) => (orig == '' ? undefined : val))
                        .typeError('Purchase amount must be a number')
                        .positive('Purchase amount must be positive')
                        .test({
                            name: 'Max global digits test',
                            message: 'Must be less than 10000000',
                            test: (value) =>
                                isNumber(value) ? maxGlobalNumberOfDigitsRegex.test(value) : true
                        })
                        .test({
                            name: 'Max global digits test after decimal',
                            message: 'Must not exceed two fraction digits',
                            test: (value) =>
                                isNumber(value) ? maxTwoDecimalPointsRegex.test(value) : true
                        })
                        .required('Purchase amount is required')
                })
            )
            .min(1, 'At least one service is required'),

        invoiceType: yup
            .string()
            .required('Invoice type is required'),

        invoiceAmount: yup
            .number()
            .typeError('Invoice amount must be a number')
            .positive('Invoice amount must be positive')
            .required('Invoice amount is required'),

        purchaseDocument: yup
            .mixed()
            .required('Purchase document is required')
    });
}