module.exports=[(()=>{"use strict";return["[project]/app/(member)/bookings/page.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>BookingsPage,
    "metadata",
    ()=>metadata
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$booking$2d$table$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/booking-table.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/auth.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/format.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$csv$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/csv.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/params.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
const metadata = {
    title: 'รายการจอง'
};
const PAGE_SIZE = 20;
async function BookingsPage({ searchParams }) {
    const params = await searchParams;
    const { supabase, member } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireMember"])();
    const isAdmin = member.role === 'admin';
    const scope = isAdmin && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.scope) === 'company' ? 'company' : 'mine';
    const status = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.status) in __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["STATUS"] ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.status) : '';
    const term = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["likeTerm"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.q, 60));
    const month = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$csv$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["monthRange"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.month, 7));
    const page = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["int"])(params.page, 1, 1, 2000);
    let query = supabase.from('bookings').select(`${__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$booking$2d$table$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["BOOKING_COLUMNS"]}, member:members(first_name, last_name)`, {
        count: 'exact'
    });
    if (scope === 'mine') query = query.eq('member_id', member.id);
    if (status) query = query.eq('status', status);
    if (term) query = query.or(`code.ilike.%${term}%,guest_name.ilike.%${term}%`);
    if (month) query = query.gte('created_at', `${month.from}T00:00:00+07:00`).lt('created_at', `${month.to}T00:00:00+07:00`);
    const { data, count } = await query.order('created_at', {
        ascending: false
    }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
    const keep = {
        scope: scope === 'company' ? 'company' : null,
        status,
        q: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.q, 60),
        month: month ? month.from.slice(0, 7) : ''
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        className: "mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-6",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PageHeader"], {
                title: "รายการจอง",
                children: isAdmin ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Segments"], {
                    items: [
                        {
                            label: 'ของฉัน',
                            href: `/bookings${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["queryString"])({
                                status,
                                q: keep.q,
                                month: keep.month
                            })}`,
                            current: scope === 'mine'
                        },
                        {
                            label: 'ทั้งองค์กร',
                            href: `/bookings${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["queryString"])({
                                scope: 'company',
                                status,
                                q: keep.q,
                                month: keep.month
                            })}`,
                            current: scope === 'company'
                        }
                    ]
                }, void 0, false, {
                    fileName: "[project]/app/(member)/bookings/page.tsx",
                    lineNumber: 44,
                    columnNumber: 11
                }, this) : null
            }, void 0, false, {
                fileName: "[project]/app/(member)/bookings/page.tsx",
                lineNumber: 42,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Notice"], {
                ok: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.ok),
                error: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.error)
            }, void 0, false, {
                fileName: "[project]/app/(member)/bookings/page.tsx",
                lineNumber: 52,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                method: "get",
                className: "grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end",
                children: [
                    scope === 'company' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        type: "hidden",
                        name: "scope",
                        value: "company"
                    }, void 0, false, {
                        fileName: "[project]/app/(member)/bookings/page.tsx",
                        lineNumber: 54,
                        columnNumber: 32
                    }, this) : null,
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Field"], {
                        label: "ค้นหา",
                        htmlFor: "q",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                            id: "q",
                            name: "q",
                            type: "search",
                            defaultValue: keep.q,
                            placeholder: "เลขที่จอง หรือชื่อผู้เข้าพัก",
                            className: "input"
                        }, void 0, false, {
                            fileName: "[project]/app/(member)/bookings/page.tsx",
                            lineNumber: 56,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/(member)/bookings/page.tsx",
                        lineNumber: 55,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Field"], {
                        label: "สถานะ",
                        htmlFor: "status",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                            id: "status",
                            name: "status",
                            defaultValue: status,
                            className: "input",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: "",
                                    children: "ทุกสถานะ"
                                }, void 0, false, {
                                    fileName: "[project]/app/(member)/bookings/page.tsx",
                                    lineNumber: 60,
                                    columnNumber: 13
                                }, this),
                                Object.entries(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["STATUS"]).map(([key, value])=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: key,
                                        children: value.label
                                    }, key, false, {
                                        fileName: "[project]/app/(member)/bookings/page.tsx",
                                        lineNumber: 62,
                                        columnNumber: 15
                                    }, this))
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/(member)/bookings/page.tsx",
                            lineNumber: 59,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/(member)/bookings/page.tsx",
                        lineNumber: 58,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Field"], {
                        label: "เดือนที่จอง",
                        htmlFor: "month",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                            id: "month",
                            name: "month",
                            type: "month",
                            defaultValue: keep.month,
                            className: "input"
                        }, void 0, false, {
                            fileName: "[project]/app/(member)/bookings/page.tsx",
                            lineNumber: 69,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/(member)/bookings/page.tsx",
                        lineNumber: 68,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "submit",
                        className: "btn-outline h-11",
                        children: "กรอง"
                    }, void 0, false, {
                        fileName: "[project]/app/(member)/bookings/page.tsx",
                        lineNumber: 71,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/(member)/bookings/page.tsx",
                lineNumber: 53,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-sm text-muted",
                children: [
                    "พบ ",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "num font-semibold text-ink",
                        children: count ?? 0
                    }, void 0, false, {
                        fileName: "[project]/app/(member)/bookings/page.tsx",
                        lineNumber: 76,
                        columnNumber: 12
                    }, this),
                    " รายการ ·",
                    ' ',
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                        href: `/bookings/export${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["queryString"])(keep)}`,
                        download: true,
                        className: "underline",
                        children: "ส่งออก CSV"
                    }, void 0, false, {
                        fileName: "[project]/app/(member)/bookings/page.tsx",
                        lineNumber: 77,
                        columnNumber: 9
                    }, this),
                    ' · ',
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                        href: `/bookings/report${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["queryString"])({
                            scope: keep.scope
                        })}`,
                        className: "underline",
                        children: "รายงานสรุปค่าใช้จ่าย (PDF)"
                    }, void 0, false, {
                        fileName: "[project]/app/(member)/bookings/page.tsx",
                        lineNumber: 81,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/(member)/bookings/page.tsx",
                lineNumber: 75,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$booking$2d$table$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["BookingTable"], {
                rows: data ?? [],
                hrefBase: "/bookings"
            }, void 0, false, {
                fileName: "[project]/app/(member)/bookings/page.tsx",
                lineNumber: 85,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Pagination"], {
                page: page,
                pageSize: PAGE_SIZE,
                total: count ?? 0,
                path: "/bookings",
                query: keep
            }, void 0, false, {
                fileName: "[project]/app/(member)/bookings/page.tsx",
                lineNumber: 86,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/(member)/bookings/page.tsx",
        lineNumber: 41,
        columnNumber: 5
    }, this);
}
}),"[project]/app/apple-icon.png.mjs { IMAGE => \"[project]/app/apple-icon.png (static in ecmascript, tag client)\" } [app-rsc] (structured image object, ecmascript)",((__turbopack_context__) => {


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
}),"[project]/components/booking-table.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "BOOKING_COLUMNS",
    ()=>BOOKING_COLUMNS,
    "BookingTable",
    ()=>BookingTable
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/format.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/queries.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$submit$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/submit-button.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui.tsx [app-rsc] (ecmascript)");
;
;
;
;
;
;
const BOOKING_COLUMNS = 'id, code, check_in, check_out, nights, units, price_total, status, guest_name, hotel:hotels(name, province:provinces(name_th))';
/**
 * One-click confirm for a booking that is waiting, used in the staff queue.
 * @param props server action, booking id and code, query string of the list to return to, and whether to fill the width
 */ function QuickConfirm({ action, id, code, query, wide = false }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
        action: action,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                type: "hidden",
                name: "booking_id",
                value: id
            }, void 0, false, {
                fileName: "[project]/components/booking-table.tsx",
                lineNumber: 33,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                type: "hidden",
                name: "status",
                value: "confirmed"
            }, void 0, false, {
                fileName: "[project]/components/booking-table.tsx",
                lineNumber: 34,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                type: "hidden",
                name: "note",
                value: ""
            }, void 0, false, {
                fileName: "[project]/components/booking-table.tsx",
                lineNumber: 35,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                type: "hidden",
                name: "back",
                value: "list"
            }, void 0, false, {
                fileName: "[project]/components/booking-table.tsx",
                lineNumber: 36,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                type: "hidden",
                name: "back_query",
                value: query
            }, void 0, false, {
                fileName: "[project]/components/booking-table.tsx",
                lineNumber: 37,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$submit$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SubmitButton"], {
                className: `btn whitespace-nowrap ${wide ? 'w-full' : ''}`,
                children: [
                    "ยืนยัน",
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "sr-only",
                        children: [
                            "การจอง ",
                            code
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/booking-table.tsx",
                        lineNumber: 39,
                        columnNumber: 15
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/booking-table.tsx",
                lineNumber: 38,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/booking-table.tsx",
        lineNumber: 32,
        columnNumber: 5
    }, this);
}
function BookingTable({ rows, hrefBase, showCompany = false, confirm, confirmQuery = '' }) {
    if (rows.length === 0) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "card p-8 text-center text-muted",
        children: "ไม่มีรายการจอง"
    }, void 0, false, {
        fileName: "[project]/components/booking-table.tsx",
        lineNumber: 64,
        columnNumber: 33
    }, this);
    const view = rows.map((row)=>{
        const hotel = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(row.hotel);
        const member = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(row.member);
        return {
            row,
            hotelName: hotel?.name ?? 'ที่พักปิดให้บริการแล้ว',
            province: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(hotel?.province)?.name_th ?? '',
            who: row.guest_name ?? (member ? `${member.first_name} ${member.last_name}`.trim() : '-'),
            company: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(member?.company)?.name ?? '',
            dates: `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["thaiDate"])(row.check_in, false)} – ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["thaiDate"])(row.check_out)}`
        };
    });
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "card hidden overflow-x-auto md:block",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                    className: "tbl min-w-[880px]",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        scope: "col",
                                        className: "w-[15%]",
                                        children: "เลขที่จอง"
                                    }, void 0, false, {
                                        fileName: "[project]/components/booking-table.tsx",
                                        lineNumber: 83,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        scope: "col",
                                        className: "w-[19%]",
                                        children: "ผู้เข้าพัก"
                                    }, void 0, false, {
                                        fileName: "[project]/components/booking-table.tsx",
                                        lineNumber: 84,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        scope: "col",
                                        className: "w-[24%]",
                                        children: "ที่พัก"
                                    }, void 0, false, {
                                        fileName: "[project]/components/booking-table.tsx",
                                        lineNumber: 85,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        scope: "col",
                                        className: "w-[17%]",
                                        children: "เข้าพัก"
                                    }, void 0, false, {
                                        fileName: "[project]/components/booking-table.tsx",
                                        lineNumber: 86,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        scope: "col",
                                        className: "w-[6%] text-right!",
                                        children: "คืน"
                                    }, void 0, false, {
                                        fileName: "[project]/components/booking-table.tsx",
                                        lineNumber: 87,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        scope: "col",
                                        className: "w-[9%] text-right! whitespace-nowrap",
                                        children: "ยอด (บาท)"
                                    }, void 0, false, {
                                        fileName: "[project]/components/booking-table.tsx",
                                        lineNumber: 88,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        scope: "col",
                                        className: "w-[10%]",
                                        children: "สถานะ"
                                    }, void 0, false, {
                                        fileName: "[project]/components/booking-table.tsx",
                                        lineNumber: 89,
                                        columnNumber: 15
                                    }, this),
                                    confirm ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                        scope: "col",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "sr-only",
                                            children: "จัดการ"
                                        }, void 0, false, {
                                            fileName: "[project]/components/booking-table.tsx",
                                            lineNumber: 92,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/booking-table.tsx",
                                        lineNumber: 91,
                                        columnNumber: 17
                                    }, this) : null
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/booking-table.tsx",
                                lineNumber: 82,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/booking-table.tsx",
                            lineNumber: 81,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                            children: view.map(({ row, hotelName, province, who, company, dates })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                            scope: "row",
                                            className: "num",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                                                href: `${hrefBase}/${row.id}`,
                                                children: row.code
                                            }, void 0, false, {
                                                fileName: "[project]/components/booking-table.tsx",
                                                lineNumber: 101,
                                                columnNumber: 19
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/components/booking-table.tsx",
                                            lineNumber: 100,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: who
                                                }, void 0, false, {
                                                    fileName: "[project]/components/booking-table.tsx",
                                                    lineNumber: 104,
                                                    columnNumber: 19
                                                }, this),
                                                showCompany && company ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-[13px] text-muted",
                                                    children: company
                                                }, void 0, false, {
                                                    fileName: "[project]/components/booking-table.tsx",
                                                    lineNumber: 105,
                                                    columnNumber: 45
                                                }, this) : null
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/booking-table.tsx",
                                            lineNumber: 103,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: hotelName
                                                }, void 0, false, {
                                                    fileName: "[project]/components/booking-table.tsx",
                                                    lineNumber: 108,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-[13px] text-muted",
                                                    children: province
                                                }, void 0, false, {
                                                    fileName: "[project]/components/booking-table.tsx",
                                                    lineNumber: 109,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/booking-table.tsx",
                                            lineNumber: 107,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "whitespace-nowrap",
                                            children: dates
                                        }, void 0, false, {
                                            fileName: "[project]/components/booking-table.tsx",
                                            lineNumber: 111,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "num text-right!",
                                            children: row.nights
                                        }, void 0, false, {
                                            fileName: "[project]/components/booking-table.tsx",
                                            lineNumber: 112,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            className: "num text-right!",
                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(row.price_total)
                                        }, void 0, false, {
                                            fileName: "[project]/components/booking-table.tsx",
                                            lineNumber: 113,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["StatusChip"], {
                                                status: row.status
                                            }, void 0, false, {
                                                fileName: "[project]/components/booking-table.tsx",
                                                lineNumber: 115,
                                                columnNumber: 19
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/components/booking-table.tsx",
                                            lineNumber: 114,
                                            columnNumber: 17
                                        }, this),
                                        confirm ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                            children: row.status === 'pending' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(QuickConfirm, {
                                                action: confirm,
                                                id: row.id,
                                                code: row.code,
                                                query: confirmQuery
                                            }, void 0, false, {
                                                fileName: "[project]/components/booking-table.tsx",
                                                lineNumber: 117,
                                                columnNumber: 60
                                            }, this) : null
                                        }, void 0, false, {
                                            fileName: "[project]/components/booking-table.tsx",
                                            lineNumber: 117,
                                            columnNumber: 28
                                        }, this) : null
                                    ]
                                }, row.id, true, {
                                    fileName: "[project]/components/booking-table.tsx",
                                    lineNumber: 99,
                                    columnNumber: 15
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/components/booking-table.tsx",
                            lineNumber: 97,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/booking-table.tsx",
                    lineNumber: 80,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/booking-table.tsx",
                lineNumber: 79,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                className: "flex flex-col gap-2.5 md:hidden",
                children: view.map(({ row, hotelName, province, who, company, dates })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        className: "flex flex-col gap-1.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                                href: `${hrefBase}/${row.id}`,
                                className: "card flex flex-col gap-1.5 p-4 text-ink hover:text-ink",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-start justify-between gap-3",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "font-semibold",
                                                children: hotelName
                                            }, void 0, false, {
                                                fileName: "[project]/components/booking-table.tsx",
                                                lineNumber: 128,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["StatusChip"], {
                                                status: row.status
                                            }, void 0, false, {
                                                fileName: "[project]/components/booking-table.tsx",
                                                lineNumber: 129,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/booking-table.tsx",
                                        lineNumber: 127,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-[13px] text-muted",
                                        children: [
                                            province,
                                            province ? ' · ' : '',
                                            dates,
                                            " · ",
                                            row.nights,
                                            " คืน"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/booking-table.tsx",
                                        lineNumber: 131,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-end justify-between gap-3",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-[13px] text-muted",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "num",
                                                        children: row.code
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/booking-table.tsx",
                                                        lineNumber: 138,
                                                        columnNumber: 19
                                                    }, this),
                                                    " · ",
                                                    who,
                                                    showCompany && company ? ` · ${company}` : ''
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/booking-table.tsx",
                                                lineNumber: 137,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "num font-bold",
                                                children: [
                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(row.price_total),
                                                    " บาท"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/booking-table.tsx",
                                                lineNumber: 141,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/booking-table.tsx",
                                        lineNumber: 136,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/booking-table.tsx",
                                lineNumber: 126,
                                columnNumber: 13
                            }, this),
                            confirm && row.status === 'pending' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(QuickConfirm, {
                                action: confirm,
                                id: row.id,
                                code: row.code,
                                query: confirmQuery,
                                wide: true
                            }, void 0, false, {
                                fileName: "[project]/components/booking-table.tsx",
                                lineNumber: 144,
                                columnNumber: 52
                            }, this) : null
                        ]
                    }, row.id, true, {
                        fileName: "[project]/components/booking-table.tsx",
                        lineNumber: 125,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/components/booking-table.tsx",
                lineNumber: 123,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/booking-table.tsx",
        lineNumber: 78,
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
}),"[project]/lib/csv.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * CSV output for reports opened in Excel. Pure functions.
 */ /**
 * Make one value safe for a CSV cell. Text that a spreadsheet would run as a
 * formula (starting with = + - @ tab or carriage return) gets a leading
 * apostrophe; quotes, commas and line breaks are quoted.
 * @param value cell value
 * @returns cell text
 */ __turbopack_context__.s([
    "csvCell",
    ()=>csvCell,
    "monthRange",
    ()=>monthRange,
    "toCsv",
    ()=>toCsv
]);
function csvCell(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}
function toCsv(header, rows) {
    const lines = [
        header,
        ...rows
    ].map((row)=>row.map(csvCell).join(','));
    return `\uFEFF${lines.join('\r\n')}\r\n`;
}
function monthRange(value) {
    const match = /^(\d{4})-(\d{2})$/.exec(value ?? '');
    if (!match) return null;
    const [year, month] = [
        Number(match[1]),
        Number(match[2])
    ];
    if (year < 2000 || year > 2200 || month < 1 || month > 12) return null;
    const next = month === 12 ? `${year + 1}-01` : `${year}-${String(month + 1).padStart(2, '0')}`;
    return {
        from: `${match[1]}-${match[2]}-01`,
        to: `${next}-01`
    };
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
}),"[project]/app/(member)/bookings/page.tsx [app-rsc] (ecmascript, Next.js Server Component)",(function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/app/(member)/bookings/page.tsx [app-rsc] (ecmascript)"));
}),"[project]/app/apple-icon.png (static in ecmascript, tag client)",((__turbopack_context__) => {

__turbopack_context__.v("/_next/static/media/apple-icon.3ox2z4qkgxsyh.png" + (globalThis["NEXT_CLIENT_ASSET_SUFFIX"] || ''));}),"[project]/app/favicon.ico (static in ecmascript, tag client)",((__turbopack_context__) => {

__turbopack_context__.v("/_next/static/media/favicon.1n9iy2pz5akik.ico" + (globalThis["NEXT_CLIENT_ASSET_SUFFIX"] || ''));}),"[project]/app/icon.png (static in ecmascript, tag client)",((__turbopack_context__) => {

__turbopack_context__.v("/_next/static/media/icon.1go2v4f-d7xjx.png" + (globalThis["NEXT_CLIENT_ASSET_SUFFIX"] || ''));})];

//# sourceMappingURL=%5Broot-of-the-server%5D__0asqbnlbo39_u._.js.map