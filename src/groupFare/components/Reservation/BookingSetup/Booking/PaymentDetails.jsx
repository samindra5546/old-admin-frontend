import React from 'react';
import { useWatch } from 'react-hook-form';
import FormInputLabel from '../../../../../common/components/FormComponents/FormInputLabel';
import TextInputController from '../../../../../common/components/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../../../utilities/helperUtils';

const PaymentDetails = ({ control }) => {
  const bookingInfo = useWatch({ control });

  const totalSupplierCost = !isNaN(bookingInfo?.totalSupplierCost)
    ? BigInt(bookingInfo?.totalSupplierCost)
    : 0;
  const totalSellingPrice = !isNaN(bookingInfo?.totalSellingPrice)
    ? BigInt(bookingInfo?.totalSellingPrice)
    : 0;
  const totalDiscount = !isNaN(bookingInfo?.totalDiscount)
    ? BigInt(bookingInfo?.totalDiscount)
    : 0;
  const totalPaidAmount = !isNaN(bookingInfo?.totalPaidAmount)
    ? BigInt(bookingInfo?.totalPaidAmount)
    : 0;

  const formInputs = [
    {
      name: 'totalSupplierCost',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'totalSellingPrice',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'totalDiscount',
      required: true,
      inputProps: {
        type: 'number'
      }
    }
  ];

  const calculatedAmount = [
    {
      name: 'netInvoiceAmount',
      value: totalSellingPrice - totalDiscount
    },
    {
      name: 'totalPaidAmount',
      value: totalPaidAmount
    },
    {
      name: 'totalDueAmount',
      value: totalSellingPrice - totalDiscount - totalPaidAmount
    },
    {
      name: 'grossMargin',
      value: totalSellingPrice - totalSupplierCost - totalDiscount
    }
  ];

  return (
    <div>
      <h4>Payment Details</h4>
      <div className="border-bottom">
        {formInputs.map(
          ({
            name = '',
            label = '',
            required = false,
            controller: InputController = TextInputController,
            inputProps = {}
          }) => (
            <div className="form-group mb-3 row justify-content-end" key={name}>
              <div className="col-lg-3">
                <FormInputLabel
                  label={label || convertToTitleCase(name)}
                  inputName={name}
                  required={required}
                />
              </div>
              <div className="col-lg-3">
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

      <div>
        {calculatedAmount.map(({ name, value }) => {
          return (
            <div key={name} className="form-group my-2 row justify-content-end">
              <div className="col-lg-3">
                <FormInputLabel
                  label={convertToTitleCase(name)}
                  inputName={name}
                />
              </div>
              <div className="col-lg-3">
                <input
                  className="form-control"
                  id={`input-${name}`}
                  value={value?.toString() ?? ''}
                  onChange={() => {}}
                  readOnly
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PaymentDetails;
