frappe.ui.Sidebar.prototype.set_default_app = function() {
    frappe.current_app = 'erplagbe_desk';
}

frappe.ui.Sidebar.prototype.make_dom = function() {
    this.set_default_app();
    this.wrapper = $(frappe.render_template("sidebar")).prependTo("body");
    this.app_switcher_dropdown = $(
        frappe.render_template("apps_switcher", {
            app_logo_url: frappe.boot.app_data[0].app_logo_url,
            app_title: __(frappe.boot.app_data[0].app_title),
        })
    ).prependTo(this.wrapper.find(".body-sidebar"));

    this.$sidebar = this.wrapper.find(".sidebar-items");

    this.wrapper.find(".body-sidebar .collapse-sidebar-link").on("click", () => {
        if (frappe.is_mobile()) this.apps_switcher.app_switcher_menu.toggleClass("hidden");
        this.toggle_sidebar();
    });

    this.wrapper.find(".overlay").on("click", () => {
        this.close_sidebar();
    });

    this.apps_switcher = new frappe.ui.AppsSwitcher(this);
    this.apps_switcher.create_app_data_map();
    
    // Remove or hide the original sidebar
    $(".body-sidebar-container").empty();

    let menu_items = [];

    const pages = frappe.boot.sidebar_items;
    const parent_pages = pages.filter(p => !p.parent1);
        
    parent_pages.forEach(page => {
        const menu_item = {
            label: page.label || page.name,
            icon: page.icon || "file",
            url: page.url || "#",
        };
            
        const child_pages = pages.filter(p => p.parent1 === page.name);
        if (child_pages.length > 0) {
            menu_item.submenu = child_pages.map(child => ({
                label: child.label || child.name,
                parent1: child.parent1,
                url: child.url,
            }));
        }
        
        menu_items.push(menu_item);
    });
    
    
    if (!$('#custom-sidebar-styles').length) {
        $('head').append(`
            <style id="custom-sidebar-styles">
                :root {
                    --sidebar-bg: #f8fafc;
                    --sidebar-accent: #2563eb;
                    --sidebar-accent-light: #e0e7ff;
                    --sidebar-border: #e5e7eb;
                    --sidebar-text: #22223b;
                    --sidebar-text-muted: #6b7280;
                    --sidebar-hover: #f1f5f9;
                    --sidebar-radius: 18px;
                    --sidebar-shadow: 0 4px 24px rgba(30, 41, 59, 0.08);
                }
                .add-btn,
                .default-workspace-button {
                    display: none !important;
                }
                .custom-sidebar {
                    width: 260px;
                    height: 100vh;
                    background: var(--sidebar-bg);
                    box-shadow: var(--sidebar-shadow);
                    position: fixed;
                    left: 0;
                    top: 0;
                    transition: width 0.3s cubic-bezier(.4,0,.2,1), box-shadow 0.3s;
                    z-index: 1000;
                    overflow-y: auto;
                    color: var(--sidebar-text);
                    border-right: 1px solid var(--sidebar-border);
                    border-radius: 0 var(--sidebar-radius) var(--sidebar-radius) 0;
                    display: flex;
                    flex-direction: column;
                }
                .custom-sidebar.collapsed {
                    width: 64px;
                    min-width: 64px;
                    box-shadow: none;
                }
                .main-section {
                    transition: margin-left 0.3s cubic-bezier(.4,0,.2,1);
                    margin-left: 260px;
                }
                body.sidebar-collapsed .main-section {
                    margin-left: 64px;
                }
                .sidebar-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100vw;
                    height: 100vh;
                    background: rgba(30, 41, 59, 0.18);
                    z-index: 999;
                    display: none;
                    transition: opacity 0.3s;
                }
                .sidebar-overlay.active {
                    display: block;
                }
                .mobile-sidebar-toggle {
                    display: none;
                    position: fixed;
                    top: 14px;
                    left: 16px;
                    z-index: 1042;
                    background: var(--sidebar-bg);
                    color: var(--sidebar-accent);
                    border: none;
                    border-radius: 50%;
                    width: 44px;
                    height: 44px;
                    cursor: pointer;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 2px 8px rgba(30,41,59,0.10);
                }
                .navbar-sidebar-toggle {
                    position: fixed;
                    top: 18px;
                    left: 20px;
                    z-index: 1042;
                    background: transparent;
                    color: var(--sidebar-text);
                    border: none;
                    border-radius: 50%;
                    width: 44px;
                    height: 44px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .custom-sidebar.collapsed .sidebar-toggle {
                    display: none;
                }
                .sidebar-header {
                    display: flex;
                    align-items: center;
                    padding: 20px 18px 16px 18px;
                    border-bottom: 1px solid var(--sidebar-border);
                    background: var(--sidebar-bg);
                    border-radius: 0 var(--sidebar-radius) 0 0;
                    min-height: 64px;
                }
                .sidebar-header img {
                    width: 38px;
                    height: 38px;
                    margin-right: 14px;
                    border-radius: 12px;
                    background: #fff;
                    box-shadow: 0 1px 4px rgba(30,41,59,0.06);
                }
                .sidebar-header span {
                    font-weight: 600;
                    font-size: 1.1rem;
                    flex: 1;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    color: var(--sidebar-text);
                }
                .sidebar-toggle, .navbar-sidebar-toggle {
                    background: var(--sidebar-accent-light);
                    border: none;
                    cursor: pointer;
                    color: var(--sidebar-accent);
                    padding: 6px;
                    min-width: 28px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 50%;
                    box-shadow: 0 2px 8px rgba(37,99,235,0.10);
                    transition: background 0.2s, color 0.2s, box-shadow 0.2s, transform 0.15s;
                }
                .sidebar-toggle:hover, .navbar-sidebar-toggle:hover {
                    background: var(--sidebar-accent);
                    color: #fff;
                    box-shadow: 0 4px 16px rgba(37,99,235,0.18);
                    transform: scale(1.08);
                }
                .custom-sidebar.collapsed .sidebar-toggle {
                    position: relative;
                    margin-left: auto;
                    margin-right: auto;
                }
                .custom-sidebar.collapsed .sidebar-toggle svg {
                    transform: rotate(180deg);
                }
                .sidebar-menu {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                    flex: 1;
                }
                .sidebar-item {
                    position: relative;
                    border-radius: 0 18px 18px 0;
                    margin: 0 6px;
                }
                .sidebar-link {
                    display: flex;
                    align-items: center;
                    padding: 14px 18px;
                    color: var(--sidebar-text);
                    text-decoration: none !important;
                    transition: background 0.2s, color 0.2s;
                    cursor: pointer;
                    border-radius: 0 16px 16px 0;
                    font-size: 1rem;
                    gap: 12px;
                }
                .sidebar-link:hover, .sidebar-item.active > .sidebar-link {
                    background: var(--sidebar-accent-light);
                    color: var(--sidebar-accent);
                    box-shadow: 0 2px 8px rgba(37,99,235,0.08);
                    border-radius: 0 16px 16px 0;
                    position: relative;
                    z-index: 2;
                    transform: scale(1.03);
                    transition: background 0.2s, color 0.2s, box-shadow 0.2s, transform 0.15s;
                }
                .sidebar-item.active > .sidebar-link::before {
                    content: '';
                    position: absolute;
                    left: 0;
                    top: 8px;
                    bottom: 8px;
                    width: 5px;
                    border-radius: 6px;
                    background: var(--sidebar-accent);
                    box-shadow: 0 0 8px 2px var(--sidebar-accent-light);
                    z-index: 3;
                }
                .sidebar-item.active > .sidebar-link {
                    font-weight: 600;
                    padding-left: 14px;
                }
                .sidebar-link svg {
                    min-width: 22px;
                    margin-right: 0;
                }
                .sidebar-link span {
                    flex: 1;
                    margin-left: 0;
                }
                .dropdown-icon {
                    transition: transform 0.3s;
                    display: inline-flex !important;
                    align-items: center;
                    justify-content: center;
                    margin-left: 6px;
                    width: 18px;
                    height: 18px;
                    color: var(--sidebar-text-muted);
                    opacity: 1;
                    flex-shrink: 0;
                }
                .sidebar-link:hover .dropdown-icon,
                .sidebar-item.active > .sidebar-link .dropdown-icon {
                    color: var(--sidebar-accent);
                }
                .sidebar-item.active > .sidebar-link .dropdown-icon {
                    transform: rotate(180deg);
                }
                .custom-sidebar.collapsed .dropdown-icon {
                    display: none !important;
                }
                .submenu {
                    list-style: none;
                    padding-left: 24px;
                    overflow: hidden;
                    transition: max-height 0.3s cubic-bezier(.4,0,.2,1);
                    border-left: 2px solid var(--sidebar-accent-light);
                    display: none;
                }
                .sidebar-item.active > .submenu {
                    max-height: 1000px;
                    padding-top: 4px;
                    padding-bottom: 4px;
                    display: block;
                }
                .submenu-item {
                    position: relative;
                }
                .submenu-item a {
                    display: flex;
                    align-items: center;
                    padding: 10px 12px;
                    color: var(--sidebar-text);
                    text-decoration: none !important;
                    transition: background 0.2s, color 0.2s;
                    font-size: 0.97em;
                    border-radius: 0 12px 12px 0;
                    gap: 8px;
                }
                .submenu-item a:hover, .submenu-item.active > a {
                    background: var(--sidebar-hover);
                    color: var(--sidebar-accent);
                    font-weight: 500;
                }
                .submenu-item a:before {
                    content: "";
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;
                    background: var(--sidebar-accent-light);
                    margin-right: 8px;
                    display: inline-block;
                }
                .submenu-item.active > a:before {
                    background: var(--sidebar-accent);
                    width: 8px;
                    height: 8px;
                }
                .custom-sidebar.collapsed .sidebar-header span,
                .custom-sidebar.collapsed .sidebar-link span {
                    display: none;
                }
                .custom-sidebar.collapsed .dropdown-icon {
                    display: none;
                }
                .custom-sidebar.collapsed .sidebar-link {
                    justify-content: center;
                    padding: 14px 0;
                    position: relative;
                }
                .custom-sidebar.collapsed .sidebar-link.has-dropdown:after {
                    content: '';
                    position: absolute;
                    right: 10px;
                    top: 50%;
                    width: 4px;
                    height: 4px;
                    border-radius: 50%;
                    background: var(--sidebar-accent);
                    transform: translateY(-50%);
                }
                .custom-sidebar.collapsed .sidebar-link svg,
                .custom-sidebar.collapsed .sidebar-link i {
                    margin-right: 0;
                }
                .custom-sidebar.collapsed .submenu {
                    position: fixed;
                    left: 64px;
                    top: 0;
                    width: 220px;
                    min-width: 180px;
                    max-width: 320px;
                    padding: 0;
                    background: var(--sidebar-bg);
                    box-shadow: 0 0 16px rgba(30,41,59,0.15);
                    border-radius: 0 12px 12px 0;
                    display: none;
                    border-left: none;
                    z-index: 99999;
                    overflow: visible !important;
                }
                .custom-sidebar.collapsed .sidebar-item.has-open-submenu {
                    position: relative;
                    z-index: 9999;
                    background: var(--sidebar-hover);
                }
                .custom-sidebar.collapsed .sidebar-item:hover > .submenu {
                    display: block;
                    padding-top: 10px;
                    padding-bottom: 10px;
                }
                .custom-sidebar.collapsed .submenu:before {
                    content: '';
                    position: absolute;
                    left: -6px;
                    top: 15px;
                    width: 0;
                    border-top: 6px solid transparent;
                    border-bottom: 6px solid transparent;
                    border-right: 6px solid var(--sidebar-bg);
                    filter: drop-shadow(-2px 0px 2px rgba(30,41,59,0.08));
                }
                .custom-sidebar.collapsed .submenu-item a {
                    color: var(--sidebar-text) !important;
                    background: transparent !important;
                    display: flex;
                    align-items: center;
                    padding: 10px 16px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    font-size: 15px;
                    z-index: 100000;
                }
                .sidebar-link:active {
                    transform: scale(0.98);
                }
                @media (max-width: 900px) {
                    .custom-sidebar {
                        width: 220px;
                    }
                    .main-section {
                        margin-left: 220px;
                    }
                    body.sidebar-collapsed .main-section {
                        margin-left: 64px;
                    }
                }
                @media (max-width: 768px) {
                    .custom-sidebar {
                        transform: translateX(-100%);
                        width: 80vw;
                        min-width: 0;
                        max-width: 340px;
                        box-shadow: 2px 0 16px rgba(30,41,59,0.15);
                        border-radius: 0 18px 18px 0;
                    }
                    .custom-sidebar.open {
                        transform: translateX(0);
                    }
                    .main-section {
                        margin-left: 0 !important;
                    }
                    .mobile-sidebar-toggle {
                        display: flex;
                    }
                    .navbar-sidebar-toggle {
                        display: none !important;
                    }
                    .sidebar-header .sidebar-toggle {
                        display: none;
                    }
                }
                @media (max-width: 480px) {
                    .custom-sidebar {
                        width: 96vw;
                        max-width: 100vw;
                        border-radius: 0 12px 12px 0;
                    }
                }
            </style>
        `);
    }
    
    // Add overlay for mobile drawer
    if ($('.sidebar-overlay').length === 0) {
        $('<div class="sidebar-overlay"></div>').appendTo('body');
        
        // Close drawer when clicking overlay
        $('.sidebar-overlay').on('click', function() {
            closeMobileDrawer();
        });
    }
    
    // Add mobile toggle button
    if ($('.mobile-sidebar-toggle').length === 0) {
        $('<button class="mobile-sidebar-toggle" aria-label="Toggle menu">' + 
          frappe.utils.icon('menu', 'md') + '</button>').appendTo('body');
        
        // Toggle mobile drawer
        $('.mobile-sidebar-toggle').on('click', function() {
            toggleMobileDrawer();
        });
    }
    
    // Build HTML for responsive sidebar with submenus
    let sidebarHtml = `
        <div class="custom-sidebar">
            <div class="sidebar-header">
                <img src="${frappe.boot.app_data[0].app_logo_url}" alt="Logo">
                <span>${__(frappe.boot.app_data[0].app_title)}</span>
                <button class="sidebar-toggle" aria-label="Toggle sidebar">
                    ${frappe.utils.icon('menu', 'sm')}
                </button>
            </div>
            <ul class="sidebar-menu">
    `;
    menu_items.forEach(item => {
        let dropdownIconHtml = '';
        if (item.submenu) {
            dropdownIconHtml = `<div class="dropdown-icon"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-chevron-down"><polyline points="6 9 12 15 18 9"></polyline></svg></div>`;
        }
        // If item has submenu, set href to 'javascript:void(0)' and add role/button accessibility
        sidebarHtml += `
            <li class="sidebar-item">
                <a href="${item.submenu ? 'javascript:void(0)' : (item.url || '#')}" class="sidebar-link${item.submenu ? ' has-dropdown' : ''}" ${item.submenu ? 'role="button" tabindex="0" aria-haspopup="true" aria-expanded="false"' : ''}>
                    ${frappe.utils.icon(item.icon, "sm")}
                    <span>${__(item.label)}</span>
                    ${dropdownIconHtml}
                </a>
        `;
        if (item.submenu && item.submenu.length) {
            sidebarHtml += `<ul class="submenu">`;
            item.submenu.forEach(subitem => {
                sidebarHtml += `
                    <li class="submenu-item">
                        <a href="${subitem.url}">
                            <span>${__(subitem.label)}</span>
                        </a>
                    </li>
                `;
            });
            sidebarHtml += `</ul>`;
        }
        sidebarHtml += `</li>`;
    });
    sidebarHtml += `
            </ul>
        </div>
    `;
    // Add the custom sidebar to the DOM
    $(".body-sidebar-container").empty().append(sidebarHtml);

    // Attach click event to sidebar toggle button
    $(document).off('click.sidebar-toggle').on('click.sidebar-toggle', '.sidebar-toggle', function(e) {
        e.preventDefault();
        e.stopPropagation();
        toggleDesktopSidebar();
    });

    // --- Sidebar State Initialization ---
    // Hide all submenus by default
    $('.custom-sidebar .submenu').hide();
    // Remove 'active' from all parent menu items by default
    $('.custom-sidebar .sidebar-item').removeClass('active');
    // If any submenu-item is active (from setActiveMenuItems), open its parent submenu
    $('.submenu-item.active').each(function() {
        $(this).closest('.submenu').show();
        $(this).closest('.sidebar-item').addClass('active');
        $(this).closest('.sidebar-link.has-dropdown').attr('aria-expanded', 'true');
    });
    // Always show parent menu items (sidebar-link.has-dropdown), only toggle their .submenu
    $('.sidebar-link.has-dropdown').each(function() {
        $(this).show();
    });

    // --- Sidebar Event Handlers ---
    // Toggle submenu on click or keyboard
    $(document).off('click.sidebar').on('click.sidebar', '.sidebar-link.has-dropdown', function(e) {
        e.preventDefault();
        e.stopPropagation();
        const $parent = $(this).parent();
        const $submenu = $parent.find('> .submenu');
        const isOpen = $parent.hasClass('active');
        // Close all other submenus and remove active from all
        $('.sidebar-item').removeClass('active');
        $('.submenu-item').removeClass('active');
        $('.sidebar-link.has-dropdown').attr('aria-expanded', 'false');
        $('.submenu').stop(true, true).slideUp(180);
        if (!isOpen) {
            $parent.addClass('active');
            $submenu.stop(true, true).slideDown(180);
            $(this).attr('aria-expanded', 'true');
        } else {
            $parent.removeClass('active');
            $submenu.stop(true, true).slideUp(180);
            $(this).attr('aria-expanded', 'false');
        }
    });
    // Keyboard accessibility for parent menu
    $(document).off('keydown.sidebar').on('keydown.sidebar', '.sidebar-link.has-dropdown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            $(this).trigger('click');
        }
    });
    // Submenu item click: set active
    $(document).off('click.submenu').on('click.submenu', '.submenu-item a', function() {
        $('.submenu-item, .sidebar-item').removeClass('active');
        $(this).parent().addClass('active');
        $(this).closest('.sidebar-item').addClass('active');
        // Close sidebar on mobile after click
        if (window.innerWidth <= 768) closeMobileDrawer();
    });
    // Main menu item click (no dropdown): set active
    $(document).off('click.mainmenu').on('click.mainmenu', '.sidebar-link:not(.has-dropdown)', function() {
        $('.submenu-item, .sidebar-item').removeClass('active');
        $(this).parent().addClass('active');
        // Close sidebar on mobile after click
        if (window.innerWidth <= 768) closeMobileDrawer();
    });
    
    // Function to toggle desktop sidebar collapse
    function toggleDesktopSidebar() {
        const $sidebar = $('.custom-sidebar');
        const isCollapsed = $sidebar.hasClass('collapsed');
        
        // Create navbar toggle button if it doesn't exist
        if ($('.navbar-sidebar-toggle').length === 0) {
            $('<button class="navbar-sidebar-toggle" aria-label="Toggle sidebar">' + 
              frappe.utils.icon('menu', 'sm') + '</button>').appendTo('body');
            
            // Attach click event
            $('.navbar-sidebar-toggle').on('click', function() {
                toggleDesktopSidebar();
            });
        }
        
        if (isCollapsed) {
            // Expand
            $sidebar.removeClass('collapsed');
            $('body').removeClass('sidebar-collapsed');
            $('.main-section').css('margin-left', '260px');
            // Change the toggle icon to a collapse icon
            $('.sidebar-toggle').html(frappe.utils.icon('menu', 'sm'));
            // Save state
            localStorage.setItem('sidebarCollapsed', 'false');
            
            // Reset any submenu styling applied by hover effect
            $('.submenu').css({
                'position': '',
                'top': '',
                'left': ''
            }).hide();
            
            // Only show active submenus again
            $('.sidebar-item.active > .submenu').css({
                'display': 'block'
            });
            
            // Hide navbar toggle when sidebar is expanded
            $('.navbar-sidebar-toggle').hide();
        } else {
            // Collapse
            $sidebar.addClass('collapsed');
            $('body').addClass('sidebar-collapsed');
            $('.main-section').css('margin-left', '64px');
            // Change the toggle icon to an expand icon
            $('.sidebar-toggle').html(frappe.utils.icon('chevron-right', 'sm'));
            // Save state
            localStorage.setItem('sidebarCollapsed', 'true');
            
            // Hide all submenus initially in collapsed mode
            $('.submenu').hide();
            
            // Setup hover behavior for collapsed state
            setupCollapsedSidebarHover();
            
            // Show navbar toggle when sidebar is collapsed
            $('.navbar-sidebar-toggle').show();
        }
    }
    
    // Function to toggle mobile drawer
    function toggleMobileDrawer() {
        const $sidebar = $('.custom-sidebar');
        const $overlay = $('.sidebar-overlay');
        
        if ($sidebar.hasClass('open')) {
            closeMobileDrawer();
        } else {
            // Open drawer
            $sidebar.addClass('open');
            $overlay.addClass('active');
            $('body').css('overflow', 'hidden'); // Prevent body scrolling
        }
    }
    
    // Function to close mobile drawer
    function closeMobileDrawer() {
        $('.custom-sidebar').removeClass('open');
        $('.sidebar-overlay').removeClass('active');
        $('body').css('overflow', '');
    }
    
    // Handle window resize to switch between mobile and desktop modes
    function handleResize() {
        const isMobile = window.innerWidth <= 768;
        const $sidebar = $('.custom-sidebar');
        
        if (isMobile) {
            // Switch to mobile mode
            $('body').removeClass('sidebar-collapsed');
            $('.main-section').css('margin-left', '64px');
            
            // If sidebar was open in desktop, close it for mobile
            if (!$sidebar.hasClass('collapsed')) {
                $sidebar.removeClass('open');
                $('.sidebar-overlay').removeClass('active');
            }
            
            // Hide navbar toggle on mobile (use mobile toggle instead)
            $('.navbar-sidebar-toggle').hide();
        } else {
            // Switch to desktop mode
            closeMobileDrawer();
            
            // Set correct margin based on sidebar state
            if ($sidebar.hasClass('collapsed')) {
                $('.main-section').css('margin-left', '64px');
                $('body').addClass('sidebar-collapsed');
                
                // Show navbar toggle when sidebar is collapsed
                $('.navbar-sidebar-toggle').show();
            } else {
                $('.main-section').css('margin-left', '260px');
                $('body').removeClass('sidebar-collapsed');
                
                // Hide navbar toggle when sidebar is expanded
                $('.navbar-sidebar-toggle').hide();
            }
        }
    }
    
    // Initialize sidebar state
    function initializeSidebar() {
        const isMobile = window.innerWidth <= 768;
        
        // Create navbar toggle button if it doesn't exist
        if ($('.navbar-sidebar-toggle').length === 0) {
            $('<button class="navbar-sidebar-toggle" aria-label="Toggle sidebar">' + 
              frappe.utils.icon('menu', 'sm') + '</button>').appendTo('body');
            
            // Attach click event
            $('.navbar-sidebar-toggle').on('click', function() {
                toggleDesktopSidebar();
            });
        }
        
        if (isMobile) {
            // Mobile: sidebar hidden initially
            $('.main-section').css('margin-left', '64px');
            $('.custom-sidebar').removeClass('collapsed open');
            $('.sidebar-overlay').removeClass('active');
            
            // Hide navbar toggle on mobile
            $('.navbar-sidebar-toggle').hide();
        } else {
            // Desktop: sidebar expanded initially
            $('.main-section').css('margin-left', '260px');
            
            // Check if we should start collapsed (from previous state or preference)
            if (localStorage.getItem('sidebarCollapsed') === 'true') {
                $('.custom-sidebar').addClass('collapsed');
                $('body').addClass('sidebar-collapsed');
                $('.main-section').css('margin-left', '64px');
                $('.sidebar-toggle').html(frappe.utils.icon('chevron-right', 'sm'));
                // Show navbar toggle when sidebar is collapsed
                $('.navbar-sidebar-toggle').show();
                setupCollapsedSidebarHover();
            } else {
                $('.custom-sidebar').removeClass('collapsed');
                $('body').removeClass('sidebar-collapsed');
                $('.sidebar-toggle').html(frappe.utils.icon('menu', 'sm'));
                
                // Hide navbar toggle when sidebar is expanded
                $('.navbar-sidebar-toggle').hide();
            }
        }
    }
    
    // Completely revamped hover behavior for collapsed sidebar
    function setupCollapsedSidebarHover() {
        // Clear any existing hover events to prevent duplication
        $(document).off('mouseenter mouseleave', '.custom-sidebar.collapsed .sidebar-item');
        $(document).off('mouseenter mouseleave', '.custom-sidebar.collapsed .submenu');
        
        // Setup hover for sidebar items
    $(document).on('mouseenter', '.custom-sidebar.collapsed .sidebar-item', function() {
            // Only proceed if it has a submenu
            if ($(this).find('.submenu').length === 0) return;
            
            // Hide any other open submenus first
            $('.custom-sidebar.collapsed .submenu').hide();
            $('.custom-sidebar.collapsed .sidebar-item').removeClass('has-open-submenu');
            
            const $submenu = $(this).find('.submenu');
            const $item = $(this);
            
            // Get positions
            const itemOffset = $item.offset();
            const windowHeight = $(window).height();
            
            // Make the submenu visible off-screen to calculate its real height
            $submenu.css({
                position: 'fixed',
                visibility: 'hidden',
                display: 'block',
                top: 0,
                left: '-9999px'
            });
            
            // Get the real height after making it temporarily visible
            const realSubmenuHeight = $submenu.outerHeight();
            
            // Position the submenu to the right of the collapsed sidebar, aligned with the hovered item
            let topPosition = itemOffset.top;
            // On mobile, sidebar is not collapsed, so use default positioning
            let leftPosition = window.innerWidth <= 768 ? itemOffset.left : 64;
            
            // Make sure it doesn't go off the bottom of the screen
            if (topPosition + realSubmenuHeight > windowHeight) {
                topPosition = Math.max(windowHeight - realSubmenuHeight, 0);
            }
            
            // Now show it in the right position
            $submenu.css({
                visibility: 'visible',
                display: 'block',
                top: topPosition + 'px',
                left: leftPosition + 'px'
            });
            
            // Mark this item as having an open submenu
            $item.addClass('has-open-submenu');
        });
        
        // Handle mouseleave
        $(document).on('mouseleave', '.custom-sidebar.collapsed .sidebar-item', function(e) {
            const $submenu = $(this).find('.submenu');
            if ($submenu.length === 0) return;
            
            const $item = $(this);
            const submenuOffset = $submenu.offset();
            const submenuWidth = $submenu.outerWidth();
            const submenuHeight = $submenu.outerHeight();
            
            // Check if mouse is moving toward the submenu
            const mouseX = e.clientX;
            const mouseY = e.clientY;
            
            // If mouse is heading to the submenu area, don't hide
            if (mouseX >= submenuOffset.left && mouseX <= submenuOffset.left + submenuWidth &&
                mouseY >= submenuOffset.top && mouseY <= submenuOffset.top + submenuHeight) {
                return;
            }
            
            // Otherwise hide it
            $submenu.hide();
            $item.removeClass('has-open-submenu');
        });
        
        // Handle hovering the submenu
        $(document).on('mouseenter', '.custom-sidebar.collapsed .submenu', function() {
            $(this).show();
            $(this).closest('.sidebar-item').addClass('has-open-submenu');
        });
        
        $(document).on('mouseleave', '.custom-sidebar.collapsed .submenu', function() {
            $(this).hide();
            $(this).closest('.sidebar-item').removeClass('has-open-submenu');
        });
    }
    
    // Improved submenu item active state detection
    function setActiveMenuItems() {
        const currentPath = window.location.pathname;
        const routeName = currentPath.split('/').pop();
        // First reset all active states
        $('.sidebar-item, .submenu-item').removeClass('active');

        let found = false;

        // 1. Try exact match first
        $('.sidebar-link, .submenu-item a').each(function() {
            if (found) return;
            const href = $(this).attr('href');
            if (!href || href === '#') return;
            if (currentPath === href) {
                $(this).parent().addClass('active');
                // If it's a submenu item, also activate closest parent .sidebar-item only
                if ($(this).parent().hasClass('submenu-item')) {
                    $(this).parent().closest('.sidebar-item').addClass('active');
                    // Only open the submenu if sidebar is not collapsed
                    if (!$('.custom-sidebar').hasClass('collapsed')) {
                        $(this).parent().closest('.submenu').show();
                        $(this).parent().closest('.sidebar-link.has-dropdown').attr('aria-expanded', 'true');
                    }
                }
                found = true;
                return false;
            }
        });

        // 2. Try startsWith match if no exact match
        if (!found) {
            $('.sidebar-link, .submenu-item a').each(function() {
                if (found) return;
                const href = $(this).attr('href');
                if (!href || href === '#') return;
                if (currentPath.startsWith(href)) {
                    $(this).parent().addClass('active');
                    if ($(this).parent().hasClass('submenu-item')) {
                        $(this).parent().closest('.sidebar-item').addClass('active');
                        if (!$('.custom-sidebar').hasClass('collapsed')) {
                            $(this).parent().closest('.submenu').show();
                            $(this).parent().closest('.sidebar-link.has-dropdown').attr('aria-expanded', 'true');
                        }
                    }
                    found = true;
                    return false;
                }
            });
        }

        // 3. Fallback: Try includes routeName if still nothing is active
        if (!found && routeName) {
            $('.sidebar-link, .submenu-item a').each(function() {
                if (found) return;
                const href = $(this).attr('href');
                if (!href || href === '#') return;
                if (href.includes(routeName)) {
                    $(this).parent().addClass('active');
                    if ($(this).parent().hasClass('submenu-item')) {
                        $(this).parent().closest('.sidebar-item').addClass('active');
                        if (!$('.custom-sidebar').hasClass('collapsed')) {
                            $(this).parent().closest('.submenu').show();
                            $(this).parent().closest('.sidebar-link.has-dropdown').attr('aria-expanded', 'true');
                        }
                    }
                    found = true;
                    return false;
                }
            });
        }

        // 4. Handle dashboard/home page separately
        if (!found && (currentPath === '/app' || currentPath === '/app/' || currentPath.includes('/app/home'))) {
            const $home = $('a.sidebar-link[href="/app/home"]');
            $home.parent().addClass('active');
            found = true;
        }

        // 5. Fallback: If no items are active and we're in a module, try to match by module name
        if (!found) {
            const moduleName = currentPath.split('/')[2];
            if (moduleName) {
                $('.sidebar-link, .submenu-item a').each(function() {
                    if (found) return;
                    const href = $(this).attr('href');
                    if (href && href.includes(moduleName)) {
                        $(this).parent().addClass('active');
                        if ($(this).parent().hasClass('submenu-item')) {
                            $(this).parent().closest('.sidebar-item').addClass('active');
                            if (!$('.custom-sidebar').hasClass('collapsed')) {
                                $(this).parent().closest('.submenu').show();
                                $(this).parent().closest('.sidebar-link.has-dropdown').attr('aria-expanded', 'true');
                            }
                        }
                        found = true;
                        return false;
                    }
                });
            }
        }

        // 6. If still nothing is active, set the first sidebar-item as active (but do not open its submenu in collapsed mode)
        if (!$('.sidebar-item.active, .submenu-item.active').length) {
            const $firstSidebarItem = $('.custom-sidebar .sidebar-item').first();
            $firstSidebarItem.addClass('active');
            if (!$('.custom-sidebar').hasClass('collapsed')) {
                const $submenu = $firstSidebarItem.find('> .submenu');
                if ($submenu.length) {
                    $submenu.show();
                    $firstSidebarItem.find('> .sidebar-link.has-dropdown').attr('aria-expanded', 'true');
                }
            }
        }
    }
    
    // Initial setup
    $(window).on('resize', handleResize);
    initializeSidebar();
    
    // Update active menu when route changes in Frappe
    $(document).on('route_change page-change hashchange', function() {
        setTimeout(setActiveMenuItems, 100);
    });
    
    // Also update when the DOM is fully loaded
    $(document).ready(function() {
        setTimeout(setActiveMenuItems, 300);
    });
    
    // Close submenus when clicking outside
    // $(document).off('click.sidebaroutside').on('click.sidebaroutside', function(e) {
    //     if (!$(e.target).closest('.sidebar-item').length && !$(e.target).closest('.submenu').length) {
    //         // Close all submenus in normal mode
    //         if (!$('.custom-sidebar').hasClass('collapsed')) {
    //             $('.sidebar-item').removeClass('active');
    //             $('.dropdown-icon').css('transform', 'rotate(0deg)');
    //             $('.submenu').stop(true, true).slideUp(180);
    //         }
    //         // Close all submenus in collapsed mode
    //         if ($('.custom-sidebar').hasClass('collapsed')) {
    //             $('.custom-sidebar.collapsed .submenu').hide();
    //             $('.custom-sidebar.collapsed .sidebar-item').removeClass('has-open-submenu');
    //         }
    //     }
    // });
};