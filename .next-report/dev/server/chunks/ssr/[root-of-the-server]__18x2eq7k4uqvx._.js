module.exports=[(()=>{"use strict";return["[project]/app/admin/bookings/report/page.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>AdminExpenseReportPage,
    "metadata",
    ()=>metadata
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$expense$2d$report$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/expense-report.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$print$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/print-button.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/auth.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$booking$2d$export$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/booking-export.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$expense$2d$report$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/expense-report.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
const metadata = {
    title: 'รายงานสรุปค่าใช้จ่าย'
};
const PAGE = 1000;
const GROUPS = [
    'company',
    'hotel'
];
async function AdminExpenseReportPage({ searchParams }) {
    const params = await searchParams;
    const { supabase } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const filter = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$expense$2d$report$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseExpenseFilter"])(params, GROUPS);
    const member = `member:members${filter.companyId ? '!inner' : ''}(first_name, last_name, email, company_id, company:companies(name))`;
    const columns = `${filter.hotelTerm ? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$booking$2d$export$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EXPORT_COLUMNS"].replace('hotel:hotels(', 'hotel:hotels!inner(') : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$booking$2d$export$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EXPORT_COLUMNS"]}, ${member}`;
    const rows = [];
    let failed = false;
    let truncated = false;
    for(let offset = 0; offset < __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$expense$2d$report$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EXPENSE_MAX_ROWS"]; offset += PAGE){
        let query = supabase.from('bookings').select(columns).in('status', __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$expense$2d$report$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EXPENSE_STATUSES"]).gte('check_in', filter.from).lte('check_in', filter.to);
        if (filter.hotelTerm) query = query.ilike('hotel.name', `%${filter.hotelTerm}%`);
        if (filter.companyId) query = query.eq('member.company_id', filter.companyId);
        const { data, error } = await query.order('check_in').order('id').range(offset, offset + PAGE - 1);
        if (error) {
            failed = true;
            break;
        }
        rows.push(...data ?? []);
        if (!data || data.length < PAGE) break;
        truncated = offset + PAGE >= __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$expense$2d$report$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EXPENSE_MAX_ROWS"];
    }
    const { data: companies } = await supabase.from('companies').select('id, name').order('name');
    const company = (companies ?? []).find((item)=>item.id === filter.companyId);
    const scope = [
        company ? `บริษัท ${company.name}` : 'ทุกบริษัท',
        filter.rawHotel ? `โรงแรมที่ชื่อมีคำว่า "${filter.rawHotel}"` : 'ทุกโรงแรม'
    ].join(' · ');
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        className: "mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-6 print:max-w-none print:p-0",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-wrap items-center justify-between gap-3 print:hidden",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"], {
                        href: "/admin/bookings",
                        className: "text-sm",
                        children: "← การจองทั้งหมด"
                    }, void 0, false, {
                        fileName: "[project]/app/admin/bookings/report/page.tsx",
                        lineNumber: 51,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$print$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["PrintButton"], {
                        children: "พิมพ์ / บันทึกเป็น PDF"
                    }, void 0, false, {
                        fileName: "[project]/app/admin/bookings/report/page.tsx",
                        lineNumber: 54,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/admin/bookings/report/page.tsx",
                lineNumber: 50,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                method: "get",
                className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.3fr_1.3fr_1fr_auto] lg:items-end print:hidden",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Field"], {
                        label: "เข้าพักตั้งแต่",
                        htmlFor: "from",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                            id: "from",
                            name: "from",
                            type: "date",
                            required: true,
                            defaultValue: filter.from,
                            className: "input"
                        }, void 0, false, {
                            fileName: "[project]/app/admin/bookings/report/page.tsx",
                            lineNumber: 58,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/admin/bookings/report/page.tsx",
                        lineNumber: 57,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Field"], {
                        label: "เข้าพักถึง",
                        htmlFor: "to",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                            id: "to",
                            name: "to",
                            type: "date",
                            required: true,
                            defaultValue: filter.to,
                            className: "input"
                        }, void 0, false, {
                            fileName: "[project]/app/admin/bookings/report/page.tsx",
                            lineNumber: 61,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/admin/bookings/report/page.tsx",
                        lineNumber: 60,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Field"], {
                        label: "บริษัท",
                        htmlFor: "company",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                            id: "company",
                            name: "company",
                            defaultValue: filter.companyId || '',
                            className: "input",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: "",
                                    children: "ทุกบริษัท"
                                }, void 0, false, {
                                    fileName: "[project]/app/admin/bookings/report/page.tsx",
                                    lineNumber: 65,
                                    columnNumber: 13
                                }, this),
                                (companies ?? []).map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: item.id,
                                        children: item.name
                                    }, item.id, false, {
                                        fileName: "[project]/app/admin/bookings/report/page.tsx",
                                        lineNumber: 67,
                                        columnNumber: 15
                                    }, this))
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/admin/bookings/report/page.tsx",
                            lineNumber: 64,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/admin/bookings/report/page.tsx",
                        lineNumber: 63,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Field"], {
                        label: "โรงแรม",
                        htmlFor: "hotel",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                            id: "hotel",
                            name: "hotel",
                            type: "search",
                            defaultValue: filter.rawHotel,
                            placeholder: "ชื่อโรงแรม",
                            className: "input"
                        }, void 0, false, {
                            fileName: "[project]/app/admin/bookings/report/page.tsx",
                            lineNumber: 74,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/admin/bookings/report/page.tsx",
                        lineNumber: 73,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["Field"], {
                        label: "จัดกลุ่มตาม",
                        htmlFor: "group",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                            id: "group",
                            name: "group",
                            defaultValue: filter.group,
                            className: "input",
                            children: GROUPS.map((key)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                    value: key,
                                    children: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$expense$2d$report$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EXPENSE_GROUPS"][key].label
                                }, key, false, {
                                    fileName: "[project]/app/admin/bookings/report/page.tsx",
                                    lineNumber: 79,
                                    columnNumber: 15
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/app/admin/bookings/report/page.tsx",
                            lineNumber: 77,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/admin/bookings/report/page.tsx",
                        lineNumber: 76,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "submit",
                        className: "btn h-11",
                        children: "แสดงรายงาน"
                    }, void 0, false, {
                        fileName: "[project]/app/admin/bookings/report/page.tsx",
                        lineNumber: 85,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/admin/bookings/report/page.tsx",
                lineNumber: 56,
                columnNumber: 7
            }, this),
            failed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                role: "alert",
                className: "card p-6 text-warn",
                children: "โหลดรายงานไม่ได้ กรุณาลองใหม่"
            }, void 0, false, {
                fileName: "[project]/app/admin/bookings/report/page.tsx",
                lineNumber: 90,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$expense$2d$report$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ExpenseReportView"], {
                report: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$expense$2d$report$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["buildExpenseReport"])(rows, filter.group),
                group: filter.group,
                from: filter.from,
                to: filter.to,
                scope: scope,
                madeAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$booking$2d$export$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sheetDateTime"])(new Date().toISOString()),
                truncated: truncated
            }, void 0, false, {
                fileName: "[project]/app/admin/bookings/report/page.tsx",
                lineNumber: 94,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/admin/bookings/report/page.tsx",
        lineNumber: 49,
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
}),"[project]/components/expense-report.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ExpenseReportView",
    ()=>ExpenseReportView
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/format.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$expense$2d$report$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/expense-report.ts [app-rsc] (ecmascript)");
;
;
;
/**
 * One figure of the summary at the top of the report.
 * @param props label and value
 */ function Figure({ label, value }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "rounded-lg border border-line px-4 py-3",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                className: "text-[13px] text-muted",
                children: label
            }, void 0, false, {
                fileName: "[project]/components/expense-report.tsx",
                lineNumber: 11,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                className: "num text-xl font-bold",
                children: value
            }, void 0, false, {
                fileName: "[project]/components/expense-report.tsx",
                lineNumber: 12,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/expense-report.tsx",
        lineNumber: 10,
        columnNumber: 5
    }, this);
}
function ExpenseReportView({ report, group, from, to, scope, madeAt, truncated = false }) {
    // Lines name the hotel, except in a report by hotel, where they name the
    // company; the group heading says the rest. Every table has ten columns of
    // the same width, so the groups line up.
    const showCompany = group === 'hotel';
    const showHotel = !showCompany;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
        className: "report-page flex flex-col gap-5 rounded-xl border border-line bg-white p-5 text-sm md:p-7 print:gap-3 print:border-0 print:p-0 print:text-[9.5pt]",
        "aria-labelledby": "report-title",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "flex flex-wrap items-start justify-between gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                src: "/brand/logo.png",
                                alt: "Hotel Fleet Card",
                                width: 149,
                                height: 48,
                                className: "mb-2 h-10 w-auto"
                            }, void 0, false, {
                                fileName: "[project]/components/expense-report.tsx",
                                lineNumber: 49,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                id: "report-title",
                                className: "text-xl font-bold",
                                children: "รายงานสรุปค่าใช้จ่ายการจองห้องพัก"
                            }, void 0, false, {
                                fileName: "[project]/components/expense-report.tsx",
                                lineNumber: 50,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                children: [
                                    "วันเข้าพัก ",
                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["thaiDate"])(from),
                                    " ถึง ",
                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["thaiDate"])(to)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/expense-report.tsx",
                                lineNumber: 53,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-muted",
                                children: scope
                            }, void 0, false, {
                                fileName: "[project]/components/expense-report.tsx",
                                lineNumber: 56,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/expense-report.tsx",
                        lineNumber: 47,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                        className: "text-right text-[13px] text-muted",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                className: "inline",
                                children: "จัดกลุ่มตาม "
                            }, void 0, false, {
                                fileName: "[project]/components/expense-report.tsx",
                                lineNumber: 59,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                className: "inline text-ink",
                                children: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$expense$2d$report$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EXPENSE_GROUPS"][group].label
                            }, void 0, false, {
                                fileName: "[project]/components/expense-report.tsx",
                                lineNumber: 60,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                                fileName: "[project]/components/expense-report.tsx",
                                lineNumber: 61,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                className: "inline",
                                children: "ออกรายงานเมื่อ "
                            }, void 0, false, {
                                fileName: "[project]/components/expense-report.tsx",
                                lineNumber: 62,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                className: "num inline text-ink",
                                children: madeAt
                            }, void 0, false, {
                                fileName: "[project]/components/expense-report.tsx",
                                lineNumber: 63,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/expense-report.tsx",
                        lineNumber: 58,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/expense-report.tsx",
                lineNumber: 46,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                className: "grid grid-cols-2 gap-3 lg:grid-cols-4 print:grid-cols-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(Figure, {
                        label: "จำนวนการจอง",
                        value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(report.bookings)
                    }, void 0, false, {
                        fileName: "[project]/components/expense-report.tsx",
                        lineNumber: 68,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(Figure, {
                        label: "ห้อง × คืน",
                        value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(report.roomNights)
                    }, void 0, false, {
                        fileName: "[project]/components/expense-report.tsx",
                        lineNumber: 69,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(Figure, {
                        label: "ยอดจอง (บาท)",
                        value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(report.total)
                    }, void 0, false, {
                        fileName: "[project]/components/expense-report.tsx",
                        lineNumber: 70,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])(Figure, {
                        label: "ยอดที่คิด (บาท)",
                        value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(report.charged)
                    }, void 0, false, {
                        fileName: "[project]/components/expense-report.tsx",
                        lineNumber: 71,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/expense-report.tsx",
                lineNumber: 67,
                columnNumber: 7
            }, this),
            truncated ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                role: "alert",
                className: "rounded-lg border border-warn bg-warn-bg px-4 py-3 text-warn",
                children: "รายการมีมากกว่าที่รายงานแสดงได้ ยอดรวมจึงยังไม่ครบ กรุณาเลือกช่วงวันที่ให้สั้นลง หรือกรองเพิ่ม"
            }, void 0, false, {
                fileName: "[project]/components/expense-report.tsx",
                lineNumber: 75,
                columnNumber: 9
            }, this) : null,
            report.groups.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "rounded-lg border border-line p-8 text-center text-muted",
                children: "ไม่มีการจองที่มีค่าใช้จ่ายในช่วงวันที่นี้"
            }, void 0, false, {
                fileName: "[project]/components/expense-report.tsx",
                lineNumber: 81,
                columnNumber: 9
            }, this) : report.groups.map((entry)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                    "aria-label": entry.name,
                    className: "flex flex-col gap-1",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            className: "flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 border-ink pb-1 text-base font-bold break-after-avoid",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: entry.name
                                }, void 0, false, {
                                    fileName: "[project]/components/expense-report.tsx",
                                    lineNumber: 86,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "num text-sm font-semibold",
                                    children: [
                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(entry.bookings),
                                        " รายการ · ",
                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(entry.charged),
                                        " บาท"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/expense-report.tsx",
                                    lineNumber: 87,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/expense-report.tsx",
                            lineNumber: 85,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "overflow-x-auto print:overflow-visible",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                className: "w-full min-w-[920px] table-fixed border-collapse text-left print:min-w-0",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("colgroup", {
                                        children: [
                                            11,
                                            14,
                                            16,
                                            11,
                                            11,
                                            11,
                                            8,
                                            6,
                                            6,
                                            6
                                        ].map((width, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("col", {
                                                style: {
                                                    width: `${width}%`
                                                }
                                            }, index, false, {
                                                fileName: "[project]/components/expense-report.tsx",
                                                lineNumber: 95,
                                                columnNumber: 21
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/components/expense-report.tsx",
                                        lineNumber: 93,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                            className: "border-b border-line text-[12px] text-muted print:text-[8.5pt]",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    className: "py-1.5 pr-3 font-medium",
                                                    children: "เลขที่จอง"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 100,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    className: "py-1.5 pr-3 font-medium",
                                                    children: "ผู้เข้าพัก"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 101,
                                                    columnNumber: 21
                                                }, this),
                                                showCompany ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    className: "py-1.5 pr-3 font-medium",
                                                    children: "บริษัท"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 102,
                                                    columnNumber: 36
                                                }, this) : null,
                                                showHotel ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    className: "py-1.5 pr-3 font-medium",
                                                    children: "โรงแรม"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 103,
                                                    columnNumber: 34
                                                }, this) : null,
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    className: "py-1.5 pr-3 font-medium",
                                                    children: "จังหวัด"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 104,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    className: "py-1.5 pr-3 font-medium whitespace-nowrap",
                                                    children: "เข้าพัก"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 105,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    className: "py-1.5 pr-3 font-medium whitespace-nowrap",
                                                    children: "ออก"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 106,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    className: "py-1.5 pr-3 font-medium",
                                                    children: "สถานะ"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 107,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    className: "py-1.5 pr-3 text-right font-medium whitespace-nowrap",
                                                    children: "ห้อง × คืน"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 108,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    className: "py-1.5 pr-3 text-right font-medium whitespace-nowrap",
                                                    children: "ยอดจอง"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 109,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    className: "py-1.5 text-right font-medium whitespace-nowrap",
                                                    children: "ยอดที่คิด"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 110,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/expense-report.tsx",
                                            lineNumber: 99,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/expense-report.tsx",
                                        lineNumber: 98,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                        children: entry.lines.map((line)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                className: "border-b border-line align-top break-inside-avoid [overflow-wrap:anywhere]",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        scope: "row",
                                                        className: "num py-1.5 pr-3 font-normal whitespace-nowrap",
                                                        children: line.code
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/expense-report.tsx",
                                                        lineNumber: 116,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                        className: "py-1.5 pr-3",
                                                        children: [
                                                            line.guest || '-',
                                                            group !== 'member' && line.booker && line.booker !== line.guest ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "block text-[12px] text-muted print:text-[8pt]",
                                                                children: [
                                                                    "จองโดย ",
                                                                    line.booker
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/components/expense-report.tsx",
                                                                lineNumber: 119,
                                                                columnNumber: 92
                                                            }, this) : null
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/expense-report.tsx",
                                                        lineNumber: 117,
                                                        columnNumber: 23
                                                    }, this),
                                                    showCompany ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                        className: "py-1.5 pr-3",
                                                        children: line.company || '-'
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/expense-report.tsx",
                                                        lineNumber: 121,
                                                        columnNumber: 38
                                                    }, this) : null,
                                                    showHotel ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                        className: "py-1.5 pr-3",
                                                        children: [
                                                            line.hotel || '-',
                                                            line.room ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "block text-[12px] text-muted print:text-[8pt]",
                                                                children: line.room
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/expense-report.tsx",
                                                                lineNumber: 125,
                                                                columnNumber: 40
                                                            }, this) : null
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/expense-report.tsx",
                                                        lineNumber: 123,
                                                        columnNumber: 25
                                                    }, this) : null,
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                        className: "py-1.5 pr-3",
                                                        children: line.province || '-'
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/expense-report.tsx",
                                                        lineNumber: 128,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                        className: "num py-1.5 pr-3 whitespace-nowrap",
                                                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["thaiDate"])(line.checkIn)
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/expense-report.tsx",
                                                        lineNumber: 129,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                        className: "num py-1.5 pr-3 whitespace-nowrap",
                                                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["thaiDate"])(line.checkOut)
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/expense-report.tsx",
                                                        lineNumber: 130,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                        className: "py-1.5 pr-3",
                                                        children: line.statusLabel
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/expense-report.tsx",
                                                        lineNumber: 131,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                        className: "num py-1.5 pr-3 text-right whitespace-nowrap",
                                                        children: [
                                                            line.units,
                                                            " × ",
                                                            line.nights
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/expense-report.tsx",
                                                        lineNumber: 132,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                        className: "num py-1.5 pr-3 text-right",
                                                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(line.total)
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/expense-report.tsx",
                                                        lineNumber: 135,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                        className: "num py-1.5 text-right font-semibold",
                                                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(line.charged)
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/expense-report.tsx",
                                                        lineNumber: 136,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, line.code, true, {
                                                fileName: "[project]/components/expense-report.tsx",
                                                lineNumber: 115,
                                                columnNumber: 21
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/components/expense-report.tsx",
                                        lineNumber: 113,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tfoot", {
                                        className: "print:table-row-group",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                            className: "font-bold break-inside-avoid",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "row",
                                                    colSpan: 7,
                                                    className: "py-1.5 pr-3 text-right",
                                                    children: [
                                                        "รวม ",
                                                        entry.name
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 143,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "num py-1.5 pr-3 text-right",
                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(entry.roomNights)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 146,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "num py-1.5 pr-3 text-right",
                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(entry.total)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 147,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "num py-1.5 text-right",
                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(entry.charged)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/expense-report.tsx",
                                                    lineNumber: 148,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/expense-report.tsx",
                                            lineNumber: 142,
                                            columnNumber: 19
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/expense-report.tsx",
                                        lineNumber: 141,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/expense-report.tsx",
                                lineNumber: 92,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/expense-report.tsx",
                            lineNumber: 91,
                            columnNumber: 13
                        }, this)
                    ]
                }, entry.name, true, {
                    fileName: "[project]/components/expense-report.tsx",
                    lineNumber: 84,
                    columnNumber: 11
                }, this)),
            report.groups.length > 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "flex flex-wrap justify-end gap-x-6 gap-y-1 border-t-2 border-ink pt-2 text-base font-bold break-inside-avoid",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: [
                            "รวมทั้งสิ้น ",
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(report.bookings),
                            " รายการ"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/expense-report.tsx",
                        lineNumber: 159,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "num",
                        children: [
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(report.roomNights),
                            " ห้อง × คืน"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/expense-report.tsx",
                        lineNumber: 160,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "num",
                        children: [
                            "ยอดจอง ",
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(report.total),
                            " บาท"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/expense-report.tsx",
                        lineNumber: 161,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "num",
                        children: [
                            "ยอดที่คิด ",
                            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["baht"])(report.charged),
                            " บาท"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/expense-report.tsx",
                        lineNumber: 162,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/expense-report.tsx",
                lineNumber: 158,
                columnNumber: 9
            }, this) : null,
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-[12px] text-muted print:text-[8pt]",
                children: "หมายเหตุ: นับการจองตามวันเข้าพัก รวมเฉพาะการจองที่ยืนยันแล้ว เข้าพักแล้ว เช็คเอาท์แล้ว และที่ยกเลิกแบบมีค่าปรับ ไม่รวมคำขอที่รอยืนยันและการยกเลิกที่ไม่มีค่าปรับ ยอดที่คิดของการยกเลิกค่าปรับ 50% คือครึ่งหนึ่งของยอดจอง (ปัดเศษขึ้น) และค่าปรับ 100% คือเต็มยอดจอง"
            }, void 0, false, {
                fileName: "[project]/components/expense-report.tsx",
                lineNumber: 166,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/expense-report.tsx",
        lineNumber: 45,
        columnNumber: 5
    }, this);
}
}),"[project]/components/print-button.tsx [app-rsc] (client reference proxy)",((__turbopack_context__) => {


__turbopack_context__.s([
    "PrintButton",
    ()=>PrintButton
]);
// This file is generated by next-core EcmascriptClientReferenceModule.
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
;
const PrintButton = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$server$2d$dom$2d$turbopack$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerClientReference"])(function() {
    throw new Error("Attempted to call PrintButton() from the server but PrintButton is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.");
}, "[project]/components/print-button.tsx", "PrintButton");
}),"[project]/components/print-button.tsx [app-rsc] (ecmascript)",((__turbopack_context__) => {


var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$print$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__ = __turbopack_context__.i("[project]/components/print-button.tsx [app-rsc] (client reference proxy)");
;
__turbopack_context__.n(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$print$2d$button$2e$tsx__$5b$app$2d$rsc$5d$__$28$client__reference__proxy$29$__);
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
}),"[project]/lib/booking-export.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "BOOKING_TABS",
    ()=>BOOKING_TABS,
    "EXPORT_COLUMNS",
    ()=>EXPORT_COLUMNS,
    "EXPORT_HEADER",
    ()=>EXPORT_HEADER,
    "chargedAmount",
    ()=>chargedAmount,
    "exportRow",
    ()=>exportRow,
    "parseBookingFilter",
    ()=>parseBookingFilter,
    "sheetDateTime",
    ()=>sheetDateTime
]);
/**
 * Booking filters of the back office queue and the rows of the CSV reports.
 * Pure functions, shared by the list pages and the export routes.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/format.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/params.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/queries.ts [app-rsc] (ecmascript)");
;
;
;
const BOOKING_TABS = [
    {
        key: 'pending',
        label: 'รอยืนยัน',
        statuses: [
            'pending'
        ]
    },
    {
        key: 'confirmed',
        label: 'ยืนยันแล้ว',
        statuses: [
            'confirmed'
        ]
    },
    {
        key: 'checked_in',
        label: 'เข้าพักแล้ว',
        statuses: [
            'checked_in'
        ]
    },
    {
        key: 'checked_out',
        label: 'เช็คเอาท์แล้ว',
        statuses: [
            'checked_out'
        ]
    },
    {
        key: 'cancelled',
        label: 'ยกเลิก',
        statuses: [
            'cancelled',
            'cancelled_fee_50',
            'cancelled_fee_100'
        ]
    },
    {
        key: 'all',
        label: 'ทั้งหมด',
        statuses: []
    }
];
function parseBookingFilter(params) {
    return {
        tab: BOOKING_TABS.find((item)=>item.key === (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.tab)) ?? BOOKING_TABS[0],
        rawTerm: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.q, 60),
        term: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["likeTerm"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.q, 60)),
        companyId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["int"])(params.company, 0, 0, 2_000_000_000),
        rawHotel: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.hotel, 60),
        hotelTerm: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["likeTerm"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.hotel, 60)),
        from: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseIsoDate"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.from)) ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.from) : '',
        to: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseIsoDate"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.to)) ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.to) : ''
    };
}
function chargedAmount(status, total) {
    if (status === 'cancelled') return 0;
    if (status === 'cancelled_fee_50') return Math.floor((total + 1) / 2);
    return total;
}
function sheetDateTime(value) {
    const time = value ? new Date(value).getTime() : Number.NaN;
    if (Number.isNaN(time)) return '';
    return new Date(time + 7 * 3600 * 1000).toISOString().slice(0, 16).replace('T', ' ');
}
const EXPORT_COLUMNS = 'code, status, check_in, check_out, nights, units, price_total, guest_name, created_at, hotel:hotels(name, province:provinces(name_th)), room:rooms(name)';
const EXPORT_HEADER = [
    'เลขที่จอง',
    'สถานะ',
    'บริษัท',
    'กลุ่ม',
    'ผู้จอง',
    'อีเมลผู้จอง',
    'ผู้เข้าพัก',
    'ที่พัก',
    'จังหวัด',
    'ห้อง',
    'เข้าพัก',
    'ออก',
    'คืน',
    'จำนวนห้อง',
    'ยอดจอง (บาท)',
    'ยอดที่คิด (บาท)',
    'จองเมื่อ'
];
function exportRow(row) {
    const hotel = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(row.hotel);
    const member = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(row.member);
    return [
        row.code,
        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["STATUS"][row.status]?.label ?? row.status,
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(member?.company)?.name ?? '',
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(member?.group)?.name ?? '',
        member ? `${member.first_name} ${member.last_name}`.trim() : '',
        member?.email ?? '',
        row.guest_name ?? '',
        hotel?.name ?? '',
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(hotel?.province)?.name_th ?? '',
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(row.room)?.name ?? '',
        row.check_in,
        row.check_out,
        row.nights,
        row.units,
        row.price_total,
        chargedAmount(row.status, row.price_total),
        sheetDateTime(row.created_at)
    ];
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
}),"[project]/lib/expense-report.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "EXPENSE_GROUPS",
    ()=>EXPENSE_GROUPS,
    "EXPENSE_MAX_DAYS",
    ()=>EXPENSE_MAX_DAYS,
    "EXPENSE_MAX_ROWS",
    ()=>EXPENSE_MAX_ROWS,
    "EXPENSE_STATUSES",
    ()=>EXPENSE_STATUSES,
    "buildExpenseReport",
    ()=>buildExpenseReport,
    "expenseLine",
    ()=>expenseLine,
    "parseExpenseFilter",
    ()=>parseExpenseFilter
]);
/**
 * Expense summary report: the bookings that are charged in a period, grouped
 * by company, hotel or booker, with sub totals. Pure functions, shared by the
 * back office report and the report of a company.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$booking$2d$export$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/booking-export.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$csv$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/csv.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/format.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/params.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/queries.ts [app-rsc] (ecmascript)");
;
;
;
;
;
const EXPENSE_STATUSES = [
    'confirmed',
    'checked_in',
    'checked_out',
    'cancelled_fee_50',
    'cancelled_fee_100'
];
const EXPENSE_MAX_DAYS = 366;
const EXPENSE_MAX_ROWS = 5000;
const EXPENSE_GROUPS = {
    company: {
        label: 'บริษัท',
        missing: 'ไม่ระบุบริษัท'
    },
    hotel: {
        label: 'โรงแรม',
        missing: 'ไม่ระบุโรงแรม'
    },
    member: {
        label: 'ผู้จอง',
        missing: 'ไม่ระบุผู้จอง'
    }
};
function parseExpenseFilter(params, groups = [
    'company',
    'hotel'
], today = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["bangkokToday"])()) {
    const month = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$csv$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["monthRange"])(today.slice(0, 7));
    let from = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseIsoDate"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.from)) ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.from) : month?.from ?? today;
    let to = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseIsoDate"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.to)) ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.to) : month && from === month.from ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["addDays"])(month.to, -1) : from;
    if (to < from) [from, to] = [
        to,
        from
    ];
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["nightsBetween"])(from, to) >= EXPENSE_MAX_DAYS) to = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["addDays"])(from, EXPENSE_MAX_DAYS - 1);
    const asked = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.group);
    return {
        from,
        to,
        companyId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["int"])(params.company, 0, 0, 2_000_000_000),
        rawHotel: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.hotel, 60),
        hotelTerm: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["likeTerm"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$params$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["text"])(params.hotel, 60)),
        group: groups.includes(asked) ? asked : groups[0] ?? 'company'
    };
}
function expenseLine(row) {
    const hotel = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(row.hotel);
    const member = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(row.member);
    const nights = Math.max(0, Number(row.nights) || 0);
    const units = Math.max(0, Number(row.units) || 0);
    const total = Number(row.price_total) || 0;
    return {
        code: row.code,
        status: row.status,
        statusLabel: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["STATUS"][row.status]?.label ?? row.status,
        guest: row.guest_name ?? '',
        booker: member ? `${member.first_name} ${member.last_name}`.trim() : '',
        company: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(member?.company)?.name ?? '',
        hotel: hotel?.name ?? '',
        province: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(hotel?.province)?.name_th ?? '',
        room: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(row.room)?.name ?? '',
        checkIn: row.check_in,
        checkOut: row.check_out,
        nights,
        units,
        roomNights: nights * units,
        total,
        charged: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$booking$2d$export$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["chargedAmount"])(row.status, total)
    };
}
function buildExpenseReport(rows, group) {
    const missing = EXPENSE_GROUPS[group].missing;
    const byName = new Map();
    for (const row of rows){
        if (!EXPENSE_STATUSES.includes(row.status)) continue;
        const line = expenseLine(row);
        const name = (group === 'company' ? line.company : group === 'hotel' ? line.hotel : line.booker) || missing;
        const entry = byName.get(name) ?? {
            name,
            lines: [],
            bookings: 0,
            roomNights: 0,
            total: 0,
            charged: 0
        };
        entry.lines.push(line);
        entry.bookings += 1;
        entry.roomNights += line.roomNights;
        entry.total += line.total;
        entry.charged += line.charged;
        byName.set(name, entry);
    }
    const groups = [
        ...byName.values()
    ].sort((a, b)=>Number(a.name === missing) - Number(b.name === missing) || a.name.localeCompare(b.name, 'th'));
    for (const entry of groups)entry.lines.sort((a, b)=>a.checkIn.localeCompare(b.checkIn) || a.code.localeCompare(b.code));
    return {
        groups,
        bookings: groups.reduce((sum, entry)=>sum + entry.bookings, 0),
        roomNights: groups.reduce((sum, entry)=>sum + entry.roomNights, 0),
        total: groups.reduce((sum, entry)=>sum + entry.total, 0),
        charged: groups.reduce((sum, entry)=>sum + entry.charged, 0)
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
}),"[project]/app/admin/bookings/report/page.tsx [app-rsc] (ecmascript, Next.js Server Component)",(function(__turbopack_context__){

__turbopack_context__.n(__turbopack_context__.i("[project]/app/admin/bookings/report/page.tsx [app-rsc] (ecmascript)"));
}),"[project]/app/apple-icon.png (static in ecmascript, tag client)",((__turbopack_context__) => {

__turbopack_context__.v("/_next/static/media/apple-icon.3ox2z4qkgxsyh.png" + (globalThis["NEXT_CLIENT_ASSET_SUFFIX"] || ''));}),"[project]/app/favicon.ico (static in ecmascript, tag client)",((__turbopack_context__) => {

__turbopack_context__.v("/_next/static/media/favicon.1n9iy2pz5akik.ico" + (globalThis["NEXT_CLIENT_ASSET_SUFFIX"] || ''));}),"[project]/app/icon.png (static in ecmascript, tag client)",((__turbopack_context__) => {

__turbopack_context__.v("/_next/static/media/icon.1go2v4f-d7xjx.png" + (globalThis["NEXT_CLIENT_ASSET_SUFFIX"] || ''));})];

//# sourceMappingURL=%5Broot-of-the-server%5D__18x2eq7k4uqvx._.js.map