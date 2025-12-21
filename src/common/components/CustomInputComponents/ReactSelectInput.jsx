import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import Select from 'react-select';
import { FixedSizeList } from 'react-window';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const ReactSelectInput = forwardRef(
  (
    {
      id = '',
      className = '',
      options = [],
      isMulti = false,
      isLoading = false,
      readOnly = false,
      isClearable = false,
      labelKey = 'name',
      valueKey = 'id',
      onChange = () => {},
      value = '',
      placeholder = null,
      showLabelForSlug = false
    },
    ref
  ) => {
    const internalRef = useRef(null);

    useImperativeHandle(ref, () => ({
      focus: () => {
        internalRef.current?.focus?.();
      }
    }));

    const getOptionLabel = useMemo(
      () => (option) =>
        !showLabelForSlug
          ? convertToTitleCase(option?.[labelKey])
          : option?.[labelKey],
      [labelKey, showLabelForSlug]
    );

    const getOptionValue = useMemo(
      () => (option) => option?.[valueKey],
      [valueKey]
    );

    const placeholderText =
      placeholder ?? (isMulti ? 'Select one or more' : '--- Select ---');

    const selectedOption = useMemo(() => {
      const selected = options.find((o) => o?.[valueKey] === value);
      return selected ? { id: value, name: selected?.[labelKey] } : null;
    }, [value, options, valueKey, labelKey]);

    const handleSelectChange = (newValue) => {
      const selectedOption = isMulti ? newValue : newValue?.[valueKey];
      onChange(selectedOption);
    };

    return (
      <Select
        ref={internalRef}
        isMulti={isMulti}
        inputId={id ? `${id}` : null}
        classNamePrefix="select"
        className={className}
        placeholder={placeholderText}
        isClearable={isClearable}
        isLoading={isLoading}
        isDisabled={readOnly}
        options={options}
        getOptionLabel={getOptionLabel}
        getOptionValue={getOptionValue}
        onChange={handleSelectChange}
        value={isMulti ? value : selectedOption}
        components={{ MenuList: VirtualizedReactSelectMenu }}
        menuPortalTarget={window?.document?.body}
      />
    );
  }
);

const VirtualizedReactSelectMenu = ({
  options = [],
  children = [],
  getValue
}) => {
  const optionHeight = 35;
  const value = getValue();

  const childrenLength = children?.length || 0;
  const listHeight = childrenLength < 6 ? childrenLength * optionHeight : 200;

  const valueId = Array.isArray(value) ? value[0]?.id : value?.id;
  const selectedOptionIndex = options?.findIndex((o) => o?.id === valueId) || 0;

  const initialScrollOffset =
    Math.max(0, selectedOptionIndex - 3) * optionHeight;

  if (!Array.isArray(children) || children?.length === 0) {
    return (
      <div className="p-2 text-light text-center">
        <small>No options available</small>
      </div>
    );
  }

  return (
    <FixedSizeList
      className="select__menu__list"
      height={listHeight + 2}
      itemSize={optionHeight}
      itemCount={children.length}
      initialScrollOffset={initialScrollOffset}>
      {({ index, style }) => <div style={style}>{children[index] || ''}</div>}
    </FixedSizeList>
  );
};

ReactSelectInput.displayName = 'ReactSelectInput';

export default ReactSelectInput;
