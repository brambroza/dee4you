module.exports=[(()=>{"use strict";return["[project]/lib/password-gate.ts [middleware] (ecmascript)",((__turbopack_context__) => {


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
}),"[project]/lib/session.ts [middleware] (ecmascript)",((__turbopack_context__) => {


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
}),"[project]/proxy.ts [middleware] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "config",
    ()=>config,
    "proxy",
    ()=>proxy
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createServerClient$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@supabase/ssr/dist/module/createServerClient.js [middleware] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [middleware] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$password$2d$gate$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/password-gate.ts [middleware] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$session$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/session.ts [middleware] (ecmascript)");
;
;
;
;
/** Paths that do not need a signed-in user. */ const PUBLIC_PATHS = [
    '/login',
    '/auth/',
    '/stay',
    '/robots.txt',
    '/sitemap.xml'
];
async function proxy(request) {
    let response = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].next({
        request
    });
    const remember = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$session$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["isRemembered"])(request.cookies.get(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$session$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["REMEMBER_COOKIE"])?.value);
    const supabase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createServerClient$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["createServerClient"])(("TURBOPACK compile-time value", "http://127.0.0.1:55321"), ("TURBOPACK compile-time value", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0"), {
        cookies: {
            getAll: ()=>request.cookies.getAll(),
            setAll: (list)=>{
                for (const { name, value } of list)request.cookies.set(name, value);
                response = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].next({
                    request
                });
                for (const { name, value, options } of list)response.cookies.set(name, value, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$session$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["sessionCookieOptions"])(options, remember));
            }
        }
    });
    const { data } = await supabase.auth.getUser();
    const path = request.nextUrl.pathname;
    const isPublic = PUBLIC_PATHS.some((prefix)=>path === prefix || path.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`));
    if (!data.user && !isPublic) {
        const url = request.nextUrl.clone();
        // The front door for visitors is the public search; other pages ask for a sign-in.
        url.pathname = path === '/' ? '/stay' : '/login';
        url.search = '';
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url);
    }
    const gate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$password$2d$gate$2e$ts__$5b$middleware$5d$__$28$ecmascript$29$__["passwordGateRedirect"])(data.user, path);
    if (gate) {
        const url = request.nextUrl.clone();
        url.pathname = gate;
        url.search = '';
        // 303 so a form post that hits the gate is followed with a GET.
        const redirectResponse = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$middleware$5d$__$28$ecmascript$29$__["NextResponse"].redirect(url, {
            status: 303
        });
        // Keep a session cookie that was refreshed during this request.
        for (const cookie of response.cookies.getAll())redirectResponse.cookies.set(cookie);
        return redirectResponse;
    }
    return response;
}
const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'
    ]
};
})]})(),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),"[externals]/next/dist/build/adapter/setup-node-env.external.js [external] (next/dist/build/adapter/setup-node-env.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/build/adapter/setup-node-env.external.js", () => require("next/dist/build/adapter/setup-node-env.external.js"));

module.exports = mod;
}),"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/lib/incremental-cache/memory-cache.external.js [external] (next/dist/server/lib/incremental-cache/memory-cache.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/lib/incremental-cache/memory-cache.external.js", () => require("next/dist/server/lib/incremental-cache/memory-cache.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/lib/incremental-cache/shared-cache-controls.external.js [external] (next/dist/server/lib/incremental-cache/shared-cache-controls.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/lib/incremental-cache/shared-cache-controls.external.js", () => require("next/dist/server/lib/incremental-cache/shared-cache-controls.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/lib/incremental-cache/tags-manifest.external.js [external] (next/dist/server/lib/incremental-cache/tags-manifest.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/lib/incremental-cache/tags-manifest.external.js", () => require("next/dist/server/lib/incremental-cache/tags-manifest.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/lib/router-utils/instrumentation-globals.external.js [external] (next/dist/server/lib/router-utils/instrumentation-globals.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/lib/router-utils/instrumentation-globals.external.js", () => require("next/dist/server/lib/router-utils/instrumentation-globals.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),"[externals]/node:async_hooks [external] (node:async_hooks, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:async_hooks", () => require("node:async_hooks"));

module.exports = mod;
}),"[externals]/node:path [external] (node:path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:path", () => require("node:path"));

module.exports = mod;
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__0ii1wmiqr8spg._.js.map