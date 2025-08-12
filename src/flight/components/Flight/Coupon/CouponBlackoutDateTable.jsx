import React from 'react';
import { Table } from 'react-bootstrap';
import { useFieldArray } from 'react-hook-form';
import CouponBlackoutDateTableRows from './CouponBlackoutDateTableRows';

const CouponBlackoutDateTable = ({ control, watch, errors, setValue }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'couponDynamicConfigurationBlackOuts',
    keyName: 'fieldId'
  });

  const formFields = watch('couponDynamicConfigurationBlackOuts', fields);

  return (
    <Table className="form-table">
      <thead>
        <tr>
          <th className="w-50">From</th>
          <th className="w-50">To</th>
          <th className="w-25">
            <div>
              <button
                type="button"
                className="btn btn-success"
                onClick={() =>
                  append({
                    blackOutFrom: '',
                    blackOutTo: ''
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
          <CouponBlackoutDateTableRows
            key={index + 1}
            item={item}
            index={index}
            control={control}
            remove={remove}
            disableDelete={arr?.length <= 1}
            errors={errors}
            setValue={setValue}
          />
        ))}
      </tbody>
    </Table>
  );
};

export default CouponBlackoutDateTable;
