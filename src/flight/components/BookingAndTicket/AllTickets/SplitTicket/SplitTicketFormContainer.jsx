import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useFormState, useWatch } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import ReactSelectInputController from '../../../../../common/components/FormComponents/ReactSelectInputController';
import SelectInputController from '../../../../../common/components/FormComponents/SelectInputController';
import TextInputController from '../../../../../common/components/FormComponents/TextInputController';
import { handleOnErrorValidationMessage } from '../../../../helpers/validationMessageHandler';
import SplitTicketFormTable from './SplitTicketFormTable';

const SplitTicketFormContainer = ({
  ticketIndex,
  control,
  totalTickets,
  setValue
}) => {
  const { bookingId } = useParams();
  const { errors } = useFormState({
    control
  });

  const nextAction = useWatch({
    name: `splitTicket.${ticketIndex}.nextAction`,
    control,
    exact: true,
    defaultValue: ''
  });
  const invoiceIdRequired =
    !!nextAction && (`${nextAction}` === '2' || `${nextAction}` === '3');

  const ticketPassengersErrors =
    errors?.splitTicket?.[ticketIndex]?.passengersInfoSplitETicket ?? {};

  const ticketError = errors?.splitTicket?.[ticketIndex]?.root ?? {};

  const { data: { data: invoiceDropdown = [] } = {} } = useQuery(
    [
      `/api/AllTicket/GetDropdownForInvoice?BookingId=${bookingId}&NextActionId=${nextAction}`
    ],
    {
      enabled: !!invoiceIdRequired,
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const nextActionDropDown = [
    { id: 1, name: 'No Action', hidden: ticketIndex !== 0 },
    { id: 2, name: 'Re-Issue' },
    { id: 3, name: 'Refund' }
  ];

  useEffect(() => {
    if (nextAction === '1') {
      setValue(`splitTicket.${ticketIndex}.invoiceIds`, []);
    }
  }, [nextAction, setValue, ticketIndex]);

  return (
    <div className="card">
      <div className="card-header d-block">
        <h5 className="card-title mb-2">
          {ticketIndex === 0 ? 'Original Ticket' : `New Ticket ${ticketIndex}`}
        </h5>
        <div className="row">
          <div className="col-lg-3 form-group">
            <label className="col-form-label" htmlFor="input-name">
              Supplier PNR:<span className="text-danger ps-1">*</span>
            </label>
            <TextInputController
              name={`splitTicket.${ticketIndex}.supplierPnr`}
              control={control}
              defaultValue={''}
            />
          </div>

          <div className="col-lg-3 form-group">
            <label className="col-form-label" htmlFor="input-name">
              Airline PNR:<span className="text-danger ps-1">*</span>
            </label>
            <TextInputController
              name={`splitTicket.${ticketIndex}.airlinePnr`}
              control={control}
              defaultValue={''}
            />
          </div>

          <div className="col-lg-3 form-group">
            <label className="col-form-label" htmlFor="input-name">
              Next Action:<span className="text-danger ps-1">*</span>
            </label>
            <SelectInputController
              control={control}
              name={`splitTicket.${ticketIndex}.nextAction`}
              defaultValue={ticketIndex === 0 ? '1' : ''}
              options={nextActionDropDown}
            />
          </div>

          <div
            className={`col-lg-3 form-group ${
              !invoiceIdRequired ? 'd-none' : ''
            }`}>
            <label className="col-form-label" htmlFor="input-name">
              Invoice ID:<span className="text-danger ps-1">*</span>
            </label>
            <ReactSelectInputController
              isMulti
              control={control}
              name={`splitTicket.${ticketIndex}.invoiceIds`}
              options={invoiceDropdown}
            />
          </div>
        </div>
      </div>

      <div className="card-body">
        <SplitTicketFormTable
          control={control}
          setValue={setValue}
          ticketIndex={ticketIndex}
          totalTickets={totalTickets}
        />

        <div>
          {ticketPassengersErrors?.length &&
            ticketPassengersErrors?.map((err, idx) => {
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
          {ticketPassengersErrors?.message && (
            <span role="alert" className="d-block text-danger">
              * {ticketPassengersErrors?.message}
            </span>
          )}
          {ticketError?.message && (
            <span role="alert" className="d-block text-danger">
              * {ticketError?.message}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default SplitTicketFormContainer;
