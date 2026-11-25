// Copyright (c) 2026, FinByz Tech Pvt Ltd and contributors
// For license information, please see license.txt

const PMC_COLORS = { Match: "green", Review: "orange", Mismatch: "red" };

frappe.ui.form.on("PO Match Check", {
	refresh(frm) {
		const color = PMC_COLORS[frm.doc.overall_status];
		if (color) frm.dashboard.set_headline_alert(`${__(frm.doc.overall_status)}: ${frm.doc.mismatch_count || 0} mismatch, ${frm.doc.review_count || 0} review`, color);
		render_match_board(frm);
	},
	po_total: render_match_board,
	so_total: render_match_board,
	gap_note: render_match_board,
});

frappe.ui.form.on("PO Match Check Item", {
	status: render_match_board,
	po_value: render_match_board,
	quotation_value: render_match_board,
	so_value: render_match_board,
	remark: render_match_board,
	checks_remove: render_match_board,
});

function render_match_board(frm) {
	const field = frm.get_field("match_board");
	if (!field) return;
	const esc = (v) => frappe.utils.escape_html(v || "");
	const rows = frm.doc.checks || [];
	const count = (s) => rows.filter((r) => r.status === s).length;
	const fmt = (v) => format_currency(v || 0, frappe.defaults.get_default("currency"));
	const po = flt(frm.doc.po_total), so = flt(frm.doc.so_total);
	const max = Math.max(po, so) || 1;
	const gap = so - po;

	const card = (label, value, color) => `
		<div class="pmc-card">
			<div class="pmc-card-label">${label}</div>
			<div class="pmc-card-value" style="color: var(--text-on-${color}, var(--text-color))">${value}</div>
		</div>`;
	const bar = (label, val, base) => `
		<div class="pmc-bar-row">
			<span class="pmc-bar-label">${label}</span>
			<div class="pmc-bar-track">
				<div class="pmc-bar-fill" style="width:${(Math.min(val, base) / max) * 100}%; background: var(--green-400, #48bb78)"></div>
				${val > base ? `<div class="pmc-bar-fill" style="width:${((val - base) / max) * 100}%; background: var(--red-400, #f56565)"></div>` : ""}
			</div>
			<span class="pmc-bar-value">${fmt(val)}</span>
		</div>`;
	const pill = (s) => `<span class="indicator-pill ${PMC_COLORS[s] || "gray"}">${__(s || "")}</span>`;

	const table_rows = rows.map((r) => {
		const red = r.status !== "Match" ? "pmc-diff" : "";
		return `<tr class="pmc-row-${(r.status || "").toLowerCase()}">
			<td class="pmc-check">${esc(r.check_name)}</td>
			<td>${esc(r.po_value)}</td>
			<td class="${red}">${esc(r.quotation_value)}</td>
			<td class="${red}">${esc(r.so_value)}</td>
			<td>${pill(r.status)}</td>
			<td class="text-muted">${esc(r.remark)}</td>
		</tr>`;
	}).join("");

	field.$wrapper.html(`
		<style>
			.pmc-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:20px}
			.pmc-card{background:var(--control-bg);border-radius:var(--border-radius-md);padding:12px 16px}
			.pmc-card-label{font-size:var(--text-sm);color:var(--text-muted)}
			.pmc-card-value{font-size:22px;font-weight:600;margin-top:4px}
			.pmc-section{font-size:var(--text-sm);color:var(--text-muted);margin:0 0 8px}
			.pmc-bar-row{display:flex;align-items:center;gap:10px;margin-bottom:6px;font-size:var(--text-sm)}
			.pmc-bar-label{width:110px;color:var(--text-muted)}
			.pmc-bar-track{flex:1;display:flex;height:22px;background:var(--control-bg);border-radius:4px;overflow:hidden}
			.pmc-bar-value{width:120px;text-align:right}
			.pmc-table{width:100%;font-size:var(--text-sm);border-collapse:collapse;margin-top:20px}
			.pmc-table th{color:var(--text-muted);font-weight:500;text-align:left;padding:8px;border-bottom:1px solid var(--border-color)}
			.pmc-table td{padding:8px;border-bottom:1px solid var(--border-color);vertical-align:top}
			.pmc-check{color:var(--text-muted);white-space:nowrap}
			.pmc-row-mismatch .pmc-diff{color:var(--red-600,#c53030)}
			.pmc-row-review .pmc-diff{color:var(--orange-600,#c05621)}
		</style>
		<div class="pmc-cards">
			${card(__("Match"), count("Match"), "green")}
			${card(__("Review"), count("Review"), "orange")}
			${card(__("Mismatch"), count("Mismatch"), "red")}
			${card(__("Value gap (SO - PO)"), fmt(gap), gap > 0 ? "red" : "green")}
		</div>
		${po || so ? `
			<div class="pmc-section">${__("Grand total, incl. tax")}</div>
			${bar(__("PO allows"), po, po)}
			${bar(__("Sales Order"), so, po)}
			${frm.doc.gap_note ? `<div class="text-muted small">${esc(frm.doc.gap_note)}</div>` : ""}` : ""}
		${rows.length ? `
			<table class="pmc-table">
				<thead><tr><th>${__("Check")}</th><th>${__("Customer PO")}</th><th>${__("Quotation")}</th><th>${__("Sales Order")}</th><th>${__("Status")}</th><th>${__("Remark")}</th></tr></thead>
				<tbody>${table_rows}</tbody>
			</table>` : `<div class="text-muted">${__("Add rows in the Checks table to see the board.")}</div>`}
	`);
}
