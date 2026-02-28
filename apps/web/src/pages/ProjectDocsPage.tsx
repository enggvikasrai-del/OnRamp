import { useParams } from 'react-router-dom';
import DocEditor from '../components/docs/DocEditor';

export default function ProjectDocsPage() {
  const { projectId } = useParams<{ projectId: string }>();

  if (!projectId) return <div className="flex items-center justify-center h-full text-gray-500">Project not found</div>;

  return <DocEditor projectId={projectId} />;
}
