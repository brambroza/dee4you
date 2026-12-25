module.exports=[(()=>{"use strict";return["[project]/app/admin/layout.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>AdminLayout
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$site$2d$footer$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/site-footer.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$nav$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/nav.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/auth.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$inbox$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/inbox.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$profile$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/profile.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/queries.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
async function AdminLayout({ children }) {
    const { email, supabase, userId } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const [inbox, profile] = await Promise.all([
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$inbox$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["loadInbox"])(supabase, 'staff'),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["loadProfile"])(supabase, userId)
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex min-h-screen flex-col pb-[calc(92px+env(safe-area-inset-bottom))] md:pb-0",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$nav$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Nav"], {
                home: "/admin",
                badge: "หลังบ้าน",
                links: [
                    {
                        href: '/admin',
                        label: 'ภาพรวม',
                        icon: 'home',
                        match: [
                            '=/admin'
                        ]
                    },
                    {
                        href: '/admin/bookings',
                        label: 'การจอง',
                        icon: 'calendar',
                        match: [
                            '/admin/bookings'
                        ]
                    },
                    {
                        href: '/admin/hotels',
                        label: 'โรงแรม',
                        icon: 'building',
                        match: [
                            '/admin/hotels'
                        ]
                    },
                    {
                        href: '/admin/companies',
                        label: 'บริษัท',
                        icon: 'briefcase',
                        match: [
                            '/admin/companies'
                        ]
                    },
                    {
                        href: '/admin/staff',
                        label: 'เจ้าหน้าที่',
                        icon: 'users',
                        match: [
                            '/admin/staff'
                        ]
                    },
                    {
                        href: '/admin/pricing',
                        label: 'ราคา',
                        icon: 'tag',
                        match: [
                            '/admin/pricing'
                        ]
                    },
                    {
                        href: '/admin/payment',
                        label: 'รับชำระ',
                        icon: 'wallet',
                        match: [
                            '/admin/payment'
                        ]
                    },
                    {
                        href: '/admin/tax',
                        label: 'ใบกำกับภาษี',
                        icon: 'receipt',
                        match: [
                            '/admin/tax'
                        ]
                    },
                    {
                        href: '/admin/notifications',
                        label: 'แจ้งเตือน',
                        icon: 'bell',
                        match: [
                            '/admin/notifications'
                        ]
                    },
                    {
                        href: '/admin/content',
                        label: 'เนื้อหาเว็บ',
                        icon: 'page',
                        match: [
                            '/admin/content'
                        ]
                    }
                ],
                name: "เจ้าหน้าที่ระบบ",
                detail: email,
                avatar: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$profile$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["avatarUrl"])(profile.avatar_path),
                inbox: {
                    audience: 'staff',
                    initial: inbox
                }
            }, void 0, false, {
                fileName: "[project]/app/admin/layout.tsx",
                lineNumber: 18,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "min-w-0 grow",
                children: children
            }, void 0, false, {
                fileName: "[project]/app/admin/layout.tsx",
                lineNumber: 38,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$site$2d$footer$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SiteFooter"], {}, void 0, false, {
                fileName: "[project]/app/admin/layout.tsx",
                lineNumber: 39,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/admin/layout.tsx",
        lineNumber: 17,
        columnNumber: 5
    }, this);
}
}),"[project]/components/brand.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


/** Name of the product, read out where the logo is shown. */ __turbopack_context__.s([
    "BRAND_NAME",
    ()=>BRAND_NAME,
    "Brand",
    ()=>Brand,
    "COMPANY_NAME_EN",
    ()=>COMPANY_NAME_EN,
    "COMPANY_NAME_TH",
    ()=>COMPANY_NAME_TH
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
;
const BRAND_NAME = 'Hotel Fleet Card';
const COMPANY_NAME_TH = 'บริษัท โฮเทล ฟลีท การ์ด จำกัด';
const COMPANY_NAME_EN = 'HOTEL FLEET CARD COMPANY LIMITED';
function Brand({ compact = false, className = '' }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: `flex shrink-0 items-center ${className}`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                src: "/brand/logo.png",
                alt: BRAND_NAME,
                width: 112,
                height: 36,
                className: `h-9 w-auto ${compact ? 'md:hidden xl:block' : ''}`
            }, void 0, false, {
                fileName: "[project]/components/brand.tsx",
                lineNumber: 21,
                columnNumber: 7
            }, this),
            compact ? // eslint-disable-next-line @next/next/no-img-element
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                src: "/brand/mark.png",
                alt: BRAND_NAME,
                width: 36,
                height: 36,
                className: "hidden size-9 md:block xl:hidden"
            }, void 0, false, {
                fileName: "[project]/components/brand.tsx",
                lineNumber: 24,
                columnNumber: 9
            }, this) : null
        ]
    }, void 0, true, {
        fileName: "[project]/components/brand.tsx",
        lineNumber: 18,
        columnNumber: 5
    }, this);
}
}),"[project]/components/nav.tsx [app-rsc] (client reference proxy)",((__turbopack_context__) => {


__turbopack_context__.s([
    "Nav",
    ()=>Nav
]);
// This file is generated by next-core EcmascriptClientReferenceModule.
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const Nav = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call Nav() from the server but Nav is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/components/nav.tsx", "Nav");
}),"[project]/components/nav.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$nav$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__ = __turbopack_context__.i("[project]/components/nav.tsx [app-rsc] (client reference proxy)");
;
__turbopack_context__.n(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$nav$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__);
}),"[project]/components/site-footer.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "SiteFooter",
    ()=>SiteFooter
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/format.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$brand$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/brand.tsx [app-rsc] (ecmascript)");
;
;
;
;
function SiteFooter({ links = [] }) {
    const year = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["bangkokToday"])().slice(0, 4);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("footer", {
        className: "mt-10 border-t border-line bg-white print:hidden",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-6 md:flex-row md:items-center md:justify-between md:px-6",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex items-center gap-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                            src: "/brand/mark.png",
                            alt: "",
                            width: 40,
                            height: 40,
                            className: "size-10 shrink-0"
                        }, void 0, false, {
                            fileName: "[project]/components/site-footer.tsx",
                            lineNumber: 23,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "leading-snug",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "font-semibold text-ink",
                                    children: __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$brand$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["COMPANY_NAME_TH"]
                                }, void 0, false, {
                                    fileName: "[project]/components/site-footer.tsx",
                                    lineNumber: 25,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    lang: "en",
                                    className: "text-[13px] tracking-wide text-muted",
                                    children: __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$brand$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["COMPANY_NAME_EN"]
                                }, void 0, false, {
                                    fileName: "[project]/components/site-footer.tsx",
                                    lineNumber: 26,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/site-footer.tsx",
                            lineNumber: 24,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/site-footer.tsx",
                    lineNumber: 21,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex flex-col gap-2 md:items-end",
                    children: [
                        links.length > 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                            "aria-label": "ลิงก์ท้ายหน้า",
                            className: "-mx-2 flex flex-wrap",
                            children: links.map((link)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                                    href: link.href,
                                    className: "flex min-h-11 items-center px-2 text-sm text-soft hover:text-ink",
                                    children: link.label
                                }, link.href, false, {
                                    fileName: "[project]/components/site-footer.tsx",
                                    lineNumber: 35,
                                    columnNumber: 17
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/components/site-footer.tsx",
                            lineNumber: 33,
                            columnNumber: 13
                        }, this) : null,
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-[13px] text-muted",
                            children: [
                                "© ",
                                year,
                                " ",
                                __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$brand$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["COMPANY_NAME_TH"],
                                " สงวนลิขสิทธิ์"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/site-footer.tsx",
                            lineNumber: 41,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/site-footer.tsx",
                    lineNumber: 31,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/site-footer.tsx",
            lineNumber: 20,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/site-footer.tsx",
        lineNumber: 19,
        columnNumber: 5
    }, this);
}
}),"[project]/lib/auth.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "getViewer",
    ()=>getViewer,
    "requireCompanyAdmin",
    ()=>requireCompanyAdmin,
    "requireHotelUser",
    ()=>requireHotelUser,
    "requireMember",
    ()=>requireMember,
    "requireStaff",
    ()=>requireStaff
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$password$2d$gate$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/password-gate.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/supabase/server.ts [app-rsc] (ecmascript)");
;
;
;
async function getViewer() {
    const supabase = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createClient"])();
    const { data } = await supabase.auth.getUser();
    if (!data.user) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/login');
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$password$2d$gate$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["mustChangePassword"])(data.user)) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$password$2d$gate$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PASSWORD_GATE_PAGE"]);
    const [memberResult, staffResult, hotelResult] = await Promise.all([
        supabase.from('members').select('id, company_id, group_id, email, first_name, last_name, role').eq('auth_user_id', data.user.id).eq('is_active', true).maybeSingle(),
        supabase.rpc('current_staff_id'),
        supabase.from('hotel_users').select('id, hotel_id, email, name').eq('auth_user_id', data.user.id).eq('is_active', true).maybeSingle()
    ]);
    return {
        supabase,
        userId: data.user.id,
        email: data.user.email ?? '',
        member: memberResult.data ?? null,
        staffId: typeof staffResult.data === 'number' ? staffResult.data : null,
        hotelUser: hotelResult.data ?? null
    };
}
async function requireMember() {
    const viewer = await getViewer();
    if (!viewer.member) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(viewer.staffId ? '/admin/bookings' : viewer.hotelUser ? '/hotel' : '/login?error=no-access');
    return viewer;
}
async function requireCompanyAdmin() {
    const viewer = await requireMember();
    if (viewer.member.role !== 'admin') (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/');
    return viewer;
}
async function requireStaff() {
    const viewer = await getViewer();
    if (!viewer.staffId) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(viewer.member ? '/' : viewer.hotelUser ? '/hotel' : '/login?error=no-access');
    return viewer;
}
async function requireHotelUser() {
    const viewer = await getViewer();
    if (!viewer.hotelUser) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(viewer.staffId ? '/admin' : viewer.member ? '/' : '/login?error=no-access');
    return viewer;
}
}),"[project]/lib/brand-logo.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


// Generated by scripts/dev/make-brand.ts from the logo of the old site. Do not edit by hand.
/** Size the e-mail logo is shown at (half of the image, for sharp screens). */ __turbopack_context__.s([
    "MAIL_LOGO_PNG_BASE64",
    ()=>MAIL_LOGO_PNG_BASE64,
    "MAIL_LOGO_SIZE",
    ()=>MAIL_LOGO_SIZE
]);
const MAIL_LOGO_SIZE = {
    width: 161,
    height: 60
};
const MAIL_LOGO_PNG_BASE64 = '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';
}),"[project]/lib/format.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "STATUS",
    ()=>STATUS,
    "addDays",
    ()=>addDays,
    "baht",
    ()=>baht,
    "bangkokToday",
    ()=>bangkokToday,
    "mediaUrl",
    ()=>mediaUrl,
    "nightsBetween",
    ()=>nightsBetween,
    "parseIsoDate",
    ()=>parseIsoDate,
    "thaiDate",
    ()=>thaiDate,
    "thaiDateTime",
    ()=>thaiDateTime
]);
/**
 * Formatting helpers for Thai text, money and dates. Pure functions.
 */ const TH_MONTHS = [
    'ม.ค.',
    'ก.พ.',
    'มี.ค.',
    'เม.ย.',
    'พ.ค.',
    'มิ.ย.',
    'ก.ค.',
    'ส.ค.',
    'ก.ย.',
    'ต.ค.',
    'พ.ย.',
    'ธ.ค.'
];
const TH_DAYS = [
    'อา.',
    'จ.',
    'อ.',
    'พ.',
    'พฤ.',
    'ศ.',
    'ส.'
];
const STATUS = {
    pending: {
        label: 'รอยืนยัน',
        tone: 'warn'
    },
    confirmed: {
        label: 'ยืนยันแล้ว',
        tone: 'ok'
    },
    checked_in: {
        label: 'เข้าพักแล้ว',
        tone: 'info'
    },
    checked_out: {
        label: 'เช็คเอาท์แล้ว',
        tone: 'off'
    },
    cancelled: {
        label: 'ยกเลิก',
        tone: 'off'
    },
    cancelled_fee_50: {
        label: 'ยกเลิก ค่าปรับ 50%',
        tone: 'off'
    },
    cancelled_fee_100: {
        label: 'ยกเลิก ค่าปรับ 100%',
        tone: 'off'
    }
};
function baht(amount) {
    if (typeof amount !== 'number' || !Number.isFinite(amount)) return '0';
    return Math.round(amount).toLocaleString('en-US');
}
function parseIsoDate(iso) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
    if (!match) return null;
    const [y, m, d] = [
        Number(match[1]),
        Number(match[2]),
        Number(match[3])
    ];
    const date = new Date(Date.UTC(y, m - 1, d));
    if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
    return {
        y,
        m,
        d,
        dow: date.getUTCDay()
    };
}
function thaiDate(iso, withYear = true) {
    const p = parseIsoDate(iso);
    if (!p) return '-';
    const base = `${TH_DAYS[p.dow]} ${p.d} ${TH_MONTHS[p.m - 1]}`;
    return withYear ? `${base} ${p.y + 543}` : base;
}
function thaiDateTime(value) {
    if (!value) return '-';
    const time = new Date(value).getTime();
    if (Number.isNaN(time)) return '-';
    const bkk = new Date(time + 7 * 3600 * 1000);
    const hh = String(bkk.getUTCHours()).padStart(2, '0');
    const mm = String(bkk.getUTCMinutes()).padStart(2, '0');
    return `${bkk.getUTCDate()} ${TH_MONTHS[bkk.getUTCMonth()]} ${bkk.getUTCFullYear() + 543} ${hh}:${mm}`;
}
function bangkokToday(now = new Date()) {
    return new Date(now.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}
function addDays(iso, days) {
    const p = parseIsoDate(iso);
    if (!p) return iso;
    return new Date(Date.UTC(p.y, p.m - 1, p.d + days)).toISOString().slice(0, 10);
}
function nightsBetween(checkIn, checkOut) {
    const a = parseIsoDate(checkIn);
    const b = parseIsoDate(checkOut);
    if (!a || !b) return 0;
    const diff = (Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000;
    return diff > 0 ? diff : 0;
}
function mediaUrl(path, supabaseUrl = ("TURBOPACK compile-time value", "http://127.0.0.1:55321")) {
    if (!path || !supabaseUrl || !/^(hotels|rooms|logos)\/\d+\/[a-z0-9-]+\.webp$/.test(path)) return null;
    return `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/public/hotel-media/${path}`;
}
}),"[project]/lib/inbox-text.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "freshItems",
    ()=>freshItems,
    "inboxAudience",
    ()=>inboxAudience,
    "inboxTitle",
    ()=>inboxTitle,
    "toInboxItems",
    ()=>toInboxItems
]);
/**
 * Text and shape of the in-app notifications under the bell. Pure functions;
 * the database is in inbox.ts.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/notify-text.ts [app-rsc] (ecmascript)");
;
const TITLES = {
    staff: {
        new: 'มีคำขอจองใหม่ รอยืนยัน',
        cancelled: 'ผู้จองยกเลิกการจอง',
        checkin: 'ผู้เข้าพักเช็คอินแล้ว',
        checkout: 'ผู้เข้าพักเช็คเอาท์แล้ว',
        slip: 'ลูกค้าแจ้งชำระเงิน รอตรวจสลิป'
    },
    member: {
        confirmed: 'การจองของคุณได้รับการยืนยัน',
        rejected: 'การจองของคุณไม่ได้รับการยืนยัน',
        cancelled: 'เจ้าหน้าที่ยกเลิกการจองของคุณ',
        checkin: 'เจ้าหน้าที่บันทึกเช็คอินให้แล้ว',
        checkout: 'เจ้าหน้าที่บันทึกเช็คเอาท์ให้แล้ว'
    }
};
function inboxTitle(event, audience) {
    return TITLES[audience][event] ?? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EVENTS"].find((item)=>item.id === event)?.name ?? 'แจ้งเตือน';
}
/**
 * Take the first of a joined row that may come as an array.
 * @param value object, array or null
 * @returns the object or null
 */ function first(value) {
    return Array.isArray(value) ? value[0] ?? null : value ?? null;
}
function toInboxItems(rows, seenAt, audience) {
    const seen = seenAt ? Date.parse(seenAt) : 0;
    return rows.map((row)=>{
        if (row.event === 'cost') {
            return {
                id: Number(row.id),
                at: row.created_at,
                title: 'โรงแรมแก้ราคาทุน ราคาขายเปลี่ยนแล้ว',
                detail: first(row.hotel)?.name ?? '',
                href: `/admin/hotels/${row.hotel_id ?? ''}#cost-changes`,
                unread: Date.parse(row.created_at) > seen
            };
        }
        const booking = first(row.booking);
        return {
            id: Number(row.id),
            at: row.created_at,
            title: inboxTitle(row.event, audience),
            detail: [
                booking?.code,
                first(booking?.hotel)?.name
            ].filter(Boolean).join(' · '),
            href: `${audience === 'staff' ? '/admin' : ''}/bookings/${row.booking_id}`,
            unread: Date.parse(row.created_at) > seen
        };
    });
}
function freshItems(items, lastId) {
    return items.filter((item)=>item.unread && item.id > lastId);
}
function inboxAudience(event, actor) {
    const audience = actor === 'member' ? 'staff' : 'member';
    return TITLES[audience][event] ? audience : null;
}
}),"[project]/lib/inbox.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * Reads the in-app notifications of the signed-in user.
 */ __turbopack_context__.s([
    "loadInbox",
    ()=>loadInbox
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$inbox$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/inbox-text.ts [app-rsc] (ecmascript)");
;
const LIMIT = 10;
async function loadInbox(supabase, audience) {
    const [{ data: seen }, { data: rows }] = await Promise.all([
        supabase.from('inbox_seen').select('seen_at').maybeSingle(),
        supabase.from('inbox_items').select('id, created_at, event, booking_id, hotel_id, hotel:hotels(name), booking:bookings(code, hotel:hotels(name))').eq('audience', audience).order('created_at', {
            ascending: false
        }).order('id', {
            ascending: false
        }).limit(LIMIT)
    ]);
    const seenAt = seen?.seen_at ?? null;
    const items = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$inbox$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toInboxItems"])(rows ?? [], seenAt, audience);
    let unread = items.filter((item)=>item.unread).length;
    if (unread === LIMIT) {
        let query = supabase.from('inbox_items').select('id', {
            count: 'exact',
            head: true
        }).eq('audience', audience);
        if (seenAt) query = query.gt('created_at', seenAt);
        unread = (await query).count ?? unread;
    }
    return {
        items,
        unread
    };
}
}),"[project]/lib/notify-text.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "DEFAULT_RULES",
    ()=>DEFAULT_RULES,
    "EVENTS",
    ()=>EVENTS,
    "EVENT_IDS",
    ()=>EVENT_IDS,
    "MAIL_LOGO_CID",
    ()=>MAIL_LOGO_CID,
    "RECIPIENTS",
    ()=>RECIPIENTS,
    "SAMPLE_BOOKING",
    ()=>SAMPLE_BOOKING,
    "SMS_MAX_LENGTH",
    ()=>SMS_MAX_LENGTH,
    "VARIABLES",
    ()=>VARIABLES,
    "defaultTemplates",
    ()=>defaultTemplates,
    "emailMessage",
    ()=>emailMessage,
    "escapeHtml",
    ()=>escapeHtml,
    "mobileNumber",
    ()=>mobileNumber,
    "oneLine",
    ()=>oneLine,
    "renderTemplate",
    ()=>renderTemplate,
    "smsSegments",
    ()=>smsSegments,
    "variableValues",
    ()=>variableValues
]);
/**
 * Text of the booking notifications. Pure functions; sending is in notify.ts.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$brand$2d$logo$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/brand-logo.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/format.ts [app-rsc] (ecmascript)");
;
;
function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (c)=>({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[c]);
}
function oneLine(value) {
    return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 150);
}
const EVENTS = [
    {
        id: 'new',
        name: 'มีการจองใหม่',
        hint: 'ผู้จองส่งคำขอ รอแอดมินยืนยัน'
    },
    {
        id: 'confirmed',
        name: 'ยืนยันการจอง',
        hint: 'แอดมินกดยืนยัน'
    },
    {
        id: 'rejected',
        name: 'ปฏิเสธการจอง',
        hint: 'แอดมินยกเลิกคำขอที่ยังรอยืนยัน'
    },
    {
        id: 'cancelled',
        name: 'ยกเลิกการจอง',
        hint: 'ผู้จองหรือแอดมินยกเลิกการจองที่ยืนยันแล้ว'
    },
    {
        id: 'checkin',
        name: 'เช็คอิน',
        hint: 'ผู้เข้าพักหรือแอดมินกดเช็คอิน'
    },
    {
        id: 'checkout',
        name: 'เช็คเอาท์',
        hint: 'ผู้เข้าพักหรือแอดมินกดเช็คเอาท์'
    },
    {
        id: 'slip',
        name: 'ลูกค้าแจ้งชำระเงิน',
        hint: 'ลูกค้าทั่วไปแนบสลิป รอแอดมินตรวจ'
    },
    {
        id: 'slipfail',
        name: 'สลิปไม่ผ่าน',
        hint: 'แอดมินตรวจแล้วสลิปไม่ถูกต้อง ให้ลูกค้าแนบใหม่'
    }
];
const EVENT_IDS = EVENTS.map((event)=>event.id);
const RECIPIENTS = [
    {
        id: 'guest',
        name: 'ผู้จอง'
    },
    {
        id: 'hotel',
        name: 'โรงแรม'
    },
    {
        id: 'admin',
        name: 'แอดมินระบบ'
    }
];
const on = (email, sms)=>({
        email,
        sms
    });
const DEFAULT_RULES = {
    new: {
        guest: on(true, false),
        hotel: on(false, false),
        admin: on(true, true)
    },
    confirmed: {
        guest: on(true, true),
        hotel: on(true, true),
        admin: on(false, false)
    },
    rejected: {
        guest: on(true, true),
        hotel: on(false, false),
        admin: on(false, false)
    },
    cancelled: {
        guest: on(true, false),
        hotel: on(true, true),
        admin: on(true, false)
    },
    checkin: {
        guest: on(false, false),
        hotel: on(false, false),
        admin: on(false, false)
    },
    checkout: {
        guest: on(false, false),
        hotel: on(false, false),
        admin: on(false, false)
    },
    slip: {
        guest: on(false, false),
        hotel: on(false, false),
        admin: on(true, false)
    },
    slipfail: {
        guest: on(true, true),
        hotel: on(false, false),
        admin: on(false, false)
    }
};
const SMS_DEFAULTS = {
    new: 'จองใหม่ {รหัสจอง} {โรงแรม} เข้าพัก {วันเข้าพัก} {จำนวนคืน} คืน รอยืนยัน',
    confirmed: 'ยืนยันแล้ว {รหัสจอง} {โรงแรม} เข้าพัก {วันเข้าพัก} {จำนวนคืน} คืน',
    rejected: 'การจอง {รหัสจอง} {โรงแรม} ไม่ได้รับการยืนยัน',
    cancelled: 'ยกเลิกการจอง {รหัสจอง} {โรงแรม} เข้าพัก {วันเข้าพัก}',
    checkin: '{ชื่อผู้เข้าพัก} เช็คอิน {โรงแรม} การจอง {รหัสจอง}',
    checkout: '{ชื่อผู้เข้าพัก} เช็คเอาท์ {โรงแรม} การจอง {รหัสจอง}',
    slip: 'แจ้งชำระเงิน {รหัสจอง} {โรงแรม} ยอด {ยอดรวม} รอตรวจสลิป',
    slipfail: 'สลิปของการจอง {รหัสจอง} ไม่ผ่านการตรวจ กรุณาแนบสลิปใหม่'
};
function defaultTemplates() {
    const map = {};
    for (const event of EVENTS){
        map[event.id] = {
            sms: {
                subject: '',
                body: SMS_DEFAULTS[event.id]
            },
            email: {
                subject: `[Hotel Fleet Card] ${event.name} {รหัสจอง}`,
                body: `${event.name}\n\nเลขที่จอง: {รหัสจอง}\nสถานะ: {สถานะ}\nที่พัก: {โรงแรม}\nห้อง: {ห้อง}\nเข้าพัก: {วันเข้าพัก} ถึง {วันออก} ({จำนวนคืน} คืน)\nผู้เข้าพัก: {ชื่อผู้เข้าพัก}\nยอดรวม: {ยอดรวม}`
            }
        };
    }
    return map;
}
const VARIABLES = [
    '{รหัสจอง}',
    '{โรงแรม}',
    '{ห้อง}',
    '{วันเข้าพัก}',
    '{วันออก}',
    '{จำนวนคืน}',
    '{ชื่อผู้เข้าพัก}',
    '{ยอดรวม}',
    '{สถานะ}'
];
const SAMPLE_BOOKING = {
    id: 0,
    code: 'HB-000123',
    status: 'confirmed',
    hotelName: 'โรงแรมตัวอย่าง',
    roomName: 'Superior',
    checkIn: '2027-01-05',
    checkOut: '2027-01-07',
    nights: 2,
    units: 1,
    priceTotal: 2400,
    guestName: 'คุณสมชาย',
    companyName: 'บริษัทตัวอย่าง',
    note: null
};
function variableValues(booking, statusLabel) {
    return {
        '{รหัสจอง}': booking.code,
        '{โรงแรม}': booking.hotelName,
        '{ห้อง}': booking.roomName,
        '{วันเข้าพัก}': (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["thaiDate"])(booking.checkIn),
        '{วันออก}': (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["thaiDate"])(booking.checkOut),
        '{จำนวนคืน}': String(booking.nights),
        '{ชื่อผู้เข้าพัก}': booking.guestName,
        '{ยอดรวม}': `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(booking.priceTotal)} บาท`,
        '{สถานะ}': statusLabel
    };
}
function renderTemplate(text, values) {
    let out = text;
    for (const [token, value] of Object.entries(values))out = out.split(token).join(value);
    return out;
}
const SMS_MAX_LENGTH = 670;
function smsSegments(text) {
    const length = text.length;
    if (length === 0) return 0;
    const plain = /^[\x20-\x7e\r\n]*$/.test(text);
    const [single, part] = plain ? [
        160,
        153
    ] : [
        70,
        67
    ];
    return length <= single ? 1 : Math.ceil(length / part);
}
function mobileNumber(value) {
    const digits = (value ?? '').replace(/[\s\-().]/g, '').replace(/^\+?66/, '0');
    return /^0[689]\d{8}$/.test(digits) ? digits : null;
}
const MAIL_LOGO_CID = 'brand-logo@hotel-fleet-card';
function emailMessage(subject, body, link) {
    const text = link ? `${body}\n\nดูรายละเอียด: ${link}\n` : `${body}\n`;
    const html = `<div style="margin:0 0 16px"><img src="cid:${MAIL_LOGO_CID}" alt="Hotel Fleet Card" width="${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$brand$2d$logo$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["MAIL_LOGO_SIZE"].width}" height="${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$brand$2d$logo$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["MAIL_LOGO_SIZE"].height}" style="display:block;border:0"></div>` + `<div style="font-family:sans-serif;font-size:15px;color:#16202e;white-space:pre-line">${escapeHtml(body)}</div>` + (link ? `<p style="font-family:sans-serif;font-size:15px"><a href="${escapeHtml(link)}">ดูรายละเอียดการจอง</a></p>` : '');
    return {
        subject: oneLine(subject),
        text,
        html
    };
}
}),"[project]/lib/password-gate.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * Forced password change. A person who came in with the password of the old
 * system is marked `legacy_password` on the account; until a new password is
 * chosen every page except the ones below sends them to the password form.
 */ /** Page where the new password is chosen. */ __turbopack_context__.s([
    "PASSWORD_GATE_PAGE",
    ()=>PASSWORD_GATE_PAGE,
    "isGateFreePath",
    ()=>isGateFreePath,
    "mustChangePassword",
    ()=>mustChangePassword,
    "passwordGateRedirect",
    ()=>passwordGateRedirect
]);
const PASSWORD_GATE_PAGE = '/auth/set-password';
/** Paths that stay reachable while a new password is still owed. */ const OPEN_PREFIXES = [
    '/auth/',
    '/stay',
    '/robots.txt',
    '/sitemap.xml'
];
function mustChangePassword(user) {
    return user?.app_metadata?.legacy_password === true;
}
function isGateFreePath(path) {
    return OPEN_PREFIXES.some((prefix)=>path === prefix || path.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`));
}
function passwordGateRedirect(user, path) {
    return mustChangePassword(user) && !isGateFreePath(path) ? PASSWORD_GATE_PAGE : null;
}
}),"[project]/lib/profile.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * Personal details a signed-in person keeps on the account page: phone,
 * profile picture and details for a tax invoice. Pure helpers, no database here.
 */ /** Public bucket of profile pictures. */ __turbopack_context__.s([
    "AVATAR_BUCKET",
    ()=>AVATAR_BUCKET,
    "AVATAR_MAX_BYTES",
    ()=>AVATAR_MAX_BYTES,
    "AVATAR_SIDE",
    ()=>AVATAR_SIDE,
    "AVATAR_TYPES",
    ()=>AVATAR_TYPES,
    "EMPTY_PROFILE",
    ()=>EMPTY_PROFILE,
    "avatarUrl",
    ()=>avatarUrl,
    "hasTaxDetails",
    ()=>hasTaxDetails,
    "initialOf",
    ()=>initialOf,
    "isAvatarPath",
    ()=>isAvatarPath,
    "isAvatarUpload",
    ()=>isAvatarUpload,
    "toProfile",
    ()=>toProfile
]);
const AVATAR_BUCKET = 'avatars';
const AVATAR_MAX_BYTES = 10 * 1024 * 1024;
const AVATAR_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp'
];
const AVATAR_SIDE = 320;
const EMPTY_PROFILE = {
    phone: '',
    avatar_path: null,
    tax_name: '',
    tax_id: '',
    tax_branch: '',
    tax_address: ''
};
function isAvatarPath(path) {
    return typeof path === 'string' && /^[0-9a-f]{32}\.webp$/.test(path);
}
function avatarUrl(path, supabaseUrl = ("TURBOPACK compile-time value", "http://127.0.0.1:55321")) {
    if (!isAvatarPath(path) || !supabaseUrl) return null;
    return `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/public/${AVATAR_BUCKET}/${path}`;
}
function isAvatarUpload(file) {
    return file.size > 0 && file.size <= AVATAR_MAX_BYTES && AVATAR_TYPES.includes(file.type);
}
function initialOf(name) {
    const value = (name ?? '').trim();
    return (value.replace(/^[เแโใไ]+/, '')[0] ?? value[0] ?? '?').toUpperCase();
}
function toProfile(row) {
    const value = (key)=>typeof row?.[key] === 'string' ? row[key] : '';
    return {
        phone: value('phone'),
        avatar_path: isAvatarPath(row?.avatar_path) ? row?.avatar_path : null,
        tax_name: value('tax_name'),
        tax_id: value('tax_id'),
        tax_branch: value('tax_branch'),
        tax_address: value('tax_address')
    };
}
function hasTaxDetails(profile) {
    return profile.tax_name.trim() !== '' && /^\d{13}$/.test(profile.tax_id) && profile.tax_address.trim() !== '';
}
}),"[project]/lib/queries.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "loadAllowedProvinces",
    ()=>loadAllowedProvinces,
    "loadContact",
    ()=>loadContact,
    "loadFaq",
    ()=>loadFaq,
    "loadProfile",
    ()=>loadProfile,
    "loadProvinces",
    ()=>loadProvinces,
    "loadQuota",
    ()=>loadQuota,
    "one",
    ()=>one
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$profile$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/profile.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$site$2d$content$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/site-content.ts [app-rsc] (ecmascript)");
;
;
async function loadQuota(supabase) {
    const { data } = await supabase.rpc('my_quota');
    return Array.isArray(data) && data[0] ? data[0] : null;
}
async function loadAllowedProvinces(supabase, quota) {
    if (!quota || quota.province_mode !== 'some') return null;
    const { data } = await supabase.from('group_provinces').select('province_id').eq('group_id', quota.group_id);
    return (data ?? []).map((row)=>Number(row.province_id));
}
async function loadProvinces(supabase) {
    const { data } = await supabase.from('provinces').select('id, name_th').order('name_th');
    return data ?? [];
}
function one(value) {
    if (Array.isArray(value)) return value[0] ?? null;
    return value ?? null;
}
async function loadFaq(supabase) {
    const { data, error } = await supabase.from('faq_items').select('id, question, answer, sort_order, is_active').order('sort_order').order('id');
    return error ? null : data ?? [];
}
async function loadContact(supabase) {
    const { data } = await supabase.from('contact_settings').select('intro, phone, email, line_id, facebook, address, hours, map_url').maybeSingle();
    const row = data ?? {};
    return Object.fromEntries(Object.keys(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$site$2d$content$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EMPTY_CONTACT"]).map((key)=>[
            key,
            typeof row[key] === 'string' ? row[key] : ''
        ]));
}
async function loadProfile(supabase, userId) {
    const { data } = await supabase.from('user_profiles').select('phone, avatar_path, tax_name, tax_id, tax_branch, tax_address').eq('user_id', userId).maybeSingle();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$profile$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toProfile"])(data);
}
}),"[project]/lib/session.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * "Remember me" for the sign-in session. Supabase writes its session cookies
 * with a long lifetime; when the visitor did not ask to be remembered the
 * lifetime is removed, so the browser drops the cookies when it closes.
 */ /** Cookie that stores the choice: "1" remember, "0" this browser session only. */ __turbopack_context__.s([
    "EMAIL_COOKIE",
    ()=>EMAIL_COOKIE,
    "REMEMBER_COOKIE",
    ()=>REMEMBER_COOKIE,
    "REMEMBER_SECONDS",
    ()=>REMEMBER_SECONDS,
    "isRemembered",
    ()=>isRemembered,
    "sessionCookieOptions",
    ()=>sessionCookieOptions
]);
const REMEMBER_COOKIE = 'hfc_remember';
const EMAIL_COOKIE = 'hfc_email';
const REMEMBER_SECONDS = 180 * 24 * 3600;
function isRemembered(value) {
    return value !== '0';
}
function sessionCookieOptions(options, remember) {
    const given = options ?? {};
    if (remember || given.maxAge === 0) return given;
    const { maxAge: _maxAge, expires: _expires, ...rest } = given;
    return rest;
}
}),"[project]/lib/site-content.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * Content of the public site that staff edit in the back office: the
 * questions page and the contact page. Pure helpers, no database here.
 */ /** One question with its answer. */ __turbopack_context__.s([
    "EMPTY_CONTACT",
    ()=>EMPTY_CONTACT,
    "contactChannels",
    ()=>contactChannels,
    "hasContact",
    ()=>hasContact,
    "lineHref",
    ()=>lineHref,
    "mailHref",
    ()=>mailHref,
    "safeHttps",
    ()=>safeHttps,
    "telHref",
    ()=>telHref,
    "visibleFaq",
    ()=>visibleFaq
]);
const EMPTY_CONTACT = {
    intro: '',
    phone: '',
    email: '',
    line_id: '',
    facebook: '',
    address: '',
    hours: '',
    map_url: ''
};
function visibleFaq(rows, fallback) {
    if (!rows) return fallback;
    return rows.filter((row)=>row.is_active && row.question.trim() !== '' && row.answer.trim() !== '').sort((a, b)=>a.sort_order - b.sort_order || a.id - b.id).map((row)=>({
            question: row.question.trim(),
            answer: row.answer.trim()
        }));
}
function telHref(phone) {
    const value = (phone ?? '').trim();
    if (!/^[0-9+() -]+$/.test(value)) return null;
    const digits = value.replace(/[^0-9+]/g, '');
    if (!/^\+?[0-9]{3,20}$/.test(digits)) return null;
    return `tel:${digits}`;
}
function lineHref(id) {
    const value = (id ?? '').trim();
    if (!/^@?[A-Za-z0-9._-]{1,40}$/.test(value)) return null;
    return value.startsWith('@') ? `https://line.me/R/ti/p/${encodeURIComponent(value)}` : `https://line.me/ti/p/~${encodeURIComponent(value)}`;
}
function safeHttps(url) {
    const value = (url ?? '').trim();
    if (!value) return null;
    try {
        const parsed = new URL(value);
        return parsed.protocol === 'https:' ? parsed.toString() : null;
    } catch  {
        return null;
    }
}
function mailHref(email) {
    const value = (email ?? '').trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? `mailto:${value}` : null;
}
function contactChannels(settings) {
    const channels = [];
    const add = (kind, label, raw, href, external = false)=>{
        const value = raw.trim();
        if (value) channels.push({
            kind,
            label,
            value,
            href,
            external: external && href !== null
        });
    };
    add('phone', 'โทรศัพท์', settings.phone, telHref(settings.phone));
    add('line', 'LINE', settings.line_id, lineHref(settings.line_id), true);
    add('email', 'อีเมล', settings.email, mailHref(settings.email));
    if (safeHttps(settings.facebook)) add('facebook', 'Facebook', 'เปิดเพจ Facebook', safeHttps(settings.facebook), true);
    add('hours', 'เวลาทำการ', settings.hours, null);
    add('address', 'ที่อยู่', settings.address, null);
    return channels;
}
function hasContact(settings) {
    return contactChannels(settings).length > 0;
}
}),"[project]/lib/supabase/server.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "createAdminClient",
    ()=>createAdminClient,
    "createClient",
    ()=>createClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createServerClient$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@supabase/ssr/dist/module/createServerClient.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$supabase$2d$js$2f$dist$2f$index$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@supabase/supabase-js/dist/index.mjs [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/headers.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/session.ts [app-rsc] (ecmascript)");
;
;
;
;
/**
 * Read a required environment variable.
 * @param name variable name
 * @returns its value
 */ function env(name) {
    const value = process.env[name];
    if (!value) throw new Error(`Missing environment variable ${name}`);
    return value;
}
async function createClient(remember) {
    const store = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["cookies"])();
    const keep = remember ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isRemembered"])(store.get(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["REMEMBER_COOKIE"])?.value);
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createServerClient$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createServerClient"])(env('NEXT_PUBLIC_SUPABASE_URL'), env('NEXT_PUBLIC_SUPABASE_ANON_KEY'), {
        cookies: {
            getAll: ()=>store.getAll(),
            setAll: (list)=>{
                try {
                    for (const { name, value, options } of list)store.set(name, value, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$session$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sessionCookieOptions"])(options, keep));
                } catch  {
                // Server components cannot set cookies; the proxy refreshes the session instead.
                }
            }
        }
    });
}
function createAdminClient() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$supabase$2d$js$2f$dist$2f$index$2e$mjs__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createClient"])(env('NEXT_PUBLIC_SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
        auth: {
            persistSession: false,
            autoRefreshToken: false
        }
    });
}
})]})(),"[project]/app/admin/layout.tsx [app-rsc] (ecmascript, Next.js Server Component)",(function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/app/admin/layout.tsx [app-rsc] (ecmascript)"));
})];

//# sourceMappingURL=_1_atfqi5wqgug._.js.map