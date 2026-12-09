import { createContext, useContext } from 'react';
import type { User } from '@supabase/supabase-js';
export const AccountContext = createContext<{ user: User | null; loading: boolean; recovery: boolean }>({ user: null, loading: true, recovery: false });
export const useAccount = () => useContext(AccountContext);
