module.exports=[(()=>{"use strict";return["[next]/internal/font/google/ibm_plex_sans_thai_514143d0.js [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$next$5d2f$internal$2f$font$2f$google$2f$ibm_plex_sans_thai_514143d0$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__ = __turbopack_context__.i("[next]/internal/font/google/ibm_plex_sans_thai_514143d0.module.css [app-rsc] (css module)");
;
const fontData = {
    className: __TURBOPACK__imported__module__$5b$next$5d2f$internal$2f$font$2f$google$2f$ibm_plex_sans_thai_514143d0$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__["default"].className,
    style: {
        fontFamily: "'IBM Plex Sans Thai', 'IBM Plex Sans Thai Fallback'",
        fontStyle: "normal"
    }
};
if (__TURBOPACK__imported__module__$5b$next$5d2f$internal$2f$font$2f$google$2f$ibm_plex_sans_thai_514143d0$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__["default"].variable != null) {
    fontData.variable = __TURBOPACK__imported__module__$5b$next$5d2f$internal$2f$font$2f$google$2f$ibm_plex_sans_thai_514143d0$2e$module$2e$css__$5b$app$2d$rsc$5d$__$28$css__module$29$__["default"].variable;
}
const __TURBOPACK__default__export__ = fontData;
}),"[project]/app/layout.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>RootLayout,
    "metadata",
    ()=>metadata,
    "viewport",
    ()=>viewport
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$next$5d2f$internal$2f$font$2f$google$2f$ibm_plex_sans_thai_514143d0$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[next]/internal/font/google/ibm_plex_sans_thai_514143d0.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seo$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/seo.ts [app-rsc] (ecmascript)");
;
;
;
;
const origin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seo$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["siteOrigin"])();
const metadata = {
    // Base for canonical and Open Graph addresses.
    ...origin ? {
        metadataBase: new URL(origin)
    } : {},
    title: {
        default: 'Hotel Fleet Card',
        template: '%s · Hotel Fleet Card'
    },
    description: 'ระบบจองห้องพักสำหรับองค์กร',
    robots: {
        index: false,
        follow: false
    }
};
const viewport = {
    width: 'device-width',
    initialScale: 1
};
function RootLayout({ children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("html", {
        lang: "th",
        className: __TURBOPACK__imported__module__$5b$next$5d2f$internal$2f$font$2f$google$2f$ibm_plex_sans_thai_514143d0$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"].variable,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("body", {
            className: "min-h-screen font-sans antialiased",
            children: children
        }, void 0, false, {
            fileName: "[project]/app/layout.tsx",
            lineNumber: 33,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/app/layout.tsx",
        lineNumber: 32,
        columnNumber: 5
    }, this);
}
}),"[project]/lib/seo.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * What search engines are told: robots.txt, the sitemap and page descriptions.
 * Nothing is opened to them unless the deployment turns indexing on.
 */ __turbopack_context__.s([
    "PRIVATE_PATHS",
    ()=>PRIVATE_PATHS,
    "isHotelSlug",
    ()=>isHotelSlug,
    "plainDescription",
    ()=>plainDescription,
    "robotsRules",
    ()=>robotsRules,
    "siteOrigin",
    ()=>siteOrigin,
    "sitemapEntries",
    ()=>sitemapEntries
]);
const PRIVATE_PATHS = [
    '/admin',
    '/hotel/',
    '/hotels/',
    '/account',
    '/auth/',
    '/api/',
    '/login',
    '/bookings',
    '/team',
    '/stay/booking/',
    '/stay/find'
];
function siteOrigin(value = ("TURBOPACK compile-time value", "http://localhost:3102")) {
    try {
        const url = new URL(value ?? '');
        return url.protocol === 'https:' || url.protocol === 'http:' ? url.origin : null;
    } catch  {
        return null;
    }
}
function isHotelSlug(slug) {
    return /^[a-z0-9][a-z0-9._-]{0,119}$/.test(slug) && !slug.includes('..');
}
function robotsRules(indexable, origin) {
    if (!indexable || !origin) return {
        rules: [
            {
                userAgent: '*',
                disallow: '/'
            }
        ]
    };
    return {
        rules: [
            {
                userAgent: '*',
                allow: [
                    '/stay'
                ],
                disallow: PRIVATE_PATHS
            }
        ],
        sitemap: `${origin}/sitemap.xml`
    };
}
function sitemapEntries(indexable, origin, hotels) {
    if (!indexable || !origin) return [];
    const pages = [
        {
            url: `${origin}/stay`,
            changeFrequency: 'daily',
            priority: 1
        },
        {
            url: `${origin}/stay/faq`,
            changeFrequency: 'monthly',
            priority: 0.5
        },
        {
            url: `${origin}/stay/contact`,
            changeFrequency: 'monthly',
            priority: 0.4
        }
    ];
    for (const hotel of hotels){
        if (!isHotelSlug(hotel.slug)) continue;
        const changed = hotel.updated_at ? new Date(hotel.updated_at) : null;
        pages.push({
            url: `${origin}/stay/${hotel.slug}`,
            ...changed && !Number.isNaN(changed.getTime()) ? {
                lastModified: changed
            } : {},
            changeFrequency: 'weekly',
            priority: 0.7
        });
    }
    return pages;
}
function plainDescription(value, fallback, max = 160) {
    const plain = (value ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
    const chosen = plain.length >= 20 ? plain : fallback;
    return chosen.length > max ? `${chosen.slice(0, max - 1).trimEnd()}…` : chosen;
}
}),"[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)",((__turbopack_context__, module, exports) => {


module.exports = __turbopack_context__.r("[project]/node_modules/next/dist/server/route-modules/app-page/module.compiled.js [app-rsc] (ecmascript)").vendored['react-rsc'].ReactJsxDevRuntime;
})]})(),"[next]/internal/font/google/ibm_plex_sans_thai_514143d0.module.css [app-rsc] (css module)",((__turbopack_context__) => {

__turbopack_context__.v({
  "className": "ibm_plex_sans_thai_514143d0-module__CjwZyG__className",
  "variable": "ibm_plex_sans_thai_514143d0-module__CjwZyG__variable",
});
}),"[project]/app/layout.tsx [app-rsc] (ecmascript, Next.js Server Component)",(function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/app/layout.tsx [app-rsc] (ecmascript)"));
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__1m8sg6sw6a33h._.js.map