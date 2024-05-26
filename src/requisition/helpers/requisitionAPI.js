import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const REQUISITION_BASE_URL__FALLBACK = 'http://192.168.61.26:5301';

export const REQUISITION_BASE_URL =
  import.meta.env.VITE_REQUISITION_BASE_URL ?? REQUISITION_BASE_URL__FALLBACK;

const requisitionAPI = axios.create({ baseURL: REQUISITION_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(requisitionAPI);

export default requisitionAPI;

