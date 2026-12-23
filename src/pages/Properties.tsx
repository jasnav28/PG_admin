import { useQuery } from '@tanstack/react-query';
import { api } from '../api';

export default function Properties() {
  const { data } = useQuery({ queryKey: ['admin-properties'], queryFn: async () => (await api.get('/admin/properties')).data.data });
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">All Properties</h1>
      <div className="bg-white rounded shadow overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100"><tr><th className="p-2 text-left">Name</th><th className="p-2 text-left">Owner</th><th className="p-2 text-left">City</th><th className="p-2 text-left">Status</th></tr></thead>
          <tbody>
            {(data || []).map((p: any) => (
              <tr key={p.id} className="border-t">
                <td className="p-2">{p.name}</td>
                <td className="p-2">{p.tenant?.name}</td>
                <td className="p-2">{p.city}</td>
                <td className="p-2 capitalize">{p.tenant?.isActive === false ? 'Suspended' : (p.status || 'active')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}