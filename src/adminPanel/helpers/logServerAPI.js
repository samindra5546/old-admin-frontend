import axios from 'axios';

const PROD_LOG_SERVER_BASE_URL =
  'https://b2c-stage-admin-api.firsttrip.com/supplier';

export const LOG_SERVER_BASE_URL =
  import.meta.env.VITE_LOG_SERVER_BASE_URL ?? PROD_LOG_SERVER_BASE_URL;

const logServerAPI = axios.create({ baseURL: LOG_SERVER_BASE_URL });

export default logServerAPI;
