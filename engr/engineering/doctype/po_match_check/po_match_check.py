# Copyright (c) 2026, FinByz Tech Pvt Ltd and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document
from frappe.utils import flt


class POMatchCheck(Document):
	def validate(self):
		counts = {"Match": 0, "Review": 0, "Mismatch": 0}
		for row in self.checks:
			counts[row.status] = counts.get(row.status, 0) + 1
		self.match_count = counts["Match"]
		self.review_count = counts["Review"]
		self.mismatch_count = counts["Mismatch"]
		if self.mismatch_count:
			self.overall_status = "Mismatch"
		elif self.review_count:
			self.overall_status = "Review"
		else:
			self.overall_status = "Match"
		self.value_gap = flt(self.so_total) - flt(self.po_total)
		if self.sales_order and not self.customer:
			self.customer = frappe.db.get_value("Sales Order", self.sales_order, "customer")
