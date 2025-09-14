import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import PasswordHideShow from '../../../flight/components/Common/PasswordHideShow';
import mutationToaster from '../../../flight/helpers/mutationToaster';
import { removeFirebaseServiceWorker } from '../../../utilities/firebaseFcm';
import {
  clearLocalStorage,
  getAccessToken,
  getRefreshToken
} from '../../../utilities/localStorage';
import encryptedSecurityAPI from '../../helpers/encryptedSecurityAPI';

const ChangePassword = () => {
  const [oldPasswordView, setOldPasswordView] = useState(false);
  const [newPasswordView, setNewPasswordView] = useState(false);
  const [confirmPasswordView, setConfirmPasswordView] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // change password form schema
  const passwordChangeSchema = yup
    .object()
    .shape({
      oldPassword: yup.string().trim().required('Old password is required'),
      newPassword: yup
        .string()
        .required('Please enter your password.')
        .matches(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*[\]{}()?"\\,><':;|_~`=+-])[a-zA-Z\d!@#$%^&*[\]{}()?"\\,><':;|_~`=+-]{8,99}$/,
          'Must contain at least 8 Characters, 1 Uppercase, 1 Lowercase, 1 Special Character, and 1 Number'
        ),
      confirmPassword: yup
        .string()
        .required('Please retype your password.')
        .oneOf([yup.ref('newPassword')], 'Your passwords do not match.')
    })
    .required();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(passwordChangeSchema)
  });

  const { mutate: logoutMutation } = useMutation(
    ({ refreshToken, accessToken }) =>
      encryptedSecurityAPI.post(
        `/api/Login/UserLogout`,
        { refreshToken },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      )
  );

  const logoutHandler = () => {
    logoutMutation({
      refreshToken: getRefreshToken(),
      accessToken: getAccessToken()
    });

    clearLocalStorage();
    removeFirebaseServiceWorker();
    queryClient.resetQueries();
    navigate('/login', { state: null });
  };

  const { mutate: changePasswordMutation, isLoading: isPasswordLoading } =
    useMutation(
      (payload) =>
        mutationToaster(
          encryptedSecurityAPI.post('/api/Login/ChangeUserOwnPassword', payload)
        ),
      {
        onSuccess: () => {
          reset();
          logoutHandler();
        }
      }
    );

  const handleFormSubmit = ({ oldPassword = '', newPassword = '' }) => {
    changePasswordMutation({
      oldPassword,
      newPassword
    });
  };

  const oldPasswordValue = watch('oldPassword');
  const newPasswordValue = watch('newPassword');
  const confirmPasswordValue = watch('confirmPassword');
  return (
    <div>
      <div className="card">
        <div className="card-body">
          <div className="form-validation">
            <form
              className="form-valide"
              onSubmit={handleSubmit(handleFormSubmit)}>
              <div className="row">
                <div className="col-xl-6">
                  {/* old password  */}
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="val-oldPassword">
                      Old Password <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <div className="d-flex align-items-center gap-2 position-relative">
                        <input
                          type={!oldPasswordView ? 'password' : 'text'}
                          className="form-control"
                          id="val-oldPassword"
                          name="val-oldPassword"
                          placeholder="Enter Old Password"
                          {...register('oldPassword')}
                        />

                        <PasswordHideShow
                          value={oldPasswordValue}
                          state={oldPasswordView}
                          setState={setOldPasswordView}
                        />
                      </div>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.oldPassword?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* New Password  */}
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="val-newPassword">
                      New Password <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <div className="d-flex align-items-center gap-2 position-relative">
                        <input
                          type={!newPasswordView ? 'password' : 'text'}
                          className="form-control"
                          id="val-newPassword"
                          name="val-newPassword"
                          placeholder="Enter New Password"
                          {...register('newPassword')}
                        />

                        <PasswordHideShow
                          value={newPasswordValue}
                          state={newPasswordView}
                          setState={setNewPasswordView}
                        />
                      </div>

                      {errors && (
                        <p className="text-danger m-0">
                          {errors.newPassword?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Confirm Password  */}
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="val-confirmPassword">
                      Confirm Password{' '}
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <div className="d-flex align-items-center gap-2 position-relative">
                        <input
                          type={!confirmPasswordView ? 'password' : 'text'}
                          className="form-control"
                          id="val-confirmPassword"
                          name="val-confirmPassword"
                          placeholder="Enter Confirm Password"
                          {...register('confirmPassword')}
                        />

                        <PasswordHideShow
                          value={confirmPasswordValue}
                          state={confirmPasswordView}
                          setState={setConfirmPasswordView}
                        />
                      </div>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.confirmPassword?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* form submit actions */}
                  <div className="form-group mb-3 row gap-2">
                    <div className="col-lg-8 ms-auto d-flex gap-1">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={
                          isPasswordLoading || Object.keys(errors).length > 0
                        }>
                        {isPasswordLoading ? 'Please wait' : 'Change Password'}
                      </button>
                      <button
                        type="button"
                        onClick={() => reset()}
                        className="btn btn-danger">
                        Clear
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;

