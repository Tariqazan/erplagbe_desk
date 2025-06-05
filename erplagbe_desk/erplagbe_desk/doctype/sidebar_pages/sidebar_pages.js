// Copyright (c) 2025, Tariqul Islam and contributors
// For license information, please see license.txt

frappe.ui.form.on("Sidebar Pages", {
    link_to: function(frm) {
        route_generator(frm);
    },
    doc_view: function(frm) {
        route_generator(frm);
    },
    link_type: function(frm) {
        route_generator(frm);
    }
});


function route_generator(frm) {
    let item = {
        type: frm.doc.link_type, 
        name: frm.doc.link_to,
        doc_view: frm.doc.doc_view,
        is_query_report: frm.doc.link_type === "Report" ? true : false
    }
    let url = frappe.utils.generate_route(item);
    frm.set_value("url", url);
    frm.set_value("label", frm.doc.link_to);
    return url;
}