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
          <Fragment key={menu.menuId}>
            <div className="mb-3">
              <div className="d-flex align-items-start justify-content-between py-1 pb-2">
                <h4 className="fw-bold mx-0">{menu?.menuName}</h4>
                <div className="d-flex justify-content-end align-items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-sm px-2 btn-primary py-3 h-auto">
                    Check All
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm px-2 btn-primary py-3 h-auto">
                    Un-check All
                  </button>
                </div>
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
