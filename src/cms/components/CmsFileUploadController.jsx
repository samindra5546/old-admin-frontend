import { Fragment } from 'react';
import { Controller } from 'react-hook-form';

const ACCEPTED_FILE_TYPES =
  'image/jpeg,image/jpg,image/png,image/gif,image/webp,image/svg+xml,application/pdf,.jpg,.jpeg,.png,.gif,.webp,.svg,.pdf';

const getFileName = (value) => {
  if (!value) return '';
  if (typeof value !== 'string') return value?.name || 'Selected file';

  const pathWithoutQuery = value.split('?')[0];
  const fileName = pathWithoutQuery.split('/').filter(Boolean).pop();
  return fileName || value;
};

const CmsFileUploadController = ({
  control = {},
  name = '',
  helperText = '',
  readOnly = false,
  hideErrorMessage = false
}) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const selectedFileName = getFileName(value);

        return (
          <Fragment>
            <input
              type="file"
              className="form-control"
              accept={ACCEPTED_FILE_TYPES}
              disabled={readOnly}
              onChange={(event) => {
                onChange(event.target.files?.[0] || null);
              }}
            />

            {!!selectedFileName && (
              <p className="text-muted fs-12 m-0 mt-1">
                Current file: {selectedFileName}
              </p>
            )}
            {!!helperText && <p className="text-muted fs-12 m-0">{helperText}</p>}
            {!hideErrorMessage && !!error && (
              <p className="text-danger m-0">{error?.message}</p>
            )}
          </Fragment>
        );
      }}
    />
  );
};

export default CmsFileUploadController;
