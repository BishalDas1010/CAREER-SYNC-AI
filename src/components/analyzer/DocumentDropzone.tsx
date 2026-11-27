import React, { useRef, useState } from 'react';
import { CheckCircle2, FileText, Trash2, UploadCloud } from 'lucide-react';
import { resumeService } from '../../services/resumeService';

interface DocumentDropzoneProps {
  title: string;
  subtitle: string;
  accept: string;
  acceptHint: string;
  selectedFileName?: string;
  selectedFileSize?: number;
  uploadProgress: number;
  previewText?: string;
  error?: string | null;
  onSelectFile: (file: File) => void;
  onRemoveFile: () => void;
  onLoadSample: () => void;
  sampleLabel: string;
}

export function DocumentDropzone({
  title,
  subtitle,
  accept,
  acceptHint,
  selectedFileName,
  selectedFileSize,
  uploadProgress,
  previewText,
  error,
  onSelectFile,
  onRemoveFile,
  onLoadSample,
  sampleLabel,
}: DocumentDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onSelectFile(file);
    }
  };

  const isUploading = uploadProgress > 0 && uploadProgress < 100;

  return (
    <div className="card stack-md">
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h3 className="section-title">{title}</h3>
          <p className="section-sub">{subtitle}</p>
        </div>
        {!selectedFileName && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onLoadSample}
            style={{ minHeight: 36, padding: '6px 10px', fontSize: 12.5, color: 'var(--primary)' }}
          >
            {sampleLabel}
          </button>
        )}
      </div>

      {!selectedFileName ? (
        <div
          className={`dropzone${isDragOver ? ' drag-over' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)',
              marginBottom: 10,
            }}
            aria-hidden="true"
          >
            <UploadCloud size={20} />
          </div>
          <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>
            Drag and drop file here
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 3 }}>
            {acceptHint}
          </div>
          <div style={{ marginTop: 14 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={(e) => {
                e.stopPropagation();
                inputRef.current?.click();
              }}
              style={{ minHeight: 38, padding: '7px 14px', fontSize: 13 }}
            >
              Browse files
            </button>
          </div>
        </div>
      ) : (
        <div className="stack-sm">
          <div className="file-selected-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor: 'var(--primary-soft)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <FileText size={19} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: 14,
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {selectedFileName}
                </div>
                <div
                  className="tabular-nums"
                  style={{
                    fontSize: 12.5,
                    color: 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span>
                    {selectedFileSize !== undefined
                      ? resumeService.formatFileSize(selectedFileSize)
                      : 'Ready'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      color: isUploading ? 'var(--primary)' : 'var(--success)',
                      fontWeight: 600,
                    }}
                  >
                    {!isUploading && <CheckCircle2 size={13} />}
                    {isUploading ? `Uploading ${uploadProgress}%` : 'Ready'}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={onRemoveFile}
              aria-label={`Remove ${selectedFileName}`}
              title="Remove file"
              style={{ color: 'var(--error)' }}
            >
              <Trash2 size={16} />
            </button>
          </div>

          {isUploading && (
            <div className="progress-track" aria-label="Upload progress">
              <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
            </div>
          )}

          {previewText && (
            <div
              style={{
                padding: 12,
                borderRadius: 10,
                backgroundColor: 'var(--bg-canvas)',
                border: '1px solid var(--border-hairline)',
                fontSize: 12.5,
                color: 'var(--text-secondary)',
                maxHeight: 132,
                overflowY: 'auto',
                whiteSpace: 'pre-wrap',
                lineHeight: 1.5,
              }}
            >
              {previewText}
            </div>
          )}
        </div>
      )}

      {error && <div className="error-text">{error}</div>}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
    </div>
  );
}
