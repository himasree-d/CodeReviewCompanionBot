// Generates and persists a session ID in localStorage so the memory feature
// can recognize repeat visits from the same browser without requiring login.

const SESSION_KEY = 'crc_session_id';

const generateId = () => {
  return 'sess_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
};

export const getSessionId = () => {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = generateId();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
};

export const resetSessionId = () => {
  const id = generateId();
  localStorage.setItem(SESSION_KEY, id);
  return id;
};
