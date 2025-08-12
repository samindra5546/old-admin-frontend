/* 
--- Developer Note ---

Modify this file on specific deployment environments branch only. For example:
- change dev server endpoints and commit diretly to b2c-first-trip/deployment-dev 
- change stage server endpoints and commit diretly to b2c-first-trip/deployment-stage

By ignoring modification of this in development branches of specific teams, no conflicts should occur.
If endpoints are changed in development branch, also make a commit into deployment branches instead of main branch, as we merge code from main branches into our own development branches.
Main branch should not contain any endpoints except dev server.

Dev Server: http://192.168.61.26:5xxx
Stage Server: http://18.138.20.165:6xxx

--- End of Developer Note ---
*/

export const PROD_FLIGHT_ADMIN_BASE_URL = 'http://18.138.20.165:6008';

export const PROD_ADMIN_PANEL_BASE_URL = 'http://18.138.20.165:6001';

export const PROD_COD_ADMIN_BASE_URL = 'http://18.138.20.165:6001';

export const PROD_INSURANCE_ADMIN_BASE_URL = 'http://18.138.20.165:6002';

export const PROD_GROUPFARE_ADMIN_BASE_URL = 'http://18.138.20.165:6003';

export const PROD_GREETINGS_ADMIN_BASE_URL = 'http://18.138.20.165:6004';

export const PROD_CRM_ADMIN_BASE_URL = 'http://18.138.20.165:6005';

export const PROD_TOUR_BASE_URL = 'http://18.138.20.165:1005/api/v1';

export const PROD_VISA_BASE_URL = 'http://18.138.20.165:1006/api/v1';
//
export const PROD_HOTEL_BASE_URL = 'http://18.138.20.165:1007/api/v1';

export const PROD_AUTH_ADMIN_BASE_URL = 'http://18.138.20.165:6006';

export const PROD_ACCOUNTING_BASE_URL = 'http://18.138.20.165:6300';

export const PROD_REQUISITION_BASE_URL = 'http://18.138.20.165:6301';

export const PROD_ASSET_MGMT_BASE_URL = 'http://18.138.20.165:6302';

