import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Modal } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import DatePickerController from '../../../../../../common/components/FormComponents/DatePickerController';
import { prettyDateTime } from '../../../../../../utilities/dateFormatter';
import { handleOnErrorValidationMessage } from '../../../../../helpers/validationMessageHandler';
import useFlightCreate from '../../../../../hooks/useFlightCreate';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';
import { notifyError } from '../../../../SharedLayouts/Toaster';

const ReissueRequestedModal = ({
  open = false,
  handleClose = console.log,
  bookingId = '',
  setIsReissueModal
}) => {
  const navigate = useNavigate();

  const schema = yup
    .object()
    .shape({
      expectedCabinClassId: yup
        .string()
        .trim()
        .required('Cabin class is required'),
      remarks: yup
        .string()
        .trim()
        .optional()
        .max(500, 'Remarks cannot exceed 500 characters.'),
      bookingRequestDirections: yup
        .array()
        .of(
          yup.object({
            expectedFlightDate: yup
              .date()
              .required('Flight date is required')
              .min(new Date(), 'Flight date cannot be in the past')
              .typeError('Please select a valid date')
          })
        )
        .required()
        .min(1, 'At least one flight segment is required')
    })
    .required();

  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      bookingPassengerIds: [],
      expectedCabinClassId: '',
      remarks: ''
    }
  });

  const { data: { data: cabinClassesOptions = [] } = {} } = useQuery({
    queryKey: ['/api/CommonDropdown/DropdownForCabinClasses']
  });

  const bookingPassengerIds = watch('bookingPassengerIds');

  const setFormValues = (data) => {
    reset();

    if (data?.cabinClassId) {
      setValue('expectedCabinClassId', String(data.cabinClassId), {
        shouldValidate: true
      });
    }

    const actualFlightDates = data?.bookingDirectionDetails?.map(
      (s) => new Date(s.currentFlightDate)
    );

    data?.bookingDirectionDetails?.forEach((s, i) => {
      setValue(`bookingRequestDirections.${i}.journeyGroup`, s.journeyGroup);
      setValue(
        `bookingRequestDirections.${i}.expectedOriginAirportCode`,
        s.currentOriginAirportCode
      );
      setValue(
        `bookingRequestDirections.${i}.expectedDestinationAirportCode`,
        s.currentDestinationAirportCode
      );
      setValue(
        `bookingRequestDirections.${i}.expectedFlightDate`,
        actualFlightDates[i]
      );
    });

    setValue('bookingPassengerIds', []);
  };

  const { data: { data: bookingData = {} } = {}, isLoading: dataLoading } =
    useQuery(
      [`/api/BookingRequestHistory/GetBookingDataForNewRequest/${bookingId}`],
      {
        enabled: !!bookingId && open,
        onSuccess: ({ data }) => {
          setFormValues(data);
        },
        onError({ error }) {
          handleOnErrorValidationMessage(error);
        }
      }
    );

  const { mutate: createMutation, isLoading: createLoading } = useFlightCreate({
    endpoint: '/api/BookingRequestHistory/AddBookingRequestForReissue',
    onSuccess: () => {
      reset();
      setIsReissueModal(false);
      navigate('/all-tickets');
    }
  });

  const currentCabinClassId = bookingData?.expectedCabinClassId;

  const filteredCabinClasses = cabinClassesOptions.filter((cabin) => {
    if (!currentCabinClassId) return true;
    return Number(cabin.id) >= Number(currentCabinClassId);
  });

  const handleGlobalCheckboxChange = (e) => {
    const isChecked = e.target.checked;
    if (isChecked) {
      const allIds =
        bookingData?.bookingPassengerDetails?.map(
          (pax) => pax?.bookingPassengerId
        ) || [];
      setValue('bookingPassengerIds', allIds);
    } else {
      setValue('bookingPassengerIds', []);
    }
  };

  const onSubmit = (data) => {
    if (!bookingPassengerIds?.length) {
      notifyError('Please select at least one passenger.');
      return;
    }

    createMutation({
      ...data,
      bookingId
    });
  };

  useEffect(() => {
    if (!open) {
      reset();
    }
  }, [open, reset]);

  const allSelected =
    bookingPassengerIds?.length > 0 &&
    bookingPassengerIds?.length ===
      bookingData?.bookingPassengerDetails?.length;

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="reissue-modal"
      centered
      backdrop="static"
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>
          {!bookingData?.bookingId ? 'No Request Found' : 'Request for Reissue'}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="mx-2 p-4 passenger-info-edit">
        {dataLoading ? (
          <CustomLoading />
        ) : !bookingData?.bookingId ? (
          <div className="alert alert-warning" role="alert">
            No Data Found!
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="table-responsive">
              <table className="table table-information table-borderless table-fixed">
                <tbody>
                  <tr>
                    <td>
                      <span className="fw-bold">Booking Code: </span>
                      {bookingData.bookingCode || 'N/A'}
                    </td>
                    <td>
                      <span className="fw-bold">PNR: </span>
                      {bookingData.pnr || 'N/A'}
                    </td>
                  </tr>
                </tbody>
              </table>

              <h4>Passengers</h4>
              <table className="table table-information table-borderless table-fixed">
                <thead className="title fw-bold">
                  <tr>
                    <th className="d-flex align-items-center gap-2">
                      <div className="form-check">
                        <input
                          id="select-all"
                          type="checkbox"
                          checked={allSelected}
                          onChange={handleGlobalCheckboxChange}
                          className="form-check-input"
                        />
                      </div>
                      <label htmlFor="select-all" className="m-0">
                        Select
                      </label>
                    </th>
                    <th>Passenger Name</th>
                    <th>Type</th>
                    <th>Ticket Number</th>
                  </tr>
                </thead>
                <tbody>
                  {bookingData?.bookingPassengerDetails?.map((pax) => (
                    <tr key={pax.bookingPassengerId}>
                      <td>
                        <Controller
                          name="bookingPassengerIds"
                          control={control}
                          render={({ field }) => (
                            <input
                              type="checkbox"
                              className="form-check-input"
                              checked={
                                field.value?.includes(pax.bookingPassengerId) ??
                                false
                              }
                              onChange={(e) => {
                                const current = field.value || [];
                                if (e.target.checked) {
                                  field.onChange([
                                    ...current,
                                    pax.bookingPassengerId
                                  ]);
                                } else {
                                  field.onChange(
                                    current.filter(
                                      (id) => id !== pax.bookingPassengerId
                                    )
                                  );
                                }
                              }}
                            />
                          )}
                        />
                      </td>
                      <td>{pax.passengerName}</td>
                      <td>{pax.passengerType}</td>
                      <td>{pax.ticketNumber}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <br />
              <h4>Segments</h4>
              <table className="table table-information table-borderless table-fixed">
                <thead className="title fw-bold">
                  <tr>
                    <th>From</th>
                    <th>To</th>
                    <th>Actual Flight Date</th>
                    <th>Expected Flight Date</th>
                  </tr>
                </thead>
                <tbody>
                  {bookingData?.bookingDirectionDetails?.map((s, i) => (
                    <tr key={i}>
                      <td>{s.currentOriginAirportCode}</td>
                      <td>{s.currentDestinationAirportCode}</td>
                      <td>{prettyDateTime(s.currentFlightDate, true)}</td>
                      <td>
                        <DatePickerController
                          control={control}
                          name={`bookingRequestDirections.${i}.expectedFlightDate`}
                          min={new Date()}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <br />
              <h4>Cabin Class</h4>
              <div className="d-flex gap-3 flex-wrap">
                {filteredCabinClasses.map((cabin) => (
                  <div className="form-check" key={cabin.id}>
                    <input
                      className="form-check-input"
                      type="radio"
                      id={`cabin-${cabin.id}`}
                      value={cabin.id}
                      {...register('expectedCabinClassId')}
                    />
                    <label
                      className="form-check-label"
                      htmlFor={`cabin-${cabin.id}`}>
                      {cabin.name}
                    </label>
                  </div>
                ))}
              </div>
              {errors.expectedCabinClassId && (
                <div className="text-danger mt-1">
                  {errors.expectedCabinClassId.message}
                </div>
              )}

              <div className="pt-4">
                <div className="d-flex gap-3 align-items-start">
                  <h5 className="mt-1">Remarks for Reissue:</h5>
                  <textarea
                    rows={2}
                    className="form-control table-input flex-grow-1"
                    {...register('remarks')}
                  />
                </div>
                {errors.remarks && (
                  <div className="text-danger mt-1 ms-5 ps-3">
                    {errors.remarks.message}
                  </div>
                )}
              </div>
            </div>

            <div className="my-4 d-flex justify-content-end gap-2">
              <button
                className="btn btn-primary"
                type="submit"
                disabled={createLoading}>
                {createLoading ? 'Saving...' : 'Save'}
              </button>
              <button
                className="btn btn-danger"
                type="button"
                onClick={() => setFormValues(bookingData)}>
                Reset
              </button>
            </div>
          </form>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default ReissueRequestedModal;
