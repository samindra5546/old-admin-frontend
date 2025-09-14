import { Controller } from 'react-hook-form';
import { DatePicker } from 'rsuite';

const TimePickerController = ({
  name = '',
  control,
  defaultValue = null,
  placeholder = 'HH:mm:ss',
  format = 'HH:mm:ss',
  readOnly = false,
  ranges = []
}) => {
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
            format={format}
            placeholder={placeholder}
            editable={false}
            disabled={readOnly}
            readOnly={readOnly}
            id={`input-${name}`}
            classPrefix="custom-time-picker"
            value={getInputValue(fieldValue)}
            ranges={ranges && ranges.length > 0 ? ranges : []}
            onChange={(value) => fieldOnChange(handleInputValueChange(value))}
          />

          {error && <p className="text-danger m-0">{error.message}</p>}
        </>
      )}
    />
  );
};

const getInputValue = (fieldValue) => {
  if (!fieldValue) return null;

  const [hours, minutes, seconds] = fieldValue.split(':').map(Number);
  const date = new Date();
  date.setHours(hours);
  date.setMinutes(minutes);
  date.setSeconds(seconds);
  date.setMilliseconds(0);

  return date;
};


const handleInputValueChange = (value) => {
   if (!value) return null;

  const hours = value.getHours().toString().padStart(2, '0');
  const minutes = value.getMinutes().toString().padStart(2, '0');
  const seconds = value.getSeconds().toString().padStart(2, '0');

  return `${hours}:${minutes}:${seconds}`;
};

export default TimePickerController;
