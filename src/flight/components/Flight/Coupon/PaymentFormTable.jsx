import { Fragment } from 'react';
import { Table } from 'react-bootstrap';
import { useFieldArray } from 'react-hook-form';
import PaymentFormTableRows from './PaymentFormTableRows';

const GENERIC = 1;

const PaymentFormTable = ({
  control,
  watch,
  paymentMethodTypeData = [],
  paymentMethodBankBinInfo = [],
  setValue,
  couponType
}) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'couponPaymentMethods',
    keyName: 'fieldId'
  });

  const formFields = watch('couponPaymentMethods', fields);

  return (
    <Fragment>
      {formFields?.length > 0 ? (
        <Table className="form-table">
          <thead>
            <tr>
              <th className="w-50">
                Payment method {couponType === GENERIC && <span className="text-danger ms-1">*</span>}
              </th>
              <th className="w-50">Bank Bin&apos;s</th>
              <th className="w-25">
                <div>
                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={() =>
                      append({
                        paymentMethodId: '',
                        couponBankBinInfos: []
                      })
                    }>
                    + Add
                  </button>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {formFields?.map((item, index, arr) => (
              <PaymentFormTableRows
                key={index + 1}
                item={item}
                index={index}
                control={control}
                remove={remove}
                disableDelete={arr?.length <= 1}
                paymentMethodTypeData={paymentMethodTypeData}
                paymentMethodBankBinInfo={paymentMethodBankBinInfo}
                setValue={setValue}
                couponType={couponType}
              />
            ))}
          </tbody>
        </Table>
      ) : (
        <div className="text-center p-2">
          No payment method available for this coupon.
        </div>
      )}
    </Fragment>
  );
};

export default PaymentFormTable;
