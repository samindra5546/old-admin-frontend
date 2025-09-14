import { convertToTitleCase } from '../../../utilities/helperUtils';
import FormInputLabel from './FormInputLabel';
import TextInputController from './TextInputController';

/**
 * Form Input Object Details:
 * {
 *  name: string - input property name
 *  label: string - input label
 *  required: boolean,
 *  controller: React Component - input controller
 *  props: object - input controller props
 * }
 */

const SimpleFormBuilder = ({
  control = {},
  formInputs = [],
  isSingleColumn = false,
  disableInputs = false
}) => {
  return (
    <div className={`form-group row ${isSingleColumn ? 'col-xl-8' : ''}`}>
      {formInputs?.map(
        ({
          name = '',
          label = '',
          required = false,
          controller: InputController = TextInputController,
          inputProps = {}
        }, index) => {
          if (disableInputs) {
            inputProps['readOnly'] = true;
          }

          return (
            <div
              className={`col-xl-${
                isSingleColumn ? '12' : '6'
              } form-group mb-3 row`}
              key={name || index}>
              <div className="col-lg-4">
                <FormInputLabel
                  label={label || convertToTitleCase(name)}
                  inputName={name}
                  required={required}
                />
              </div>
              <div className="col-lg-6">
                <InputController
                  control={control}
                  name={name}
                  {...inputProps}
                />
              </div>
            </div>
          );
        }
      )}
    </div>
  );
};

export default SimpleFormBuilder;
