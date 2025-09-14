import { Fragment, useRef } from 'react';
import { Controller } from 'react-hook-form';

const FilePickerController = ({
  control = {},
  name = '',
  hideErrorMessage = false
}) => {
  const fileInputRef = useRef(null);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange }, fieldState: { error } }) => {
        return (
          <Fragment>
            <input
              type="file"
              className="form-control"
              id="val-attachment"
              ref={fileInputRef}
              onChange={(e) => {
                onChange(e.target.files?.[0] || null);
              }}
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

export default FilePickerController;
