import React from 'react';
import { Controller } from 'react-hook-form';

const CheckBoxInputController = ({
  control = {},
  name = '',
  defaultValue = true,
  activeText = '',
  readOnly = false,
  className = ''
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, onChange } }) => (
        <div className={`form-check my-0 py-0 ${className}`}>
          <input
            id={`input-${name}`}
            className="form-check-input"
            type="checkbox"
            role="checkbox"
            readOnly={readOnly}
            checked={value}
            onChange={onChange}
          />

          {!!activeText && (
            <label className="form-check-label ms-3" htmlFor={`input-${name}`}>
              {activeText}
            </label>
          )}
        </div>
      )}
    />
  );
};

export default CheckBoxInputController;
