import { Fragment } from 'react';
import { Controller } from 'react-hook-form';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const TextInputController = ({
  control = {},
  name = '',
  defaultValue = '',
  type = 'text',
  placeholder = null,
  readOnly = false,
  hideErrorMessage = false,
  min = null,
  max = null,
  isPhoneNumber = false
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, ...field }, fieldState: { error } }) => (
        <Fragment>
          <input
            type={type}
            className="form-control"
            id={`input-${name}`}
            placeholder={placeholder ?? getPlaceholderTextFromName(name)}
            {...field}
            value={value ?? ''}
            min={min}
            max={type === 'number' ? max : null}
            maxLength={type === 'text' ? max : null}
            readOnly={readOnly}
            onKeyDown={(e) => handleOnKeyDown(e, type, isPhoneNumber)}
          />

          {!hideErrorMessage && !!error && (
            <p className="text-danger m-0">
              {error?.message ?? 'This field is required'}
            </p>
          )}
        </Fragment>
      )}
    />
  );
};

const getPlaceholderTextFromName = (name) => {
  const lastName = (name || '').trim().split('.').pop().trim();
  return lastName ? `Enter ${convertToTitleCase(lastName)}` : '';
};

const handleOnKeyDown = (event, type = 'text', isPhoneNumber = false) => {
  if (type === 'number') {
    if (event?.key === 'e' || event?.key === 'E') {
      event?.preventDefault();
    }
  }

  if (isPhoneNumber) {
    const allowedKeys = [
      'Backspace',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Tab',
      'Delete',
      'Enter'
    ];

    if (!allowedKeys.includes(event.key) && !/^[0-9+-]$/.test(event.key)) {
      event.preventDefault();
    }

    if (event?.key === 'e' || event?.key === 'E') {
      event?.preventDefault();
    }
  }
};

export default TextInputController;
