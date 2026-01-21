import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment } from 'react';
import { Modal } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import CheckBoxInputController from '../../../../../../common/components/FormComponents/CheckBoxInputController';
import { handleOnErrorValidationMessage } from '../../../../../helpers/validationMessageHandler';
import useFlightCreate from '../../../../../hooks/useFlightCreate';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';
import { notifyError } from '../../../../SharedLayouts/Toaster';

const RefundRequestedModal = ({
  open = false,
  handleClose = console.log,
  bookingId = '',
  setIsRefundModal
}) => {
  const navigate = useNavigate();

  const schema = yup
    .object()
    .shape({
      remarks: yup
        .string()
        .trim()
        .optional()
        .max(500, 'Remarks cannot exceed 500 characters.')
    })
    .required();

  const {
    control,
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      isVoidRequest: false
    }
  });

  const bookingPassengerIds = watch('bookingPassengerIds');
  const isVoidRequest = watch('isVoidRequest');

  const onSubmit = (data) => {
    if (!bookingPassengerIds || bookingPassengerIds.length <= 0) {
      return notifyError('Please select at least one passenger.');
    }

    createMutation({
      ...data,
      bookingId: bookingId
    });
  };

  const { data: { data: data = [] } = {}, isLoading: dataLoading } = useQuery(
    [`/api/BookingRequestHistory/GetBookingDataForNewRequest/${bookingId}`],
    {
      enabled: !!bookingId,
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { mutate: createMutation, isLoading: createLoading } = useFlightCreate({
    endpoint: '/api/BookingRequestHistory/AddBookingRequestForRefund',
    onSuccess: () => {
      reset();
      setIsRefundModal(false);
      navigate('/all-tickets');
    }
  });
  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="reprice-eticker-preview-modal"
      centered
      backdrop="static"
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title id="edit-eticker-preview-modal">
          {!data?.bookingId ? 'No Request Found' : 'Request for Refund'}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="mx-2 p-4 passenger-info-edit">
        {dataLoading ? (
          <CustomLoading />
        ) : !data?.bookingId ? (
          <div className="alert alert-warning text-center" role="alert">
            No Data Found!
          </div>
        ) : (
          <Fragment>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="table-responsive">
                <h4>Passegers</h4>
                <table className="table table-information table-borderless">
                  <tbody className="title fw-bold text-center">
                    <tr>
                      <td>Refund For</td>
                      <td>Passenger Name</td>
                      <td>Type</td>
                      <td>Ticket Number</td>
                    </tr>
                  </tbody>
                  <tbody className="text-center">
                    {data?.bookingPassengerDetails?.map((pax, index) => (
                      <tr key={index + 1}>
                        <td>
                          <Controller
                            name={`bookingPassengerIds`}
                            control={control}
                            render={({ field }) => (
                              <input
                                type="checkbox"
                                className="form-check-input"
                                checked={field.value?.includes(
                                  pax?.bookingPassengerId
                                )}
                                onChange={(e) => {
                                  const current = field.value || [];
                                  if (e.target.checked) {
                                    field.onChange([
                                      ...current,
                                      pax?.bookingPassengerId
                                    ]);
                                  } else {
                                    field.onChange(
                                      current.filter(
                                        (id) => id !== pax?.bookingPassengerId
                                      )
                                    );
                                  }
                                }}
                              />
                            )}
                          />
                        </td>
                        <td>{pax?.passengerName}</td>
                        <td>{pax?.passengerType}</td>
                        <td>{pax?.ticketNumber}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="d-flex align-items-start gap-3 pt-3">
                  <h5>Void Request: &nbsp;</h5>
                  <div>
                    <CheckBoxInputController
                      control={control}
                      name="isVoidRequest"
                      activeText={isVoidRequest ? 'Yes' : 'No'}
                    />
                  </div>
                </div>
                <div>
                  <div className="d-flex gap-3 pt-3 justify-content-between">
                    <h5>Refund Remarks: </h5>
                    <textarea
                      rows={2}
                      type="text"
                      className="form-control table-input"
                      {...register('remarks')}
                      // style={{ width: '85%' }}
                    />
                  </div>
                  {errors?.remarks && (
                    <div className="d-flex gap-3">
                      <h5 className="invisible">Refund Remarks: </h5>
                      <div className="text-danger mt-1">
                        {errors?.remarks?.message}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="my-4 d-flex justify-content-end">
                <button
                  className="btn btn-primary me-2"
                  type="submit"
                  disabled={createLoading}>
                  {createLoading ? 'Saving...' : 'Save'}
                </button>

                <button
                  className="btn btn-danger"
                  type="button"
                  onClick={() => reset()}>
                  Reset
                </button>
              </div>
            </form>
          </Fragment>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default RefundRequestedModal;
