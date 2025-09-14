import { Controller } from 'react-hook-form';

const SwitchInputController = ({
  control = {},
  name = '',
  defaultValue = true,
  activeText = '',
  inactiveText = '',
  readOnly = false
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, onChange } }) => (
        <div className="form-check form-switch mt-1">
          <input
            id={`input-${name}`}
            className="form-check-input"
            type="checkbox"
            role="switch"
            readOnly={readOnly}
            disabled={readOnly}
            checked={value}
            onChange={onChange}
          />

          {!!activeText && !!value && (
            <label className="form-check-label ms-3" htmlFor={`input-${name}`}>
              {activeText}
            </label>
          )}

          {!!inactiveText && !value && (
            <label className="form-check-label ms-3" htmlFor={`input-${name}`}>
              {inactiveText}
            </label>
          )}
        </div>
      )}
    />
  );
};

export default SwitchInputController;
