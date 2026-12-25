module.exports=[(()=>{"use strict";return["[project]/app/apple-icon.png.mjs { IMAGE => \"[project]/app/apple-icon.png (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$apple$2d$icon$2e$png__$28$static__in__ecmascript$2c$__tag__client$29$__ = __turbopack_context__.i("[project]/app/apple-icon.png (static in ecmascript, tag client)");
;
const __TURBOPACK__default__export__ = {
    src: __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$apple$2d$icon$2e$png__$28$static__in__ecmascript$2c$__tag__client$29$__["default"],
    width: 180,
    height: 180
};
}),"[project]/app/auth/set-password/page.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>SetPasswordPage,
    "metadata",
    ()=>metadata
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$site$2d$footer$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/site-footer.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$submit$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/submit-button.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$brand$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/brand.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/params.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$password$2d$gate$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/password-gate.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/supabase/server.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$auth$2f$set$2d$password$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/auth/set-password/actions.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
;
;
const metadata = {
    title: 'ตั้งรหัสผ่าน'
};
async function SetPasswordPage({ searchParams }) {
    const params = await searchParams;
    const supabase = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createClient"])();
    const { data } = await supabase.auth.getUser();
    if (!data.user) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/login?error=auth/invalid-link');
    const forced = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$password$2d$gate$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["mustChangePassword"])(data.user);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex min-h-screen flex-col",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "bg-sky",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mx-auto flex max-w-[1120px] px-6 py-3",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$brand$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Brand"], {}, void 0, false, {
                        fileName: "[project]/app/auth/set-password/page.tsx",
                        lineNumber: 28,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/app/auth/set-password/page.tsx",
                    lineNumber: 27,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/auth/set-password/page.tsx",
                lineNumber: 26,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                className: "mx-auto flex w-full min-w-0 max-w-[420px] grow flex-col gap-6 px-6 py-12",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                className: "text-[28px] leading-tight font-bold",
                                children: forced ? 'ตั้งรหัสผ่านใหม่ก่อนใช้งาน' : 'ตั้งรหัสผ่าน'
                            }, void 0, false, {
                                fileName: "[project]/app/auth/set-password/page.tsx",
                                lineNumber: 33,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-sm text-muted",
                                children: data.user.email
                            }, void 0, false, {
                                fileName: "[project]/app/auth/set-password/page.tsx",
                                lineNumber: 34,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/auth/set-password/page.tsx",
                        lineNumber: 32,
                        columnNumber: 9
                    }, this),
                    forced ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        role: "status",
                        className: "rounded-lg border border-info bg-info-bg px-4 py-3 text-sm text-info",
                        children: "คุณเข้าสู่ระบบด้วยรหัสผ่านจากระบบเดิม เพื่อความปลอดภัย กรุณาตั้งรหัสผ่านใหม่ที่ไม่ซ้ำกับรหัสเดิมก่อนใช้งานต่อ"
                    }, void 0, false, {
                        fileName: "[project]/app/auth/set-password/page.tsx",
                        lineNumber: 37,
                        columnNumber: 11
                    }, this) : null,
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Notice"], {
                        error: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.error)
                    }, void 0, false, {
                        fileName: "[project]/app/auth/set-password/page.tsx",
                        lineNumber: 41,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                        action: __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$auth$2f$set$2d$password$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["setPassword"],
                        className: "card flex flex-col gap-4 p-6",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Field"], {
                                label: "รหัสผ่านใหม่",
                                htmlFor: "password",
                                hint: "อย่างน้อย 8 ตัวอักษร",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    id: "password",
                                    name: "password",
                                    type: "password",
                                    autoComplete: "new-password",
                                    minLength: 8,
                                    required: true,
                                    className: "input"
                                }, void 0, false, {
                                    fileName: "[project]/app/auth/set-password/page.tsx",
                                    lineNumber: 44,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/app/auth/set-password/page.tsx",
                                lineNumber: 43,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Field"], {
                                label: "พิมพ์รหัสผ่านอีกครั้ง",
                                htmlFor: "confirm",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    id: "confirm",
                                    name: "confirm",
                                    type: "password",
                                    autoComplete: "new-password",
                                    minLength: 8,
                                    required: true,
                                    className: "input"
                                }, void 0, false, {
                                    fileName: "[project]/app/auth/set-password/page.tsx",
                                    lineNumber: 47,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/app/auth/set-password/page.tsx",
                                lineNumber: 46,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$submit$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SubmitButton"], {
                                children: "บันทึกรหัสผ่าน"
                            }, void 0, false, {
                                fileName: "[project]/app/auth/set-password/page.tsx",
                                lineNumber: 49,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/auth/set-password/page.tsx",
                        lineNumber: 42,
                        columnNumber: 9
                    }, this),
                    forced ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                        action: "/auth/signout",
                        method: "post",
                        className: "text-center",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "submit",
                            className: "min-h-11 text-sm text-muted underline",
                            children: "ออกจากระบบ"
                        }, void 0, false, {
                            fileName: "[project]/app/auth/set-password/page.tsx",
                            lineNumber: 53,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/auth/set-password/page.tsx",
                        lineNumber: 52,
                        columnNumber: 11
                    }, this) : null
                ]
            }, void 0, true, {
                fileName: "[project]/app/auth/set-password/page.tsx",
                lineNumber: 31,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$site$2d$footer$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SiteFooter"], {}, void 0, false, {
                fileName: "[project]/app/auth/set-password/page.tsx",
                lineNumber: 59,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/auth/set-password/page.tsx",
        lineNumber: 25,
        columnNumber: 5
    }, this);
}
}),"[project]/app/favicon.ico.mjs { IMAGE => \"[project]/app/favicon.ico (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$favicon$2e$ico__$28$static__in__ecmascript$2c$__tag__client$29$__ = __turbopack_context__.i("[project]/app/favicon.ico (static in ecmascript, tag client)");
;
const __TURBOPACK__default__export__ = {
    src: __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$favicon$2e$ico__$28$static__in__ecmascript$2c$__tag__client$29$__["default"],
    width: 48,
    height: 48
};
}),"[project]/app/icon.png.mjs { IMAGE => \"[project]/app/icon.png (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$icon$2e$png__$28$static__in__ecmascript$2c$__tag__client$29$__ = __turbopack_context__.i("[project]/app/icon.png (static in ecmascript, tag client)");
;
const __TURBOPACK__default__export__ = {
    src: __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$icon$2e$png__$28$static__in__ecmascript$2c$__tag__client$29$__["default"],
    width: 192,
    height: 192
};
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
}),"[project]/components/submit-button.tsx [app-rsc] (client reference proxy)",((__turbopack_context__) => {


__turbopack_context__.s([
    "SubmitButton",
    ()=>SubmitButton
]);
// This file is generated by next-core EcmascriptClientReferenceModule.
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const SubmitButton = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call SubmitButton() from the server but SubmitButton is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/components/submit-button.tsx", "SubmitButton");
}),"[project]/components/submit-button.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$submit$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__ = __turbopack_context__.i("[project]/components/submit-button.tsx [app-rsc] (client reference proxy)");
;
__turbopack_context__.n(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$submit$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__);
}),"[project]/components/ui.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "Chip",
    ()=>Chip,
    "Field",
    ()=>Field,
    "Notice",
    ()=>Notice,
    "PageHeader",
    ()=>PageHeader,
    "Pagination",
    ()=>Pagination,
    "Segments",
    ()=>Segments,
    "StatusChip",
    ()=>StatusChip
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/format.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$messages$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/messages.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/params.ts [app-rsc] (ecmascript)");
;
;
;
;
;
const TONES = {
    warn: 'bg-warn-bg text-warn',
    ok: 'bg-ok-bg text-ok',
    info: 'bg-info-bg text-info',
    off: 'bg-off-bg text-muted'
};
function Chip({ tone, children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: `chip ${TONES[tone]}`,
        children: children
    }, void 0, false, {
        fileName: "[project]/components/ui.tsx",
        lineNumber: 19,
        columnNumber: 10
    }, this);
}
function StatusChip({ status }) {
    const entry = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["STATUS"][status] ?? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["STATUS"].pending;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(Chip, {
        tone: entry.tone,
        children: entry.label
    }, void 0, false, {
        fileName: "[project]/components/ui.tsx",
        lineNumber: 28,
        columnNumber: 10
    }, this);
}
function Notice({ ok, error }) {
    if (error) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            role: "alert",
            className: "rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn",
            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$messages$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["messageFor"])(error)
        }, void 0, false, {
            fileName: "[project]/components/ui.tsx",
            lineNumber: 38,
            columnNumber: 7
        }, this);
    }
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$messages$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["isOk"])(ok)) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            role: "status",
            className: "rounded-lg border border-ok bg-ok-bg px-4 py-3 text-sm text-ok",
            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$messages$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["messageFor"])(ok)
        }, void 0, false, {
            fileName: "[project]/components/ui.tsx",
            lineNumber: 45,
            columnNumber: 7
        }, this);
    }
    return null;
}
function Field({ label, htmlFor, children, hint, className }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: className,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                htmlFor: htmlFor,
                className: "label",
                children: label
            }, void 0, false, {
                fileName: "[project]/components/ui.tsx",
                lineNumber: 60,
                columnNumber: 7
            }, this),
            children,
            hint ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-1 text-xs text-muted",
                children: hint
            }, void 0, false, {
                fileName: "[project]/components/ui.tsx",
                lineNumber: 64,
                columnNumber: 15
            }, this) : null
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui.tsx",
        lineNumber: 59,
        columnNumber: 5
    }, this);
}
function PageHeader({ title, subtitle, children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex flex-wrap items-end justify-between gap-x-8 gap-y-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "text-[28px] leading-tight font-bold",
                        children: title
                    }, void 0, false, {
                        fileName: "[project]/components/ui.tsx",
                        lineNumber: 77,
                        columnNumber: 9
                    }, this),
                    subtitle ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-sm text-muted",
                        children: subtitle
                    }, void 0, false, {
                        fileName: "[project]/components/ui.tsx",
                        lineNumber: 78,
                        columnNumber: 21
                    }, this) : null
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui.tsx",
                lineNumber: 76,
                columnNumber: 7
            }, this),
            children ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-wrap items-center gap-3",
                children: children
            }, void 0, false, {
                fileName: "[project]/components/ui.tsx",
                lineNumber: 80,
                columnNumber: 19
            }, this) : null
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui.tsx",
        lineNumber: 75,
        columnNumber: 5
    }, this);
}
function Pagination({ page, pageSize, total, path, query }) {
    const pages = Math.max(1, Math.ceil(total / pageSize));
    if (pages <= 1) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
        "aria-label": "หน้า",
        className: "flex items-center justify-between gap-4 text-sm",
        children: [
            page > 1 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                className: "btn-outline",
                href: `${path}${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["queryString"])({
                    ...query,
                    page: page - 1
                })}`,
                children: "ก่อนหน้า"
            }, void 0, false, {
                fileName: "[project]/components/ui.tsx",
                lineNumber: 107,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {}, void 0, false, {
                fileName: "[project]/components/ui.tsx",
                lineNumber: 111,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "num text-muted",
                children: [
                    "หน้า ",
                    page,
                    " จาก ",
                    pages
                ]
            }, void 0, true, {
                fileName: "[project]/components/ui.tsx",
                lineNumber: 113,
                columnNumber: 7
            }, this),
            page < pages ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                className: "btn-outline",
                href: `${path}${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["queryString"])({
                    ...query,
                    page: page + 1
                })}`,
                children: "ถัดไป"
            }, void 0, false, {
                fileName: "[project]/components/ui.tsx",
                lineNumber: 117,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {}, void 0, false, {
                fileName: "[project]/components/ui.tsx",
                lineNumber: 121,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/ui.tsx",
        lineNumber: 105,
        columnNumber: 5
    }, this);
}
function Segments({ items }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex max-w-full gap-1 overflow-x-auto rounded-[10px] bg-[#e4e8f0] p-1",
        children: items.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                href: item.href,
                "aria-current": item.current ? 'page' : undefined,
                className: `inline-flex min-h-10 shrink-0 items-center rounded-[7px] px-4 text-sm whitespace-nowrap ${item.current ? 'bg-white font-semibold text-ink' : 'text-muted hover:text-ink'}`,
                children: item.label
            }, item.href, false, {
                fileName: "[project]/components/ui.tsx",
                lineNumber: 135,
                columnNumber: 9
            }, this))
    }, void 0, false, {
        fileName: "[project]/components/ui.tsx",
        lineNumber: 133,
        columnNumber: 5
    }, this);
}
}),"[project]/lib/messages.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "codeFromError",
    ()=>codeFromError,
    "isOk",
    ()=>isOk,
    "messageFor",
    ()=>messageFor
]);
/**
 * Thai text for the error and success codes used in redirects and returned
 * by database functions.
 */ const MESSAGES = {
    'booking/not-a-member': 'บัญชีนี้ไม่มีสิทธิ์จองห้อง',
    'booking/no-group': 'บัญชีของคุณยังไม่ได้อยู่ในกลุ่ม กรุณาติดต่อแอดมินบริษัท',
    'booking/invalid-input': 'ข้อมูลการจองไม่ถูกต้อง',
    'booking/invalid-dates': 'วันที่เข้าพักไม่ถูกต้อง เลือกได้ตั้งแต่วันนี้ และไม่เกิน 30 คืน',
    'booking/guest-name-required': 'กรุณากรอกชื่อผู้เข้าพัก',
    'booking/room-unavailable': 'ห้องนี้ปิดการขายแล้ว',
    'booking/province-not-allowed': 'กลุ่มของคุณไม่ได้รับอนุญาตให้พักในจังหวัดนี้',
    'booking/no-price': 'ห้องนี้ยังไม่ได้กำหนดราคา',
    'coupon/not-found': 'ไม่พบโค้ดส่วนลดนี้ หรือโค้ดถูกปิดใช้งาน',
    'coupon/expired': 'โค้ดส่วนลดนี้ยังไม่เริ่มใช้หรือหมดอายุแล้ว',
    'coupon/wrong-channel': 'โค้ดส่วนลดนี้ใช้กับช่องทางการจองนี้ไม่ได้',
    'coupon/min-total': 'ยอดจองยังไม่ถึงขั้นต่ำของโค้ดส่วนลดนี้',
    'coupon/used-up': 'โค้ดส่วนลดนี้ถูกใช้ครบจำนวนแล้ว',
    'coupon/invalid-code': 'โค้ดส่วนลดใช้ตัวอักษรอังกฤษและตัวเลข 4 ถึง 20 ตัว',
    'coupon/duplicate': 'มีโค้ดนี้อยู่แล้ว',
    'price/invalid-input': 'ข้อมูลราคาไม่ถูกต้อง ตรวจชนิด (บาทหรือ %) จำนวน และช่วงวันที่',
    'price/not-found': 'ไม่พบรายการนี้',
    'hotel/not-hotel': 'บัญชีนี้ไม่ใช่บัญชีของโรงแรม',
    'hotel/room-not-found': 'ไม่พบห้องนี้ในโรงแรมของคุณ',
    'cost/invalid-input': 'ราคาทุนไม่ถูกต้อง กรอกเป็นจำนวนเต็มบาท ช่วงวันต้องยังไม่ผ่านไปและยาวไม่เกิน 1 ปี และต้องมีอย่างน้อย 1 วันที่มีราคา',
    'cost/overlap': 'ช่วงวันนี้ซ้อนกับราคาทุนตามช่วงวันที่มีอยู่แล้ว',
    'cost/not-found': 'ไม่พบราคาทุนช่วงนี้',
    'block/not-found': 'ไม่พบรายการปิดห้องนี้',
    'hotel-user/invalid-input': 'กรอกอีเมลและชื่อให้ถูกต้อง',
    'hotel-user/email-taken': 'อีเมลนี้มีบัญชีในระบบอยู่แล้ว (โรงแรม พนักงานบริษัท หรือเจ้าหน้าที่)',
    'hotel-user/not-found': 'ไม่พบบัญชีนี้',
    'booking/over-night-quota': 'ราคาห้องเกินโควต้าต่อคืนของคุณ',
    'booking/over-month-quota': 'ยอดจองเกินโควต้าคงเหลือของเดือนนี้',
    'booking/already-booked': 'คุณมีการจองในช่วงวันที่นี้อยู่แล้ว',
    'booking/sold-out': 'ห้องไม่ว่างในช่วงวันที่เลือก',
    'booking/outside-travel-window': 'วันที่เลือกอยู่นอกช่วงวันเดินทางที่บริษัทกำหนดให้คุณ หากเป็นการเดินทางส่วนตัว กรุณาจองผ่านช่องทางบุคคลทั่วไป',
    'nights/invalid-input': 'กรุณาเลือกคืนที่ต้องการยกเลิก',
    'nights/not-cancellable': 'ยกเลิกได้เฉพาะคืนที่ยังมาไม่ถึง',
    'nights/none-left': 'ถ้าต้องการยกเลิกทุกคืน กรุณาใช้ "ยกเลิกการจองนี้"',
    'nights/gap': 'คืนที่เหลือต้องต่อเนื่องกัน ยกเลิกได้จากคืนแรกหรือคืนสุดท้ายเข้ามา',
    'stay/invalid-location': 'ข้อมูลพิกัดไม่ถูกต้อง กรุณาลองใหม่',
    'stay/not-confirmed': 'การจองนี้ยังรอเจ้าหน้าที่ยืนยัน จึงยังเช็คอินไม่ได้',
    'stay/cannot-check-in': 'การจองนี้เช็คอินไม่ได้',
    'stay/too-early': 'ยังไม่ถึงวันเข้าพัก',
    'stay/too-late': 'เลยช่วงเข้าพักของการจองนี้แล้ว กรุณาติดต่อเจ้าหน้าที่',
    'stay/cannot-check-out': 'การจองนี้ยังไม่ได้เช็คอิน หรือเช็คเอาท์ไปแล้ว',
    'booking/not-found': 'ไม่พบการจองนี้',
    'booking/cannot-cancel': 'การจองนี้ยกเลิกเองไม่ได้ กรุณาติดต่อเจ้าหน้าที่',
    'booking/cannot-change': 'เปลี่ยนสถานะการจองนี้ไม่ได้',
    'group/not-company-admin': 'เฉพาะแอดมินบริษัทเท่านั้น',
    'group/invalid-input': 'ข้อมูลกลุ่มไม่ถูกต้อง',
    'group/province-required': 'กรุณาเลือกอย่างน้อย 1 จังหวัด',
    'group/not-found': 'ไม่พบกลุ่มนี้',
    'group/has-members': 'ลบไม่ได้ เพราะยังมีพนักงานอยู่ในกลุ่ม',
    'member/invalid-input': 'ข้อมูลพนักงานไม่ถูกต้อง',
    'member/email-taken': 'อีเมลนี้มีอยู่ในระบบแล้ว',
    'member/not-allowed': 'คุณไม่มีสิทธิ์จัดการพนักงานคนนี้',
    'window/invalid-dates': 'ช่วงวันที่ไม่ถูกต้อง ต้องไม่ย้อนหลัง และยาวไม่เกิน 1 ปี',
    'window/too-many': 'ช่วงวันเดินทางของพนักงานคนนี้เต็มแล้ว (สูงสุด 60 ช่วง) กรุณาลบช่วงเก่าก่อน',
    'block/invalid-input': 'ช่วงวันที่หรือจำนวนห้องที่ปิดไม่ถูกต้อง',
    'member/not-found': 'ไม่พบพนักงานนี้',
    'staff/not-staff': 'เฉพาะเจ้าหน้าที่ระบบเท่านั้น',
    'room/invalid-input': 'ข้อมูลห้องหรือราคาไม่ถูกต้อง',
    'room/not-found': 'ไม่พบห้องนี้',
    'rate/invalid-input': 'ช่วงวันที่หรือราคาไม่ถูกต้อง',
    'rate/overlap': 'ช่วงวันที่นี้ซ้อนกับช่วงราคาอื่นของห้องนี้',
    'staff/invalid-input': 'ข้อมูลเจ้าหน้าที่ไม่ถูกต้อง',
    'staff/email-taken': 'อีเมลนี้เป็นเจ้าหน้าที่อยู่แล้ว',
    'staff/self': 'ปิดบัญชีของตัวเองไม่ได้',
    'hotel/invalid-input': 'ข้อมูลโรงแรมไม่ถูกต้อง',
    'hotel/slug-taken': 'ชื่อย่อ (slug) นี้ถูกใช้แล้ว',
    'company/invalid-input': 'ข้อมูลบริษัทไม่ถูกต้อง',
    'image/invalid': 'ไฟล์รูปไม่ถูกต้อง รองรับ JPG PNG WebP ขนาดไม่เกิน 10 MB',
    'auth/invalid-login': 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
    'auth/legacy-unusable': 'รหัสผ่านเดิมสั้นเกินไปสำหรับระบบใหม่ กรุณากด "ลืมรหัสผ่าน" เพื่อตั้งรหัสใหม่',
    'auth/invalid-link': 'ลิงก์หมดอายุหรือถูกใช้ไปแล้ว กรุณาขอลิงก์ใหม่',
    'auth/weak-password': 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร และตรงกันทั้งสองช่อง',
    'auth/same-password': 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม',
    'auth/rate-limited': 'ขอลิงก์ถี่เกินไป กรุณารอสักครู่แล้วลองใหม่',
    'auth/wrong-current': 'รหัสผ่านปัจจุบันไม่ถูกต้อง',
    'no-access': 'บัญชีนี้ยังไม่มีสิทธิ์ใช้งานระบบ',
    'notify/invalid-input': 'ข้อมูลการแจ้งเตือนไม่ถูกต้อง กรุณาตรวจอีเมล เบอร์มือถือ และความยาวข้อความ',
    'notify/invalid-provider': 'ข้อมูลผู้ให้บริการไม่ถูกต้อง ชื่อเซิร์ฟเวอร์และอีเมลผู้ส่งต้องกรอกคู่กัน พอร์ตที่ใช้ได้คือ 25 465 587 2525',
    'notify/invalid-recipient': 'อีเมลหรือเบอร์มือถือสำหรับทดสอบไม่ถูกต้อง',
    'notify/test-failed': 'ส่งทดสอบไม่สำเร็จ ดูเหตุผลได้ที่ประวัติการส่ง',
    'notify/resend-failed': 'ส่งซ้ำไม่สำเร็จ ดูเหตุผลได้ที่ประวัติการส่ง',
    'public/not-open': 'ยังไม่เปิดรับจองสำหรับบุคคลทั่วไป กรุณาติดต่อเจ้าหน้าที่',
    'public/invalid-input': 'ข้อมูลไม่ครบหรือไม่ถูกต้อง กรุณาตรวจชื่อ เบอร์มือถือ อีเมล และช่องยอมรับเงื่อนไข',
    'public/invalid-tax': 'ข้อมูลใบกำกับภาษีไม่ครบ กรุณากรอกชื่อ เลขประจำตัวผู้เสียภาษี 13 หลัก และที่อยู่',
    'public/too-many-open': 'คุณมีการจองที่ยังไม่ชำระเงินอยู่ 3 รายการแล้ว กรุณาชำระหรือยกเลิกรายการเดิมก่อน',
    'public/cannot-cancel': 'การจองนี้ยกเลิกเองไม่ได้แล้ว กรุณาติดต่อเจ้าหน้าที่',
    'public/captcha': 'ยืนยันว่าไม่ใช่โปรแกรมอัตโนมัติไม่สำเร็จ กรุณาลองใหม่อีกครั้ง',
    'public/rate-limited': 'ทำรายการถี่เกินไป กรุณารอสักครู่แล้วลองใหม่',
    'public/not-found': 'ไม่พบการจองตามข้อมูลที่กรอก กรุณาตรวจเลขที่จองและเบอร์โทรหรืออีเมล',
    'payment/invalid-slip': 'ไฟล์สลิปไม่ถูกต้อง รองรับรูป JPG PNG WebP ขนาดไม่เกิน 8 MB',
    'payment/closed': 'รายการนี้ปิดการชำระเงินแล้ว',
    'payment/too-many-slips': 'แนบสลิปครบจำนวนครั้งที่กำหนดแล้ว กรุณาติดต่อเจ้าหน้าที่',
    'payment/not-paid': 'การจองนี้ยังไม่ได้รับชำระเงิน ให้ยืนยันจากส่วนการชำระเงิน',
    'payment/invalid-settings': 'ข้อมูลรับชำระไม่ถูกต้อง พร้อมเพย์ต้องเป็นเบอร์มือถือ 10 หลัก เลขผู้เสียภาษี 13 หลัก หรือ e-Wallet 15 หลัก',
    unknown: 'เกิดข้อผิดพลาด กรุณาลองใหม่',
    'ok/public-booked': 'จองแล้ว กรุณาชำระเงินภายในเวลาที่กำหนดเพื่อยืนยันห้อง',
    'ok/slip-sent': 'ได้รับสลิปแล้ว เจ้าหน้าที่จะตรวจและยืนยันให้ทางอีเมล',
    'ok/payment-approved': 'รับชำระเงินและยืนยันการจองแล้ว',
    'ok/payment-rejected': 'แจ้งลูกค้าให้แนบสลิปใหม่แล้ว',
    'ok/refunded': 'บันทึกว่าคืนเงินแล้ว',
    'ok/test-sent': 'ส่งข้อความทดสอบแล้ว',
    'ok/resent': 'ส่งซ้ำแล้ว',
    'ok/template-reset': 'คืนข้อความเป็นค่าเริ่มต้นแล้ว',
    'tax/not-ready': 'ยังออกใบกำกับภาษีไม่ได้ กรุณากรอกข้อมูลผู้ขายในหน้าใบกำกับภาษีให้ครบก่อน',
    'tax/not-paid': 'ออกใบกำกับภาษีได้เฉพาะการจองที่รับชำระเงินแล้ว',
    'tax/no-buyer': 'ยังไม่มีข้อมูลผู้ซื้อสำหรับใบกำกับภาษี กรุณากรอกชื่อ เลขประจำตัวผู้เสียภาษี และที่อยู่',
    'tax/already-issued': 'การจองนี้มีใบกำกับภาษีที่ยังมีผลอยู่แล้ว ถ้าต้องการแก้ไขให้ออกใบลดหนี้เต็มจำนวนก่อน',
    'tax/invalid-amount': 'ยอดใบลดหนี้ต้องมากกว่า 0 และไม่เกินยอดคงเหลือของใบกำกับภาษี',
    'tax/invalid-input': 'ข้อมูลไม่ถูกต้อง กรุณาตรวจเลขประจำตัวผู้เสียภาษี 13 หลัก และกรอกช่องที่จำเป็นให้ครบ',
    'tax/not-found': 'ไม่พบเอกสารนี้',
    'tax/immutable': 'เอกสารที่ออกแล้วแก้ไขหรือลบไม่ได้ ให้ออกใบลดหนี้แทน',
    'ok/tax-issued': 'ออกใบกำกับภาษีแล้ว',
    'ok/credit-issued': 'ออกใบลดหนี้แล้ว',
    'content/invalid-faq': 'ข้อมูลคำถามไม่ถูกต้อง ต้องมีคำถามไม่เกิน 300 ตัวอักษร คำตอบไม่เกิน 2,000 ตัวอักษร และลำดับ 0 ถึง 9999',
    'content/invalid-contact': 'ข้อมูลติดต่อไม่ถูกต้อง ตรวจเบอร์โทร อีเมล LINE ID และลิงก์ (ต้องขึ้นต้นด้วย https://)',
    'profile/invalid': 'ข้อมูลส่วนตัวไม่ถูกต้อง ต้องมีชื่อ และเบอร์โทรใช้ได้เฉพาะตัวเลข เว้นวรรค ขีด วงเล็บ และ +',
    'profile/invalid-tax': 'ข้อมูลใบกำกับภาษีไม่ครบหรือไม่ถูกต้อง ต้องมีชื่อ เลขประจำตัวผู้เสียภาษี 13 หลักที่ถูกต้อง และที่อยู่ หรือเว้นว่างทุกช่องเพื่อลบข้อมูล',
    'ok/saved': 'บันทึกแล้ว',
    'ok/invited': 'ส่งอีเมลคำเชิญแล้ว',
    'ok/link-sent': 'ถ้าอีเมลนี้มีสิทธิ์ใช้งาน ระบบได้ส่งลิงก์ตั้งรหัสผ่านไปให้แล้ว',
    'ok/booked': 'ส่งคำขอจองแล้ว รอเจ้าหน้าที่ยืนยัน',
    'ok/checked-in': 'เช็คอินแล้ว ขอให้พักผ่อนอย่างมีความสุข',
    'ok/checked-out': 'เช็คเอาท์แล้ว ขอบคุณที่ใช้บริการ',
    'ok/nights-cancelled': 'ยกเลิกคืนที่เลือกแล้ว โควต้าคืนให้ทันที',
    'ok/cancelled': 'ยกเลิกการจองแล้ว',
    'ok/status-changed': 'เปลี่ยนสถานะแล้ว',
    'ok/deleted': 'ลบแล้ว',
    'ok/password-set': 'ตั้งรหัสผ่านแล้ว',
    'ok/password-changed': 'เปลี่ยนรหัสผ่านแล้ว อุปกรณ์อื่นที่เข้าสู่ระบบไว้ถูกออกจากระบบ'
};
function messageFor(code) {
    return code && MESSAGES[code] || MESSAGES.unknown;
}
function codeFromError(message) {
    const code = (message ?? '').trim();
    return code in MESSAGES && !code.startsWith('ok/') ? code : 'unknown';
}
function isOk(code) {
    return typeof code === 'string' && code.startsWith('ok/') && code in MESSAGES;
}
}),"[project]/lib/params.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "int",
    ()=>int,
    "likeTerm",
    ()=>likeTerm,
    "parseStay",
    ()=>parseStay,
    "queryString",
    ()=>queryString,
    "text",
    ()=>text
]);
/**
 * Parsing of URL search parameters into safe values. Pure functions.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/format.ts [app-rsc] (ecmascript)");
;
function text(value, max = 100) {
    const first = Array.isArray(value) ? value[0] : value;
    return (first ?? '').trim().slice(0, max);
}
function int(value, fallback, min, max) {
    const raw = text(value, 12);
    if (!/^\d+$/.test(raw)) return fallback;
    return Math.min(Math.max(Number(raw), min), max);
}
function parseStay(params, today = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["bangkokToday"])()) {
    let checkIn = text(params.in, 10);
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseIsoDate"])(checkIn) || checkIn < today) checkIn = today;
    let checkOut = text(params.out, 10);
    const nights = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nightsBetween"])(checkIn, checkOut);
    if (nights < 1 || nights > 30) checkOut = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["addDays"])(checkIn, 1);
    return {
        checkIn,
        checkOut,
        nights: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nightsBetween"])(checkIn, checkOut),
        guests: int(params.guests, 1, 1, 20)
    };
}
function likeTerm(value) {
    return value.replace(/[,()"\\*]/g, ' ').replace(/[%_]/g, (c)=>`\\${c}`).replace(/\s+/g, ' ').trim().slice(0, 60);
}
function queryString(values) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(values)){
        if (value !== null && value !== undefined && String(value) !== '') params.set(key, String(value));
    }
    const out = params.toString();
    return out ? `?${out}` : '';
}
})]})(),"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),"[project]/app/apple-icon.png (static in ecmascript, tag client)",((__turbopack_context__) => {

__turbopack_context__.v("/_next/static/media/apple-icon.3ox2z4qkgxsyh.png" + (globalThis["NEXT_CLIENT_ASSET_SUFFIX"] || ''));}),"[project]/app/auth/set-password/page.tsx [app-rsc] (ecmascript, Next.js Server Component)",(function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/app/auth/set-password/page.tsx [app-rsc] (ecmascript)"));
}),"[project]/app/favicon.ico (static in ecmascript, tag client)",((__turbopack_context__) => {

__turbopack_context__.v("/_next/static/media/favicon.1n9iy2pz5akik.ico" + (globalThis["NEXT_CLIENT_ASSET_SUFFIX"] || ''));}),"[project]/app/icon.png (static in ecmascript, tag client)",((__turbopack_context__) => {

__turbopack_context__.v("/_next/static/media/icon.1go2v4f-d7xjx.png" + (globalThis["NEXT_CLIENT_ASSET_SUFFIX"] || ''));})];

//# sourceMappingURL=%5Broot-of-the-server%5D__1ge00-i1isgl_._.js.map