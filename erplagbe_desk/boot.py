import frappe

def boot_session(bootinfo):
    user_roles = frappe.get_roles()
    is_administrator = "Administrator" in user_roles

    # Get app logo from Website Settings
    app_name = frappe.get_cached_value("Website Settings", "Website Settings", "app_name")
    bootinfo.app_name = app_name

    sidebar_pages = frappe.get_all(
        "Sidebar Pages",
        fields=["name", "label", "url", "icon", "parent1", "serial"],
        order_by="serial asc"
    )

    filtered_pages = []

    for page in sidebar_pages:
        if is_administrator:
            filtered_pages.append(page)
            continue

        roles = frappe.get_all(
            "Has Role",
            filters={"parent": page.name},
            fields=["role"]
        )
        page_roles = [role.role for role in roles]

        if not page_roles or any(role in user_roles for role in page_roles):
            filtered_pages.append(page)

    bootinfo.sidebar_items = filtered_pages
