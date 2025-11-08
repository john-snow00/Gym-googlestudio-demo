
import React, { useState, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { Button, Input, Modal, Select } from './UI';
import { Gender, PaymentMode } from '../types';

interface AddMemberModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const AddMemberModal: React.FC<AddMemberModalProps> = ({ isOpen, onClose }) => {
    const { gym, addMember } = useAppContext();
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [joiningDate, setJoiningDate] = useState(new Date().toISOString().split('T')[0]);
    const [paymentMode, setPaymentMode] = useState<PaymentMode>(PaymentMode.Cash);
    const [gender, setGender] = useState<Gender>(Gender.Male);
    const [photoUrl, setPhotoUrl] = useState<string>('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!gym) return;
        
        addMember({
            name,
            phoneNumber: phone,
            joiningDate,
            paymentMode,
            gender,
            monthlyFee: gym.pricePerPerson,
            photoUrl
        });
        
        // Reset form and close
        setName('');
        setPhone('');
        setJoiningDate(new Date().toISOString().split('T')[0]);
        setPaymentMode(PaymentMode.Cash);
        setGender(Gender.Male);
        setPhotoUrl('');
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Member">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-col items-center gap-4">
                    <img src={photoUrl || 'https://i.pravatar.cc/150'} alt="Member" className="w-24 h-24 rounded-full object-cover bg-gray-600" />
                     <input type="file" accept="image/*" onChange={handlePhotoUpload} ref={fileInputRef} className="hidden" />
                    <Button type="button" variant="secondary" onClick={() => fileInputRef.current?.click()} className="w-auto !py-1 !px-3">
                        Upload Photo
                    </Button>
                </div>
                <Input label="Name" id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                <Input label="Phone Number" id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                <Input label="Joining Date" id="joiningDate" type="date" value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} required />
                <Select label="Payment Mode" id="paymentMode" value={paymentMode} onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}>
                    <option value={PaymentMode.Cash}>Cash</option>
                    <option value={PaymentMode.Online}>Online</option>
                </Select>
                <Select label="Gender" id="gender" value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
                    <option value={Gender.Male}>Male</option>
                    <option value={Gender.Female}>Female</option>
                </Select>
                <div className="text-gray-400">
                    Monthly Fee: <span className="font-bold text-white">${gym?.pricePerPerson.toFixed(2)}</span>
                </div>
                <Button type="submit">Add Member</Button>
            </form>
        </Modal>
    );
};

export default AddMemberModal;
