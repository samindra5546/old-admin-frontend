import * as yup from 'yup';
import { getCurrentUTCMinDate } from '../../utilities/dateFormatter';
import { validateDate } from '../../utilities/validationUtils';

const checkIfPreviousValid = (date) => {
  if (!date) return false;
  const inputDate = new Date(date);
  let currentDate = new Date();
  currentDate = new Date(
    currentDate.getTime() - currentDate.getTimezoneOffset() * 60000
  );
  return !isNaN(inputDate.getTime()) && inputDate < currentDate;
};

export const validAndActivationValidationSchemaInject = (
  validationSchema,
  previousState = {}
) =>
  validationSchema.shape({
    validFrom: validateDate()
      .required('Valid From is required')
      .when('$checkPrevious', {
        is: () => checkIfPreviousValid(previousState?.validFrom),
        then: (schema) =>
          schema.min(
            previousState.validFrom,
            'Must be greater than or equal to previous date'
          ),
        otherwise: (schema) =>
          schema.min(
            getCurrentUTCMinDate(),
            'Must be greater than or equal to current date'
          )
      }),
    validTo: validateDate()
      .required('Valid To is required')
      .when('validFrom', {
        is: (value) => !!value,
        then: (subschema) =>
          subschema.min(
            yup.ref('validFrom'),
            'Must be greater than Valid From'
          ),
        otherwise: (subschema) =>
          subschema.min(
            getCurrentUTCMinDate(),
            'Must be greater than or equal to current date'
          )
      }),
    activationStart: validateDate()
      .when('$checkPrevious', {
        is: () => checkIfPreviousValid(previousState?.activationStart),
        then: (schema) =>
          schema.min(
            previousState.activationStart,
            'Must be greater than or equal to previous date'
          ),
        otherwise: (schema) =>
          schema.min(
            getCurrentUTCMinDate(),
            'Must be greater than or equal to current date'
          )
      })
      .when('validFrom', {
        is: (value) => !!value,
        then: (subschema) =>
          subschema.max(yup.ref('validFrom'), 'Must be less than Valid From')
      }),
    activationEnd: validateDate()
      .when('activationStart', {
        is: (value) => !!value,
        then: (subschema) =>
          subschema.min(
            yup.ref('activationStart'),
            'Must be greater than Activation Start'
          ),
        otherwise: (subschema) =>
          subschema.when('$checkPrevious', {
            is: () => checkIfPreviousValid(previousState?.activationEnd),
            then: (schema) =>
              schema.min(
                previousState.activationEnd,
                'Must be greater than or equal to previous date'
              ),
            otherwise: (schema) =>
              schema.min(
                getCurrentUTCMinDate(),
                'Must be greater than or equal to current date'
              )
          })
      })
      .when('validTo', {
        is: (value) => !!value,
        then: (subschema) =>
          subschema.max(yup.ref('validTo'), 'Must be less than Valid To')
      })
  });
