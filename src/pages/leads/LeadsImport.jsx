import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Papa from "papaparse";
import API from "@/services/index";
import Select from "@/components/form/Select";
import TextInput from "@/components/form/TextInput";
import Button from "@/components/ui/Button";
import { buttonClass } from "@/components/ui/buttonClass";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import Notification from "@/components/ui/Notification";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";

const OTHER_SOURCE_VALUE = "__other__";

// Same limit as the server, which gets the rows as JSON (larger than the CSV)
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const NOTE_LABELS = {
  empty_row: "Row is completely empty",
  missing_contact_method: "No email or phone provided",
  missing_name: "No first or last name provided",
  invalid_email_format: "Email format is invalid",
  duplicate_email_in_file: "Duplicate email within this file",
  duplicate_phone_in_file: "Duplicate phone within this file",
  duplicate_email_in_db: "Email already exists in your leads",
  duplicate_phone_in_db: "Phone already exists in your leads",
};

const describeNote = (note) => NOTE_LABELS[note] || note;

const Step = ({ number, title, done, children }) => (
  <li className="card flex gap-4 p-5">
    <span
      className={`flex size-8 shrink-0 items-center justify-center rounded-full font-semibold tabular-nums ${
        done ? "bg-accent text-on-accent" : "bg-raised text-muted"
      }`}
      aria-hidden="true"
    >
      {done ? <Icon icon="lucide:check" width={16} /> : number}
    </span>
    <div className="min-w-0 flex-1">
      <h2 className="mb-2 font-display text-base leading-8 font-semibold">{title}</h2>
      {children}
    </div>
  </li>
);

const LeadsImport = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [schema, setSchema] = useState(null);
  const [schemaLoading, setSchemaLoading] = useState(false);

  const [sourceOptions, setSourceOptions] = useState([]);
  const [sourcesLoading, setSourcesLoading] = useState(false);

  const [file, setFile] = useState(null);
  const [rows, setRows] = useState([]);
  const [parseError, setParseError] = useState("");

  const [selectedFallbackSource, setSelectedFallbackSource] = useState("");
  const [otherFallbackSource, setOtherFallbackSource] = useState("");

  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);
  const [partialFailure, setPartialFailure] = useState(false);

  const [redirectIn, setRedirectIn] = useState(5);

  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const fetchSchema = async () => {
      setSchemaLoading(true);
      try {
        const res = await API.private.getLeadTemplateSchema();
        setSchema(res.data.data);
      } catch {
        Notification.error("Failed to load template");
      } finally {
        setSchemaLoading(false);
      }
    };

    const fetchSources = async () => {
      setSourcesLoading(true);
      try {
        const res = await API.private.getLeadSources();

        const rawSources = res?.data?.data || res?.data?.sources || res?.data || [];

        const mapped = Array.isArray(rawSources)
          ? rawSources
              .map((src) => ({
                value: src.value || src.label || "",
                label: src.label || src.value || "",
              }))
              .filter((src) => src.value && src.label)
          : [];

        const uniqueMap = new Map();
        mapped.forEach((item) => {
          if (!uniqueMap.has(item.value)) {
            uniqueMap.set(item.value, item);
          }
        });

        const finalOptions = [
          ...Array.from(uniqueMap.values()).sort((a, b) => a.label.localeCompare(b.label)),
          { value: OTHER_SOURCE_VALUE, label: "Other" },
        ];

        setSourceOptions(finalOptions);
      } catch {
        Notification.error("Failed to load sources");
        setSourceOptions([{ value: OTHER_SOURCE_VALUE, label: "Other" }]);
      } finally {
        setSourcesLoading(false);
      }
    };

    fetchSchema();
    fetchSources();
  }, []);

  useEffect(() => {
    if (!result?.success) return;

    setRedirectIn(5);

    const interval = setInterval(() => {
      setRedirectIn((s) => (s > 1 ? s - 1 : 0));
    }, 1000);

    const timeout = setTimeout(() => {
      navigate("/admin/leads");
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [result?.success, navigate]);

  useEffect(() => {
    if (!importing) return;

    const warnBeforeLeaving = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [importing]);

  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const onDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const f = e.dataTransfer.files[0];
      await handleFileSelected(f);
      e.dataTransfer.clearData();
    }
  };

  const handleFilePick = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    await handleFileSelected(f);
  };

  const handleFileSelected = async (f) => {
    setFile(f);
    setParseError("");
    setRows([]);
    setResult(null);
    setPartialFailure(false);

    const name = f.name.toLowerCase();
    if (!name.endsWith(".csv")) {
      setParseError("Only .csv files are supported.");
      return;
    }

    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      complete: (res) => {
        const data = res?.data || [];
        setRows(data);
      },
      error: () => {
        setParseError("Failed to parse CSV file.");
      },
    });
  };

  const previewRows = useMemo(() => rows.slice(0, 5), [rows]);

  const previewHeaders = useMemo(() => {
    if (previewRows.length === 0) return [];

    const set = new Set();
    previewRows.forEach((r) => Object.keys(r).forEach((k) => set.add(k)));

    const schemaOrder = schema?.fields || [];

    return [...schemaOrder.filter((f) => set.has(f)), ...Array.from(set).filter((k) => !schemaOrder.includes(k))];
  }, [previewRows, schema]);

  const resolvedFallbackSource = useMemo(() => {
    if (selectedFallbackSource === OTHER_SOURCE_VALUE) {
      return otherFallbackSource.trim();
    }
    return selectedFallbackSource.trim();
  }, [selectedFallbackSource, otherFallbackSource]);

  const handleImport = async () => {
    if (rows.length === 0) {
      Notification.error("No rows parsed. Upload a valid CSV first.");
      return;
    }

    if (selectedFallbackSource === OTHER_SOURCE_VALUE && !otherFallbackSource.trim()) {
      Notification.error("Enter a name for the new source.");
      return;
    }

    const payload = {
      leads: rows,
      fallback_source: resolvedFallbackSource || undefined,
    };

    if (new Blob([JSON.stringify(payload)]).size > MAX_UPLOAD_BYTES) {
      Notification.error(
        "This file is too large to import in one go. Split it into smaller files and import them one by one.",
      );
      return;
    }

    setImporting(true);
    setResult(null);
    setPartialFailure(false);

    try {
      const res = await API.private.importLeads(payload);

      Notification.success(res.data.data.message);
      setResult({ success: true, ...res.data.data });
    } catch (err) {
      const status = err.response?.status;
      const error = err.response?.data?.error || "The server did not confirm the import.";

      // Without a clear answer the server may have saved some batches, or still be working.
      setPartialFailure(!status || status >= 500);

      Notification.error(error);
      setResult({
        success: false,
        error,
        details: err.response?.data?.details,
      });
    } finally {
      setImporting(false);
    }
  };

  const handleDownloadTemplate = () => {
    if (!schema?.fields) return;

    const headers = schema.fields;
    const sample = headers.map((h) => {
      if (h === "status") return schema.defaults?.status ?? "New";
      if (h === "source") return "";
      return "";
    });

    const csv = [headers.join(","), sample.join(",")].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "leads_template.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const notesList = (notes) => (
    <ul className="mt-3 max-h-64 space-y-1 overflow-y-auto text-[13px] app-scrollbar">
      {notes.map((n, idx) => (
        <li key={idx}>
          <span className="text-muted tabular-nums">Row {n.index + 1}:</span>{" "}
          {n.email || n.phone ? `${n.email || n.phone}, ` : ""}
          {describeNote(n.note).toLowerCase()}
        </li>
      ))}
    </ul>
  );

  const sourceMissing = selectedFallbackSource === OTHER_SOURCE_VALUE && !otherFallbackSource.trim();

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/admin/leads"
          className="mb-3 inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-ink"
        >
          <Icon icon="lucide:chevron-left" width={16} />
          Leads
        </Link>
        <PageHeader title="Import leads" description="Add many leads at once from a CSV file." />
      </div>

      {result &&
        (result.success ? (
          <section className="card border-accent/40 p-5" aria-live="polite">
            <div className="flex items-start gap-3">
              <Icon icon="lucide:circle-check" width={22} className="text-accent-ink" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{result.message || "Import finished."}</p>
                {result.summary && (
                  <dl className="mt-4 grid max-w-lg grid-cols-3 gap-3">
                    {[
                      ["In the file", result.summary.attempted],
                      ["Imported", result.summary.inserted],
                      ["Skipped", result.summary.duplicates_or_skipped],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-xl bg-raised p-3">
                        <dt className="text-[13px] text-muted">{label}</dt>
                        <dd className="mt-1 font-display text-2xl font-semibold tabular-nums">{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {result.notes?.length > 0 && (
                  <details className="mt-4">
                    <summary className="cursor-pointer font-medium">Why rows were skipped</summary>
                    {notesList(result.notes)}
                  </details>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Link to="/admin/leads" className={buttonClass()}>
                    Go to leads
                  </Link>
                  <span className="text-[13px] text-muted tabular-nums">Opening by itself in {redirectIn} s</span>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="card border-danger/40 p-5" role="alert">
            <div className="flex items-start gap-3">
              <Icon icon="lucide:circle-alert" width={22} className="text-danger-ink" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{partialFailure ? "Import not confirmed" : "Import failed"}</p>
                <p className="mt-1 text-muted">{result.error}</p>
                {partialFailure && (
                  <div className="mt-3 rounded-xl bg-warning-soft p-4 text-warning-ink">
                    <p className="font-medium">Some leads may have been imported</p>
                    <p className="mt-1">
                      Wait a few minutes, then upload the same file again. This is safe, because leads that are already
                      saved are skipped.
                    </p>
                    <Link to="/admin/leads" className={`${buttonClass("secondary", "sm")} mt-3`}>
                      Check the leads list
                    </Link>
                  </div>
                )}
                {result.details?.notes?.length > 0 && notesList(result.details.notes)}
              </div>
            </div>
          </section>
        ))}

      <ol className="space-y-4">
        <Step number={1} title="Get the file ready" done={!!file}>
          <p className="text-muted">
            Use our template so the columns match. Each lead needs a name, and an email or a phone number.
          </p>
          {schema?.fields?.length > 0 && (
            <p className="mt-3 flex flex-wrap gap-1.5">
              {schema.fields.map((field) => (
                <code key={field} className="rounded-md bg-raised px-2 py-0.5 text-[13px]">
                  {field}
                </code>
              ))}
            </p>
          )}
          <Button
            variant="secondary"
            icon="lucide:file-down"
            className="mt-4"
            onClick={handleDownloadTemplate}
            disabled={!schema?.fields}
            loading={schemaLoading}
          >
            Download template
          </Button>
        </Step>

        <Step number={2} title="Upload it" done={rows.length > 0}>
          <div
            className={`flex flex-col items-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
              isDragging ? "border-accent bg-accent-soft" : "border-line-strong"
            }`}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="sr-only"
              onChange={handleFilePick}
              aria-label="CSV file"
            />
            <Icon icon="lucide:file-spreadsheet" width={28} className="text-faint" />
            <p className="mt-3 font-medium">{file ? file.name : "Drop the CSV file here"}</p>
            <p className="mt-1 text-[13px] text-muted">
              {rows.length > 0 ? `${rows.length.toLocaleString()} rows found` : "or choose it from your computer"}
            </p>
            <Button variant="secondary" size="sm" className="mt-4" onClick={() => fileInputRef.current?.click()}>
              {file ? "Choose another file" : "Choose file"}
            </Button>
            {parseError && <p className="mt-3 text-[13px] text-danger-ink">{parseError}</p>}
          </div>

          {rows.length > 0 && (
            <div className="mt-4 overflow-hidden rounded-xl border border-line">
              <p className="border-b border-line bg-raised px-4 py-2 text-[13px] text-muted">The first 5 rows</p>
              <div className="overflow-x-auto app-scrollbar">
                <table className="min-w-full text-[13px]">
                  <thead>
                    <tr className="border-b border-line text-left text-muted">
                      {previewHeaders.map((h) => (
                        <th key={h} className="px-4 py-2 font-medium whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {previewRows.map((r, i) => (
                      <tr key={i}>
                        {previewHeaders.map((h) => (
                          <td key={h} className="px-4 py-2 align-top whitespace-pre-wrap">
                            {String(r[h] ?? "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </Step>

        <Step number={3} title="Import" done={!!result?.success}>
          <div className="max-w-md space-y-4">
            <Select
              label="Source for leads without one in the file (optional)"
              value={selectedFallbackSource}
              onChange={(value) => {
                setSelectedFallbackSource(value);
                if (value !== OTHER_SOURCE_VALUE) setOtherFallbackSource("");
              }}
              options={sourceOptions}
              placeholder={sourcesLoading ? "Loading sources..." : "No source"}
              isDisabled={sourcesLoading}
              isClearable
            />
            {selectedFallbackSource === OTHER_SOURCE_VALUE && (
              <TextInput
                label="New source name"
                placeholder="e.g., LinkedIn"
                value={otherFallbackSource}
                onChange={(e) => setOtherFallbackSource(e.target.value)}
                error={sourceMissing ? "Enter a name for the new source" : undefined}
              />
            )}
            <p className="text-[13px] text-muted">
              Leads already in LeadHive (same email or phone) are skipped. Big files are saved 300 rows at a time.
            </p>
            <Button
              icon="lucide:upload"
              onClick={handleImport}
              disabled={rows.length === 0 || sourceMissing}
              loading={importing}
            >
              {rows.length > 0 ? `Import ${rows.length.toLocaleString()} rows` : "Import"}
            </Button>
          </div>
        </Step>
      </ol>

      {/* Also covers the menu, so nobody leaves by accident */}
      <Modal isOpen={importing} onClose={() => {}} title="Importing leads" size="sm" closeButton={false}>
        <Spinner message="Please keep this page open. Large files can take a few minutes." />
      </Modal>
    </div>
  );
};

export default LeadsImport;
