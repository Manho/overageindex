// Localized Markdown Reconciliation Sheet generator for all 8 locales.
// Delegates directly to locked src/engine/markdown.mjs for English ('en') to guarantee byte parity,
// and uses the active locale dictionary for localized headings, exclusions, statuses, and legal footnotes.

import { buildMarkdownReconciliation } from './markdown.mjs';
import { fmt } from './i18n/format.mjs';

export function buildLocalizedMarkdown(sim, schema, dict, opts = {}) {
  const { includeSources = true, origin = 'https://overageindex.com' } = opts;

  if (!dict || dict.meta.code === 'en') {
    return buildMarkdownReconciliation(sim, schema, { includeSources });
  }

  const md = dict.markdown;
  if (!sim || !sim.ok) {
    return md.invalidMsg;
  }

  const inp = sim.inputs;
  const exp = sim.expanded;
  const qBaseText = inp.queryGB === null ? md.unknownRefused : `${inp.queryGB.formatNumber(2)} GB`;
  const qIncText = exp.incident.queryGB === null ? md.unknownRefused : `${exp.incident.queryGB.formatNumber(2)} GB`;
  const modeLabel =
    inp.spikeMode === 'baseline'
      ? md.modeBaseline
      : inp.spikeMode === 'sync'
        ? fmt(md.modeSync, {
            hours: inp.spikeWindowHours.formatNumber(0),
            factor: inp.spikeFactor.formatNumber(2)
          })
        : fmt(md.modePayload, {
            hours: inp.spikeWindowHours.formatNumber(0),
            factor: inp.spikeFactor.formatNumber(2)
          });

  const lines = [];
  lines.push(md.title);
  lines.push('');
  lines.push(`- **${md.statusLabel}**: ${fmt(md.statusValue, { verifiedAt: sim.verifiedAt })}`);
  lines.push(`- **${md.revisionLabel}**: \`${sim.revision}\` (${fmt(md.engineLabel, { engine: sim.engine })})`);
  lines.push(
    `- **${md.scopeLabel}**: ${fmt(md.scopeValue, {
      days: sim.scope.billingDays,
      hours: sim.scope.billingHours,
      region: sim.scope.region,
      channel: sim.scope.channel,
      retention: sim.scope.retentionDays,
      indexPct: sim.scope.indexPct,
      currency: sim.currency
    })}`
  );
  lines.push(
    `- **${md.baselineLabel}**: ${fmt(md.baselineValue, {
      gb: inp.ingestedGB.formatNumber(2),
      events: inp.indexedM.formatNumber(2),
      commit: inp.committedM.formatNumber(2),
      q: qBaseText
    })}`
  );
  lines.push(
    `- **${md.incidentLabel}**: ${fmt(md.incidentValue, {
      mode: modeLabel,
      gb: exp.incident.ingestedGB.formatNumber(2),
      extraGb: exp.delta.extraGB.formatNumber(2),
      events: exp.incident.indexedM.formatNumber(2),
      extraEvents: exp.delta.extraIndexedM.formatNumber(2),
      commit: exp.incident.committedM.formatNumber(2),
      q: qIncText
    })}`
  );
  lines.push('');
  lines.push(md.mainHeading);
  lines.push('');
  lines.push(`| ${md.tableHeaders.join(' | ')} |`);
  lines.push('|---|---:|---:|---:|---|---|');

  const referencedIds = new Set();

  for (const row of sim.rows) {
    for (const l of row.incident.lines) {
      for (const r of l.refs) referencedIds.add(r);
    }
    for (const r of row.incident.refs) referencedIds.add(r);

    const baseStr = row.baseline.total !== null ? row.baseline.total.formatUSD() : md.partialRefused;
    const incStr = row.incident.total !== null ? row.incident.total.formatUSD() : md.partialRefused;
    const deltaStr = row.delta !== null ? row.delta.formatUSD({ signed: true }) : md.refused;
    const statusText = dict.statusLabels[row.status] || row.status;
    const formulaSummary = row.incident.lines
      .map((l) => {
        const lbl = (dict.ledger.lineLabels && dict.ledger.lineLabels[`${row.planId}:${l.id}`]) || l.label;
        return `${lbl}: ${l.formulaText}`;
      })
      .join('; ');
    lines.push(`| ${row.displayName} | ${baseStr} | ${incStr} | ${deltaStr} | ${statusText} | ${formulaSummary} |`);
  }

  lines.push('');
  lines.push(md.exclusionsHeading);
  lines.push('');
  for (const item of md.exclusions) {
    lines.push(`- ${item}`);
  }

  if (includeSources && schema && schema.sources) {
    lines.push('');
    lines.push(md.sourcesHeading);
    lines.push('');
    for (const id of [...referencedIds].sort()) {
      const src = schema.sources[id];
      if (!src) continue;
      lines.push(`- **${src.vendor}** (${id}, ${md.verifiedWord} ${src.checkedAt}): ${src.section} — ${src.url}`);
    }
  }

  lines.push('');
  lines.push(md.disclaimerHeading);
  lines.push('');
  lines.push(`> ${dict.footer.legalDisclaimer}`);
  lines.push('');
  const canonicalUrl = `${origin}${dict.meta.homePath}`;
  lines.push(fmt(md.offlineLine, { url: canonicalUrl }));
  return lines.join('\n');
}
