import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import CreatableSelect from 'react-select/creatable';
import * as yup from 'yup';
import { handleOnErrorValidationMessage } from '../../../../flight/helpers/validationMessageHandler';
import useAdminPanelCreate from '../../../hooks/useAdminPanelCreate';

const RedisCacheClear = () => {
  const { data: { data: allRedisData = [] } = {}, refetch: dataRefetch } =
    useQuery([`/api/GeneralConfiguration/GetRedisKeyList`], {
      cacheTime: 0,
      onError: (error) => handleOnErrorValidationMessage(error)
    });

  // update mutation
  const { mutate: redisUpdateMutate, isLoading: redisLoading } =
    useAdminPanelCreate({
      endpoint: '/api/GeneralConfiguration/RemoveRedisKey',
      onSuccess: () => {
        dataRefetch();
      },
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    });

  // schema
  const redis_schema = yup
    .object()
    .shape({
      key: yup
        .string()
        .transform((obj) => obj?.value)
        .required('Please select or type a Key')
    })
    .required();

  // submit form
  const onSubmit = (data) => {
    redisUpdateMutate(data);
  };

  // markup submit form
  const { control, handleSubmit, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(redis_schema)
  });

  return (
    <div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Redis Cache Clear</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <Controller
                    control={control}
                    name="key"
                    defaultValue={[]}
                    render={({ field, fieldState: { error } }) => {
                      return (
                        <div className="row">
                          <div className="form-group mb-3 row col-lg-8">
                            <label
                              className="col-lg-3 col-form-label"
                              htmlFor="val-receiverId">
                              Redis Key{' '}
                              <span className="text-danger">&nbsp;*</span>
                            </label>
                            <div className="col-lg-9">
                              <CreatableSelect
                                inputId="val-countryId"
                                classNamePrefix="select"
                                placeholder="Select a key"
                                menuPlacement="top"
                                noOptionsMessage={() => 'Type to create new'}
                                options={allRedisData.map((e) => ({
                                  value: e,
                                  label: e
                                }))}
                                {...field}
                              />

                              {!!error && (
                                <p className="text-danger m-0">
                                  {error?.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="col-lg-4">
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={redisLoading}>
                              Clear
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger ms-2"
                              onClick={() => reset()}>
                              Reset
                            </button>
                          </div>
                        </div>
                      );
                    }}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RedisCacheClear;
