import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const navigate = useNavigate();
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-800">Welcome to OnRamp</h1>
        <p className="text-gray-500 mt-2">Select a project from the sidebar to get started.</p>
      </div>
    </div>
  );
}
