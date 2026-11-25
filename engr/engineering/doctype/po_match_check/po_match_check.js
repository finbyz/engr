// Copyright (c) 2026, FinByz Tech Pvt Ltd and contributors
// For license information, please see license.txt

frappe.ui.form.on("PO Match Check", {
	refresh(frm) {
		const color = { Match: "green", Review: "orange", Mismatch: "red" }[frm.doc.overall_status];
		if (color) frm.dashboard.set_headline_alert(`${__(frm.doc.overall_status)}: ${frm.doc.mismatch_count || 0} mismatch, ${frm.doc.review_count || 0} review`, color);
	},
});
