"use client";
import GenovaChat from "./GenovaChat";
import { useState } from "react";
import {
  BookOpen,
  ClipboardCheck,
  CloudUpload,
  Database,
  ExternalLink,
  FileSearch,
  FlaskConical,
  MessageSquareText,
  Microscope,
} from "lucide-react";

import { AnalysisFileInput, type UploadResult } from "./analysis-file-input";
import styles from "./analysis-workspace.module.css";

const workflow = [
  { name: "Upload", status: "Local file check", icon: CloudUpload },
  { name: "Analyze", status: "In development", icon: Microscope },
  { name: "Interpret", status: "In development", icon: MessageSquareText },
  { name: "Review", status: "In development", icon: ClipboardCheck },
] as const;

export function AnalysisWorkspace() {
  const [analyzeOpen, setAnalyzeOpen] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState("VCF");
  const [result, setResult] = useState<UploadResult | null>(null);

  return (
    <div className={`shell ${styles.workspace}`}>

      {/* INTRO */}

      <section
        className={styles.intro}
        aria-labelledby="analysis-title"
      >
        <div>
          <p className="eyebrow">
            <FlaskConical
              size={16}
              strokeWidth={1.8}
              aria-hidden="true"
            />
            Genetic Analysis
          </p>

          <h1 id="analysis-title">
            From genetic data to{" "}
            <span>understandable insights.</span>
          </h1>

          <p className={styles.lead}>
            Prepare a variant file for analysis. Genova is designed
            to pair biological findings with plain-language
            explanations and links to the underlying evidence.
          </p>

          <a
            className={`primary-button ${styles.startButton}`}
            href="#analysis-upload"
          >
            <CloudUpload size={18} aria-hidden="true" />
            Start genetic analysis
          </a>
        </div>

        <aside
          className={styles.introStatus}
          aria-label="Workspace status"
        >
          <h2>Workspace status</h2>

          <dl>
            <div>
              <dt>File format check</dt>
              <dd className={styles.localStatus}>
                Available locally
              </dd>
            </div>

            <div>
              <dt>Analysis and interpretation</dt>
              <dd>In development</dd>
            </div>
          </dl>
        </aside>
      </section>

      {/* ANALYSIS WORKFLOW */}

      <section
        className={`${styles.panel} ${styles.workflow}`}
        aria-labelledby="workflow-heading"
      >
        <h2 id="workflow-heading">Analysis workflow</h2>

        <ol>
          {workflow.map(({ name, status, icon: Icon }, index) => (
            <li
              key={name}
              aria-current={index === 0 ? "step" : undefined}
            >
              {name === "Analyze" ? (
                <button
                  type="button"
                  onClick={() => setAnalyzeOpen(!analyzeOpen)}
                  aria-expanded={analyzeOpen}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    width: "100%",
                    padding: 0,
                    border: 0,
                    background: "transparent",
                    color: "inherit",
                    font: "inherit",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <span className={styles.stepIcon}>
                    <Icon
                      size={19}
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                  </span>

                  <div>
                    <strong>{name}</strong>
                    <span>
                      {analyzeOpen
                        ? "Click to close"
                        : "Click to explore"}
                    </span>
                  </div>

                  <span>{analyzeOpen ? "⌄" : "›"}</span>
                </button>
              ) : (
                <>
                  <span className={styles.stepIcon}>
                    <Icon
                      size={19}
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                  </span>

                  <div>
                    <strong>{name}</strong>
                    <span>{status}</span>
                  </div>
                </>
              )}
            </li>
          ))}
        </ol>

        {analyzeOpen && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: "12px",
              width: "100%",
              marginTop: "20px",
            }}
          >
            {[
              {
                name: "VCF",
                description: "Variant extraction",
              },
              {
                name: "VEP",
                description: "Variant annotation",
              },
              {
                name: "ClinVar",
                description: "Clinical information",
              },
            ].map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setSelectedAnalysis(item.name)}
                aria-pressed={selectedAnalysis === item.name}
                style={{
                  minWidth: 0,
                  padding: "18px 12px",
                  borderRadius: "12px",
                  border:
                    selectedAnalysis === item.name
                      ? "1px solid #9b7dff"
                      : "1px solid var(--border)",
                  background:
                    selectedAnalysis === item.name
                      ? "rgba(155, 125, 255, 0.15)"
                      : "transparent",
                  color: "inherit",
                  textAlign: "center",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
              >
                <strong
                  style={{
                    display: "block",
                    fontSize: "1.1rem",
                  }}
                >
                  {item.name}
                </strong>

                <span
                  style={{
                    display: "block",
                    marginTop: "5px",
                    opacity: 0.7,
                    fontSize: "0.85rem",
                    overflowWrap: "break-word",
                  }}
                >
                  {item.description}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
{analyzeOpen && result && (
  <section className={styles.panel}>
    <h2>{selectedAnalysis} Results</h2>

    {selectedAnalysis === "VCF" && (
      <>
        <p>File: {result.filename}</p>
        <p>Number of variants: {result.number_of_variants}</p>

        <table>
          <thead>
            <tr>
              <th>Chromosome</th>
              <th>Position</th>
              <th>REF</th>
              <th>ALT</th>
              <th>Genotype</th>
            </tr>
          </thead>
          <tbody>
            {result.variants.map((v, i) => (
              <tr key={i}>
                <td>{v.chromosome}</td>
                <td>{v.position}</td>
                <td>{v.reference}</td>
                <td>{v.alternate}</td>
                <td>{v.genotype ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    )}

    {selectedAnalysis === "VEP" && (
      result.annotations.map((annotation, i) => (
        <div key={i}>
          <h3>{annotation.id ?? "Variant"}</h3>
          <p>Assembly: {annotation.assembly_name}</p>
          <p>Consequence: {annotation.most_severe_consequence}</p>

          {annotation.transcript_consequences?.map((t, j) => (
            <div key={j}>
              <p>Gene: {t.gene_symbol}</p>
              <p>Transcript: {t.transcript_id}</p>
              <p>Consequence: {t.consequence_terms?.join(", ")}</p>
              <p>Impact: {t.impact}</p>
              <p>Amino acids: {t.amino_acids ?? "—"}</p>
              <p>SIFT: {t.sift_prediction ?? "—"}</p>
              <p>PolyPhen: {t.polyphen_prediction ?? "—"}</p>
            </div>
          ))}
        </div>
      ))
    )}

    {selectedAnalysis === "ClinVar" && (
      result.clinvar_results?.map((clinvar, i) => (
        <div key={i}>
          <h3>Variant: {clinvar.variant?.id ?? "Unknown"}</h3>

          {clinvar.status === "found" && clinvar.records.length > 0 ? (
            clinvar.records.map((record, j) => (
              <div key={j}>
                <p>Clinical significance: {typeof record.clinical_significance === "string" ? record.clinical_significance : "Not available"}</p>
                <p>Condition: {record.title ?? "Not available"}</p>
                <p>Accession: {record.accession ?? "Not available"}</p>
              </div>
            ))
          ) : (
            <p>
              {clinvar.status === "no_record"
                ? "No ClinVar record found."
                : "ClinVar data currently unavailable."}
            </p>
          )}
        </div>
      ))
    )}
  </section>
)}
      {/* UPLOAD AND RESULTS */}

      <div className={styles.columns}>

        <AnalysisFileInput
        selectedAnalysis={selectedAnalysis}
        onResult={setResult}
        />

        <section
          className={styles.panel}
          aria-labelledby="review-heading"
        >
         
{result ? (
  <div className={styles.emptyStack}>
    <div className={styles.emptyState}>
      <FileSearch
        size={20}
        strokeWidth={1.7}
        aria-hidden="true"
      />

      <div>
        <h3>Biological findings</h3>

        <p>
          {result.number_of_variants} variants detected in{" "}
          {result.filename}.
        </p>

        <p>
          {result.annotations.length} variants annotated by VEP.
        </p>

        <p>
          {result.clinvar_results?.length ?? 0} ClinVar results available.
        </p>
      </div>
    </div>

    <div className={styles.emptyState}>
      <MessageSquareText
        size={20}
        strokeWidth={1.7}
        aria-hidden="true"
      />

      <div>
        <h3>AI interpretation</h3>

        {result.interpretation ? (
          <div
            style={{
              whiteSpace: "pre-wrap",
              lineHeight: 1.7,
              overflowWrap: "anywhere",
            }}
          >
            {result.interpretation}
          </div>
        ) : result.interpretationError ? (
          <p>
            AI interpretation unavailable:{" "}
            {result.interpretationError}
          </p>
        ) : (
          <p>
            No AI interpretation available yet.
          </p>
        )}
      </div>
    </div>
  </div>
) : (
  <div className={styles.emptyStack}>
    <div className={styles.emptyState}>
      <FileSearch
        size={20}
        strokeWidth={1.7}
        aria-hidden="true"
      />

      <div>
        <h3>Biological findings</h3>
        <p>
          No findings yet. Upload a VCF file to begin.
        </p>
      </div>
    </div>

    <div className={styles.emptyState}>
      <MessageSquareText
        size={20}
        strokeWidth={1.7}
        aria-hidden="true"
      />

      <div>
        <h3>AI interpretation</h3>
        <p>
          Your AI-generated interpretation will appear here.
        </p>
      </div>
    </div>
  </div>
)}

        </section>
            </div>

      {/* GENOVA AI CHAT */}

      {result && (
        <section className={styles.panel}>
          <GenovaChat
            vepData={{
              ...(result.annotations[0] ?? {}),
            }}
            clinvarData={{
              ...(result.clinvar_results?.[0] ?? {}),
            }}
          />
        </section>
      )}

      {/* SCIENTIFIC EVIDENCE */}

      <section
        className={`${styles.panel} ${styles.evidence}`}
        aria-labelledby="evidence-heading"
      >
        <div className={styles.panelHeading}>
          <span className={styles.sectionIcon}>
            <BookOpen size={18} aria-hidden="true" />
          </span>

          <div>
            <h2 id="evidence-heading">
              Scientific evidence
            </h2>

            <p>
              Before AI interpretation, Genova will look for
              source records that match the reported variant and
              reference assembly. The review will show available
              record links, accessions, review statuses, and
              conflicts.
            </p>
          </div>
        </div>

        <ul className={styles.evidenceLinks}>
          <li>
            <a
              href="https://www.ncbi.nlm.nih.gov/clinvar/intro/"
              target="_blank"
              rel="noreferrer"
            >
              <Database size={17} aria-hidden="true" />
              <span>
                <strong>ClinVar</strong>
                <small>Variant classifications</small>
              </span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </li>

          <li>
            <a
              href="https://www.ncbi.nlm.nih.gov/gene/"
              target="_blank"
              rel="noreferrer"
            >
              <Database size={17} aria-hidden="true" />
              <span>
                <strong>NCBI Gene</strong>
                <small>Gene records</small>
              </span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </li>
        </ul>
      </section>

    </div>
  );
}
