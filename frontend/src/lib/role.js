// Demo role switcher (UI only; real enforcement belongs in the backend).
import { useState } from 'react';

const read = () => { try { return localStorage.getItem('solum-role') || 'admin'; } catch { return 'admin'; } };

export function useRole() {
  const [role, setRoleState] = useState(read);
  const setRole = (r) => { try { localStorage.setItem('solum-role', r); } catch { /* storage blocked: role lasts this page only */ } setRoleState(r); };
  return { role, isAdmin: role === 'admin', setRole };
}
