import CryptoJS from 'crypto-js';
import { ENCRYPTION_SECRET_KEY } from '../constants/envVariables';

const cryptoKeyString = ENCRYPTION_SECRET_KEY.padEnd(32, '0');

const cryptoKey = CryptoJS.enc.Utf8.parse(cryptoKeyString.substring(0, 32));
const cryptoIv = CryptoJS.enc.Utf8.parse(cryptoKeyString.substring(0, 16));

const cryptoOptions = {
  iv: cryptoIv,
  mode: CryptoJS.mode.CBC,
  padding: CryptoJS.pad.Pkcs7
};

export const encryptData = (requestObject) => {
  if (requestObject === null || requestObject === undefined)
    return requestObject;

  const data = CryptoJS.enc.Utf8.parse(
    typeof requestObject === 'string'
      ? requestObject
      : JSON.stringify(requestObject)
  );

  const cipherText = CryptoJS.AES.encrypt(data, cryptoKey, cryptoOptions);

  return CryptoJS.enc.Base64.stringify(cipherText.ciphertext);
};

export const decryptData = (cipherBytes) => {
  if (!cipherBytes) return cipherBytes;

  try {
    const ciphertext = CryptoJS.enc.Base64.parse(cipherBytes);

    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext },
      cryptoKey,
      cryptoOptions
    ).toString(CryptoJS.enc.Utf8);

    if (!decrypted) return JSON.parse(cipherBytes);

    try {
      return JSON.parse(decrypted);
    } catch (_) {
      return decrypted;
    }
  } catch (_) {
    return cipherBytes;
  }
};
