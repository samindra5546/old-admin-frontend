import { useQuery } from '@tanstack/react-query';
import { startOfToday } from 'date-fns';
import moment from 'moment';
import { useState } from 'react';
import { Modal, Table } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { DateRangePicker } from 'rsuite';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../../constants/PermissionComponentCode';
import { formatDatewithMonth } from '../../../../utilities/dateFormatter';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';

function PromoCodeModal({
  openPromoModal,
  handleClosePromoModal,
  updateId,
  setIdForUpdate
}) {
  const [tempTableData, setTempTableData] = useState([]);
  const [dateRange, setDateRange] = useState([
    new Date(),
    new Date(new Date().setDate(new Date().getDate() + 3))
  ]);

  const { handleSubmit, reset, setError, clearErrors } = useForm({
    mode: 'onChange'
  });

  // get blackout dates
  const {
    data: { data: promoCodeBlackoutDateData = {} } = {},
    isLoading: blackoutDateListIsLoading
  } = useQuery([`/api/DynamicDiscount/GetBlackoutDateListData/${updateId}`], {
    enabled: !!updateId,
    onSuccess: ({ data = {} }) => {
      const cData = data?.map((d) => ({
        showDate: formatDatewithMonth(d?.blackoutDate),
        blackoutDate: d?.blackoutDate
      }));

      setTempTableData(formatDateArray(cData));
    },
    onError: (error) => handleOnErrorValidationMessage(error)
  });

  // PUT mutation
  const {
    mutate: promoCodeBlackoutDateUpdate,
    isLoading: promoCodeBlackoutDateUpdateLoading
  } = useFlightUpdate({
    endpoint: '/api/DynamicDiscount/UpdateBlackoutDates',
    onSuccess: () => {
      reset();
      setIdForUpdate(null);
      setTempTableData(null);
      handleClosePromoModal();
    }
  });

  const handleOnSubmit = () => {
    const payload = {
      id: updateId,
      blackoutDates: [
        ...(tempTableData?.map((data) => ({
          date:
            moment(data?.blackoutDate)?.format('YYYY-MM-DD') + 'T00:00:00.000Z'
        })) || [])
      ]
    };

    promoCodeBlackoutDateUpdate(payload);
  };

  // date range selection
  const shouldDisableDate = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const dateRangeHandler = (date) => setDateRange([...date]);

  const addDataListHandler = () => {
    const fromDate = new Date(dateRange?.[0]);
    const toDate = new Date(dateRange?.[1]);

    const dateList = [];
    let currentDate = new Date(fromDate);

    if (toDate < currentDate) {
      setError('toDate', {
        type: 'custom',
        message: "To date can't be smaller than from-date"
      });
    } else {
      clearErrors('toDate');
    }

    while (currentDate <= toDate) {
      dateList.push({
        showDate: formatDatewithMonth(currentDate),
        blackoutDate:
          moment(currentDate)?.format('YYYY-MM-DD') + 'T00:00:00.000Z'
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    const calculateFinalDate = (prevState) => {
      return [
        ...(prevState || []),
        ...(dateList?.filter(
          (date) => !prevState?.some((ps) => ps?.showDate === date?.showDate)
        ) || [])
      ];
    };

    setTempTableData((prevState) =>
      formatDateArray(calculateFinalDate(prevState))
    );
  };

  // handle reset
  const handleReset = () => {
    const cData = promoCodeBlackoutDateData?.map((d) => ({
      showDate: formatDatewithMonth(d?.blackoutDate),
      blackoutDate: d?.blackoutDate
    }));

    setTempTableData(formatDateArray(cData));
  };

  // array formatter
  const formatDateArray = (dateArray) =>
    dateArray?.sort(
      (a, b) => new Date(a?.blackoutDate) - new Date(b?.blackoutDate)
    );

  return (
    <Modal
      show={openPromoModal}
      centered={'center'}
      size={'xl'}
      onHide={() => {
        handleClosePromoModal();
        setIdForUpdate(null);
        reset();
      }}>
      <Modal.Header closeButton>
        <Modal.Title>Blackout Date:</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <form
          onSubmit={handleSubmit(handleOnSubmit)}
          className="d-flex flex-column gap-2">
          {/* fields */}
          <div className="row align-items-center mb-4 px-1">
            <div className="col-3">
              <span className="d-inline-block fs-16">
                Select Your Date Range:
              </span>
            </div>

            <div className="col-7">
              <DateRangePicker
                className="w-100"
                format="dd MMM yyyy"
                shouldDisableDate={shouldDisableDate}
                onChange={(dateRange) => dateRangeHandler(dateRange)}
                defaultValue={[
                  new Date(),
                  new Date(new Date().setDate(new Date().getDate() + 3))
                ]}
                cleanable={false}
                placement="auto"
                ranges={[
                  {
                    label: 'Today',
                    value: [startOfToday(), new Date()]
                  },
                  {
                    label: 'Next 7 days',
                    value: [
                      new Date(),
                      new Date(new Date().setDate(new Date().getDate() + 6))
                    ]
                  },
                  {
                    label: 'Next 30 days',
                    value: [
                      new Date(),
                      new Date(new Date().setDate(new Date().getDate() + 29))
                    ]
                  }
                ]}
              />
            </div>

            <div className="col-4 col-md-2 text-end">
              <button
                className="btn btn-primary w-100"
                type="button"
                onClick={addDataListHandler}>
                Add
              </button>
            </div>
          </div>

          {/* items */}
          <Table className="border rounded-2">
            <thead>
              <tr>
                <th>SL</th>
                <th>Blackout Date</th>
                <th width={'10%'} style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    className="bg-transparent text-danger"
                    onClick={() => setTempTableData(null)}>
                    <i className="fa-solid fa-trash"></i> All
                  </button>
                </th>
              </tr>
            </thead>

            {blackoutDateListIsLoading && <TableLoaderSkeleton rowCount={6} />}

            <tbody>
              {!blackoutDateListIsLoading && !tempTableData?.length && (
                <tr>
                  <td colSpan={3}>
                    <div className="text-danger text-center w-100 mx-auto py-1 px-2 font-w500 fs-16 d-inline-block">
                      Sorry!, no date selected yet.
                    </div>
                  </td>
                </tr>
              )}

              {!blackoutDateListIsLoading &&
                tempTableData?.length > 0 &&
                tempTableData?.map((tempData, index) => (
                  <tr key={index + 1}>
                    <td>{index + 1}</td>
                    <td>{tempData?.showDate}</td>
                    <td>
                      <div className="d-flex">
                        <button
                          type="button"
                          className="btn text-danger rounded border mx-auto"
                          onClick={() => {
                            setTempTableData((prevState) => {
                              return prevState?.filter(
                                (ps) => ps?.showDate !== tempData?.showDate
                              );
                            });
                          }}>
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </Table>
          <PermissionWrapper
            componentCode={FlightComponentCode.UpdateBlackoutDate}>
            <div className="d-flex gap-2 justify-content-center">
              <button
                type="submit"
                className="btn btn-primary px-5"
                disabled={promoCodeBlackoutDateUpdateLoading}>
                Submit
              </button>
              <button
                type="reset"
                className="btn btn-danger px-5"
                disabled={promoCodeBlackoutDateUpdateLoading}
                onClick={handleReset}>
                Reset
              </button>
            </div>
          </PermissionWrapper>
        </form>
      </Modal.Body>
    </Modal>
  );
}

export default PromoCodeModal;
