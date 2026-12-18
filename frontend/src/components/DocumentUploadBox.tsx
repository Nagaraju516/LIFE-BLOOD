import React, { useState } from 'react';
import { FileUp, CheckCircle2, AlertTriangle } from 'lucide-react';
import { apiRequest } from '../services/apiClient';

interface Props {
  requestId?: number;
  documentType?: string;
  onUploaded?: (docId: number) => void;
}

export const DocumentUploadBox: React.FC<Props> = ({
  requestId,
  documentType = 'PRESCRIPTION',
  onUploaded,
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('documentType', documentType);
      if (requestId) fd.append('requestId', String(requestId));
      const res = await apiRequest<{ id: number; originalFilename: string }>('/documents', {
        method: 'POST',
        body: fd,
      });
      setUploadedName(res.originalFilename);
      onUploaded?.(res.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-xl border border-dashed border-slate-400 p-4 text-sm dark:border-slate-600">
      <label className="flex cursor-pointer items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
        <FileUp className="h-5 w-5 text-blood-600" />
        <span>{uploading ? 'Uploading...' : `Upload ${documentType.toLowerCase()} (PDF/PNG/JPG)`}</span>
        <input type="file" accept=".pdf,image/png,image/jpeg,image/webp" onChange={(e) => void handleFileChange(e)} className="hidden" />
      </label>
      {uploadedName && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          <span>Uploaded securely: {uploadedName}</span>
        </p>
      )}
      {errorMsg && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-red-700">
          <AlertTriangle className="h-4 w-4" />
          <span>{errorMsg}</span>
        </p>
      )}
    </div>
  );
};
