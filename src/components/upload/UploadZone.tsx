import { useCallback, useState } from 'react';
import { useData } from '../../context/DataContext';
import { parseFile, guessColumnMapping } from '../../utils/dataProcessing';
import ColumnMapping from './ColumnMapping';

export default function UploadZone() {
  const { setRawData, setColumnMapping, filePreview, addToast } = useData();
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [showMapping, setShowMapping] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!['csv', 'xlsx', 'xls'].includes(ext ?? '')) {
        addToast('Unsupported file format. Use .csv, .xlsx, or .xls', 'error');
        return;
      }

      setIsParsing(true);
      try {
        const { data, columns } = await parseFile(file);
        setRawData(data, {
          fileName: file.name,
          rowCount: data.length,
          columnCount: columns.length,
          columns,
        });
        setColumnMapping(guessColumnMapping(columns));
        setShowMapping(true);
        addToast(`File "${file.name}" uploaded successfully`, 'success');
      } catch {
        addToast('Failed to parse file. Please check the format.', 'error');
      } finally {
        setIsParsing(false);
      }
    },
    [setRawData, setColumnMapping, addToast]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`relative flex flex-col items-center justify-center min-h-[320px] rounded-xl border-2 border-dashed transition-all duration-200 cursor-pointer ${
          isDragging
            ? 'border-accent-teal bg-[rgba(0,229,176,0.08)]'
            : 'border-border bg-navy-card hover:border-accent-teal/50'
        }`}
      >
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={onFileSelect}
          className="absolute inset-0 opacity-0 cursor-pointer"
          disabled={isParsing}
        />

        <div className="text-accent-teal mb-4">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 16V4m0 0L8 8m4-4 4 4" />
            <path d="M3 16v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2" />
          </svg>
        </div>

        <p className="font-display font-medium text-text-primary uppercase tracking-wider text-lg">
          {isParsing ? 'Processing File...' : 'Drop Your CSV or Excel File Here'}
        </p>
        <p className="text-text-secondary text-sm mt-2">Supported: .csv, .xlsx, .xls</p>
      </div>

      {filePreview && (
        <div className="card p-5">
          <h3 className="card-title mb-4">File Preview</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-text-secondary text-xs uppercase tracking-wider mb-1">File Name</p>
              <p className="text-text-primary font-mono text-sm">{filePreview.fileName}</p>
            </div>
            <div>
              <p className="text-text-secondary text-xs uppercase tracking-wider mb-1">Row Count</p>
              <p className="kpi-number text-xl">{filePreview.rowCount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-text-secondary text-xs uppercase tracking-wider mb-1">Column Count</p>
              <p className="kpi-number text-xl">{filePreview.columnCount}</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-text-secondary text-xs uppercase tracking-wider mb-2">Columns Detected</p>
            <div className="flex flex-wrap gap-2">
              {filePreview.columns.map((col) => (
                <span
                  key={col}
                  className="px-2 py-1 rounded-lg bg-navy-main border border-border text-text-secondary text-xs font-mono"
                >
                  {col}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {showMapping && filePreview && <ColumnMapping onComplete={() => setShowMapping(false)} />}
    </div>
  );
}
