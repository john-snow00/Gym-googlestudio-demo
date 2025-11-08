
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Gym, Member, Screen, PaymentStatus } from '../types';

interface AppContextType {
    gym: Gym | null;
    isAuthenticated: boolean;
    currentScreen: Screen;
    setScreen: (screen: Screen) => void;
    login: (phone: string, pass: string) => boolean;
    signup: (gymData: Omit<Gym, 'members' | 'passwordHash'>, password: string) => boolean;
    logout: () => void;
    updateGymDetails: (details: Partial<Pick<Gym, 'gymName' | 'phoneNumber' | 'pricePerPerson'>>) => void;
    addMember: (member: Omit<Member, 'id' | 'nextDueDate' | 'lastPaymentPeriod'>) => void;
    updateMemberPayment: (memberId: string, status: PaymentStatus) => void;
    getMemberStatus: (member: Member) => PaymentStatus;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [gym, setGym] = useState<Gym | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [currentScreen, setCurrentScreen] = useState<Screen>('DASHBOARD');

    useEffect(() => {
        try {
            const storedGym = localStorage.getItem('gymData');
            const authStatus = localStorage.getItem('isAuthenticated');
            if (storedGym && authStatus === 'true') {
                setGym(JSON.parse(storedGym));
                setIsAuthenticated(true);
            }
        } catch (error) {
            console.error("Failed to load data from localStorage", error);
            localStorage.clear();
        }
    }, []);

    const persistData = (gymData: Gym | null, authStatus: boolean) => {
        try {
            if (gymData) {
                localStorage.setItem('gymData', JSON.stringify(gymData));
            } else {
                localStorage.removeItem('gymData');
            }
            localStorage.setItem('isAuthenticated', String(authStatus));
        } catch (error) {
            console.error("Failed to save data to localStorage", error);
        }
    };
    
    const getMemberStatus = useCallback((member: Member): PaymentStatus => {
        const now = new Date();
        const dueDate = new Date(member.nextDueDate);
        if (dueDate < now) {
            return PaymentStatus.Unpaid;
        }
        return PaymentStatus.Paid;
    }, []);

    const login = (phone: string, pass: string): boolean => {
        const storedGym = localStorage.getItem('gymData');
        if (storedGym) {
            const gymData: Gym = JSON.parse(storedGym);
            // In a real app, compare hashed passwords. Here we use a simple check.
            if (gymData.phoneNumber === phone && gymData.passwordHash === pass) {
                setGym(gymData);
                setIsAuthenticated(true);
                persistData(gymData, true);
                setCurrentScreen('DASHBOARD');
                return true;
            }
        }
        return false;
    };

    const signup = (gymData: Omit<Gym, 'members' | 'passwordHash'>, password: string): boolean => {
        const newGym: Gym = {
            ...gymData,
            passwordHash: password, // Store password directly for simplicity. DO NOT DO THIS IN PRODUCTION.
            members: []
        };
        setGym(newGym);
        setIsAuthenticated(true);
        persistData(newGym, true);
        setCurrentScreen('DASHBOARD');
        return true;
    };

    const logout = () => {
        setGym(null);
        setIsAuthenticated(false);
        persistData(null, false);
    };

    const setScreen = (screen: Screen) => {
        setCurrentScreen(screen);
    };

    const updateGymDetails = (details: Partial<Pick<Gym, 'gymName' | 'phoneNumber' | 'pricePerPerson'>>) => {
        if (gym) {
            const updatedGym = { ...gym, ...details };
            setGym(updatedGym);
            persistData(updatedGym, true);
        }
    };

    const addMember = (memberData: Omit<Member, 'id' | 'nextDueDate' | 'lastPaymentPeriod'>) => {
        if (gym) {
            const joiningDate = new Date(memberData.joiningDate);
            const nextDueDate = new Date(joiningDate);
            nextDueDate.setMonth(nextDueDate.getMonth() + 1);

            const newMember: Member = {
                ...memberData,
                id: `${Date.now()}-${memberData.phoneNumber}`,
                nextDueDate: nextDueDate.toISOString(),
                lastPaymentPeriod: {
                    start: joiningDate.toISOString(),
                    end: nextDueDate.toISOString()
                }
            };
            const updatedGym = { ...gym, members: [...gym.members, newMember] };
            setGym(updatedGym);
            persistData(updatedGym, true);
        }
    };

    const updateMemberPayment = (memberId: string, status: PaymentStatus) => {
        if (gym) {
            const updatedMembers = gym.members.map(member => {
                if (member.id === memberId) {
                    if (status === PaymentStatus.Paid) {
                        const now = new Date();
                        const newNextDueDate = new Date(now);
                        newNextDueDate.setMonth(newNextDueDate.getMonth() + 1);
                        return {
                            ...member,
                            nextDueDate: newNextDueDate.toISOString(),
                            lastPaymentPeriod: {
                                start: now.toISOString(),
                                end: newNextDueDate.toISOString(),
                            }
                        };
                    } else { // Mark as unpaid
                        const yesterday = new Date();
                        yesterday.setDate(yesterday.getDate() - 1);
                        return { ...member, nextDueDate: yesterday.toISOString() };
                    }
                }
                return member;
            });
            const updatedGym = { ...gym, members: updatedMembers };
            setGym(updatedGym);
            persistData(updatedGym, true);
        }
    };

    return (
        <AppContext.Provider value={{ gym, isAuthenticated, currentScreen, setScreen, login, signup, logout, updateGymDetails, addMember, updateMemberPayment, getMemberStatus }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};
