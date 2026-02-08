import {
  forwardRef,
  Fragment,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from 'react';
import { Controller } from 'react-hook-form';
import { DatePicker, Input, Popover, Whisper } from 'rsuite';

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
      isClearable = false,
      yearOnly = false
    },
    ref
  ) => {
    const datePickerRef = useRef(null);
    const yearInputRef = useRef(null);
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
        if (yearOnly) {
          yearInputRef.current?.focus();
        } else {
          const input = datePickerRef.current?.root?.querySelector('input');
          if (input) input.focus();
        }
      }
    }));

    // Custom Year Picker Component
    const CustomYearPicker = ({ value, onChange, placeholder, disabled }) => {
      const [isOpen, setIsOpen] = useState(false);

      // Generate years list
      const currentYear = new Date().getFullYear();
      const startYear = min ? new Date(min).getFullYear() : currentYear - 150;
      const endYear = max ? new Date(max).getFullYear() : currentYear - 1;

      const years = Array.from(
        { length: endYear - startYear + 1 },
        (_, i) => startYear + i
      );

      const handleYearSelect = (year) => {
        const date = new Date(year, 0, 6); // June 1st of selected year
        onChange(date);
        setIsOpen(false);
      };

      const handleClear = () => {
        onChange(null);
      };

      const handleClose = () => {
        setIsOpen(false);
      };
      const handleInputClick = () => {
        if (!disabled) {
          setIsOpen(true);
        }
      };

      const yearContent = (
        <div
          style={{
            width: '200px',
            padding: '10px',
            maxHeight: '250px',
            overflowY: 'auto'
          }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px'
            }}>
            {years?.reverse()?.map((year) => {
              const isDisabled =
                (min && year < new Date(min).getFullYear()) ||
                (max && year > new Date(max).getFullYear());

              return (
                <button
                  key={year}
                  onClick={() => !isDisabled && handleYearSelect(year)}
                  disabled={isDisabled}
                  style={{
                    padding: '8px 4px',
                    border: '1px solid #3ca5a8',
                    background:
                      value && value.getFullYear() === year
                        ? '#14a5ab'
                        : isDisabled
                          ? '#f5f5f5'
                          : 'white',
                    color:
                      value && value.getFullYear() === year
                        ? 'white'
                        : isDisabled
                          ? '#999'
                          : 'black',
                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                    borderRadius: '4px',
                    fontSize: '14px',
                    textAlign: 'center',
                    '&:hover': !isDisabled && {
                      backgroundColor: '#f5f5f5'
                    }
                  }}>
                  {year}
                </button>
              );
            })}
          </div>
        </div>
      );

      return (
        <div style={{ position: 'relative' }}>
          <Whisper
            placement="bottomStart"
            trigger="click"
            open={isOpen}
            onOpen={() => !disabled && setIsOpen(true)}
            onClose={() => setIsOpen(false)}
            speaker={<Popover full>{yearContent}</Popover>}
            disabled={disabled}>
            <Input
              ref={yearInputRef}
              value={value ? value.getFullYear().toString() : ''}
              placeholder={placeholder}
              readOnly
              disabled={disabled}
              onClick={handleInputClick}
              style={{
                cursor: disabled ? 'not-allowed' : 'pointer',
                width: '100%',
                color: '#000',
                backgroundColor: disabled ? '#f5f5f5' : 'white',
                borderColor: '#3ca5a8',
                borderRadius: '0.625rem',
                padding: '10px 12px'
              }}
            />
          </Whisper>

          {isOpen && (
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 9998,
                backgroundColor: 'transparent'
              }}
              onClick={handleClose}
            />
          )}

          {isClearable && value && !isOpen && (
            <span
              onClick={handleClear}
              style={{
                position: 'absolute',
                right: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                cursor: 'pointer',
                color: '#999',
                fontSize: '12px',
                zIndex: 1
              }}>
              ✕
            </span>
          )}
        </div>
      );
    };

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
              if (yearOnly) {
                yearInputRef.current?.focus();
              } else {
                const input =
                  datePickerRef.current?.root?.querySelector('input');
                if (input) input.focus();
              }
            }
          }, [error, yearOnly]);

          // Handle yearOnly case
          if (yearOnly) {
            return (
              <Fragment>
                <CustomYearPicker
                  value={getInputValue(fieldValue)}
                  onChange={(value) =>
                    fieldOnChange(
                      handleInputValueChange(value, fieldValue, preserveTime)
                    )
                  }
                  placeholder="YYYY"
                  disabled={readOnly}
                  isClearable={isClearable}
                />
                {error && <p className="text-danger m-0">{error?.message}</p>}
              </Fragment>
            );
          }

          // Regular DatePicker for date/time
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
