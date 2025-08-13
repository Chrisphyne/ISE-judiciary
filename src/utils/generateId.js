import { v4 as uuidv4 } from 'uuid';

const generateId = (prefix = '') => {
  const uuid = uuidv4().replace(/-/g, '').substring(0, 8);
  return prefix ? `${prefix}_${uuid}` : uuid;
};

const generateCaseNumber = (courtId, year = new Date().getFullYear()) => {
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${courtId.toUpperCase()}/${year}/${random}`;
};

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export {
  generateId,
  generateCaseNumber,
  generateOTP
};