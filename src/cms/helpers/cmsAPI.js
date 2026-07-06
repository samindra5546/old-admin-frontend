import axios from 'axios';
import { CMS_ADMIN_BASE_URL } from '../../constants/ServerEndpoints';
import tokenInterceptorInjection from '../../utilities/tokenInterceptorInjection';

const cmsAPI = axios.create({ baseURL: CMS_ADMIN_BASE_URL });

// inject Token Interceptors
tokenInterceptorInjection(cmsAPI);

export default cmsAPI;
