import { notifyError } from '../components/SharedLayouts/Toaster';

export const handleOnErrorValidationMessage = (error) => {
  const {
    data: {
      data = [],
      message = 'We have encountered an unexpected error. Please contact the help desk.'
    } = {}
  } = error?.response || {};

  if (Array.isArray(data) && data.length > 0) {
    data.forEach(notifyError);
  } else {
    notifyError(message);
  }
};
