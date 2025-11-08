
import React, { useState } from 'react';
import { Member, PaymentStatus } from '../types';
import { Button, Modal } from './UI';
import { useAppContext } from '../context/AppContext';

interface MemberProfileModalProps {
    member: Member;
    isOpen: boolean;
    onClose: () => void;
}

const MemberProfileModal: React.FC<MemberProfileModalProps> = ({ member, isOpen, onClose }) => {
    const { updateMemberPayment, getMemberStatus } = useAppContext();
    const [isConfirming, setIsConfirming] = useState(false);
    const memberStatus = getMemberStatus(member);

    const handleUpdateStatus = () => {
        const newStatus = memberStatus === PaymentStatus.Paid ? PaymentStatus.Unpaid : PaymentStatus.Paid;
        updateMemberPayment(member.id, newStatus);
        setIsConfirming(false);
        onClose();
    };
    
    const ConfirmationModal: React.FC = () => {
        const isPaying = memberStatus === PaymentStatus.Unpaid;
        return (
            <Modal isOpen={isConfirming} onClose={() => setIsConfirming(false)} title="Confirm Payment Status">
                <div className="space-y-4 text-center">
                    <p className="text-lg text-gray-300">
                        {isPaying 
                            ? `Has this member (${member.name}) paid their fee?`
                            : `Mark this member (${member.name}) as not paid?`
                        }
                    </p>
                    <Button onClick={handleUpdateStatus} variant={isPaying ? 'primary' : 'danger'}>
                        {isPaying ? 'Yes, Paid' : 'Yes, Not Paid'}
                    </Button>
                    <Button onClick={() => setIsConfirming(false)} variant="secondary">
                        Cancel
                    </Button>
                </div>
            </Modal>
        );
    };

    const period = member.lastPaymentPeriod ? `${new Date(member.lastPaymentPeriod.start).toLocaleDateString()} - ${new Date(member.lastPaymentPeriod.end).toLocaleDateString()}` : 'N/A';
    
    return (
        <>
        <Modal isOpen={isOpen} onClose={onClose} title="Member Profile">
            <div className="space-y-4">
                <div className="flex flex-col items-center gap-4">
                    <img src={member.photoUrl || `https://i.pravatar.cc/150?u=${member.id}`} alt={member.name} className="w-28 h-28 rounded-full object-cover border-4 border-gray-700" />
                    <h3 className="text-2xl font-bold">{member.name}</h3>
                </div>
                <div className="space-y-2 text-gray-300">
                    <p><strong>Phone:</strong> {member.phoneNumber}</p>
                    <p><strong>Joining Date:</strong> {new Date(member.joiningDate).toLocaleDateString()}</p>
                    <p><strong>Gender:</strong> {member.gender}</p>
                    <p><strong>Payment Mode:</strong> {member.paymentMode}</p>
                    <p><strong>Monthly Fee:</strong> ${member.monthlyFee.toFixed(2)}</p>
                    <p><strong>Last Payment Period:</strong> {period}</p>
                    <p><strong>Next Due Date:</strong> {new Date(member.nextDueDate).toLocaleDateString()}</p>
                    <p><strong>Status:</strong>
                        <span className={`ml-2 font-bold ${memberStatus === PaymentStatus.Paid ? 'text-green-400' : 'text-red-400'}`}>
                            {memberStatus}
                        </span>
                    </p>
                </div>
                <Button onClick={() => setIsConfirming(true)} variant={memberStatus === PaymentStatus.Paid ? 'danger' : 'primary'}>
                    {memberStatus === PaymentStatus.Paid ? 'Mark as Unpaid' : 'Mark as Paid'}
                </Button>
            </div>
        </Modal>
        <ConfirmationModal />
        </>
    );
};

export default MemberProfileModal;
