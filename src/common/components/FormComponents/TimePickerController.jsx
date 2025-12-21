import { Controller } from 'react-hook-form';
import { DatePicker } from 'rsuite';

const TimePickerController = ({
  name = '',
  control,
  defaultValue = null,
  placeholder,
  format,
  readOnly = false,
  ranges = [],
  isSecond = true
}) => {
  const finalFormat = format || (isSecond ? 'HH:mm:ss' : 'HH:mm');
  const finalPlaceholder = placeholder || (isSecond ? 'HH:mm:ss' : 'HH:mm');

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue}
      render={({
        field: { value: fieldValue, onChange: fieldOnChange },
        fieldState: { error }
      }) => (
        <>
          <DatePicker
            format={finalFormat}
            placeholder={finalPlaceholder}
            editable={false}
            disabled={readOnly}
            readOnly={readOnly}
            id={`input-${name}`}
            classPrefix="custom-date-picker"
            value={getInputValue(fieldValue, isSecond)}
            ranges={ranges && ranges.length > 0 ? ranges : []}
            onChange={(value) =>
              fieldOnChange(handleInputValueChange(value, isSecond))
            }
          />

          {error && <p className="text-danger m-0">{error.message}</p>}
        </>
      )}
    />
  );
};

const getInputValue = (fieldValue, isSecond) => {
  if (!fieldValue) return null;

  const parts = fieldValue.split(':').map(Number);
  const date = new Date();

  date.setHours(parts[0] || 0);
  date.setMinutes(parts[1] || 0);
  date.setSeconds(isSecond ? parts[2] || 0 : 0);
  date.setMilliseconds(0);

  return date;
};

const handleInputValueChange = (value, isSecond) => {
  if (!value) return null;

  const hours = value.getHours().toString().padStart(2, '0');
  const minutes = value.getMinutes().toString().padStart(2, '0');

  if (!isSecond) {
    return `${hours}:${minutes}`;
  }

  const seconds = value.getSeconds().toString().padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
};

export default TimePickerController;
