
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Button, Card, Input } from '../components/UI';
import { Gym } from '../types';

const AuthScreen: React.FC = () => {
    const [isLogin, setIsLogin] = useState(true);
    const { login, signup } = useAppContext();

    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [gymName, setGymName] = useState('');
    const [email, setEmail] = useState('');
    const [price, setPrice] = useState('');
    const [error, setError] = useState('');

    const handleAuth = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (isLogin) {
            if (!login(phone, password)) {
                setError('Invalid phone number or password.');
            }
        } else {
            if (!fullName || !gymName || !phone || !password || !price) {
                setError('Please fill all required fields.');
                return;
            }
            const gymData: Omit<Gym, 'members' | 'passwordHash'> = {
                ownerName: fullName,
                gymName,
                email,
                phoneNumber: phone,
                pricePerPerson: parseFloat(price),
            };
            signup(gymData, password);
        }
    };

    const toggleAuthMode = () => {
        setIsLogin(!isLogin);
        setError('');
        // Clear form fields
        setPhone('');
        setPassword('');
        setFullName('');
        setGymName('');
        setEmail('');
        setPrice('');
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gray-900">
            <div className="w-full max-w-md">
                <h1 className="text-3xl font-bold text-center text-white mb-2">GymPro Manager</h1>
                <p className="text-center text-gray-400 mb-8">{isLogin ? 'Welcome back, Owner!' : 'Create your Gym Account'}</p>
                <Card className="space-y-6">
                    <form onSubmit={handleAuth} className="space-y-4">
                        {!isLogin && (
                             <>
                                <Input label="Full Name" id="fullName" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                                <Input label="Gym Name" id="gymName" type="text" value={gymName} onChange={(e) => setGymName(e.target.value)} required />
                                <Input label="Email Address (Optional)" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                            </>
                        )}
                        <Input label="Phone Number" id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                        <Input label="Password" id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

                        {!isLogin && (
                           <Input label="Price per Person" id="price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} required />
                        )}
                        
                        {error && <p className="text-red-400 text-sm text-center">{error}</p>}

                        <Button type="submit" className="w-full">
                            {isLogin ? 'Login' : 'Sign Up'}
                        </Button>
                    </form>
                    <div className="text-center">
                        <button onClick={toggleAuthMode} className="text-blue-400 hover:underline text-sm">
                            {isLogin ? 'Create Gym Account (Signup)' : 'Already have an account? Login'}
                        </button>
                    </div>
                    {isLogin && <div className="text-center"><button className="text-gray-400 hover:underline text-sm">Forgot Password?</button></div>}
                </Card>
            </div>
        </div>
    );
};

export default AuthScreen;
