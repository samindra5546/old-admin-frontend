import { Fragment } from 'react';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';

const SupplierAncillaryFields = ({ control = {}, formInputs =[] }) => {
  return (
    <Fragment>
      <hr />
      <SimpleFormBuilder control={control} formInputs={formInputs} />
    </Fragment>
  );
};

export default SupplierAncillaryFields;
