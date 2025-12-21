import { Fragment, useEffect, useMemo, useRef } from 'react';
import Dropzone from 'react-dropzone';
import { Controller } from 'react-hook-form';

const ImageInputController = ({
  control = {},
  name = '',
  defaultValue = '',
  aspectRatio = 6 / 2,
  recommendation = '',
  readOnly = false,
  hideErrorMessage = false,
  width = '100%',
  height = 'unset',
  isClearable = true
}) => {
  const objectUrlRef = useRef(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const handleEnter = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.closest('form')?.requestSubmit();
    }
  };

  return (
    <Controller
      control={control}
      name={name}
      defaultValue={defaultValue}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const previewSrc = useMemo(() => {
          if (!value) return null;
          if (typeof value === 'string') return value;
          if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
          const url = URL.createObjectURL(value);
          objectUrlRef.current = url;
          return url;
        }, [value]);

        return (
          <Fragment>
            <Dropzone
              noClick
              disabled={readOnly}
              onDrop={(files) => onChange(files?.[0] ?? null)}
              accept={{
                'image/jpeg': [],
                'image/png': [],
                'image/webp': [],
                'image/svg+xml': ['.svg']
              }}>
              {({ getRootProps, getInputProps, open }) => (
                <div
                  {...getRootProps({
                    name,
                    className: 'dropzone',
                    style: {
                      aspectRatio,
                      width: width,
                      height: height,
                      maxWidth: '100%'
                    },
                    onKeyDown: handleEnter
                  })}>
                  <input
                    id={`input-${name}`}
                    {...getInputProps({ onKeyDown: handleEnter })}
                  />

                  {/* === ORIGINAL CUSTOM SELECTOR === */}
                  {!readOnly && (
                    <label
                      htmlFor={`input-${name}`}
                      className={`dropzone__selector ${
                        value ? 'dropzone__selector__hidden' : ''
                      }`}>
                      <div className="dropzone__selector__content">
                        <button
                          type="button"
                          onClick={open}
                          className="btn btn-primary dropzone__selector__content__btn">
                          Drag and drop or <br /> Click to select an image
                          here..
                        </button>

                        {!!recommendation && (
                          <p className="dropzone__selector__content__recommendation">
                            <small>{recommendation}</small>
                          </p>
                        )}
                      </div>
                    </label>
                  )}

                  {!!value && (
                    <div className="dropzone__preview">
                      <img
                        src={previewSrc}
                        alt=""
                        style={{
                          objectFit: 'contain',
                          aspectRatio,
                          width,
                          height
                        }}
                      />
                      {!!isClearable && (
                        <button
                          type="button"
                          className="dropzone__preview__remove"
                          onClick={() => onChange(null)}>
                          <i className="material-icons">close</i>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </Dropzone>

            {/* === ERROR MESSAGE === */}
            {!hideErrorMessage && error && (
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

export default ImageInputController;
