import { Controller } from 'react-hook-form';

/**
 * EmptyAreaController
 *
 * Renders an empty, non-editable area in the form.
 * Compatible with react-hook-form, but user cannot type or interact.
 */
const EmptyAreaController = ({ control, name, defaultValue = '' }) => {
  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={() => (
        <div
          style={{
            minHeight: '38px', // same as typical input height
            backgroundColor: 'transparent',
            border: 'transparent'
          }}>
          &nbsp;
        </div>
      )}
    />
  );
};

export default EmptyAreaController;
