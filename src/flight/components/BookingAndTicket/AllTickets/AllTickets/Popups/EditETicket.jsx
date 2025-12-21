import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Modal } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import PhoneNumberInputController from '../../../../../../common/components/FormComponents/PhoneNumberInputController';
import TextInputController from '../../../../../../common/components/FormComponents/TextInputController';
import { prettyDateTime } from '../../../../../../utilities/dateFormatter';
import { validateEmail } from '../../../../../../utilities/validationUtils';
import { getPassengerType } from '../../../../../helpers/utilities';
import useFlightUpdate from '../../../../../hooks/useFlightUpdate';
import CustomTable from '../../../../Common/TableComponents/SimpleTableBuilder';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';
import { handleOnErrorValidationMessage } from '../../../../../helpers/validationMessageHandler';

const EditETicket = ({
  open = false,
  handleClose = console.log,
  refetchAllPassengers = console.log,
  bookingId
}) => {
  const quertClient = useQueryClient();

  const passengerInfoValidationScheme = yup.object().shape({
    passengerInfo: yup.array().of(
      yup.object().shape({
        bookingPassengerId: yup.string().trim().notRequired(),
        isLeadPax: yup.boolean().notRequired(),
        email: yup
          .string()
          .when('isLeadPax', (value, schema) =>
            value[0] === true
              ? validateEmail().required('Email is required for lead passenger')
              : schema.notRequired()
          ),
        phone: yup
          .string()
          .when('isLeadPax', (value, schema) =>
            value[0] === true
              ? schema.required('Phone number is required for lead passenger')
              : schema.notRequired()
          ),
        countryCode: yup
          .string()
          .when('isLeadPax', (value, schema) =>
            value[0] === true
              ? schema.required('Country code is required for lead passenger')
              : schema.notRequired()
          )
      })
    )
  });

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(passengerInfoValidationScheme)
  });

  const {
    data: { data: passengerInfo = [] } = {},
    isLoading: passengerInfoLoading
  } = useQuery([`/api/AllTicket/GetPassengerInfoETicket/${bookingId}`], {
    cacheTime: 0,
    onSuccess: ({ data }) => {
      setValue('passengerInfo', data);
    },
    onError: (error) => handleOnErrorValidationMessage(error)
  });

  const {
    mutate: updatePassengerInfoMutation,
    isLoading: updatePassengerInfoLoading
  } = useFlightUpdate({
    endpoint: '/api/AllTicket/UpdatePassengerInfoETicket',
    idempotencyKey: bookingId,
    onSuccess: () => {
      quertClient.invalidateQueries([
        `/api/AllTicket/GetETicketHistory/${bookingId}`
      ]);
      refetchAllPassengers();
      handleClose();
    }
  });

  const columns = [
    {
      field: 'bookingPassengerId',
      headerName: 'Id',
      headerClasses: 'w-5',
      renderCell: ({ index, value }) => {
        return (
          <Controller
            name={`passengerInfo.${index}.bookingPassengerId`}
            control={control}
            defaultValue={value}
            render={({ field }) => (
              <>
                {index + 1}
                <input hidden {...field} />
              </>
            )}
          />
        );
      }
    },
    {
      field: 'eTicketNumber'
    },
    {
      field: 'passengerName'
    },
    {
      field: 'type',
      renderCell: ({ index, value }) => {
        return (
          <Controller
            name={`passengerInfo.${index}.type`}
            control={control}
            defaultValue={value}
            render={({ field }) => (
              <>
                {getPassengerType(value)}
                <input hidden {...field} />
              </>
            )}
          />
        );
      }
    },
    {
      field: 'isLeadPax',
      bodyClasses: 'text-center',
      renderCell: ({ index, value }) => {
        return (
          <Controller
            name={`passengerInfo.${index}.isLeadPax`}
            control={control}
            defaultValue={value}
            render={({ field }) => (
              <>
                {value ? 'Yes' : 'No'}
                <input hidden {...field} />
              </>
            )}
          />
        );
      }
    },
    {
      field: 'ticketIssueDate',
      renderCell: ({ value }) => prettyDateTime(value)
    },
    {
      field: 'email',
      renderCell: ({ index, value }) => {
        return (
          <TextInputController
            control={control}
            defaultValue={value}
            name={`passengerInfo.${index}.email`}
            hideErrorMessage
          />
        );
      }
    },
    {
      field: 'phone',
      headerName: 'Contact Number',
      renderCell: ({ index, value }) => {
        return (
          <PhoneNumberInputController
            control={control}
            defaultValue={value}
            name={`passengerInfo.${index}.phone`}
            hideErrorMessage
          />
        );
      }
    }
  ];

  const handleFormSubmit = (data) => {
    updatePassengerInfoMutation(data?.passengerInfo);
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="edit-eticker-preview-modal"
      centered
      backdrop="static"
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title id="edit-eticker-preview-modal" className="d-flex gap-3">
          Edit E-Ticket
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="m-0 p-0 passenger-info-edit">
        {passengerInfoLoading ? (
          <CustomLoading />
        ) : (
          <form className="m-3" onSubmit={handleSubmit(handleFormSubmit)}>
            <CustomTable
              columns={columns}
              data={passengerInfo}
              responsive={false}
            />
            <div>
              {!!errors?.passengerInfo?.length &&
                errors?.passengerInfo?.map((err, idx) => {
                  return Object.values(err).map((e, i) => {
                    return (
                      <span
                        role="alert"
                        key={`${idx}-${i}`}
                        className="d-block text-danger">
                        * {e?.message}
                      </span>
                    );
                  });
                })}
            </div>
            {passengerInfo.length > 0 && (
              <div className="form-group my-3 ">
                <div className="ms-auto d-flex gap-2 px-1">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={updatePassengerInfoLoading}>
                    {updatePassengerInfoLoading ? 'Updating...' : 'Update'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      reset();
                    }}
                    className="btn btn-danger">
                    Reset
                  </button>
                </div>
              </div>
            )}
          </form>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default EditETicket;
