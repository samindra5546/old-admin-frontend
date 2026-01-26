import { Table } from 'react-bootstrap';
import { useFieldArray } from 'react-hook-form';
import AirlineRbdDetailsTableRows from './AirlineRbdDetailsTableRows';

const AirlineRbdDetailsTable = ({ control, watch, errors, setValue }) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'details',
    keyName: 'fieldId'
  });

  const formFields = watch('details', fields);

  return (
    <Table className="form-table">
      <thead>
        <tr>
          <th className="w-50">RBD</th>
          <th className="w-50">Display Order</th>
          <th className="w-25">
            <div>
              <button
                type="button"
                className="btn btn-success"
                onClick={() =>
                  append({
                    rbd: '',
                    displayOrder: ''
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
          <AirlineRbdDetailsTableRows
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

export default AirlineRbdDetailsTable;
