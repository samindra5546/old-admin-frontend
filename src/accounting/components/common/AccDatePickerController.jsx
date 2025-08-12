import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';
import { DatePicker } from 'rsuite';

const AccDatePickerController = ({
  name = '',
  control = {},
  defaultValue = null,
  min = null,
  max = null,
  readOnly = false,
  dateOnly = false,
  disabledOkBtn = true,
  onDateSelect = () => {},
  canEdit = false,
  weekEnds = '', //Pass prop like this 'Fri,Sat,Wed',
  holidays = '',
  showError = true
}) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={parseDefaultInputValue(defaultValue)}
      render={({
        field: { value: fieldValue, onChange: fieldOnChange },
        fieldState: { error }
      }) => {
        return (
          <Fragment>
            <DatePicker
              editable={canEdit}
              disabled={readOnly}
              readOnly={readOnly}
              id={`input-${name}`}
              placeholder={dateOnly ? 'dd MMM, yyyy' : 'dd MMM, yyyy - HH:mm'}
              classPrefix="custom-date-picker"
              format={dateOnly ? 'dd MMM, yyyy' : 'dd MMM, yyyy - HH:mm'}
              shouldDisableDate={(date) =>
                handleDateDisable(min, max, date, weekEnds, holidays)
              }
              // shouldDisableHour={(hour, date) =>
              //   handleHourDisable(min, max, hour, date)
              // }
              // shouldDisableMinute={(minute, date) =>
              //   handleMinuteDisable(min, max, minute, date, weekEnds)
              // }
              value={getInputValue(fieldValue)}
              onChange={(value) => {
                fieldOnChange(value);
                onDateSelect(value);
              }}
              oneTap={disabledOkBtn}
            />

            {error && showError && (
              <p className="text-danger m-0">{error?.message}</p>
            )}
          </Fragment>
        );
      }}
    />
  );
};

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

// const handleInputValueChange = (value) => {
//   return value
//     ? new Date(value.getTime() - value.getTimezoneOffset() * 60000)
//         .toISOString()
//         .slice(0, 19)
//         .concat('Z')
//     : null;
// };

// console.log(weekEnds);

// const handleDateDisable = (min, max, currentDate, weekEnds) => {
//   const isDayDisabled = weekEnds
//     ?.split(',')
//     .map((day) => dayNameToIndex[day])
//     .includes(currentDate.getDay());

//   if (isDayDisabled) {
//     return true;
//   }

//   if (min && currentDate < new Date(min)) {
//     return true;
//   }

//   if (max && currentDate > new Date(max)) {
//     return true;
//   }

//   return false;
// };

const handleDateDisable = (min, max, date, weekEnds, holidays) => {
  const dayNameToIndex = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6
  };

  const selectedDate = new Date(date);
  selectedDate.setHours(0, 0, 0, 0); // Normalize the time portion to avoid issues with time

  // Check if the selected date is in the disabled weekdays
  // if (weekEnds) {
  //   const isDayDisabled = weekEnds
  //     .split(',')
  //     .map((day) => dayNameToIndex[day.trim()])
  //     .includes(selectedDate.getDay());

  //   if (isDayDisabled) {
  //     return true;
  //   }
  // }

  if (holidays) {
    const isDayDisabled = holidays
      .split(',')
      .map((day) => {
        const holidayDate = new Date(day.trim());
        holidayDate.setHours(0, 0, 0, 0);
        // return holidayDate.getDay();
        return holidayDate.getTime();
      })
      // .includes(selectedDate.getDay());
      .includes(selectedDate.getTime());

    if (isDayDisabled) {
      return true;
    }
  }

  if (weekEnds) {
    const isDayDisabled = weekEnds
      .split(',')
      .map((day) => {
        const weekendDate = new Date(day.trim());
        weekendDate.setHours(0, 0, 0, 0);
        // return weekendDate.getDay();
        return weekendDate.getTime();
      })
      // .includes(selectedDate.getDay());
      .includes(selectedDate.getTime());

    if (isDayDisabled) {
      return true;
    }
  }

  // Check if the selected date is outside the min/max range
  let minDate, maxDate;

  if (min) {
    minDate = new Date(min);
    minDate.setHours(0, 0, 0, 0);
  }
  if (max) {
    maxDate = new Date(max);
    maxDate.setHours(23, 59, 59, 999);
  }

  const isMinValid = !!minDate;
  const isMaxValid = !!maxDate;

  if (isMinValid && isMaxValid) {
    return selectedDate < minDate || selectedDate > maxDate;
  } else if (isMinValid) {
    return selectedDate < minDate;
  } else if (isMaxValid) {
    return selectedDate > maxDate;
  }

  return false;
};

// const handleHourDisable = (min, max, hour, date) => {
//   if (!min && !max) {
//     return false;
//   }

//   const selectedDate = new Date(date);
//   let minDate = min ? new Date(min) : null;
//   let maxDate = max ? new Date(max) : null;

//   if (minDate && maxDate) {
//     return (
//       (isSameDay(selectedDate, minDate) && hour < minDate.getHours()) ||
//       (isSameDay(selectedDate, maxDate) && hour > maxDate.getHours())
//     );
//   } else if (minDate && isSameDay(selectedDate, minDate)) {
//     return hour < minDate.getHours();
//   } else if (maxDate && isSameDay(selectedDate, maxDate)) {
//     return hour > maxDate.getHours();
//   }

//   return false;
// };

// const handleMinuteDisable = (min, max, minute, date) => {
//   if (!min && !max) {
//     return false;
//   }

//   const selectedDate = new Date(date);
//   let minDate = min ? new Date(min) : null;
//   let maxDate = max ? new Date(max) : null;

//   if (minDate && maxDate) {
//     return (
//       (isSameHour(selectedDate, minDate) && minute < minDate.getMinutes()) ||
//       (isSameHour(selectedDate, maxDate) && minute > maxDate.getMinutes())
//     );
//   } else if (minDate && isSameHour(selectedDate, minDate)) {
//     return minute < minDate.getMinutes();
//   } else if (maxDate && isSameHour(selectedDate, maxDate)) {
//     return minute > maxDate.getMinutes();
//   }

//   return false;
// };
//#endregion

export default AccDatePickerController;

