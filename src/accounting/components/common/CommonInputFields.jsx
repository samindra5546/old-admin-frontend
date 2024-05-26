import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Controller } from 'react-hook-form';

//import component
import { Col, Form, ListGroup, Row } from 'react-bootstrap';
// import { Typeahead } from 'react-bootstrap-typeahead'
import ReactDatePicker from 'react-datepicker';

// import hook
import useGET from '../../hooks/use-get.hook';
import useClickOutside from '../../hooks/useClickOutside';
import formatDate from '../../utils/formatDate';

import styles from './CommonInputFields.module.css';
import './__datepicker__adjust.css';

function CommonInputFields({
  label,
  type,
  name,
  helpingText,
  errors,
  placeholder,
  required,
  control,
  ...rest
}) {
  const _components = {
    text: (
      <CustomInput
        name={name}
        control={control}
        placeholder={placeholder}
        {...rest}
      />
    ),
    number: (
      <CustomInput
        name={name}
        control={control}
        type={'number'}
        placeholder={placeholder}
        {...rest}
        style={{
          textAlign: 'right'
        }}
      />
    ),
    labelText: (
      <CustomLabelText
        name={name}
        control={control}
        placeholder={placeholder}
        {...rest}
      />
    ),
    textarea: (
      <CustomInput
        as={'textarea'}
        name={name}
        control={control}
        placeholder={placeholder}
        {...rest}
      />
    ),
    status: (
      <CustomStatusCheckbox
        type={'checkbox'}
        name={name}
        control={control}
        placeholder={placeholder}
        {...rest}
      />
    ),
    checkbox: (
      <CustomCheckbox
        type={'checkbox'}
        name={name}
        control={control}
        placeholder={placeholder}
        {...rest}
      />
    ),

    date: (
      <CustomDate
        name={name}
        control={control}
        placeholder={placeholder}
        {...rest}
      />
    ),
    dropdown: (
      <CustomDropdown
        name={name}
        control={control}
        placeholder={placeholder}
        {...rest}
      />
    ),
    // autocomplete2: (
    //   <AutoCompleteCustom
    //     name={name}
    //     control={control}
    //     placeholder={placeholder}
    //     {...rest}
    //   />
    // ),
    autocomplete: (
      <AutoComplete
        name={name}
        control={control}
        placeholder={placeholder}
        {...rest}
      />
    ),
    booleanRadio: (
      <CustomBooleanRadio
        name={name}
        control={control}
        placeholder={placeholder}
        {...rest}
      />
    ),

    radioGroup: <CustomRadioGroup name={name} control={control} {...rest} />,
    checkboxGroup: <CheckBoxGroup name={name} control={control} {...rest} />
  };
  // return _components[type] || null
  return _components[type] ? (
    <CustomFieldLayout
      label={label}
      required={required}
      helpingText={helpingText}
      errors={errors}
      name={name}>
      {_components[type]}
    </CustomFieldLayout>
  ) : null;
}

export const CustomInput = ({
  name,
  control,
  rules,
  disabled,
  onChangeCustom,
  ...props
}) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, ...rest } }) => (
        <Form.Control
          autoComplete="off"
          value={value ?? ''}
          {...props}
          {...rest}
          disabled={disabled}
          onChange={(e) => {
            onChangeCustom && onChangeCustom(e);
            rest.onChange(e);
            control.setError(name, null);
          }}
        />
      )}
      rules={{ ...rules }}
    />
  );
};

export const CustomLabelText = ({ name, control, ...props }) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, ...rest } }) => (
        <input
          style={{
            width: '100%',
            background: 'none',
            border: 'none',
            fontSize: '16px'
          }}
          autoComplete="off"
          value={value ?? ''}
          {...props}
          {...rest}
          onChange={(e) => {
            rest.onChange(e);
            control.setError(name, null);
          }}
        />
      )}
    />
  );
};

export const CustomStatusCheckbox = ({ name, control, ...props }) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, ...rest } }) => (
        <Form.Check label={'Active'} checked={value} {...props} {...rest} />
      )}
    />
  );
};

export const CustomCheckbox = ({ name, control, text, ...props }) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, ...rest } }) => (
        <Form.Check
          className="fw-none"
          label={text}
          checked={value || false}
          style={{ fontSize: 16, fontWeight: 'normal', marginBottom: 0 }}
          {...props}
          {...rest}
        />
      )}
    />
  );
};

// Custom RadioGroup component
const CustomRadioGroup = ({
  name,
  options,
  control,
  dataLabel,
  dataValue,
  ...rest
}) => {
  const _options = options?.map((option) => ({
    label: option[dataLabel] ?? '',
    value: option[dataValue] ?? ''
  }));
  return (
    <div className=" d-flex gap-4 fs-5">
      {_options?.map((option, index) => (
        <label key={index}>
          <Controller
            {...rest}
            name={name}
            control={control}
            render={({ field }) => {
              return (
                <input
                  type="radio"
                  {...field}
                  value={option?.value}
                  checked={field.value == option.value}
                />
              );
            }}
          />
          <span> {option.label}</span>
        </label>
      ))}
    </div>
  );
};

//checkboxgroup
const CheckBoxGroup = ({
  name,
  options,
  control,
  dataLabel,
  dataValue,
  ...rest
}) => {
  const _options = options?.map((option) => ({
    label: option[dataLabel] ?? '',
    value: option[dataValue] ?? ''
  }));
  return (
    <div className=" d-flex gap-3 fs-4">
      {_options?.map((option, index) => (
        <label key={index}>
          <Controller
            name={name}
            control={control}
            defaultValue="false"
            {...rest}
            render={({ field }) => (
              <input
                type="checkbox"
                id="val-isActive"
                name="val-isActive"
                {...field}
                placeholder="Enter isActive "
              />
            )}
          />

          <span> {option.label}</span>
        </label>
      ))}
    </div>
  );
};

export const CustomBooleanRadio = ({ name, control, ...props }) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange, ...rest } }) => {
        return (
          <div className="d-flex gap-3">
            <Form.Check
              id={`${name}-yes`}
              label={'Yes'}
              type={'radio'}
              value={true}
              checked={value === true}
              onChange={() => onChange(true)}
              {...rest}
            />
            <Form.Check
              id={`${name}-yes`}
              label={'No'}
              type={'radio'}
              value={false}
              checked={value === false}
              onChange={() => onChange(false)}
              {...rest}
            />
          </div>
        );
      }}
    />
  );
};

export const CustomDate = ({ name, control, placeholder, ...props }) => {
  return (
    <Controller
      defaultValue={undefined}
      name={name}
      control={control}
      render={({ field: { ref, value, onChange, ...rest } }) => (
        <div ref={ref} className="customDatePickerWidth">
          <ReactDatePicker
            showYearDropdown
            showMonthDropdown
            autoComplete="off"
            selected={value ? new Date(value) : null}
            {...rest}
            {...props}
            onChange={(value) =>
              onChange(value ? formatDate(value) : undefined)
            }
            dateFormat={'dd MMM, yyyy'}
            placeholderText={placeholder}
            className="form-control input-datepicker cursor-pointer "
          />
        </div>
      )}
    />
  );
};

export const CustomDropdown = ({
  name,
  control,
  placeholder,
  options,
  getSelectedValue,
  asyncOptionsUrl,
  dataLabel,
  dataValue,
  fnCustomLabel,
  ...props
}) => {
  // Get fetch dropdown.
  const { data, isLoading } = useGET(
    asyncOptionsUrl,
    null,
    Boolean(asyncOptionsUrl)
  );

  const optionList = options ?? data?.data ?? [];
  const _options = optionList?.map((option) => ({
    label: (fnCustomLabel ? option : option[dataLabel]) ?? '',
    value: option[dataValue] ?? ''
  }));

  const fnShowPlaceholderItem = () => {
    if (asyncOptionsUrl) {
      if (isLoading) return 'Loading...';
      if (!_options?.length) return placeholder ?? 'No options are available';
    }
    return placeholder;
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange: fieldOnChange, ...rest } }) => {
        const handleOnChange = (e) => {
          fieldOnChange(e?.target?.value); // Update the form field value with the selected option
          getSelectedValue &&
            getSelectedValue(
              optionList?.find(
                (item) =>
                  item?.[dataValue]?.toString() === e?.target?.value?.toString()
              )
            );
        };

        return (
          <Form.Select
            onChange={handleOnChange}
            {...rest}
            disabled={props?.disabled}
            // defaultValue=""
            value={value ?? ''}
            className={`${styles['form-select']}`}
            style={{
              opacity: props.disabled ? (value ? 0.9 : 0.7) : 1,
              color: props.disabled ? (value ? '#000' : '#333') : '#000',
              transition: 'all .3s ease-in-out'
            }}>
            <option value="">{fnShowPlaceholderItem()}</option>
            {_options?.length &&
              _options.map((option) => (
                <option key={option.value} value={option.value}>
                  {fnCustomLabel ? fnCustomLabel(option.label) : option.label}
                </option>
              ))}
          </Form.Select>
        );
      }}
    />
  );
};

// export const AutoCompleteCustom = ({
//   name,
//   control,
//   options,
//   onChange,
//   dataLabel,
//   asyncOptionsUrl,
//   dataValue,
//   getSelectedValue,
//   inputDisable,
//   ...props
// }) => {
//   const ref = useRef(null)
//   const [isInputChange, setIsInputChange] = useState(false)
//   return (
//     <Controller
//       name={name}
//       control={control}
//       render={({ field: { value, onChange: fieldOnChange, ...rest } }) => {
//         const { data, isLoading } = useGET(
//           asyncOptionsUrl + value,
//           null,
//           Boolean(value)
//         )
//         const optionList = options ?? data?.data ?? []
//         const _options = optionList?.map((option) => ({
//           label: option[dataLabel] ?? '',
//           value: option[dataValue] ?? '',
//         }))
//         if (
//           inputDisable &&
//           isInputChange &&
//           !_options?.length &&
//           value?.toString()?.length === 4
//         ) {
//           ref.current?.clear()
//           fieldOnChange('')
//         }
//         const handleOnChange = (selected) => {
//           setIsInputChange(false)
//           const selectedValue =
//             selected.length > 0 ? selected[0]['value'] : null
//           fieldOnChange(selectedValue) // Update the form field value with the selected option
//           getSelectedValue &&
//             getSelectedValue(
//               optionList?.find((item) => item?.[dataValue] === selectedValue),
//               selectedValue
//             )
//         }
//         return (
//           <Typeahead
//             id={dataValue}
//             labelKey={'label'}
//             {...(value && !isInputChange
//               ? { selected: [{ label: value, value }] }
//               : {
//                   defaultInputValue: value ?? ref.current?.clear(),
//                 })}
//             options={_options}
//             isLoading={isLoading}
//             onChange={handleOnChange}
//             onInputChange={(_, e) => {
//               setIsInputChange(true)
//               fieldOnChange(e.target.value)
//             }}
//             {...rest}
//             {...props}
//             ref={ref}
//           />
//         )
//       }}
//     />
//   )
// }

export const AutoComplete = ({
  name,
  control,
  options,
  onChange,
  dataLabel,
  asyncOptionsUrl,
  dataValue,
  getSelectedValue,
  onUseMemo = true,
  inputDisable,
  onPasteAutoFill = false,
  ...props
}) => {
  const elementRef = useRef(null);
  const [onFocus, setOnFocus] = useState(false);
  const inputRef = useRef('');
  const handleClickOutside = () => {
    setOnFocus(false);
  };
  // console.log(inputRef.current.value)
  useClickOutside(elementRef, handleClickOutside); // Use the custom hook

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange, ...rest } }) => {
        const { data, isLoading } = useGET(
          asyncOptionsUrl + inputRef?.current?.value,
          null,
          options ? false : Boolean(inputRef?.current?.value)
        );
        const optionList = options
          ? options?.filter(
              (option) =>
                option[dataLabel]
                  ?.toString()
                  ?.toLowerCase()
                  .includes(
                    inputRef?.current?.value?.toString()?.toLowerCase() ?? ''
                  ) ||
                option['accName']
                  ?.toString()
                  ?.toLowerCase()
                  .includes(
                    inputRef?.current?.value?.toString()?.toLowerCase() ?? ''
                  )
            )
          : data?.data?.filter(
              (option) =>
                option[dataLabel]
                  ?.toString()
                  ?.toLowerCase()
                  .includes(
                    inputRef?.current?.value?.toString()?.toLowerCase() ?? ''
                  ) ||
                option['accName']
                  ?.toString()
                  ?.toLowerCase()
                  .includes(
                    inputRef?.current?.value?.toString()?.toLowerCase() ?? ''
                  )
            );

        // transform option data
        const _options = optionList?.map((option) => ({
          label: option[dataLabel] ?? '',
          value: option[dataValue] ?? '',
          accName: option['accName'] ?? ''
        }));

        // onClick edit account info set to func getSelectedValue
        useMemo(() => {
          if (!onFocus && data?.data?.length === 1 && value) {
            getSelectedValue && getSelectedValue(data?.data[0]);
          }
        }, [onUseMemo ? (value, data?.data?.length) : null]);

        const handleOnChange = (selected) => {
          onChange(selected?.value); // Update the form field value with the selected option

          if (inputDisable) {
            // Check if the selected value is in the available options
            if (
              !_options?.some((option) =>
                option?.value?.includes(selected?.value)
              )
            ) {
              // If not, reset the field value
              onChange('');
            }
          }
          //using this func, get full object of selected option
          if (getSelectedValue) {
            getSelectedValue(
              optionList?.find((item) => item?.[dataValue] === selected?.value),
              selected
            );
          }
          setOnFocus(false);
        };

        const _handleInputChange = (e) => {
          const selectedValue = e.target.value;
          onChange(selectedValue);
        };

        useEffect(() => {
          if (onPasteAutoFill) {
            const selectedValue = inputRef?.current?.value
              ?.toString()
              ?.toLowerCase();

            if (inputDisable && selectedValue) {
              // Check if the selected value is in the available options
              if (
                value &&
                !_options?.some((option) =>
                  option?.value?.includes(selectedValue)
                )
              ) {
                // If not, reset the field value
                onChange('');
                return;
              }
            }

            if (getSelectedValue) {
              getSelectedValue(
                optionList?.find((item) => item?.[dataValue] === selectedValue),
                selectedValue
              );
            }
          }
        }, [onPasteAutoFill ? data : null]);

        useEffect(() => {
          if (onPasteAutoFill) {
            const selectedValue = inputRef?.current?.value
              ?.toString()
              ?.toLowerCase();

            if (inputDisable && selectedValue) {
              // Check if the selected value is in the available options
              if (
                value &&
                !_options?.some((option) =>
                  option?.value?.includes(selectedValue)
                )
              ) {
                // If not, reset the field value
                onChange('');
                return;
              }
            }

            if (getSelectedValue) {
              getSelectedValue(
                optionList?.find((item) => item?.[dataValue] === selectedValue),
                selectedValue
              );
            }
          }
        }, [
          onPasteAutoFill && options?.length > 0
            ? inputRef?.current?.value
            : null
        ]);

        return (
          <div style={{ position: 'relative', width: '100%' }} ref={elementRef}>
            <Form.Control
              ref={inputRef}
              autoComplete="off"
              as="input"
              type="text"
              value={value || ''}
              onChange={_handleInputChange}
              name={name}
              onFocus={() => setOnFocus(true)}
              {...props}
            />
            <Suspense fallback={<h2>Loading...</h2>}>
              <div
                style={{
                  position: 'absolute',
                  background: 'white',
                  zIndex: 10,
                  top: 35,
                  width: '100%'
                }}>
                {_options && _options.length > 0 && onFocus && (
                  <ListGroup style={{ maxHeight: '250px', overflow: 'auto' }}>
                    {_options.map((option, index) => (
                      <ListGroup.Item
                        key={index}
                        onClick={(e) => handleOnChange(option)}
                        style={{ cursor: 'pointer' }}>
                        <span className="d-block fw-bold">
                          {option?.accName}
                        </span>
                        <span>{option?.label}</span>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                )}
              </div>
            </Suspense>
          </div>
        );
      }}
    />
  );
};

//Field Layout
export const CustomFieldLayout = ({
  label,
  required,
  helpingText,
  errors,
  name,
  children
}) => {
  return (
    <Form.Group className="mb-3">
      <Row>
        {label && (
          <Col xs={4}>
            <Label label={label} required={required} />
          </Col>
        )}
        <Col xs={label ? 8 : 12}>
          {children}
          {helpingText && (
            <Form.Text className="text-muted">{helpingText}</Form.Text>
          )}
          {errors?.[name] && (
            <Form.Text className="text-danger">
              {' '}
              {errors?.[name]?.message}
            </Form.Text>
          )}
        </Col>
      </Row>
    </Form.Group>
  );
};

// Label Component
export const Label = ({ label, required, className, style }) =>
  label ? (
    <Form.Label className={`fs-5 d-flex w-100 ${className}`}>
      <span style={style}> {label} </span>
      {required && <span className="text-danger">*</span>}
    </Form.Label>
  ) : (
    <></>
  );
export default CommonInputFields;

