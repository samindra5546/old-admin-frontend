import React from 'react';
import { useFieldArray } from 'react-hook-form';
import CheckBoxInputController from '../../../common/components/FormComponents/CheckBoxInputController';

const MenuActionPermissionForm = ({ control = {}, index }) => {
  const { fields } = useFieldArray({
    control,
    name: `permissionList.${index}.menuActionPermissions`,
    keyName: 'fieldId'
  });

  return (
    <div className="row">
      {fields.map((menuAction, innerIndex) => {
        return (
          <div key={menuAction?.id} className="col-xl-3">
            <CheckBoxInputController
              control={control}
              name={`permissionList.${index}.menuActionPermissions.${innerIndex}.hasPermission`}
              activeText={menuAction?.apiPath}
              defaultValue={menuAction?.hasPermission}
            />
          </div>
        );
      })}
    </div>
  );
};

export default MenuActionPermissionForm;
