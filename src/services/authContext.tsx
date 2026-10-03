import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { api, ApiUser } from './api';
import { locationService } from './locationService';

export interface UserProfile {
  id: string;
  name: string;
  emailOrPhone: string;
  email?: string | null;
  phone?: string | null;
  role: 'Farmer' | 'Agronomist' | 'FPO Manager' | 'Agricultural Researcher';
  farmName?: string;
  location?: string;
  crops?: string[];
  acreage?: number;
  irrigationType?: string;
  soilType?: string;
  alertChannel?: 'sms' | 'whatsapp' | 'push';
  voiceLang?: string;
  isOnboarded: boolean;
  avatarUrl?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (emailOrPhone: string, pass: string) => Promise<boolean>;
  loginWithOtp: (phone: string, otp: string) => Promise<boolean>;
  register: (name: string, emailOrPhone: string, role: UserProfile['role'], location: string, password?: string) => Promise<boolean>;
  completeOnboarding: (onboardingData: Partial<UserProfile>) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<UserProfile>) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const DUMMY_AVATAR = '/dummy-avatar.svg?v=2';

const DEFAULT_DEMO_USER: UserProfile = {
  id: 'demo-usr-vinay-01',
  name: 'Vinay Kumar',
  emailOrPhone: 'vinay.farmer@agri.in',
  email: 'vinay.farmer@agri.in',
  phone: '+91 98765 43210',
  role: 'Farmer',
  farmName: 'Vinay Green Fields [DEMO]',
  location: '',  // Empty — will be set by user during onboarding
  crops: ['Tomato', 'Cotton', 'Paddy Rice'],
  acreage: 10.0,
  irrigationType: 'Drip & Borewell',
  soilType: 'Black Cotton & Red Loam',
  alertChannel: 'whatsapp',
  voiceLang: 'en',
  isOnboarded: true,
  avatarUrl: DUMMY_AVATAR,
};

function mapApiUserToProfile(apiUser: ApiUser): UserProfile {
  const primaryFarm = apiUser.farms?.[0];
  const roleMap: Record<string, UserProfile['role']> = {
    FARMER: 'Farmer',
    AGRONOMIST: 'Agronomist',
    FPO_MANAGER: 'FPO Manager',
    RESEARCHER: 'Agricultural Researcher',
  };

  const userAvatar = apiUser.avatarUrl && !apiUser.avatarUrl.includes('photo-1507003211169')
    ? apiUser.avatarUrl
    : DUMMY_AVATAR;

  return {
    id: apiUser.id,
    name: apiUser.name,
    email: apiUser.email,
    phone: apiUser.phone,
    emailOrPhone: apiUser.email || apiUser.phone || '',
    role: roleMap[apiUser.role] || 'Farmer',
    farmName: primaryFarm?.name || 'Primary Farm',
    location: primaryFarm?.location || 'Regional Ag Cluster',
    crops: primaryFarm?.crops?.map((c) => c.name) || ['Tomato', 'Cotton'],
    acreage: primaryFarm?.totalAcreage || 5.0,
    irrigationType: primaryFarm?.irrigationType || 'Drip Irrigation',
    soilType: primaryFarm?.soilType || 'Black Cotton Soil',
    alertChannel: (apiUser.profile?.alertChannel as any) || 'whatsapp',
    voiceLang: apiUser.profile?.voiceLanguage || apiUser.preferredLanguage || 'en',
    isOnboarded: apiUser.isOnboarded ?? true,
    avatarUrl: userAvatar,
  };
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('cropshield_auth_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as UserProfile;
        // Migrate old Unsplash face avatar to clean dummy avatar
        if (!parsed.avatarUrl || parsed.avatarUrl.includes('photo-1507003211169') || parsed.avatarUrl.includes('unsplash')) {
          parsed.avatarUrl = DUMMY_AVATAR;
          localStorage.setItem('cropshield_auth_user', JSON.stringify(parsed));
        }
        // Seed location service immediately from stored profile
        if (parsed.location) locationService.setFromUserProfile(parsed.location);
        return parsed;
      } catch (e) {
        return DEFAULT_DEMO_USER;
      }
    }
    return DEFAULT_DEMO_USER;
  });
  const [isLoading, setIsLoading] = useState(false);

  // Sync with backend on startup if token exists
  useEffect(() => {
    const token = localStorage.getItem('cropshield_jwt_token');
    if (token) {
      api.auth
        .getMe()
        .then((res) => {
          if (res.success && res.user) {
            const mapped = mapApiUserToProfile(res.user);
            setUser(mapped);
            localStorage.setItem('cropshield_auth_user', JSON.stringify(mapped));
            // Seed location service from fresh profile
            if (mapped.location) locationService.setFromUserProfile(mapped.location);
          }
        })
        .catch(() => {
          // Keep offline state
        });
    }
  }, []);

  const login = async (identifier: string, pass: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await api.auth.login(identifier, pass);
      if (res.success && res.token) {
        localStorage.setItem('cropshield_jwt_token', res.token);
        const mapped = mapApiUserToProfile(res.user);
        setUser(mapped);
        localStorage.setItem('cropshield_auth_user', JSON.stringify(mapped));
        if (mapped.location) locationService.setFromUserProfile(mapped.location);
        setIsLoading(false);
        return true;
      }
    } catch (err) {
      console.warn('Backend login fallback:', err);
      const loggedUser: UserProfile = {
        ...DEFAULT_DEMO_USER,
        emailOrPhone: identifier,
        name: identifier.includes('@') ? identifier.split('@')[0] : 'Farmer',
      };
      setUser(loggedUser);
      localStorage.setItem('cropshield_auth_user', JSON.stringify(loggedUser));
      if (loggedUser.location) locationService.setFromUserProfile(loggedUser.location);
    } finally {
      setIsLoading(false);
    }
    return true;
  };

  const loginWithOtp = async (phone: string, otp: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await api.auth.loginOtp(phone, otp);
      if (res.success && res.token) {
        localStorage.setItem('cropshield_jwt_token', res.token);
        const mapped = mapApiUserToProfile(res.user);
        setUser(mapped);
        localStorage.setItem('cropshield_auth_user', JSON.stringify(mapped));
        if (mapped.location) locationService.setFromUserProfile(mapped.location);
        setIsLoading(false);
        return true;
      }
    } catch (err) {
      console.warn('Backend OTP fallback:', err);
      const loggedUser: UserProfile = {
        ...DEFAULT_DEMO_USER,
        emailOrPhone: phone,
        name: 'Farmer ' + phone.slice(-4),
      };
      setUser(loggedUser);
      localStorage.setItem('cropshield_auth_user', JSON.stringify(loggedUser));
      if (loggedUser.location) locationService.setFromUserProfile(loggedUser.location);
    } finally {
      setIsLoading(false);
    }
    return true;
  };

  const register = async (
    name: string,
    emailOrPhone: string,
    role: UserProfile['role'],
    location: string,
    password = 'CropShield@2026'
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      const isEmail = emailOrPhone.includes('@');
      const res = await api.auth.register({
        name,
        email: isEmail ? emailOrPhone : undefined,
        phone: !isEmail ? emailOrPhone : undefined,
        password,
        role: role === 'Farmer' ? 'FARMER' : role === 'Agronomist' ? 'AGRONOMIST' : role === 'FPO Manager' ? 'FPO_MANAGER' : 'RESEARCHER',
        location,
      });

      if (res.success && res.token) {
        localStorage.setItem('cropshield_jwt_token', res.token);
        const mapped = mapApiUserToProfile(res.user);
        setUser(mapped);
        localStorage.setItem('cropshield_auth_user', JSON.stringify(mapped));
        if (mapped.location) locationService.setFromUserProfile(mapped.location);
        setIsLoading(false);
        return true;
      }
    } catch (err) {
      console.warn('Backend register fallback:', err);
      const newUser: UserProfile = {
        id: `usr-${Date.now()}`,
        name,
        emailOrPhone,
        role,
        location,
        crops: [],
        acreage: 0,
        isOnboarded: false,
      };
      setUser(newUser);
      localStorage.setItem('cropshield_auth_user', JSON.stringify(newUser));
      if (location) locationService.setFromUserProfile(location);
    } finally {
      setIsLoading(false);
    }
    return true;
  };

  const completeOnboarding = async (onboardingData: Partial<UserProfile>) => {
    if (user) {
      const updated: UserProfile = {
        ...user,
        ...onboardingData,
        isOnboarded: true,
      };
      setUser(updated);
      localStorage.setItem('cropshield_auth_user', JSON.stringify(updated));
      // Update location service with newly chosen location
      if (onboardingData.location) {
        locationService.setFromUserProfile(onboardingData.location);
      }

      try {
        await api.auth.updateProfile({
          isOnboarded: true,
          alertChannel: onboardingData.alertChannel,
          voiceLanguage: onboardingData.voiceLang,
        });
      } catch (_) {
        // offline
      }
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('cropshield_jwt_token');
    localStorage.removeItem('cropshield_auth_user');
  };

  const updateUser = async (data: Partial<UserProfile>) => {
    if (user) {
      const updated = { ...user, ...data };
      setUser(updated);
      localStorage.setItem('cropshield_auth_user', JSON.stringify(updated));
      // Propagate location change to location service
      if (data.location) {
        locationService.setFromUserProfile(data.location);
      }

      try {
        await api.auth.updateProfile({
          name: data.name,
          alertChannel: data.alertChannel,
          voiceLanguage: data.voiceLang,
        });
      } catch (_) {
        // offline
      }
    }
  };

  const refreshProfile = async () => {
    try {
      const res = await api.auth.getMe();
      if (res.success && res.user) {
        const mapped = mapApiUserToProfile(res.user);
        setUser(mapped);
        localStorage.setItem('cropshield_auth_user', JSON.stringify(mapped));
      }
    } catch (_) {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        loginWithOtp,
        register,
        completeOnboarding,
        logout,
        updateUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

