import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('leo_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authStep, setAuthStep] = useState('login'); // 'login', 'otp', 'signup'
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [signupName, setSignupName] = useState('');
  const [authPromptMessage, setAuthPromptMessage] = useState('');
  const pendingCallbackRef = useRef(null);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('leo_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('leo_user');
      }
    } catch (e) {
      console.error(e);
    }
  }, [user]);

  const openAuthModal = ({ step = 'login', message = '', onSuccess = null } = {}) => {
    pendingCallbackRef.current = typeof onSuccess === 'function' ? onSuccess : null;
    setAuthPromptMessage(message);
    setAuthStep(step);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthStep('login');
    setAuthPromptMessage('');
    pendingCallbackRef.current = null;
  };

  const buildUserProfile = ({ name, identifier }) => {
    const cleanId = (identifier || '').trim();
    const isEmail = cleanId.includes('@');
    const resolvedName =
      (name || '').trim() ||
      (isEmail ? cleanId.split('@')[0] : 'LEO Shopper');

    return {
      id: `usr_${Date.now()}`,
      name: resolvedName,
      phone: !isEmail && cleanId ? cleanId : '9876543210',
      email: isEmail ? cleanId : 'member@leo.com',
      isAdmin: false,
      joinedAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      addresses: [
        {
          id: 'addr-1',
          name: 'Home',
          fullName: resolvedName,
          addressLine: 'Flat 402, Oakwood Residency, Indiranagar',
          city: 'Bengaluru',
          state: 'Karnataka',
          pincode: '560038',
          phone: !isEmail && cleanId ? cleanId : '9876543210',
          isDefault: true
        }
      ]
    };
  };

  const loginWithPhone = (input, name = '') => {
    setPhoneOrEmail(input);
    if (name) setSignupName(name);
    setAuthStep('otp');
  };

  const verifyOtp = (otp) => {
    const newUser = buildUserProfile({ name: signupName, identifier: phoneOrEmail });
    setUser(newUser);
    setIsAuthModalOpen(false);
    setAuthStep('login');
    setSignupName('');
    setAuthPromptMessage('');
    const cb = pendingCallbackRef.current;
    pendingCallbackRef.current = null;
    if (cb) cb(newUser);
    return true;
  };

  const login = async ({ email }) => {
    const newUser = buildUserProfile({ identifier: email });
    setUser(newUser);
    setIsAuthModalOpen(false);
    const cb = pendingCallbackRef.current;
    pendingCallbackRef.current = null;
    if (cb) cb(newUser);
    return newUser;
  };

  const signup = async ({ name, email }) => {
    const newUser = buildUserProfile({ name, identifier: email });
    setUser(newUser);
    setIsAuthModalOpen(false);
    const cb = pendingCallbackRef.current;
    pendingCallbackRef.current = null;
    if (cb) cb(newUser);
    return newUser;
  };

  const logout = () => {
    setUser(null);
  };

  const toggleAdmin = () => {
    if (user) {
      setUser(prev => ({ ...prev, isAdmin: !prev.isAdmin }));
    } else {
      setUser({
        id: 'admin_1',
        name: 'LEO Store Admin',
        email: 'admin@leo.com',
        phone: '9999999999',
        isAdmin: true,
        joinedAt: 'Jan 2026',
        addresses: []
      });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        isAuthModalOpen,
        setIsAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        authStep,
        setAuthStep,
        phoneOrEmail,
        setPhoneOrEmail,
        signupName,
        setSignupName,
        authPromptMessage,
        loginWithPhone,
        verifyOtp,
        login,
        signup,
        logout,
        toggleAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
