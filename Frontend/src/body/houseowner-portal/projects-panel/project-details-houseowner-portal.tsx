import { ProjectDetails } from "../../shared-components/project-details";
import { DocumentsForProject } from "../../shared-components/documents-for-project";

const ProjectDetailsHouseOwnerPortal = () => {
    
    return (
        <div className=''>
            <ProjectDetails />
            <DocumentsForProject isEnergyConsultantView={false} />
        </div>
    );
}

export default ProjectDetailsHouseOwnerPortal;