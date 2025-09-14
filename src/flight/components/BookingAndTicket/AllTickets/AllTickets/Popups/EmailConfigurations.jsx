import { useRef } from 'react';
import { Controller } from 'react-hook-form';
import CreatableSelect from 'react-select/creatable';
import AppMarkDownEditor from '../../../../Common/FormComponents/AppMarkDownEditor';

const EmailConfigurations = ({ control = {}, reset = () => {}, isLoading }) => {
  const fileInputRef = useRef(null);
  return (
    <div className="form-validation m-4">
      {/* input form section */}
      <div className="row">
        <div className="col-xl-12">
          {/* To  input */}
          <Controller
            control={control}
            name="to"
            defaultValue={[]}
            render={({ field, fieldState: { error } }) => {
              return (
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-3 col-form-label"
                    htmlFor="val-receiverId">
                    To<span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    <CreatableSelect
                      isMulti
                      inputId="val-countryId"
                      classNamePrefix="select"
                      placeholder="Select emails to send mail"
                      noOptionsMessage={() => 'Type to create new'}
                      {...field}
                    />

                    {!!error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </div>
                </div>
              );
            }}
          />

          {/* CC  input */}
          <Controller
            control={control}
            name="cc"
            defaultValue={[]}
            render={({ field }) => {
              return (
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-3 col-form-label"
                    htmlFor="val-receiverId">
                    CC
                  </label>
                  <div className="col-lg-6">
                    <CreatableSelect
                      isMulti
                      inputId="val-countryId"
                      classNamePrefix="select"
                      placeholder="Select emails to send mail"
                      {...field}
                    />
                  </div>
                </div>
              );
            }}
          />

          {/* email subject input */}
          <Controller
            control={control}
            name="subject"
            defaultValue=""
            render={({ field, fieldState: { error } }) => {
              return (
                <div className="form-group mb-3 row">
                  <label className="col-lg-3 col-form-label" htmlFor="val-name">
                    Subject<span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    <input
                      type="text"
                      className="form-control"
                      id="val-subject"
                      placeholder="Enter email subject"
                      maxLength={200}
                      {...field}
                    />

                    {!!error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </div>
                </div>
              );
            }}
          />

          {/* Body input */}
          <Controller
            control={control}
            name="body"
            defaultValue="<p></p>"
            render={({ field: { value, onChange }, fieldState: { error } }) => {
              return (
                <div className="form-group mb-3 row">
                  <label className="col-lg-3 col-form-label" htmlFor="val-body">
                    Body<span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-8">
                    <AppMarkDownEditor value={value} onChange={onChange} />

                    {!!error && (
                      <p className="text-danger m-0">{error?.message}</p>
                    )}
                  </div>
                </div>
              );
            }}
          />

          {/* email attachment input */}
          <Controller
            control={control}
            name="attachmentFile"
            render={({ field: { onChange } }) => {
              return (
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-3 col-form-label"
                    htmlFor="val-attachment">
                    Attachment
                  </label>
                  <div className="col-lg-6">
                    <input
                      type="file"
                      className="form-control"
                      id="val-attachment"
                      ref={fileInputRef}
                      placeholder="Enter email attachment"
                      onChange={(e) => {
                        onChange(e.target.files?.[0] || null);
                      }}
                    />
                  </div>
                </div>
              );
            }}
          />

          {/* action buttons */}
          <div className="form-group mb-3 row gap-2">
            <div className="col-lg-9 ms-auto d-flex gap-1">
              <button
                className="btn btn-primary"
                type="submit"
                disabled={isLoading}>
                {!isLoading ? 'Send E-mail' : 'Sending E-mail'}
              </button>
              <button
                type="button"
                onClick={() => {
                  reset();
                  const fileInput = document.getElementById('val-attachment');
                  if (fileInput) fileInput.value = '';
                }}
                className="btn btn-danger">
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailConfigurations;
