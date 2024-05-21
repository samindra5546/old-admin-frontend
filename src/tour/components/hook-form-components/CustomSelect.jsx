import React, { Fragment } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';
import FormLabel from '../common/FormLabel';

const CustomSelect = ({
  name,
  label = '',
  defaultValue,
  options,
  control,
  placeholder = '',
  isRequired = false,
  conditions = {},
  isMultiSelect = false,
  inlineLabel = true,
  handleChange,
  handleSearch = (newValue, action) => {},
  labelCls = '',
  fieldCls = ''
}) => {
  return (
    <div className="row align-items-center">
      {!!label && (
        <div
          className={
            labelCls ? labelCls : inlineLabel ? 'col-lg-4' : 'col-lg-12'
          }>
          <FormLabel title={label} id={name} required={isRequired} />
        </div>
      )}

      <div
        className={
          fieldCls ? fieldCls : inlineLabel ? 'col-lg-8' : 'col-lg-12'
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
                  className={`form-select ${
                    error?.message && 'border-danger'
                  } ${!field.value && 'text-muted'}`}>
                  <option value="" selected hidden>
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
                        <option key={`${index}-${value}`} value={value}>
                          {label}
                        </option>
                      );
                    })}
                </select>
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

