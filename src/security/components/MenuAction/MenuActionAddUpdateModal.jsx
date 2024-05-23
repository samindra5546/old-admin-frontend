import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import FormInputLabel from '../../../common/components/FormComponents/FormInputLabel';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import TextInputController from '../../../common/components/FormComponents/TextInputController';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import useSecurityCreate from '../../hooks/useSecurityCreate';
import useSecurityUpdate from '../../hooks/useSecurityUpdate';

const MenuActionAddUpdateModal = ({
  show,
  handleClose,
  refetch,
  menuId,
  menuActionId
}) => {
  const isUpdating = menuActionId > 0;
  const { control, handleSubmit, setValue, reset } = useForm();

  const formInputs = [
    {
      name: 'name',
      required: true
    },
    {
      name: 'apiPath',
      required: true
    }
  ];

  const setFormValues = (data) => {
    reset();

    formInputs.forEach(({ name }) => {
      setValue(name, data[name]);
    });
  };

  const {
    data: { data: menuActionForUpdate = {} } = {},
    isLoading: isLoadingMenuAction
  } = useQuery([`/api/MenuAction/Get/${menuActionId}`], {
    enabled: !!menuActionId,
    onSuccess: ({ data }) => {
      setFormValues(data);
    }
  });

  const { mutate: menuActionAdd, isLoading: menuActionAddLoading } =
    useSecurityCreate({
      endpoint: '/api/MenuAction/Add',
      onSuccess: () => {
        refetch();
        handleClose();
      }
    });

  const { mutate: menuActionUpdate, isLoading: menuActionUpdateLoading } =
    useSecurityUpdate({
      endpoint: '/api/MenuAction/Update',
      onSuccess: () => {
        refetch();
        handleClose();
      }
    });

  const handleFormReset = () => {
    isUpdating ? reset(menuActionForUpdate) : reset();
  };

  const handleFormSubmit = (data) => {
    data['menuId'] = menuId;

    if (isUpdating) {
      data['id'] = menuActionForUpdate?.id;
      menuActionUpdate(data);
    } else {
      menuActionAdd(data);
    }
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>Menu Action {isUpdating ? 'Update' : 'Add'}</Modal.Title>
      </Modal.Header>
      <Modal.Body className="py-3">
        {isUpdating && isLoadingMenuAction ? (
          <CustomLoading />
        ) : (
          <div className="form-validation">
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <div
                className={`form-group row row-cols-1 row-cols-md-1 row-cols-lg-2 `}>
                {formInputs?.map(
                  ({
                    name = '',
                    label = '',
                    required = false,
                    controller: InputController = TextInputController,
                    inputProps = {}
                  }) => {
                    return (
                      <div className="col form-group mb-3 row" key={name}>
                        <div className="col-xl-4">
                          <FormInputLabel
                            label={label || convertToTitleCase(name)}
                            inputName={name}
                            required={required}
                          />
                        </div>
                        <div className="col-xl-8">
                          <InputController
                            control={control}
                            name={name}
                            {...inputProps}
                          />
                        </div>
                      </div>
                    );
                  }
                )}
              </div>

              <SimpleFormActions
                onFormReset={handleFormReset}
                onUpdateReset={handleFormReset}
                isUpdating={isUpdating}
                isLoading={menuActionAddLoading || menuActionUpdateLoading}
              />
            </form>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default MenuActionAddUpdateModal;
