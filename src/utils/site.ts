import { browser } from 'wxt/browser';

// Only keep small, self-contained images. A tab's favIconUrl can also point to
// a remote server, which would expose when the user opens the reminder list.
export function localFaviconData(value?: string) {
    if (value && value.length <= 64 * 1024 && /^data:image\/[\w.+-]+[;,]/i.test(value)) {
        return value;
    }
}

export function siteDetails(url: string, faviconData?: string) {
    let page: URL;
    try {
        page = new URL(url);
    } catch {
        return { hostname: url };
    }

    const hostname = page.hostname.replace(/^www\./, '') || page.protocol;
    if (page.protocol !== 'https:' && page.protocol !== 'http:') return { hostname };

    if (
        import.meta.env.MANIFEST_VERSION === 3 &&
        (import.meta.env.CHROME || import.meta.env.EDGE)
    ) {
        const icon = new URL('_favicon/', browser.runtime.getURL('/'));
        icon.searchParams.set('pageUrl', page.href);
        icon.searchParams.set('size', '32');
        return { hostname, iconUrl: icon.href };
    }

    return { hostname, iconUrl: localFaviconData(faviconData) };
}
