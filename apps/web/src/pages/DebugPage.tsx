import { useWorkspace } from '../hooks/useWorkspace';
import { useAuthStore } from '../stores/authStore';

export default function DebugPage() {
  const { token, user } = useAuthStore();
  const workspace = useWorkspace();

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Debug Information</h1>
      
      <div className="space-y-6">
        {/* Auth Info */}
        <div className="bg-gray-100 p-4 rounded">
          <h2 className="font-semibold mb-2">Auth Store</h2>
          <pre className="text-sm overflow-auto">
            {JSON.stringify({ token: token ? '***' : null, user }, null, 2)}
          </pre>
        </div>

        {/* Workspace Query Status */}
        <div className="bg-gray-100 p-4 rounded">
          <h2 className="font-semibold mb-2">Workspace Query</h2>
          <pre className="text-sm overflow-auto">
            {JSON.stringify({
              isLoading: workspace.isLoading,
              isError: workspace.isError,
              error: workspace.error?.message,
              dataAvailable: !!workspace.data,
              teams: workspace.data?.teams?.length ?? 0,
            }, null, 2)}
          </pre>
        </div>

        {/* Workspace Data */}
        {workspace.data && (
          <div className="bg-gray-100 p-4 rounded">
            <h2 className="font-semibold mb-2">Workspace Data</h2>
            <pre className="text-sm overflow-auto">
              {JSON.stringify({
                id: workspace.data.id,
                name: workspace.data.name,
                teams: workspace.data.teams?.map(t => ({
                  id: t.id,
                  name: t.name,
                  projectCount: t.projects?.length ?? 0,
                })),
              }, null, 2)}
            </pre>
          </div>
        )}

        {/* Error Details */}
        {workspace.isError && (
          <div className="bg-red-100 p-4 rounded border border-red-300">
            <h2 className="font-semibold mb-2 text-red-800">Error Details</h2>
            <pre className="text-sm overflow-auto text-red-700">
              {JSON.stringify(workspace.error, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
