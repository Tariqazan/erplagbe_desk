import frappe


@frappe.whitelist(allow_guest=False)
def get_sidebar_items():
    user_roles = frappe.get_roles()

    # Get all sidebar pages
    sidebar_pages = frappe.get_all(
        "Sidebar Pages",
        fields=["name", "title", "url", "icon", "parent1"],
    )

    # Get roles for each sidebar page
    for page in sidebar_pages:
        roles = frappe.get_all(
            "Has Role",
            filters={"parent": page.name},
            fields=["role"]
        )
        page["roles"] = [role.role for role in roles]

    # Filter pages based on user roles
    filtered_pages = []
    for page in sidebar_pages:
        # If no roles are specified, show to all
        if not page["roles"]:
            filtered_pages.append(page)
        # If user has any of the required roles, show the page
        elif any(role in user_roles for role in page["roles"]):
            filtered_pages.append(page)

    return filtered_pages

