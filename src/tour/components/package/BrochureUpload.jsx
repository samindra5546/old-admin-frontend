import { Fragment, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';

export const BrochureUpload = ({ control, path }) => {
  return (
    <Fragment>
      <Controller
        control={control}
        name={path ? 'brochure' : 'brochurePath'}
        render={({ field: { onChange, value }, fieldState: { error } }) => {
          const onDrop = useCallback(
            (acceptedFiles) => onChange(acceptedFiles[0]),
            [onChange, value]
          );

          const { getRootProps, getInputProps } = useDropzone({
            noDrag: true,
            accept: {
              'application/pdf': []
            },
            onDrop
          });

          function sizeOfFile(bytes) {
            if (typeof bytes !== 'number') {
              return '';
            }

            if (bytes === 0) {
              return '0.00 B';
            }
            let e = Math.floor(Math.log(bytes) / Math.log(1024));
            return (
              (bytes / Math.pow(1024, e)).toFixed(2) +
              ' ' +
              ' KMGTP'.charAt(e) +
              'B'
            );
          }

          function processName(currentItem) {
            function shrinkName(name) {
              if (name?.length > 30) {
                return (
                  name?.slice(0, 15) + '...' + name?.slice(-15, name?.length)
                );
              } else {
                return name;
              }
            }

            let name = '';

            if (typeof currentItem === 'string') {
              // In this case, it's already a previously uploaded file, and currentItem is just the name of the file
              name = shrinkName(currentItem.split('aws_')[1]);
            } else {
              // In this case, currentItem is the file that is currently being uploaded using the form's upload input
              name = shrinkName(currentItem?.name);
              name += ' (' + sizeOfFile(currentItem?.size) + ')';
            }

            return name;
          }

          return (
            <div>
              <div
                className="form-control fs-5 d-flex align-items-center justify-content-between text-truncate text-muted position-relative user-select-none"
                style={{
                  backgroundColor: '#e9ecef',
                  border: '1px solid #9568ff'
                }}>
                <span className="fs-6 user-select-none">
                  {value ? processName(value) : 'Choose a File'}
                </span>
                <div
                  {...getRootProps()}
                  role="button"
                  className="bg-secondary text-white position-absolute px-3"
                  style={{ top: 0, right: 0, bottom: 0 }}>
                  <input {...getInputProps()} />
                  Browse
                </div>
              </div>
              {error && <p className="text-danger m-0">{error?.message}</p>}
            </div>
          );
        }}
      />
    </Fragment>
  );
};

