import axios from 'axios';
import { ADMIN_PANEL_BASE_URL } from '../../constants/ServerEndpoints';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const cmsAPI = axios.create({ baseURL: ADMIN_PANEL_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(cmsAPI);

export default cmsAPI;
