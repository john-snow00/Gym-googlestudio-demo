
import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Button, Card, Input } from '../components/UI';

const SettingsScreen: React.FC = () => {
    const { gym, updateGymDetails, logout } = useAppContext();
    
    const [gymName, setGymName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [fee, setFee] = useState('');
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        if (gym) {
            setGymName(gym.gymName);
            setPhoneNumber(gym.phoneNumber);
            setFee(String(gym.pricePerPerson));
        }
    }, [gym]);

    const handleSave = () => {
        updateGymDetails({
            gymName,
            phoneNumber,
            pricePerPerson: parseFloat(fee)
        });
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2000);
    };

    if (!gym) return null;

    return (
        <div className="p-4 space-y-6">
            <h1 className="text-3xl font-bold">Settings</h1>
            
            <Card>
                <div className="space-y-4">
                    <Input label="Gym Name" id="gymName" value={gymName} onChange={(e) => setGymName(e.target.value)} />
                    <Input label="Phone Number" id="phoneNumber" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                    <Input label="Monthly Fee" id="fee" type="number" value={fee} onChange={(e) => setFee(e.target.value)} />
                    
                    <Button onClick={handleSave} className="w-full">
                        {isSaved ? 'Saved!' : 'Save Changes'}
                    </Button>
                </div>
            </Card>

            <Card>
                 <h2 className="text-xl font-semibold mb-4 text-white">About</h2>
                 <p className="text-gray-400">GymPro Manager v1.0.0</p>
                 <p className="text-gray-400">Your simple solution to gym management.</p>
            </Card>

            <Button onClick={logout} variant="danger" className="w-full">
                Logout
            </Button>
        </div>
    );
};

export default SettingsScreen;
