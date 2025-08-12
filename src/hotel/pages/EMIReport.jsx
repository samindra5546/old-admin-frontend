import { Fragment, useState } from 'react';
import CustomLoading from '../../shared/components/CustomLoading';
import PageTitle from '../../shared/components/Pagetitle';

// import { downloadExcelCsvFileGet } from '../helpers/downloadExelCsvFile';
import {
  useGetQuery,
  usePostFileMutation,
  usePostMutation
} from '../../shared/api/Mutations';
import { CustomTable } from '../../shared/components/table/CustomTable';
import useTableColumn from '../../shared/hooks/useTableColumn';
import moment from 'moment';
import useUrlPagination from '../../shared/hooks/useUrlPagination';
import * as yup from 'yup';
import useHookForm from '../../shared/hooks/useHookForm';
import {
  CustomDatePicker,
  CustomSelect
} from '../../shared/hook-form-components';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
const EMIReport = () => {
  const [apiUrl, setApiUrl] = useState('');

  const { mutate: cpCreateMutate } = usePostFileMutation('/emi/report/', {});
  //download exel/CSV file handler
  const reportDownloadHandler = (downloadType, searchQuery) => {
    const newSearchParam = {
      ...searchQuery,
      bankInfoId: Number(searchQuery.bankInfoId)
    };
    cpCreateMutate(newSearchParam);
  };

  const { data: bankInfoList } = useGetQuery(['bank-info'], `/bank/info/`);
  const {
    mutate: postEMIReport,
    isLoading: allDataLoading,
    data: allData
  } = usePostMutation(`/emi/report/data`);

  const { setPage } = useUrlPagination();

  const columnsData = [
    {
      key: 'transactionDate',
      header: () => <span>Transaction Date</span>
    },
    {
      key: 'cardNumber',
      header: () => <span>Card Number</span>
    },
    {
      key: 'cardHolderName',
      header: () => <span>Card Holder Name</span>
    },
    {
      key: 'paymentAmount',
      header: () => <span>Payment Amount</span>
    },
    {
      key: 'bankApprovalCode',
      header: () => <span>Bank Approval Code</span>
    },
    {
      key: 'bookingId',
      header: () => <span>Booking ID</span>
    },
    {
      key: 'issuingBankName',
      header: () => <span>Issuing Bank Name</span>
    },
    {
      key: 'remarks',
      header: () => <span>Remarks</span>
    },
    {
      key: 'emimonth',
      header: () => <span>EMI Month</span>
    }
  ];

  const { columnData } = useTableColumn({ columnsData });
  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DDTHH:mm'),
    toDate: moment().format('YYYY-MM-DDTHH:mm'),
    bankInfoId: ''
  };

  const onFormSubmit = (data, e) => {
    const submitter = e?.nativeEvent?.submitter;

    let newData = {
      ...data,
      fromDate: moment(data?.fromDate).format('YYYY-MM-DDTHH:mm'),
      toDate: moment(data?.toDate).format('YYYY-MM-DDTHH:mm')
    };
    if (submitter?.name === 'excel') {
      reportDownloadHandler('excel', newData);
      return;
    }

    if (submitter?.name === 'csv') {
      reportDownloadHandler('csv', newData);
      return;
    }

    setApiUrl(data);
    setPage(1);
    postEMIReport(newData);
  };
  const schema = yup.object({
    fromDate: yup
      .string()
      .required('From date is required')
      .test('minToday', 'From date cannot be greater than today', (value) =>
        value ? moment(value).isSameOrBefore(moment(), 'day') : true
      ),
    toDate: yup
      .string()
      .required('Please select an end date')
      .test(
        'minFromDate',
        'To date cannot be less than from date',
        function (value) {
          const { fromDate } = this.parent;
          return value && fromDate
            ? moment(value).isSameOrAfter(moment(fromDate))
            : true;
        }
      ),
    bankInfoId: yup.string().required('Please select a bank from the list')
  });

  const { control, handleSubmit, reset } = useHookForm({
    defaultValues,
    schema
  });

  const onFormReset = () => {
    reset(defaultValues);
    setApiUrl('');
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu={'/hotel-emi-report'}
        motherMenu="General Reports"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <form className="form-valide" onSubmit={handleSubmit(onFormSubmit)}>
              {/* new filter start  */}
              <div className="card-header">
                <h4 className="card-title">EMI Report Filter</h4>
              </div>
              <div className="card-body">
                <div className="row">
                  {/* three column */}
                  <div className="col-xl-3">
                    <div className="form-group col">
                      <label className="form-label">From Date *</label>
                      <CustomDatePicker
                        name="fromDate"
                        control={control}
                        showTimeInput
                        format="yyyy-MM-dd HH:mm"
                        isOKEnabled
                        isClearable
                        max={new Date()}
                        hideLabel
                      />
                    </div>
                  </div>
                  <div className="col-xl-3">
                    <div className="form-group mb-3">
                      <label className="form-label">To Date *</label>
                      <CustomDatePicker
                        name="toDate"
                        control={control}
                        showTimeInput
                        format="yyyy-MM-dd HH:mm"
                        isOKEnabled
                        isClearable
                        max={new Date().setHours(23, 59, 59, 999)}
                        hideLabel
                      />
                    </div>
                  </div>
                  <div className="col-xl-3">
                    <div className="form-group mb-3">
                      <label className="form-label">Bank *</label>
                      <CustomSelect
                        name="bankInfoId"
                        control={control}
                        options={bankInfoList}
                        isRequired
                        hideLabel
                        isClearable
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group me-2 d-flex gap-2 mt-4">
                  <button
                    type="submit"
                    name="view"
                    className="btn btn-primary px-3">
                    <FaEye style={{ fontSize: '17px', marginTop: -3 }} /> View
                  </button>

                  <button
                    type="submit"
                    name="excel"
                    className="btn btn-success px-3">
                    <MdFileDownload
                      style={{ fontSize: '18px', marginTop: -3 }}
                    />{' '}
                    Excel
                  </button>

                  {/* {downloadOption.includes('pdf') && (
            <button type="submit" name="pdf" className="btn btn-success px-3">
              <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />
              PDF
            </button>
          )} */}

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
              </div>
              {/* new filter end  */}
              {allDataLoading && apiUrl && <CustomLoading fullscreen={false} />}
              {allData?.data && apiUrl && (
                <CustomTable
                  isLoading={allDataLoading}
                  columns={columnData}
                  data={allData?.data}
                  title="EMI Report List"
                />
              )}
            </form>
          </div>
        </div>
      </div>
    </Fragment>
  );
};
export default EMIReport;

