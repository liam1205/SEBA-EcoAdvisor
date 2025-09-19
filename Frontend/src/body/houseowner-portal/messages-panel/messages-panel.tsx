import { useEffect, useState } from 'react';
import MessageContainer from '../../shared-components/message-container';
import type { EnergyConsultant } from '../../../types/EnergyConsultant';
import { http } from '../../../../services/http';
import useChatStore from '../../../stores/chat-store';
import { useSpinner } from '../../../utils/SpinnerProvider';

const MessagesPanel = () => {
    const [energyConsultant, setEnergyConsultant] =
        useState<EnergyConsultant | null>(null);

    const { showSpinner, hideSpinner } = useSpinner();

    const { setCurrentlySelectedUserId, markMessagesAsRead } = useChatStore();

    useEffect(() => {
        http.get<EnergyConsultant>('/houseowner-portal/me/energyConsultant')
            .then((res) => {
                setEnergyConsultant(res);
            })
            .catch((error) => {
                console.error('Error fetching energy consultant data:', error);
                hideSpinner();
            });
    }, []);

    useEffect(() => {
        if (energyConsultant) {
            hideSpinner();
            setCurrentlySelectedUserId(energyConsultant._id);
            markMessagesAsRead(energyConsultant._id);
        } else {
            showSpinner();
        }

        return () => {
            setCurrentlySelectedUserId(null);
        };
    }, [setCurrentlySelectedUserId, energyConsultant]);

    return (
        <div className='flex h-full'>
            <MessageContainer
                receiverId={energyConsultant?._id || null}
                endpoint='/houseowner-portal/me/messages'
            />
        </div>
    );
};

export default MessagesPanel;
