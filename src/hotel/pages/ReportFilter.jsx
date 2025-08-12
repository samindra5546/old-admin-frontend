import PropTypes from 'prop-types';
import React from 'react';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import TextInputController from '../../common/components/FormComponents/TextInputController';
import { convertToTitleCase } from '../../utilities/helperUtils';
import useHookForm from '../../../src/shared/hooks/useHookForm';
const ReportFilter = ({
  searchFields = [],
  schema,
  defaultValues,
  onSubmit,
  reportDownloadHandler,
  setApiUrl,
  postReport,
  downloadOption = [],
  isBank = false
}) => {
  const { control, handleSubmit, reset } = useHookForm({
    defaultValues,
    schema
  });

  const onFormReset = () => {
    reset(defaultValues);
    setApiUrl('');
  };

  if (!searchFields?.length) {
    return;
  }

  return (
    <div>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group row">
          {searchFields?.map(
            ({
              name = '',
              label = '',
              required = false,
              controller: InputController = TextInputController,
              inputProps = {}
            }) => (
              <div className={'form-group mb-3 col-xl-3'} key={name}>
                <FormInputLabel
                  label={label || convertToTitleCase(name)}
                  inputName={name}
                  required={required}
                />
                <div>
                  <InputController
                    control={control}
                    name={name}
                    {...inputProps}
                  />
                </div>
              </div>
            )
          )}
        </div>
        <div className="form-group me-2 d-flex gap-2">
          <button type="submit" name="view" className="btn btn-primary px-3">
            <FaEye style={{ fontSize: '17px', marginTop: -3 }} /> View
          </button>

          <button type="submit" name="excel" className="btn btn-success px-3">
            <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} /> Excel
          </button>

          {downloadOption.includes('pdf') && (
            <button type="submit" name="pdf" className="btn btn-success px-3">
              <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />
              PDF
            </button>
          )}

          {/* <button type="submit" name="csv" className="btn btn-success px-3">
            <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />
            CSV
          </button> */}
          <button
            type="button"
            onClick={onFormReset}
            className="btn btn-danger px-3">
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};

ReportFilter.propTypes = {
  searchFields: PropTypes.array,
  reportDownloadHandler: PropTypes.func,
  setApiUrl: PropTypes.func
};

export default ReportFilter;

