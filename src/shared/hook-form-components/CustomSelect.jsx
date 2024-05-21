import PropTypes from 'prop-types';
import React, { Fragment, useMemo } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';
import FormLabel from '../components/FormLabel';

/**
 * CustomSelect Component - A customizable select component using React Hook Form's Controller.
 *
 * @component
 * @example
 * // Example usage:
 * <CustomSelect
 *   name="city"
 *   label="Select City"
 *   defaultValue=""
 *   options={[
 *     { label: 'New York', value: 'ny' },
 *     { label: 'Los Angeles', value: 'la' },
 *     { label: 'Chicago', value: 'chi' },
 *   ]}
 *   control={controlInstance}
 *   placeholder="Choose a city"
 *   hideLabel={false}
 *   isRequired={true}
 *   conditions={{ isDisabled: false }}
 *   isMultiSelect={false}
 *   inlineLabel={true}
 *   handleChange={handleSelectChange}
 *   isOptionDisabled={(option, selectValue) => false}
 *   handleSearch={(newValue, action) => {}}
 *   separator="between"
 *   position="4/8"
 * />
 *
 * @param {Object}   props - The properties of the CustomSelect component.
 * @param {string}   props.name - The name of the input field.
 * @param {string}   [props.label=''] - The label for the input field.
 * @param {*}        [props.defaultValue] - The default value for the input field.
 * @param {Array}    props.options - The array of options for the select.
 * @param {import('react-hook-form').Control} props.control - React Hook Form control instance.
 * @param {string}   [props.placeholder=''] - The placeholder text for the select.
 * @param {boolean}  [props.hideLabel=false] - Whether to hide the label.
 * @param {boolean}  [props.isLabelCenter=false] - Whether to center the label with input field.
 * @param {boolean}  [props.isRequired=false] - Whether the input is required.
 * @param {Object}   [props.conditions={}] - Additional conditions to be applied to the input field.
 * @param {boolean}  [props.isMultiSelect=false] - Whether the select allows multiple selections.
 * @param {boolean}  [props.isClearable=false] - Whether the select allows clear selected value.
 * @param {boolean}  [props.inlineLabel=true] - Whether the label should be displayed inline.
 * @param {Function} [props.handleChange] - Callback function triggered on select change.
 * @param {Function} [props.isOptionDisabled] - Function to determine if an option should be disabled.
 * @param {Function} [props.handleSearch] - Callback function triggered on search input change (for multi-select).
 * @param {Separator}   [props.separator='between'] - Separator between label and field.
 *
 * - The separator value for justifying content.
 *
 * - Possible values are: 'start', 'center', 'end', 'between', or 'around'.
 *
 * Example:
 * ```js
 * separator="start"
 * // This means justify-content-start
 * ```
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
 *
 * @returns {JSX.Element} - React component representing the CustomSelect.
 */

const CustomSelect = ({
  name,
  label = '',
  defaultValue,
  options,
  control,
  placeholder = '',
  hideLabel = false,
  isLabelCenter = false,
  isRequired = false,
  conditions = {},
  isMultiSelect = false,
  isClearable = false,
  inlineLabel = true,
  handleChange,
  isOptionDisabled = (option, selectValue) => false,
  handleSearch = (newValue, action) => {},
  separator = 'between',
  position = '4/8' // 4 columns for label & 8 columns for field
}) => {
  const positionValue = useMemo(() => {
    const arr = position?.split('/');
    if (arr.length != 2) {
      arr[1] = 12 - Number(arr[0]);
    }
    return arr;
  }, [position]);

  return (
    <div
      className={`row justify-content-${separator} ${
        isLabelCenter ? 'align-items-center' : ''
      }`}>
      {!hideLabel && (
        <div
          className={
            inlineLabel
              ? `col-lg-${positionValue[0]}`
              : `col-lg-12 ${!inlineLabel ? 'mb-2' : ''}`
          }>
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
          render={({ field, fieldState: { error } }) => (
            <Fragment>
              {isMultiSelect ? (
                <Select
                  {...field}
                  id={name}
                  onChange={
                    handleChange
                      ? (value) => handleChange(value, field.onChange)
                      : field.onChange
                  }
                  onInputChange={handleSearch}
                  value={field.value ? field.value : []}
                  isMulti
                  options={options}
                  className="basic-multi-select"
                  isOptionDisabled={isOptionDisabled}
                  isClearable={isClearable}
                  styles={{
                    control: (baseStyles, state) => ({
                      ...baseStyles,
                      borderColor: error?.message ? 'red' : 'var(--primary)',
                      borderRadius: 10
                    })
                  }}
                  {...conditions}
                />
              ) : (
                <div className="position-relative w-100">
                  {isClearable && (
                    <div
                      className="position-absolute bg-white top-50 end-0 translate-middle me-4 border-end d-flex justify-content-center align-items-center"
                      style={{ width: 25, height: '95%', cursor: 'pointer' }}
                      onClick={() => field.onChange('')}>
                      <i className="material-icons fs-5">close</i>
                    </div>
                  )}
                  <select
                    {...field}
                    id={name}
                    onChange={
                      handleChange
                        ? (event) => handleChange(event, field.onChange)
                        : field.onChange
                    }
                    onFocus={(e) => {
                      e.target.classList.contains('text-muted') &&
                        e.target.classList.remove('text-muted');
                    }}
                    onBlur={(e) => {
                      e.target.value == '' &&
                        e.target.classList.add('text-muted');
                      field.onBlur(e);
                    }}
                    {...conditions}
                    type="select"
                    className={`form-select relative ${
                      error?.message && 'border-danger'
                    } ${!field.value && 'text-muted'}`}>
                    <option value="" selected disabled>
                      {placeholder || `Select...`}
                    </option>
                    {options?.length > 0 &&
                      options.map((item, index) => {
                        const value = 'value' in item ? item.value : item?.id;
                        const label =
                          'label' in item
                            ? item.label
                            : 'displayName' in item
                              ? item.displayName
                              : item?.name;
                        return (
                          <option
                            key={`${index}-${value}`}
                            value={value}
                            disabled={isOptionDisabled(
                              item,
                              JSON.parse(JSON.stringify(options))
                            )}>
                            {label}
                          </option>
                        );
                      })}
                  </select>
                </div>
              )}
              {error && <p className="text-danger m-0">{error?.message}</p>}
            </Fragment>
          )}
        />
      </div>
    </div>
  );
};

export default CustomSelect;

// prettier-ignore
CustomSelect.propTypes = {
  name        : PropTypes.string.isRequired,
  label       : PropTypes.string,
  defaultValue: PropTypes.any,
  options     : PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.any.isRequired
    })
  ).isRequired,
  control         : PropTypes.object.isRequired,   // or PropTypes.instanceOf(Control)
  placeholder     : PropTypes.string,
  hideLabel       : PropTypes.bool,
  isRequired      : PropTypes.bool,
  conditions      : PropTypes.object,
  isMultiSelect   : PropTypes.bool,
  inlineLabel     : PropTypes.bool,
  handleChange    : PropTypes.func,
  isOptionDisabled: PropTypes.func,
  handleSearch    : PropTypes.func,
  separator       : PropTypes.oneOf(['start', 'center', 'end', 'between', 'around']),
  position        : PropTypes.string
};

