import encryptedSecurityAPI from '../../security/helpers/encryptedSecurityAPI';
import { decryptData } from '../../utilities/encryptionUtils';
import {
  clearLocalStorage,
  getAccessToken,
  getRefreshToken,
  setAccessToken
} from '../../utilities/localStorage';
import { B_KEY } from '../context/BranchProvider';

let isRefreshingToken = false;
let requestQueue = [];

const branch = decryptData(localStorage.getItem(B_KEY));

// Add request to the queue
const addRequestToQueue = (callback) => {
  requestQueue.push(callback);
};

// Process the request queue
const processRequestQueue = (accessToken) => {
  while (requestQueue.length) {
    const currentRequest = requestQueue.shift();
    currentRequest(accessToken);
  }
};

// Refresh token logic
const refreshAccessToken = async () => {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    clearLocalStorage();
    window.location.reload();
    throw new Error('No refresh token available.');
  }

  if (!isRefreshingToken) {
    isRefreshingToken = true;

    try {
      const response = await encryptedSecurityAPI.post(
        `/api/Login/refresh-token`,
        {
          refreshToken
        }
      );
      const newAccessToken = response?.data?.data?.jwtToken;
      setAccessToken(newAccessToken);
      processRequestQueue(newAccessToken);
      return newAccessToken;
    } catch (error) {
      clearLocalStorage();
      processRequestQueue(null);
      window.location.reload();
      throw error;
    } finally {
      isRefreshingToken = false;
    }
  }

  return new Promise((resolve, reject) => {
    addRequestToQueue((accessToken) => {
      if (accessToken) resolve(accessToken);
      else reject(new Error('Token refresh failed.'));
    });
  });
};

// Custom fetch wrapper
const customFetch = async (url, options = {}) => {
  let accessToken = getAccessToken();

  // Add Authorization header if not present
  if (accessToken) {
    options.headers = {
      ...options.headers,
      Authorization: `Bearer ${accessToken}`
    };

    if (branch?.branchId) {
      options.headers['X-Branch-Id'] = branch?.branchId;
    }

    // Add X-Active-Route header
    if (window?.location?.pathname) {
      const pathnameParts = window.location.pathname
        ?.split('/')
        ?.filter(Boolean);
      const activeMenuPath = pathnameParts[0] ?? '';
      options.headers['X-Active-Route'] = activeMenuPath;
    }
  }

  try {
    // Make the initial fetch request
    const response = await fetch(url, options);

    // Handle 401 (Unauthorized) errors
    if (response.status === 401) {
      const originalRequest = options;

      if (!originalRequest._retry) {
        originalRequest._retry = true;

        // Refresh the token
        accessToken = await refreshAccessToken();

        if (accessToken) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return fetch(url, originalRequest); // Retry the original request
        }
      }
    }

    return response; // Return the response if not 401 or retry succeeds
  } catch (error) {
    console.log('Base error');
    throw error; // Handle network errors or other fetch issues
  }
};

export default customFetch;

