// Example usage in House Owner Portal (view-only)
import React from 'react';
import { useParams } from 'react-router-dom';
import PropertyDetailView from '../../shared-components/property-detail-view';

const HouseOwnerPropertyDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();

    return (
        <div className="p-4">
            <PropertyDetailView
                propertyId={id}
                isEnergyConsultantView={false}
                baseRoute="/houseowner-portal"
            />
        </div>
    );
};

export default HouseOwnerPropertyDetail;
