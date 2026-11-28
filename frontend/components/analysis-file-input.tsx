
"use client";

import {
  AlertCircle,
  Check,
  CloudUpload,
  FileText,
  LoaderCircle,
  X,
} from "lucide-react";
import { type DragEvent, useRef, useState } from "react";
import {
  analysisFormats,
  type AnalysisInputCheck,
  checkAnalysisInput,
} from "../lib/analysis-input";
import styles from "./analysis-workspace.module.css";

type FileState =
  | AnalysisInputCheck
  | { status: "empty" }
  | { status: "checking"; name: string };

type Variant = {
  chromosome: string;
  position: number;
  id: string;
  reference: string;
  alternate: string;
  quality: string;
  filter: string;
  genotype?: string;
};

type TranscriptConsequence = {
  gene_symbol?: string;
  transcript_id?: string;
  consequence_terms?: string[];
  impact?: string;
  amino_acids?: string;
  protein_start?: number;
  sift_prediction?: string;
  sift_score?: number;
  polyphen_prediction?: string;
  polyphen_score?: number;
};

type Annotation = {
  id?: string;
  assembly_name?: string;
  most_severe_consequence?: string;
  transcript_consequences?: TranscriptConsequence[];
};

type ClinVarRecord = {
  accession?: string;
  title?: string;
  clinical_significance?: string | Record<string, unknown>;
  trait_set?: unknown[];
};

type ClinVarResult = {
  status: string;
  query?: string;
  records: ClinVarRecord[];
  error?: string;
  variant?: Variant;
};

export type UploadResult = {
  filename: string;
  number_of_variants: number;
  variants: Variant[];
  annotations: Annotation[];
  clinvar_results?: ClinVarResult[];
  interpretation?: string;
  interpretationError?: string;
};

export function AnalysisFileInput({
  selectedAnalysis,
  onResult,
}: {
  selectedAnalysis: string;
  onResult: (result: UploadResult | null) => void;
}) {
  const [state, setState] = useState<FileState>({ status: "empty" });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [result, setResult] = useState<UploadResult | null>(null);

  const fileInput = useRef<HTMLInputElement>(null);
  const chooseButton = useRef<HTMLButtonElement>(null);
  const dragDepth = useRef(0);
  const selection = useRef(0);

  async function selectFiles(files: FileList | null) {
    if (!files?.length) return;

    const version = ++selection.current;
    setResult(null);
    onResult(null);
    setUploadError("");
    setSelectedFile(null);

    if (files.length !== 1) {
      setState({
        status: "error",
        message: "Choose one file at a time.",
      });
      return;
    }

    const file = files[0];
    setState({ status: "checking", name: file.name });

    try {
      const check = await checkAnalysisInput(file);

      if (selection.current !== version) return;

      setState(check);

      if (check.status === "ready") {
        setSelectedFile(file);
      }
    } catch {
      if (selection.current === version) {
        setState({
          status: "error",
          message: "The browser couldn’t read this file. Choose it again.",
        });
      }
    }
  }


async function runAnalysis() {
  if (!selectedFile || uploading) return;

  if (selectedFile.name.toLowerCase().endsWith(".vcf.gz")) {
    setUploadError(
      "Compressed VCF files (.vcf.gz) are not supported yet. Please upload an uncompressed .vcf file."
    );
    return;
  }

  setUploading(true);
  setUploadError("");
  setResult(null);

  try {
    // 1. Upload and analyze the VCF file
    const formData = new FormData();
    formData.append("file", selectedFile);

    const response = await fetch("/api/explore/upload-vcf", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "The upload failed.");
    }

    const analysisResult = data as UploadResult;

    // 2. Select the first variant and its annotations
    const firstVariant = analysisResult.variants[0];

    const firstAnnotation =
      analysisResult.annotations.find(
        (annotation) => annotation.id === firstVariant?.id
      ) ?? analysisResult.annotations[0];

    const firstClinVar =
      analysisResult.clinvar_results?.find(
        (item) => item.variant?.id === firstVariant?.id
      ) ?? analysisResult.clinvar_results?.[0];

    if (!firstVariant) {
      throw new Error("No variants were found in the uploaded file.");
    }

    // 3. Ask the local AI to interpret the real analysis data
    try {
     const aiResponse = await fetch("/api/explore/interpret", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vep_data: {
            variant: firstVariant,
            annotation: firstAnnotation ?? null,
          },
          clinvar_data: firstClinVar ?? {
            status: "not_found",
            records: [],
          },
        }),
      });

      const aiData = await aiResponse.json();

      if (!aiResponse.ok) {
        throw new Error(
          aiData.detail || "AI interpretation failed."
        );
      }

      analysisResult.interpretation = aiData.interpretation;
    } catch (error) {
      analysisResult.interpretationError =
        error instanceof Error
          ? error.message
          : "AI interpretation is currently unavailable.";
    }

    // 4. Send the complete result to the parent component
    setResult(analysisResult);
    onResult(analysisResult);

  } catch (error) {
    setUploadError(
      error instanceof Error
        ? error.message
        : "Something went wrong during upload."
    );
  } finally {
    setUploading(false);
  }
}

  function onDragEnter(event: DragEvent<HTMLDivElement>) {
    if (!event.dataTransfer.types.includes("Files")) return;

    event.preventDefault();
    dragDepth.current += 1;
    setDragging(true);
  }

  function onDragLeave(event: DragEvent<HTMLDivElement>) {
    if (!event.dataTransfer.types.includes("Files")) return;

    dragDepth.current = Math.max(0, dragDepth.current - 1);

    if (dragDepth.current === 0) {
      setDragging(false);
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    void selectFiles(event.dataTransfer.files);
  }

  function removeFile() {
    selection.current += 1;
    setState({ status: "empty" });
    setSelectedFile(null);
    setResult(null);
    setUploadError("");
    chooseButton.current?.focus();
  }

  return (
    <section
      id="analysis-upload"
      className={`${styles.panel} ${styles.uploadPanel}`}
      aria-labelledby="upload-heading"
      tabIndex={-1}
    >
      <div className={styles.panelHeading}>
        <span className={styles.sectionIcon}>
          <FileText size={18} aria-hidden="true" />
        </span>

        <div>
          <h2 id="upload-heading">Upload genetic data</h2>
          <p>Choose a file for genetic variant analysis.</p>
        </div>
      </div>

      <div
        className={styles.dropZone}
        data-dragging={dragging}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={(event) => {
          if (!event.dataTransfer.types.includes("Files")) return;

          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        }}
        onDrop={onDrop}
      >
        <CloudUpload size={28} strokeWidth={1.65} aria-hidden="true" />
        <p>Drop a variant file here</p>

        <input
          ref={fileInput}
          type="file"
          accept={analysisFormats.map(({ extension }) => extension).join(",")}
          hidden
          onChange={(event) => {
            void selectFiles(event.currentTarget.files);
            event.currentTarget.value = "";
          }}
        />

        <button
          ref={chooseButton}
          className={styles.chooseButton}
          type="button"
          onClick={() => fileInput.current?.click()}
        >
          {state.status === "ready" ? "Replace file" : "Choose file"}
        </button>
      </div>

      <div aria-live="polite">
        {state.status === "checking" && (
          <p className={styles.fileMessage}>
            <LoaderCircle
              size={17}
              className="motion-safe:animate-spin"
            />
            <span>Checking {state.name}…</span>
          </p>
        )}

        {state.status === "error" && (
          <p className={`${styles.fileMessage} ${styles.fileError}`}>
            <AlertCircle size={17} />
            <span>{state.message}</span>
          </p>
        )}

        {state.status === "ready" && (
          <div className={styles.fileReady}>
            <Check size={18} />

            <div>
              <p>
                <strong>{state.input.name}</strong>
                <span>
                  {" "}· {state.input.bytes.toLocaleString("en")} bytes
                </span>
              </p>
              <p>{state.input.check}</p>
            </div>

            <button
              type="button"
              onClick={removeFile}
              className={styles.removeButton}
              aria-label="Remove selected file"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {uploadError && (
          <p className={`${styles.fileMessage} ${styles.fileError}`}>
            <AlertCircle size={17} />
            <span>{uploadError}</span>
          </p>
        )}
      </div>

      <div className={styles.formats}>
        <h3>Supported file formats</h3>

        <dl>
          {analysisFormats.map(({ extension, description }) => (
            <div key={extension}>
              <dt>
                <code>{extension}</code>
              </dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={styles.uploadActions}>
        <button
          className={styles.runButton}
          type="button"
          disabled={state.status !== "ready" || uploading}
          onClick={runAnalysis}
        >
          {uploading ? (
            <>
              <LoaderCircle
                size={15}
                className="motion-safe:animate-spin"
              />
              Uploading…
            </>
          ) : (
            "Run analysis"
          )}
        </button>

        <p>
          {uploading
            ? "Sending your file to the Genova server…"
            : "Upload your VCF file to extract its variants."}
        </p>
      </div>

      {/* ANALYSIS RESULTS */}
    </section>
  );
}
