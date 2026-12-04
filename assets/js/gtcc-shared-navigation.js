// Keep the asynchronously included header's disclosures in sync on every page.
(() => {
    const groupSelector = '.gtcc-header .gtcc-nav-group';
    const mobileSelector = '.gtcc-header .gtcc-mobile';
    const openMenus = '.gtcc-header :is(.gtcc-nav-group, .gtcc-mobile)[open]';

    function closeMenus() {
        document.querySelectorAll(openMenus).forEach(menu => { menu.open = false; });
    }

    document.addEventListener('click', event => {
        const target = event.target;
        if (!(target instanceof Element)) return;

        const group = target.closest(groupSelector);
        const summary = target.closest('summary');
        if (group && summary?.parentElement === group) {
            document.querySelectorAll(`${groupSelector}[open]`).forEach(menu => {
                if (menu !== group) menu.open = false;
            });
        } else if ((!group && !target.closest(mobileSelector)) || target.closest('.gtcc-header nav a')) {
            closeMenus();
        }
    });

    document.addEventListener('toggle', event => {
        const menu = event.target;
        if (!(menu instanceof HTMLDetailsElement) || !menu.matches(mobileSelector)) return;

        const summary = menu.querySelector('summary');
        summary.textContent = menu.open ? '✕ 닫기' : '☰ 메뉴';
        summary.setAttribute('aria-label', menu.open ? '메뉴 닫기' : '메뉴');

        if (!menu.open) {
            menu.querySelectorAll('.gtcc-nav-group[open]').forEach(group => { group.open = false; });
        }
    }, true);

    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || event.defaultPrevented) return;

        const openGroup = [...document.querySelectorAll(`${groupSelector}[open]`)]
            .find(group => group.getClientRects().length > 0);
        const menu = openGroup ?? document.querySelector(`${mobileSelector}[open]`);
        if (!menu) return;

        event.preventDefault();
        menu.open = false;
        menu.querySelector('summary').focus();
    });

    window.matchMedia('(max-width: 1080px)').addEventListener('change', closeMenus);
})();

// Preserve table structure and allow wide tables to scroll inside their section.
(() => {
    const tables = document.querySelectorAll('main table.data-table');
    if (!tables.length) return;

    const observer = new ResizeObserver(entries => {
        for (const {target} of entries) {
            if (target.scrollWidth > target.clientWidth + 1) target.tabIndex = 0;
            else target.removeAttribute('tabindex');
        }
    });

    for (const table of tables) {
        let scroller = table.parentElement;
        if (!scroller.classList.contains('table-responsive')) {
            scroller = document.createElement('div');
            scroller.className = 'table-responsive';
            table.before(scroller);
            scroller.append(table);
        }
        scroller.setAttribute('role', 'region');
        const caption = table.caption?.textContent.trim();
        const label = document.documentElement.lang.startsWith('en') ? 'Scrollable table' : '가로로 스크롤할 수 있는 표';
        scroller.setAttribute('aria-label', caption || label);
        observer.observe(scroller);
    }
})();
