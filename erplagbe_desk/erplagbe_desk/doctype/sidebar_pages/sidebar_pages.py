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

	@staticmethod
	def update_from_json():
		"""Update database from JSON file during migration"""
		try:
			# Get the JSON file path from the doctype folder
			current_dir = os.path.dirname(os.path.abspath(__file__))
			json_path = os.path.join(current_dir, "sidebar_pages_data.json")
			
			if not os.path.exists(json_path):
				frappe.log_error("Sidebar pages JSON file not found", "Sidebar Pages Migration Error")
				return

			with open(json_path, "r") as f:
				sidebar_pages = json.load(f)

			# Get existing pages for comparison
			existing_pages = frappe.get_all("Sidebar Pages", fields=["name"])
			existing_names = {page.name for page in existing_pages}

			for page_data in sidebar_pages:
				# Check if page exists
				if page_data["name"] in existing_names:
					# Update existing page
					doc = frappe.get_doc("Sidebar Pages", page_data["name"])
					doc.update({
						"label": page_data.get("label"),
						"url": page_data.get("url"),
						"icon": page_data.get("icon"),
						"parent1": page_data.get("parent1"),
						"link_type": page_data.get("link_type"),
						"doc_view": page_data.get("doc_view"),
						"link_to": page_data.get("link_to")
					})
					doc.save()
				else:
					# Create new page
					doc = frappe.get_doc({
						"doctype": "Sidebar Pages",
						"name": page_data["name"],
						"label": page_data.get("label"),
						"url": page_data.get("url"),
						"icon": page_data.get("icon"),
						"parent1": page_data.get("parent1"),
						"link_type": page_data.get("link_type"),
						"doc_view": page_data.get("doc_view"),
						"link_to": page_data.get("link_to")
					})
					doc.insert()

				# Update roles
				if "roles" in page_data:
					# Remove existing roles
					frappe.db.delete("Has Role", {"parent": page_data["name"]})
					
					# Add new roles
					for role in page_data["roles"]:
						frappe.get_doc({
							"doctype": "Has Role",
							"parent": page_data["name"],
							"parenttype": "Sidebar Pages",
							"parentfield": "roles",
							"role": role
						}).insert()

			frappe.db.commit()
			frappe.clear_cache()

		except Exception as e:
			frappe.log_error(f"Error updating from JSON during migration: {str(e)}", "Sidebar Pages Migration Error")
			frappe.db.rollback()
