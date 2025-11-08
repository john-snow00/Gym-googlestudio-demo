
import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Member, PaymentStatus } from '../types';
import { Button, Input } from '../components/UI';
import { UserIcon, DollarSignIcon, ClockIcon, PlusIcon, SearchIcon } from '../components/Icons';
import AddMemberModal from '../components/AddMemberModal';
import MemberProfileModal from '../components/MemberProfileModal';

interface StatCardProps {
    icon: React.ReactNode;
    title: string;
    value: string | number;
    color: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, color }) => (
    <div className="bg-gray-800 p-4 rounded-lg flex items-center gap-4 border border-gray-700">
        <div className={`p-3 rounded-full ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-400">{title}</p>
            <p className="text-xl font-bold">{value}</p>
        </div>
    </div>
);


const MemberListItem: React.FC<{member: Member, onSelect: (member: Member) => void}> = ({ member, onSelect }) => {
    const { getMemberStatus } = useAppContext();
    const status = getMemberStatus(member);
    const period = member.lastPaymentPeriod ? `${new Date(member.lastPaymentPeriod.start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} to ${new Date(member.lastPaymentPeriod.end).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : 'N/A';

    return (
        <div onClick={() => onSelect(member)} className="bg-gray-800 p-4 rounded-lg flex items-center gap-4 cursor-pointer hover:bg-gray-700 transition-colors border border-gray-700">
            <img src={member.photoUrl || `https://i.pravatar.cc/150?u=${member.id}`} alt={member.name} className="w-14 h-14 rounded-full object-cover bg-gray-600" />
            <div className="flex-grow">
                <p className="font-semibold">{member.name}</p>
                <p className="text-sm text-gray-400">{member.phoneNumber}</p>
                <p className="text-xs text-gray-500">{period}</p>
            </div>
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${status === PaymentStatus.Paid ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                {status}
            </span>
        </div>
    );
};

const DashboardScreen: React.FC = () => {
    const { gym, getMemberStatus } = useAppContext();
    const [isAddModalOpen, setAddModalOpen] = useState(false);
    const [selectedMember, setSelectedMember] = useState<Member | null>(null);
    const [activeTab, setActiveTab] = useState<PaymentStatus>(PaymentStatus.Paid);
    const [searchTerm, setSearchTerm] = useState('');

    const { totalMembers, monthlyIncome, paymentNear } = useMemo(() => {
        if (!gym) return { totalMembers: 0, monthlyIncome: 0, paymentNear: 0 };
        
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        let income = 0;
        let near = 0;

        gym.members.forEach(member => {
            const status = getMemberStatus(member);
            if(status === PaymentStatus.Paid && member.lastPaymentPeriod){
                const paymentDate = new Date(member.lastPaymentPeriod.start);
                if(paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear) {
                    income += member.monthlyFee;
                }
            }
            
            const dueDate = new Date(member.nextDueDate);
            const daysDiff = (dueDate.getTime() - now.getTime()) / (1000 * 3600 * 24);
            if (daysDiff > 0 && daysDiff <= 5) {
                near++;
            }
        });

        return {
            totalMembers: gym.members.length,
            monthlyIncome: income,
            paymentNear: near
        };
    }, [gym, getMemberStatus]);

    const filteredMembers = useMemo(() => {
        if (!gym) return [];
        return gym.members
            .filter(member => getMemberStatus(member) === activeTab)
            .filter(member => 
                member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                member.phoneNumber.includes(searchTerm)
            );
    }, [gym, activeTab, searchTerm, getMemberStatus]);

    if (!gym) return <div className="p-4 text-center">Loading gym data...</div>;

    return (
        <div className="p-4 space-y-6">
            <header>
                <h1 className="text-3xl font-bold">Welcome, {gym.ownerName}!</h1>
                <p className="text-gray-400">Here's your gym's overview.</p>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard icon={<UserIcon className="w-6 h-6 text-white"/>} title="Total Members" value={totalMembers} color="bg-blue-500" />
                <StatCard icon={<DollarSignIcon className="w-6 h-6 text-white"/>} title="Monthly Income" value={`$${monthlyIncome.toFixed(2)}`} color="bg-green-500" />
                <StatCard icon={<ClockIcon className="w-6 h-6 text-white"/>} title="Payment Date Near" value={paymentNear} color="bg-yellow-500" />
            </div>

            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Members</h2>
                <Button onClick={() => setAddModalOpen(true)} className="w-auto !py-2 !px-4 flex items-center gap-2">
                    <PlusIcon className="w-5 h-5" /> Add Member
                </Button>
            </div>
            
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <div className="flex border-b border-gray-600 mb-4">
                    <button onClick={() => setActiveTab(PaymentStatus.Paid)} className={`py-2 px-4 font-semibold transition-colors ${activeTab === PaymentStatus.Paid ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400'}`}>Paid</button>
                    <button onClick={() => setActiveTab(PaymentStatus.Unpaid)} className={`py-2 px-4 font-semibold transition-colors ${activeTab === PaymentStatus.Unpaid ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400'}`}>Unpaid</button>
                </div>
                
                 <div className="relative mb-4">
                    <Input label="" id="search" type="text" placeholder={`Search in ${activeTab} members...`} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>

                <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
                    {filteredMembers.length > 0 ? (
                        filteredMembers.map(member => (
                            <MemberListItem key={member.id} member={member} onSelect={setSelectedMember} />
                        ))
                    ) : (
                        <p className="text-gray-400 text-center py-8">No members found in this category.</p>
                    )}
                </div>
            </div>

            <AddMemberModal isOpen={isAddModalOpen} onClose={() => setAddModalOpen(false)} />
            {selectedMember && (
                <MemberProfileModal member={selectedMember} isOpen={!!selectedMember} onClose={() => setSelectedMember(null)} />
            )}
        </div>
    );
};

export default DashboardScreen;
