import moment from 'moment';
import PropTypes from 'prop-types';
import React, { useMemo } from 'react';
import DatePicker from 'react-datepicker';
import { Controller } from 'react-hook-form';
import FormLabel from '../components/FormLabel';

/**
 * CustomDatePicker Component - A customizable date picker component using React Hook Form's Controller and react-datepicker.
 *
 * @component
 *
 * @example
 * // Example usage:
 * <CustomDatePicker
 *   name="datePicker"
 *   label="Select Date"
 *   defaultValue=""
 *   placeholder="Select a date"
 *   control={controlInstance}
 *   isRequired={true}
 *   showTimeInput={true}
 *   isRangePicker={false}
 *   separator="between"
 *   position="4/8"
 *   min={new Date('01-01-2000')}
 *   max={new Date()}
 * />
 *
 * @param {Object}   props - The properties of the CustomDatePicker component.
 * @param {string}   props.name - The name for the input field.
 * @param {string}   [props.label=''] - The label for the input field.
 * @param {Date}     [props.min] - The minimum date allowed in the date picker.
 * @param {Date}     [props.max] - The maximum date allowed in the date picker.
 * @param {*}        [props.defaultValue] - The default value for the input field.
 * @param {string}   [props.placeholder] - The placeholder text for the input field.
 * @param {import('react-hook-form').Control} props.control - React Hook Form control instance.
 * @param {boolean}  [props.isRequired=false] - Whether the input is required.
 * @param {boolean}  [props.hideLabel=false] - Whether to hide the label.
 * @param {boolean}  [props.inlineLabel=true] - Whether the label should be displayed inline.
 * @param {boolean}  [props.isRangePicker=false] - Whether it's a range picker.
 * @param {boolean}  [props.isWithPortal=false] - Whether the date picker should render with a portal.
 * @param {boolean}  [props.isClearable=false] - Whether the date picker should be clearable.
 * @param {boolean}  [props.showTimeInput=false] - Whether to show time input in the date picker.
 * @param {string}   [props.size='medium'] - The size of the date picker ('small', 'medium', 'large').
 * @param {string}   [props.format='dd MMM, yyyy'] - The format of the displayed date.
 * @param {string}   [props.position='4/8'] - Position of the component (columns).
 *
 * - The position prop specifies the number of columns for label and input field,
 *   formatted as 'label-columns/input-columns'.
 *
 * - Default value is '4/8', meaning 4 columns for the label and 8 columns for the input field.
 *
 * Example:
 * ```js
 * position="3/9"
 * // This means 3 columns for the label and 9 columns for the input field.
 * ```
 * @param {Separator} [props.separator='between'] - Separator between label and field.
 *
 * - The separator value for justifying content.
 *
 * - Possible values are: 'start', 'center', 'end', 'between', or 'around'.
 *
 * Example:
 * ```js
 * separator="start"
 * ```
 * // @ts-ignore
 * @param {...any}   [props.otherProps] - Any additional props that can be passed to the react-datepicker component.
 *
 * @returns {JSX.Element} - React component representing the CustomDatePicker.
 */

const CustomDatePicker = ({
  control,
  name,
  label = '',
  min,
  max,
  defaultValue,
  isRequired = false,
  hideLabel = false,
  inlineLabel = true,
  isRangePicker = false,
  isWithPortal = false,
  isClearable = false,
  showTimeInput = false,
  placeholder = '',
  size = 'medium',
  format = 'DD-MM-YYYY',
  position = '4/8', // 4 columns for label & 8 columns for field
  separator = 'between',
  ...otherProps
}) => {
  const today = defaultValue ? new Date(defaultValue) : new Date();
  const years = range(today.getFullYear() - 100, today.getFullYear() + 50, 1);
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ];
  const positionValue = useMemo(() => {
    const arr = position?.split('/');
    if (arr.length != 2) {
      arr[1] = 12 - Number(arr[0]);
    }
    return arr;
  }, [position]);

  const formatDate = (date) => {
    if (!showTimeInput) {
      const current = new Date();
      date.setHours(current.getHours());
      date.setMinutes(current.getMinutes());
      date.setSeconds(current.getSeconds());
    }
    return moment(date).format('YYYY-MM-DDTHH:mm:ss');
  };

  const generateDateVal = (date) =>
    !date ? null : typeof date === 'string' ? new Date(date) : date;

  const handleChange = (date, handler) => {
    handler(
      !isRangePicker
        ? formatDate(date)
        : [
            date?.[0] ? formatDate(date[0]) : null,
            date?.[1] ? formatDate(date[1]) : null
          ]
    );
  };
  return (
    <div className={`row justify-content-${separator}`}>
      {!hideLabel && (
        <div
          className={inlineLabel ? `col-lg-${positionValue[0]}` : 'col-lg-12'}>
          <FormLabel title={label} id={name} required={isRequired} />
        </div>
      )}
      <div
        className={
          inlineLabel && !hideLabel ? `col-lg-${positionValue[1]}` : 'col-lg-12'
        }>
        <Controller
          name={name}
          control={control}
          defaultValue={defaultValue}
          render={({ field: { value, onChange }, fieldState: { error } }) => {
            return (
              <div className="w-100">
                <DatePicker
                  {...otherProps}
                  className="form-control"
                  minDate={min}
                  maxDate={max}
                  dateFormat={format}
                  showTimeInput={showTimeInput}
                  placeholderText={placeholder ? placeholder : format}
                  selectsRange={isRangePicker}
                  withPortal={isWithPortal}
                  isClearable={isClearable}
                  renderCustomHeader={({ date, changeYear, changeMonth }) => (
                    <div
                      style={{
                        margin: 10,
                        display: 'flex',
                        justifyContent: 'center'
                      }}>
                      <select
                        value={date.getFullYear()}
                        onChange={({ target: { value } }) => changeYear(value)}>
                        {years.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>

                      <select
                        value={months[date.getMonth()]}
                        onChange={({ target: { value } }) =>
                          changeMonth(months.indexOf(value))
                        }>
                        {months.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  selected={
                    !isRangePicker
                      ? value && typeof value == 'string'
                        ? new Date(value)
                        : value
                      : null
                  }
                  startDate={
                    !isRangePicker ? null : generateDateVal(value?.[0])
                  }
                  endDate={!isRangePicker ? null : generateDateVal(value?.[1])}
                  onChange={(date) => handleChange(date, onChange)}
                  value={value && moment(value)?.format(format)}
                />

                {error && <p className="text-danger m-0">{error?.message}</p>}
              </div>
            );
          }}
        />
      </div>
    </div>
  );
};

export default CustomDatePicker;

// prettier-ignore
CustomDatePicker.propTypes = {
  name         : PropTypes.string.isRequired,
  label        : PropTypes.string,
  min          : PropTypes.instanceOf(Date),
  max          : PropTypes.instanceOf(Date),
  defaultValue : PropTypes.any,
  placeholder  : PropTypes.string,
  control      : PropTypes.object.isRequired,
  isRequired   : PropTypes.bool,
  hideLabel    : PropTypes.bool,
  inlineLabel  : PropTypes.bool,
  isRangePicker: PropTypes.bool,
  isWithPortal : PropTypes.bool,
  isClearable  : PropTypes.bool,
  showTimeInput: PropTypes.bool,
  size         : PropTypes.oneOf(['small', 'medium', 'large']),
  format       : PropTypes.string,
  position     : PropTypes.string,
  separator    : PropTypes.oneOf(['start', 'center', 'end', 'between', 'around']),
  otherProps   : PropTypes.any
};

function range(start, end, step) {
  // Initialize an empty array to store the range
  let array = [];
  // If start is not specified, set it to 0
  if (start === undefined) {
    start = 0;
  }
  // If step is not specified, set it to 1
  if (step === undefined) {
    step = 1;
  }
  // If step is 0, throw an error
  if (step === 0) {
    throw new Error('Step cannot be zero.');
  }
  // If start is less than end and step is positive, create an ascending range
  if (start < end && step > 0) {
    // Loop from start to end, incrementing by step
    for (let i = start; i < end; i += step) {
      // Push the current value to the array
      array.push(i);
    }
  }
  // If start is greater than end and step is negative, create a descending range
  else if (start > end && step < 0) {
    // Loop from start to end, decrementing by step
    for (let i = start; i > end; i += step) {
      // Push the current value to the array
      array.push(i);
    }
  }
  // Otherwise, return an empty array
  else {
    return array;
  }
  // Return the array
  return array;
}

