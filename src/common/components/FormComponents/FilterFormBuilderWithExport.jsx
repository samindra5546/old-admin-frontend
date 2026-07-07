import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import { CrmComponentCode } from '../../../constants/PermissionComponentCode';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import useUrlPagination from '../../hooks/useUrlPagination';
import PermissionWrapper from '../AuthorizationComponents/PermissionWrapper';
import TextInputController from './TextInputController';

const FilterFormBuilderWithExport = ({
  show = false,
  searchFields = [],
  setQueryFilters = () => {},
  defaultValues = {},
  filterButtonText = 'Filter',
  disableButtons = false,
  validationSchema = null,
  disableExcelExport = false,
  disableCSVExport = false,
  reportDownloadHandler,
  dataLength
}) => {
  const { control, handleSubmit, reset, watch, setValue } = useForm({
    resolver: validationSchema ? yupResolver(validationSchema) : null
  });

  const watchAllValue = watch();
  const isAllEmpty = Object.entries(watchAllValue).every(
    ([key, value]) => !value
  );
  const isDataLengthZero = dataLength === 0;

  const { setPage } = useUrlPagination();

  const onFormSubmit = (data, e) => {
    const submitter = e?.nativeEvent?.submitter;

    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    if (submitter?.name === 'excel') {
      reportDownloadHandler('excel', searchQuery);
      return;
    }

    if (submitter?.name === 'csv') {
      reportDownloadHandler('csv', searchQuery);
      return;
    }

    setQueryFilters(searchQuery);
    setPage(1);
  };

  const onFormReset = () => {
    reset();
    const defaultParams = new URLSearchParams(defaultValues).toString();
    setQueryFilters(defaultParams);
  };

  useEffect(() => {
    if (typeof defaultValues === 'object') {
      Object.entries(defaultValues)?.forEach(([key, value]) => {
        setValue(key, value);
      });
    }
  }, []);

  useEffect(() => {
    !show && onFormReset();
  }, [show]);

  if (!searchFields?.length) {
    return;
  }

  return (
    <div className={`collapsible ${show ? 'open' : ''}`}>
      <hr />
      <div className="form-validation">
        <form className="form-valide" onSubmit={handleSubmit(onFormSubmit)}>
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
                  <div>
                    <label className="fs-5" htmlFor={`input-${name}`}>
                      {`${label || convertToTitleCase(name)}:`}
                      {required ? (
                        <span className="text-danger ms-1">*</span>
                      ) : (
                        ''
                      )}
                    </label>
                  </div>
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

          <div className="form-group my-2 d-flex gap-2">
            <button
              type="submit"
              name={'view'}
              className={'btn btn-primary px-3'}
              disabled={disableButtons || isAllEmpty}>
              <FaEye
                style={{ fontSize: '16px', marginTop: -3, marginRight: 3 }}
              />
              {filterButtonText}
            </button>

            <PermissionWrapper componentCode={CrmComponentCode?.DownloadFile}>
              {!disableExcelExport && (
                <button
                  disabled={disableButtons || isDataLengthZero || isAllEmpty}
                  type="submit"
                  name="excel"
                  className="btn btn-success px-3">
                  <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />{' '}
                  Excel
                </button>
              )}

              {!disableCSVExport && (
                <button
                  disabled={disableButtons || isDataLengthZero || isAllEmpty}
                  type="submit"
                  name="csv"
                  className="btn btn-success px-3">
                  <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />
                  CSV
                </button>
              )}
            </PermissionWrapper>

            <button
              type="button"
              disabled={disableButtons}
              onClick={onFormReset}
              className="btn btn-danger px-3">
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FilterFormBuilderWithExport;
