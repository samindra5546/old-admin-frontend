import { useEffect } from 'react';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';

const AirlineRbdDetailsTableRows = ({
  index,
  item,
  disableDelete = true,
  control,
  remove,
  errors,
  setValue
}) => {
  useEffect(() => {
    setValue(`details.${index}.rbd`, item.rbd);
    setValue(`details.${index}.displayOrder`, item.displayOrder);
  }, [item, index]);

  return (
    <tr>
      <td className="align-top">
        <TextInputController
          control={control}
          defaultValue={''}
          name={`details.${index}.rbd`}
        />
        {errors.details?.[index]?.message && (
          <p className="text-danger">{errors.details[index].message}</p>
        )}
      </td>

      <td className="align-top">
        <TextInputController
          control={control}
          defaultValue={''}
          name={`details.${index}.displayOrder`}
          type="number"
        />
      </td>

      <td className="text-center align-top">
        <button
          type="button"
          className="btn btn-danger"
          disabled={disableDelete}
          onClick={() => remove(index)}>
          <i className="fa fa-trash"></i>
        </button>
      </td>
    </tr>
  );
};

export default AirlineRbdDetailsTableRows;
