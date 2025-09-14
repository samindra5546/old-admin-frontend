import moment from 'moment';
import PropTypes from 'prop-types';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import * as yup from 'yup';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import TextInputController from '../../common/components/FormComponents/TextInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { convertToTitleCase } from '../../utilities/helperUtils';

const ReportFilter = ({
  searchFields = [],
  reportDownloadHandler,
  setApiUrl,
  mutate,
  isLoading,
  isFileDownloading = false
}) => {
  const { setPage } = useUrlPagination();

  const filter_schema = yup.object().shape({
    fromDate: yup
      .string()
      .required('From date is required')
      .test('minToday', 'From date can not greater than today', (value) =>
        value ? moment(value).isSameOrBefore(moment(), 'day') : true
      ),
    toDate: yup
      .string()
      .required('To date is required')
      .test(
        'minFromDate',
        'To date can not be less than from date',
        (value, schema) =>
          !!value && !!schema?.parent?.fromDate
            ? moment(value).isSameOrAfter(moment(schema?.parent?.fromDate))
            : true
      )
  });

  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DDT00:00:00').concat('Z'),
    toDate: moment().format('YYYY-MM-DDT23:59:59').concat('Z')
  };

  const { control, handleSubmit, reset } = useValidatedForm(
    filter_schema,
    defaultValues
  );

  const onFormSubmit = (data, e) => {
    const submitter = e?.nativeEvent?.submitter;

    const searchQuery = Object.entries(data)
      .filter(
        ([_, value]) =>
          value !== null &&
          value !== undefined &&
          value !== '' &&
          value?.length !== 0
      )
      .flatMap(([key, value]) => {
        if (Array.isArray(value) && value.length > 0) {
          return value
            .map((v) => `${key}=${encodeURIComponent(v?.id)}`)
            .join('&');
        }
        return `${key}=${encodeURIComponent(value)}`;
      })
      .join('&');

    if (submitter?.name === 'excel') {
      reportDownloadHandler('excel', searchQuery);
      return;
    }

    if (submitter?.name === 'csv') {
      reportDownloadHandler('csv', searchQuery);
      return;
    }

    setApiUrl(searchQuery);
    setPage(1);
    mutate();
  };

  const onFormReset = () => {
    reset({ ...defaultValues });
    setApiUrl('');
  };

  if (!searchFields?.length) {
    return;
  }

  return (
    <div>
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
          <PermissionWrapper componentCode={FlightComponentCode?.View}>
            <button
              type="submit"
              name="view"
              className="btn btn-primary px-3"
              disabled={isLoading || isFileDownloading}>
              <FaEye style={{ fontSize: '17px', marginTop: -3 }} />
              {isLoading ? ' Viewing...' : ' View'}
            </button>
          </PermissionWrapper>

          <PermissionWrapper componentCode={FlightComponentCode?.DownloadFile}>
            <button
              type="submit"
              name="excel"
              className="btn btn-success px-3"
              disabled={isFileDownloading}>
              <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />{' '}
              Excel
            </button>

            <button
              type="submit"
              name="csv"
              className="btn btn-success px-3"
              disabled={isFileDownloading}>
              <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />
              CSV
            </button>
          </PermissionWrapper>
          <button
            type="button"
            onClick={onFormReset}
            className="btn btn-danger px-3"
            disabled={isFileDownloading}>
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
