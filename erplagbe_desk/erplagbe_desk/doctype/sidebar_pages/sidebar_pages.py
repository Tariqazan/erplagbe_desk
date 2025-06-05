# Copyright (c) 2025, Tariqul Islam and contributors
# For license information, please see license.txt

import frappe
import json
import os
from frappe.model.document import Document


class SidebarPages(Document):
	def after_insert(self):
		self.update_sidebar_json()

	def on_update(self):
		self.update_sidebar_json()

	def on_trash(self):
		self.update_sidebar_json()

	def update_sidebar_json(self):
		try:
			# Get all sidebar pages without role filtering
			sidebar_pages = frappe.get_all(
				"Sidebar Pages",
				fields=["name", "label", "url", "icon", "parent1", "link_type", "doc_view", "link_to"]
			)

			# Get roles for each page
			for page in sidebar_pages:
				roles = frappe.get_all(
					"Has Role",
					filters={"parent": page.name},
					fields=["role"]
				)
				page["roles"] = [role.role for role in roles]

			# Create the JSON file path in the doctype folder
			current_dir = os.path.dirname(os.path.abspath(__file__))
			json_path = os.path.join(current_dir, "sidebar_pages_data.json")
			print(json_path)

			# Write to JSON file
			with open(json_path, "w") as f:
				json.dump(sidebar_pages, f, indent=2)

			# Clear cache to ensure fresh data is loaded
			frappe.clear_cache()

		except Exception as e:
			frappe.log_error(f"Error updating sidebar JSON: {str(e)}", "Sidebar Pages Update Error")
