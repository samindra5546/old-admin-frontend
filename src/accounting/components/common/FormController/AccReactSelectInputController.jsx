import React, { Fragment, useMemo } from 'react';
import { Controller } from 'react-hook-form';
import Select from 'react-select';
import { FixedSizeList as List } from 'react-window';
import CreatableSelect from 'react-select/creatable';

const AccReactSelectInputController = ({
  control = {},
  name = '',
  options = [],
  readOnly = false,
  isMulti = false,
  isLoading = false,
  defaultValue = isMulti ? [] : '',
  hideErrorMessage = false,
  labelKey = 'name',
  valueKey = 'id',
  isClearable = false,
  placeholder = '',
  onInputChange = () => {},
  onChangeHandler = () => {},
  optionMaxWidth = '200px'
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, onChange, name }, fieldState: { error } }) => {
        // const selectedOption = useMemo(() => {
        //   return isMulti
        //     ? value
        //     : {
        //         id: value,
        //         name: options?.find((o) => o?.[valueKey] === value)?.name
        //       };
        // }, [isMulti, value, options]);

        const selectedOption = useMemo(() => {
          if (isMulti) {
            return value;
          } else {
            return {
              [valueKey]: value,
              [labelKey]: options?.find((o) => o?.[valueKey] === value)?.[
                labelKey
              ]
            };
          }
        }, [isMulti, value, options, labelKey, valueKey]);

        const handleSelectChange = (option) => {
          const newValue = isMulti ? option : option?.[valueKey];
          onChange(newValue);
          onChangeHandler(option);
        };

        return (
          <Fragment>
            <Select
              isMulti={isMulti}
              menuShouldScrollIntoView
              inputId={name}
              isLoading={isLoading}
              components={{ MenuList: VirtualizedReactSelectMenu }}
              isDisabled={readOnly}
              options={options}
              getOptionLabel={(option) => option?.[labelKey]}
              getOptionValue={(option) => option?.[valueKey]}
              // onInputChange={(option) => onInputChange(option)}
              onInputChange={onInputChange}
              classNamePrefix="select"
              placeholder={
                placeholder
                  ? placeholder
                  : isMulti
                    ? 'Select one or more'
                    : '--- Select ---'
              }
              onChange={handleSelectChange}
              value={!value ? value : selectedOption}
              menuPortalTarget={document?.body}
              isClearable={isClearable}
              formatOptionLabel={(option) => (
                // <span
                //   style={{
                //     color: '#000000'
                //   }}>
                //   {option[labelKey]}
                // </span>

                <div
                  style={{
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: optionMaxWidth, // Set a fixed width for truncation
                    position: 'relative',
                    cursor: 'pointer'
                  }}
                  title={option[labelKey]} // Add a title attribute to show a tooltip on hover
                >
                  {option[labelKey]}
                </div>
              )}
            />

            {!hideErrorMessage && !!error && (
              <p className="text-danger m-0">
                {error?.message ?? 'This field is required'}
              </p>
            )}
          </Fragment>
        );
      }}
    />
  );
};

export const AccCreatableSelectInputController = ({
  control = {},
  name = '',
  options = [],
  defaultValue = '',
  hideErrorMessage = false,

  isClearable = true,
  onInputChange = () => {},
  onChangeHandler = () => {},
  onCreateOption = () => {}
}) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, onChange, name }, fieldState: { error } }) => {
        const selectedOption = useMemo(() => {
          if (!value) return null;
          return (
            options.find((opt) => opt.value === value) || {
              value,
              label: value
            }
          );
        }, [value, options]);

        const handleSelectChange = (option) => {
          onChange(option?.value ?? '');
          onChangeHandler(option);
        };

        return (
          <Fragment>
            <CreatableSelect
              isClearable={isClearable}
              options={options}
              placeholder={'Select one or create'}
              classNamePrefix="select"
              value={selectedOption}
              onChange={handleSelectChange}
              onCreateOption={onCreateOption}
              onInputChange={onInputChange}
            />

            {!hideErrorMessage && !!error && (
              <p className="text-danger m-0">
                {error?.message ?? 'This field is required'}
              </p>
            )}
          </Fragment>
        );
      }}
    />
  );
};

// This is a custom component that renders a virtualized list of options.
export const VirtualizedReactSelectMenu = ({ options, children, getValue }) => {
  const optionHeight = 35;
  const { value } = getValue();
  let listHeight = 200;
  if ((children?.length || 1) < 6) {
    listHeight = (children.length || 1) * optionHeight;
  }

  return children.length ? (
    <List
      height={listHeight}
      itemSize={optionHeight}
      itemCount={children.length}
      initialScrollOffset={options.indexOf(value) * optionHeight}>
      {({ index, style }) => <li style={style}>{children[index]}</li>}
    </List>
  ) : (
    <div className="p-2 text-light text-center">
      <small>No options available</small>
    </div>
  );
};

export default AccReactSelectInputController;

