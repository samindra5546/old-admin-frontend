import {
  reportDateFormatter,
  timeFormatter
} from '../../utilities/dateFormatter';
import { notifyError } from '../components/SharedLayouts/Toaster';

export const sizeOfFile = (bytes) => {
  if (typeof bytes !== 'number') {
    return '';
  }

  if (bytes === 0) {
    return '0.00 B';
  }
  let e = Math.floor(Math.log(bytes) / Math.log(1024));
  return (
    (bytes / Math.pow(1024, e)).toFixed(2) + ' ' + ' KMGTP'.charAt(e) + 'B'
  );
};

export const imageDimensionChecker = async (
  image = null,
  maxWidth = 0,
  maxHeight = 0
) => {
  if (!(image instanceof Blob || image instanceof File)) {
    return false;
  }
  const maxW = parseInt(maxWidth, 10);
  const maxH = parseInt(maxHeight, 10);

  return new Promise((resolve, reject) => {
    let img = new Image();
    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      reject(new Error('Failed to load image'));
    };
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      resolve(img.width <= maxW && img.height <= maxH);
    };
    img.src = URL.createObjectURL(image);
  }).catch((error) => {
    console.error(error);
    return false;
  });
};

export const getMenuActionPath = () => {
  const pathname = window?.location?.pathname || '';
  const cleanedPathname = pathname?.replace(/^\/|\/$/g, '');
  const pathSegments = cleanedPathname?.split('/');
  return pathSegments[0] || '';
};

export const getPassengerType = (passengerType, segregate = false) => {
  switch (passengerType?.toUpperCase()) {
    case 'ADT':
      return 'Adult';
    case 'INF':
      return 'Infant';
    case 'INS':
      return 'Infant';
    case 'CNN':
      return `Child${segregate ? ' < 5' : ''}`;
    case 'CHD':
      return `Child${segregate ? ' ≥ 5' : ''}`;

    default:
      return passengerType?.toUpperCase();
  }
};

export const commaText = (value) => {
  return value?.split(',')?.join(', ');
};

export const commaDate = (value) => {
  return value
    ?.split(',')
    ?.map((d) => d.split(' ')[0])
    ?.map((d) => reportDateFormatter(d))
    ?.join(', ');
};

export const commaTime = (value) => {
  return value
    ?.split(',')
    ?.map((d) => timeFormatter(d))
    ?.join(', ');
};

export function showSubmitButtonText({
  createLoading = false,
  updateLoading = false,
  id
}) {
  if (createLoading || updateLoading) {
    return 'Loading';
  }

  return id ? 'Update' : 'Add';
}

// common regular expressions
export const twoDigitAfterDecimalPointRegExp = /^\d+(?:\.\d{1,2})?$/;
export const min1Max16TwoDigitAfterDecimalPointRegExp =
  /^(?=.*\d)\d{1,16}(\.\d{1,2})?$/;

export const handleNumberInput = (e) => {
  const allowedKeys = [
    'Backspace',
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'Tab',
    'Delete',
    'Enter',
    '.'
  ];

  if (e.key === '+' || e.key === '-') {
    e.preventDefault();
    return;
  }

  if (!allowedKeys.includes(e.key) && !/^[0-9+-]$/.test(e.key)) {
    e.preventDefault();
  }
};

const forbiddenTags = new Set([
  'script',
  'iframe',
  'object',
  'embed',
  'meta',
  'form',
  'input',
  'button'
]);

export const detectUnsafeHtml = (html = '') => {
  const issues = [];

  if (html === '<p><br></p>') issues.push('Empty content on Editor');
  if (html === '<p>&nbsp;<br></p>') issues.push('Space Not Allowed on Editor');
  if (html === '<p>&nbsp;&nbsp;<br></p>')
    issues.push('Space Not Allowed on Editor');
  if (html === '<p>&nbsp;&nbsp;&nbsp;<br></p>')
    issues.push('Space Not Allowed on Editor');
  if (html === '<p>&nbsp;&nbsp;&nbsp;&nbsp;<br></p>')
    issues.push('Space Not Allowed on Editor');
  if (html === '<p>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<br></p>')
    issues.push('Space Not Allowed on Editor');

  // quick textual checks
  if (/<\s*script\b/i.test(html)) issues.push('<script> tag found on Editor');
  if (/<\s*iframe\b/i.test(html)) issues.push('<iframe> tag found on Editor');
  if (/<\s*object\b/i.test(html)) issues.push('<object> tag found on Editor');
  if (/<\s*embed\b/i.test(html)) issues.push('<embed> tag found on Editor');
  if (/<\s*meta\b/i.test(html)) issues.push('<meta> tag found on Editor');
  if (/<\s*form\b/i.test(html)) issues.push('<form> tag found on Editor');
  if (/<\s*input\b/i.test(html)) issues.push('<input> tag found on Editor');

  // parse DOM and do structural checks
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html || '', 'text/html');
    const walker = doc.createTreeWalker(
      doc.body,
      NodeFilter.SHOW_ELEMENT,
      null,
      false
    );

    while (walker.nextNode()) {
      const node = walker.currentNode;
      const name = (node.nodeName || '').toLowerCase();

      if (forbiddenTags.has(name)) {
        // avoid duplicate issue messages
        if (!issues.includes(`<${name}> tag found`))
          issues.push(`<${name}> tag found`);
      }

      // inspect attributes for inline event handlers and javascript URIs
      if (node.attributes && node.attributes.length) {
        for (let i = 0; i < node.attributes.length; i++) {
          const attr = node.attributes[i];
          const aname = attr.name || '';
          const aval = (attr.value || '').trim();

          // inline event handler like onerror, onclick
          if (/^on/i.test(aname)) {
            issues.push(`Inline event handler "${aname}" found`);
          }

          // javascript: scheme in href/src/style URIs
          if (/^\s*javascript\s*:/i.test(aval)) {
            issues.push(`Use of "javascript:" URI in attribute "${aname}"`);
          }

          // data URIs are allowed for images, but very large base64 images may be problematic.
          // (optional) detect suspicious non-image data URIs:
          if (
            /^data:/i.test(aval) &&
            !/^data:image\/(png|jpeg|jpg|gif)/i.test(aval)
          ) {
            issues.push(`Non-image data URI in "${aname}"`);
          }

          if (
            aname.toLowerCase() === 'style' &&
            /url\s*\(.*javascript\s*:/i.test(aval)
          ) {
            issues.push(`Style contains javascript: in url()`);
          }
        }
      }
    }
  } catch (err) {
    issues.push('Unable to parse HTML (treated as unsafe)');
  }

  // dedupe messages, keep order
  if (issues.length > 0) {
    const message = [...new Set(issues)].join('\n');
    notifyError(message);
    return true; // 🚨 indicate unsafe content
  }
  return false; // ✅ content appears safe
};
