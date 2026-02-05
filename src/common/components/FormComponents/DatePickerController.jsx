import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Controller } from 'react-hook-form';
import { DatePicker } from 'rsuite';

const DatePickerController = forwardRef(
  (
    {
      name = '',
      control = {},
      defaultValue = null,
      min = null,
      max = null,
      readOnly = false,
      dateOnly = false,
      preserveTime = false,
      isClearable = false
    },
    ref
  ) => {
    const datePickerRef = useRef(null);
    const wrapperRef = useRef(null);

    const getContainer = () => {
      const element = wrapperRef.current;
      if (!element) return document.body;

      // Find closest modal container
      const modal =
        element.closest('.passenger-info-edit') ||
        element.closest('.modal-body');

      return modal || document.body;
    };

    useImperativeHandle(ref, () => ({
      focus: () => {
        const input = datePickerRef.current?.root?.querySelector('input');
        if (input) input.focus();
      }
    }));

    return (
      <Controller
        name={name}
        control={control}
        defaultValue={parseDefaultInputValue(defaultValue)}
        render={({
          field: { value: fieldValue, onChange: fieldOnChange, ref: fieldRef },
          fieldState: { error }
        }) => {
          useEffect(() => {
            if (error) {
              const input = datePickerRef.current?.root?.querySelector('input');
              if (input) input.focus();
            }
          }, [error]);

          return (
            <div ref={wrapperRef}>
              <DatePicker
                ref={datePickerRef}
                editable={false}
                disabled={readOnly}
                readOnly={readOnly}
                id={`input-${name}`}
                placeholder={dateOnly ? 'DD MMM, YYYY' : 'DD MMM, YYYY - HH:MM'}
                classPrefix="custom-date-picker"
                format={dateOnly ? 'dd MMM, yyyy' : 'dd MMM, yyyy - HH:mm'}
                shouldDisableDate={(date) => handleDateDisable(min, max, date)}
                shouldDisableHour={(hour, date) =>
                  handleHourDisable(min, max, hour, date)
                }
                shouldDisableMinute={(minute, date) =>
                  handleMinuteDisable(min, max, minute, date)
                }
                value={getInputValue(fieldValue)}
                onChange={(value) =>
                  fieldOnChange(
                    handleInputValueChange(value, fieldValue, preserveTime)
                  )
                }
                inputRef={fieldRef}
                cleanable={isClearable}
                container={getContainer}
              />

              {error && <p className="text-danger m-0">{error?.message}</p>}
            </div>
          );
        }}
      />
    );
  }
);

DatePickerController.displayName = 'DatePickerController';

//#region Helper methods
const isSameDay = (date1, date2) =>
  date1.toDateString() === date2.toDateString();

const isSameHour = (date1, date2) =>
  isSameDay(date1, date2) && date1.getHours() === date2.getHours();

const getInputValue = (fieldValue) => {
  if (!fieldValue) return null;
  if (fieldValue instanceof Date) return fieldValue;

  const currentValue = new Date(fieldValue);
  return currentValue.toString() !== 'Invalid Date'
    ? new Date(currentValue.toISOString().slice(0, -1))
    : null;
};

const parseDefaultInputValue = (fieldValue) => {
  if (
    !fieldValue ||
    (!(fieldValue instanceof Date) && typeof fieldValue !== 'string')
  ) {
    return null;
  }

  const currentValue =
    fieldValue instanceof Date ? fieldValue : new Date(fieldValue);

  return currentValue.toString() !== 'Invalid Date'
    ? new Date(
        currentValue.getTime() - currentValue.getTimezoneOffset() * 60000
      )
        .toISOString()
        .slice(0, 19)
        .concat('Z')
    : null;
};

const handleInputValueChange = (newValue, previousValue, preserveTime) => {
  if (!newValue) return null;

  let resultDate = new Date(newValue);

  if (preserveTime && previousValue) {
    let prevDate;
    if (typeof previousValue === 'string') {
      prevDate = new Date(previousValue);
      prevDate = new Date(
        prevDate.getTime() + prevDate.getTimezoneOffset() * 60000
      );
    } else if (previousValue instanceof Date) {
      prevDate = new Date(previousValue);
    }

    if (prevDate && prevDate.toString() !== 'Invalid Date') {
      const prevDateOnly = new Date(prevDate);
      prevDateOnly.setHours(0, 0, 0, 0);

      const newDateOnly = new Date(resultDate);
      newDateOnly.setHours(0, 0, 0, 0);

      if (prevDateOnly.getTime() !== newDateOnly.getTime()) {
        resultDate.setHours(
          prevDate.getHours(),
          prevDate.getMinutes(),
          prevDate.getSeconds(),
          prevDate.getMilliseconds()
        );
      }
    }
  }

  return new Date(resultDate.getTime() - resultDate.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 19)
    .concat('Z');
};

const handleDateDisable = (min, max, date) => {
  if (!min && !max) {
    return false;
  }

  let minDate, maxDate;
  if (min) {
    minDate = new Date(min);
    minDate.setHours(0, 0, 0, 0);
  }
  if (max) {
    maxDate = new Date(max);
    maxDate.setHours(23, 59, 59, 999);
  }

  const selectedDate = new Date(date);
  const isMinValid = !!minDate;
  const isMaxValid = !!maxDate;

  if (!isMinValid && !isMaxValid) {
    return false;
  }

  if (isMinValid && isMaxValid) {
    return selectedDate < minDate || selectedDate > maxDate;
  } else if (isMinValid) {
    return selectedDate < minDate;
  } else if (isMaxValid) {
    return selectedDate > maxDate;
  }

  return false;
};

const handleHourDisable = (min, max, hour, date) => {
  if (!min && !max) {
    return false;
  }

  const selectedDate = new Date(date);
  let minDate = min ? new Date(min) : null;
  let maxDate = max ? new Date(max) : null;

  if (minDate && maxDate) {
    return (
      (isSameDay(selectedDate, minDate) && hour < minDate.getHours()) ||
      (isSameDay(selectedDate, maxDate) && hour > maxDate.getHours())
    );
  } else if (minDate && isSameDay(selectedDate, minDate)) {
    return hour < minDate.getHours();
  } else if (maxDate && isSameDay(selectedDate, maxDate)) {
    return hour > maxDate.getHours();
  }

  return false;
};

const handleMinuteDisable = (min, max, minute, date) => {
  if (!min && !max) {
    return false;
  }

  const selectedDate = new Date(date);
  let minDate = min ? new Date(min) : null;
  let maxDate = max ? new Date(max) : null;

  if (minDate && maxDate) {
    return (
      (isSameHour(selectedDate, minDate) && minute < minDate.getMinutes()) ||
      (isSameHour(selectedDate, maxDate) && minute > maxDate.getMinutes())
    );
  } else if (minDate && isSameHour(selectedDate, minDate)) {
    return minute < minDate.getMinutes();
  } else if (maxDate && isSameHour(selectedDate, maxDate)) {
    return minute > maxDate.getMinutes();
  }

  return false;
};
//#endregion

export default DatePickerController;
