import {ProjectDetails} from "../../shared-components/project-details";
import { DocumentsForProject } from "../../shared-components/documents-for-project";

const ProjectDetailsEnergyConsultant: React.FC = () => {

    return (
        <div className="">
            <ProjectDetails energyConsultantView />
            <DocumentsForProject isEnergyConsultantView={true}/>
        </div>
    );
}

export default ProjectDetailsEnergyConsultant;