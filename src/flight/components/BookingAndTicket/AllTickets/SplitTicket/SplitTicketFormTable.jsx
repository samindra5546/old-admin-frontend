import React from 'react';
import { Controller, useFieldArray, useWatch } from 'react-hook-form';
import PhoneNumberInputController from '../../../../../common/components/FormComponents/PhoneNumberInputController';
import TextInputController from '../../../../../common/components/FormComponents/TextInputController';
import SimpleTableBuilder from '../../../Common/TableComponents/SimpleTableBuilder';

const VALID_LEAD_PAX_TYPES = ['ADT', 'CHD', 'CNN'];

const SplitTicketFormTable = ({
  control,
  setValue,
  ticketIndex,
  totalTickets
}) => {
  const splitTicket = useWatch({
    name: 'splitTicket',
    control,
    defaultValue: []
  });

  const { fields: passengersInfo, replace: passengersReplace } = useFieldArray({
    control,
    name: `splitTicket[${ticketIndex}].passengersInfoSplitETicket`,
    keyName: 'fieldId'
  });

  const shiftPassengerToOtherTable = (targetIndex, targetTableIndex) => {
    const sourceTable = passengersInfo.slice();
    const movedItem = sourceTable.splice(targetIndex, 1)[0];
    if (!movedItem) return;

    const targetTable = [
      ...(splitTicket[targetTableIndex]?.passengersInfoSplitETicket ?? [])
    ];

    const leadPaxExists = targetTable.some((pax) => pax.isLeadPax === true);
    const isValidType = VALID_LEAD_PAX_TYPES.includes(movedItem.type);

    movedItem.isLeadPax = Boolean(!leadPaxExists && isValidType);
    targetTable.push(movedItem);

    setValue(
      `splitTicket[${targetTableIndex}].passengersInfoSplitETicket`,
      targetTable
    );

    setValue(
      `splitTicket[${ticketIndex}].passengersInfoSplitETicket`,
      sourceTable
    );
  };

  const switchLeadPax = (index) => {
    passengersReplace(
      passengersInfo.map((passenger, psgIndex) => ({
        ...passenger,
        isLeadPax: psgIndex === index
      }))
    );
  };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => index + 1
    },
    {
      field: 'eTicketNumber',
      headerName: 'e-Ticket Number'
    },
    {
      field: 'passengerName',
      headerName: 'Name'
    },
    {
      field: 'type'
    },
    {
      field: 'passportNumber'
    },
    // {
    //   field: "passportExpiry",
    // },
    {
      field: 'isLeadPax',
      headerName: 'Lead Pax',
      headerClasses: 'w-5',
      bodyClasses: 'text-center form-field',
      renderCell: ({ value, row, index }) => {
        return (
          <Controller
            name={`splitTicket[${ticketIndex}].passengersInfoSplitETicket[${index}].isLeadPax`}
            key={`splitTicket[${ticketIndex}].passengersInfoSplitETicket[${index}].isLeadPax-${row?.fieldId}`}
            control={control}
            defaultValue={value}
            render={({ field: { value } }) => {
              return (
                <input
                  className="form-check-input"
                  type="radio"
                  role="button"
                  disabled={
                    row?.type !== 'ADT' &&
                    row?.type !== 'CHD' &&
                    row?.type !== 'CNN'
                  }
                  checked={value}
                  onChange={() => switchLeadPax(index)}
                />
              );
            }}
          />
        );
      }
    },
    {
      field: 'email',
      bodyClasses: 'form-field',
      renderCell: ({ value, row, index }) => {
        return (
          <TextInputController
            control={control}
            defaultValue={value}
            name={`splitTicket[${ticketIndex}].passengersInfoSplitETicket[${index}].email]`}
            key={`splitTicket[${ticketIndex}].passengersInfoSplitETicket[${index}].email]-${row?.fieldId}`}
            placeholder="Enter Email"
            hideErrorMessage
          />
        );
      }
    },
    {
      bodyClasses: 'form-field',
      field: 'phone',
      renderCell: ({ value, row, index }) => {
        return (
          <PhoneNumberInputController
            control={control}
            defaultValue={value}
            name={`splitTicket[${ticketIndex}].passengersInfoSplitETicket[${index}].phone]`}
            key={`splitTicket[${ticketIndex}].passengersInfoSplitETicket[${index}].phone]-${row?.fieldId}`}
            countryCodeKey="phoneCountryCode"
            hideErrorMessage
          />
        );
      }
    },
    {
      field: 'actions',
      bodyClasses: 'text-center',
      renderCell: ({ index, row }) => {
        return (
          <div
            key={`splitTicket-${ticketIndex}.passengersInfoSplitETicket-${index}.action-${row?.fieldId}`}
            style={
              totalTickets > 2
                ? {
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '12px',
                  }
                : {}
            }>
            {totalTickets > 1 ? (
              new Array(totalTickets).fill(null).map((_, targetTableIndex) => {
                return (
                  targetTableIndex !== ticketIndex && (
                    <button
                      key={targetTableIndex + 1}
                      className="bg-white c-pointer text-decoration-underline text-center"
                      onClick={() =>
                        shiftPassengerToOtherTable(index, targetTableIndex)
                      }>
                      <h6 className="m-0 p-0">
                        Move To{' '}
                        {targetTableIndex === 0
                          ? 'Original Ticket'
                          : `Ticket ${targetTableIndex}`}
                      </h6>
                    </button>
                  )
                );
              })
            ) : (
              <h6>N/A</h6>
            )}
          </div>
        );
      }
    }
  ];

  return (
    <SimpleTableBuilder
      columns={columns}
      data={passengersInfo}
      responsive={false}
    />
  );
};

export default SplitTicketFormTable;

