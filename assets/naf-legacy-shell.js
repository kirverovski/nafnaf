(() => {
    if (!document.body.hasAttribute('data-naf-legacy-shell')) return;
    const menuButton = document.querySelector('[data-naf-legacy-menu]');
    const menu = document.getElementById('naf-legacy-menu');
    const orderButton = document.getElementById('openModal');
    menuButton?.addEventListener('click', () => {
        if (!menu?.open) menu?.showModal();
    });
    document.querySelector('[data-naf-legacy-callback]')?.addEventListener('click', () => orderButton?.click());
    document.querySelectorAll('.contact-icons a[href="tel:+79098261926"]').forEach(link => {
        link.href = 'tel:+79654745262';
    });
})();
