import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { STANDARD_FIELDS } from '../../types';

interface ColumnMappingProps {
  onComplete: () => void;
}

const fieldLabels: Record<string, string> = {
  name: 'Name',
  phone: 'Phone',
  city: 'City',
  source: 'Source',
  status: 'Status',
  date: 'Date',
};

export default function ColumnMapping({ onComplete }: ColumnMappingProps) {
  const { filePreview, columnMapping, setColumnMapping, applyMapping, isLoading } = useData();
  const navigate = useNavigate();

  const handleApply = () => {
    applyMapping();
    onComplete();
    setTimeout(() => navigate('/'), 800);
  };

  if (!filePreview) return null;

  return (
    <div className="card p-5 animate-fade-in">
      <h3 className="card-title mb-1 text-text-primary">Column Mapping</h3>
      <p className="text-text-secondary text-sm mb-6">
        Match your file columns to the standard fields below
      </p>

      <div className="grid grid-cols-2 gap-4">
        {STANDARD_FIELDS.map((field) => (
          <div key={field} className="flex flex-col gap-1">
            <label className="section-label text-xs">{fieldLabels[field]}</label>
            <select
              className="input-field"
              value={columnMapping[field]}
              onChange={(e) =>
                setColumnMapping({ ...columnMapping, [field]: e.target.value })
              }
            >
              <option value="">— Select Column —</option>
              {filePreview.columns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <button type="button" className="btn-secondary" onClick={onComplete}>
          Cancel
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={handleApply}
          disabled={isLoading || !columnMapping.name}
        >
          {isLoading ? 'Processing...' : 'Apply Mapping & Go to Dashboard'}
        </button>
      </div>
    </div>
  );
}
