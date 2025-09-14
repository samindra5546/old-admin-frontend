import { useQuery } from '@tanstack/react-query';
import DatePickerController from '../../../../../../common/components/FormComponents/DatePickerController';
import FormInputLabel from '../../../../../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../../../common/components/FormComponents/ReactSelectInputController';
import TextInputController from '../../../../../../common/components/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';

const BookingDetailsForm = ({
  control = {},
  ticketInfo = '',
  isReissue = false
}) => {
  const { data: { data: tripTypeOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForTripTypes'
  ]);

  const { data: { data: invoiceDropdown = [] } = {} } = useQuery(
    [
      `/api/AllTicket/GetDropdownForInvoice?BookingId=${ticketInfo?.bookingId}&NextActionId=2`
    ],
    {
      enabled: isReissue && !ticketInfo?.isDraftData
    }
  );

  const formInputs = [
    {
      name: 'bookingCode',
      props: {
        readOnly: true
      }
    },
    {
      name: 'ticketStatus',
      props: {
        readOnly: true
      }
    },
    {
      name: 'ticketIssueDate',
      label: isReissue ? 'Ticket Reissue Date' : 'Ticket Issue Date',
      controller: DatePickerController,
      props: {
        max: new Date()
      }
    },
    {
      name: 'supplierPNR'
    },
    {
      name: 'airlinePNR'
    },
    {
      name: 'tripTypeId',
      label: 'Journey Type',
      controller: ReactSelectInputController,
      props: {
        options: tripTypeOptions
      }
    },
    {
      name: 'invoiceIds',
      controller: ReactSelectInputController,
      hideField: !(isReissue && !ticketInfo?.isDraftData),
      props: {
        options: invoiceDropdown,
        isMulti: true
      }
    }
  ];

  return (
    <div>
      <div className="row">
        {formInputs
          ?.filter((field) => !field.hideField)
          ?.map(
            ({
              name,
              label,
              controller: InputController = TextInputController,
              props = {}
            }) => (
              <div className="col-xl-6 form-group mb-2 row " key={name}>
                <div className="col-lg-4">
                  <FormInputLabel
                    label={label || convertToTitleCase(name)}
                    inputName={name}
                    required
                  />
                </div>
                <div className="col-lg-6">
                  <InputController control={control} name={name} {...props} />
                </div>
              </div>
            )
          )}
      </div>
    </div>
  );
};

export default BookingDetailsForm;
