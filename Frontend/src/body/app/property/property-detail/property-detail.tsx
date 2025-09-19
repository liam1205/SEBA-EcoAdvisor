// Example usage in Energy Consultant App (with edit capabilities)
import { useParams } from 'react-router-dom';
import PropertyDetailView from '../../../shared-components/property-detail-view';

const AppPropertyDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();

    return (
        <div className="p-4">
            <PropertyDetailView
                propertyId={id}
                isEnergyConsultantView={true}
                baseRoute="/app"
            />
        </div>
    );
};

export default AppPropertyDetail;
