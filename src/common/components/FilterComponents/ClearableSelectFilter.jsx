import ReactSelectInput from '../CustomInputComponents/ReactSelectInput';

const ClearableSelectFilter = ({
  options = [],
  value = '',
  onChange = () => {},
  placeholder = '--- Select ---',
  className = 'min-w-200'
}) => {
  return (
    <div style={{ minWidth: '220px' }}>
      <ReactSelectInput
        className={className}
        options={options}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        isClearable
      />
    </div>
  );
};

export default ClearableSelectFilter;
