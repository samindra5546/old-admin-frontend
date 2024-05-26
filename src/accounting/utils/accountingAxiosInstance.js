import axios from 'axios';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

// BACKEND URLs
/**
 * 
 DO NOT CHANGE THIS FILE !!
 * 
 Update VITE_* in .env file 
 for local development backend URL
 * 
**/

const ACCOUNTING_BASE_URL__FALLBACK = 'http://192.168.61.26:5300';

export const ACCOUNTING_BASE_URL =
  import.meta.env.VITE_ACCOUNTING_BASE_URL ?? ACCOUNTING_BASE_URL__FALLBACK;

const accountingAxiosInstance = axios.create({
  baseURL: ACCOUNTING_BASE_URL
});

// inject Token Interceptors
tokenInterceptorInjection(accountingAxiosInstance);

export default accountingAxiosInstance;

