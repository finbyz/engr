import frappe


def get_permission_query_conditions(user=None, doctype=None):
	"""Allow all users with Meeting read access to list all Meetings."""
	return ""


def has_permission(doc, ptype=None, user=None, debug=False):
	"""Defer Meeting document permissions to standard role permissions."""
	return True


def apply_meeting_permission_override(*args, **kwargs):
	"""Override productivity_next's Meeting visibility hooks without modifying that app."""
	if getattr(frappe.local, "db", None) and "productivity_next" not in frappe.get_installed_apps():
		return

	try:
		from productivity_next.productivity_next.doctype.meeting import meeting as meeting_module
	except ImportError:
		return

	if (
		meeting_module.get_permission_query_conditions is get_permission_query_conditions
		and meeting_module.has_permission is has_permission
	):
		return

	meeting_module.get_permission_query_conditions = get_permission_query_conditions
	meeting_module.has_permission = has_permission
