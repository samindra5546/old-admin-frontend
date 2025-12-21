import { useEffect } from 'react';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import useUrlPagination from '../../hooks/useUrlPagination';
import PermissionWrapper from '../AuthorizationComponents/PermissionWrapper';
import TextInputController from './TextInputController';

const FilterFormBuilder = ({
  control = {},
  handleSubmit = () => {},
  reset = () => {},
  show = false,
  searchFields = [],
  setQueryFilters = () => {},
  defaultValues = {},
  filterButtonText = 'Filter',
  disableButtons = false,
  reportDownloadHandler,
  submitActionButtons = [
    {
      title: filterButtonText,
      className: 'btn btn-primary px-3'
    }
  ],
  mutate
}) => {
  const { setPage } = useUrlPagination();

  const defaultFormValues =
    typeof defaultValues === 'object' ? defaultValues : {};

  const handleFormSubmit = (data, e) => {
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
    mutate();
  };

  const handleFormReset = () => {
    reset(defaultFormValues);
    setQueryFilters(
      Object.entries(defaultFormValues)
        .map(([key, value]) => `${key}=${value}`)
        .join('&')
    );
    setPage(1);
  };

  useEffect(() => {
    handleFormReset();
  }, []);

  useEffect(() => {
    !show && handleFormReset();
  }, [show]);

  if (!searchFields?.length) {
    return;
  }

  return (
    <div className={`collapsible ${show ? 'open' : ''}`}>
      <hr />
      <div className="form-validation px-1">
        <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="form-group row">
            {searchFields?.map(
              (
                {
                  name = '',
                  label = '',
                  required = false,
                  controller: InputController = TextInputController,
                  inputProps = {}
                },
                idx
              ) => (
                <div className={'form-group mb-3 col-xl-3'} key={name + idx}>
                  <div>
                    <label className="fs-5" htmlFor={`input-${name}`}>
                      {`${label || convertToTitleCase(name)}${label || name ? ':' : ''}`}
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

          <div className="form-group my-2">
            {submitActionButtons?.map(
              (
                { title, className, name, icon, permissionCode = '0001' },
                idx
              ) => (
                <PermissionWrapper
                  componentCode={permissionCode}
                  key={name + idx}>
                  <button
                    type="submit"
                    name={name}
                    className={`${className} me-2`}
                    disabled={disableButtons}>
                    {icon}
                    {title}
                  </button>
                </PermissionWrapper>
              )
            )}
            <button
              type="button"
              disabled={disableButtons}
              onClick={handleFormReset}
              className="btn btn-danger px-3">
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FilterFormBuilder;
