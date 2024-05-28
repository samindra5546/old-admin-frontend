import React, { Fragment } from 'react';
import { useFieldArray } from 'react-hook-form';
import MenuActionPermissionForm from './MenuActionPermissionForm';

const MenuActionListForm = ({ control = {} }) => {
  const { fields } = useFieldArray({
    control,
    name: 'permissionList',
    keyName: 'fieldId'
  });

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Menu Action Permission</h4>
      </div>

      <div className="card-body py-4 mx-1">
        {fields?.map((menu, index) => (
          <Fragment key={menu.fieldId}>
            <div className="mb-3">
              <div className="d-flex align-items-start justify-content-between py-1 pb-2">
                <h4 className="fw-bold mx-0">{menu?.menuName}</h4>
              </div>

              <MenuActionPermissionForm control={control} index={index} />
            </div>
            {fields.length - 1 !== index && <hr className="l-bg my-4" />}
          </Fragment>
        ))}
      </div>
    </div>
  );
};

export default MenuActionListForm;
