import { useEffect, useRef } from 'react';
import { Controller } from 'react-hook-form';
import ReactSelectInput from '../CustomInputComponents/ReactSelectInput';

const ReactSelectInputController = ({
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
  showLabelForSlug = false
}) => {
  const selectRef = useRef();

  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { value, onChange, name }, fieldState: { error } }) => {
        useEffect(() => {
          if (error) {
            selectRef.current?.focus?.();
          }
        }, [error]);
        return (
          <>
            <ReactSelectInput
              id={`input-${name}`}
              isMulti={isMulti}
              isClearable={isClearable}
              isLoading={isLoading}
              labelKey={labelKey}
              readOnly={readOnly}
              valueKey={valueKey}
              options={options}
              onChange={onChange}
              value={value}
              showLabelForSlug={showLabelForSlug}
              ref={selectRef}
            />

            {!hideErrorMessage && error && (
              <p className="text-danger m-0">
                {error?.message ?? 'This field is required'}
              </p>
            )}
          </>
        );
      }}
    />
  );
};

export default ReactSelectInputController;
