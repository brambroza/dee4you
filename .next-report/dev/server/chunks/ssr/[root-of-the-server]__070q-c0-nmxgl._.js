module.exports=[(()=>{"use strict";return["[project]/.next-internal/server/app/admin/bookings/page/actions.mjs { ACTIONS_MODULE0 => \"[project]/app/inbox-actions.ts [app-rsc] (ecmascript)\", ACTIONS_MODULE1 => \"[project]/app/admin/actions.ts [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "00c03bd4c3901cc2d25f0ee2e4d370c34cb0b1309c",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$inbox$2d$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["markInboxSeen"],
    "401bad98f587558eb47616c579b06c095b00137cb0",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["saveRoom"],
    "402095a3bee5ef27e9a6ecfb411f08eab3c84234b9",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["addRoomBlock"],
    "4025175ee9463acb5819c7b60d3ef8d207f44aebcc",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["setBookingStatus"],
    "4032de9291b221daf475a01fade50fc96b2027e268",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["saveCompany"],
    "403a498d9e9f5b192b5700a0b4ecba6718b87c0cb4",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inviteStaff"],
    "40404e13a3678028f5dbf091f2908cddd2e421249e",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["setMemberRole"],
    "404586ee3bf314f8bb89ca6c818e7bea198da04fe6",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["deleteImage"],
    "406b498995a54902f2cf4e2004fffe23d306f66360",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["deleteLogo"],
    "408e4e9a3dfdbdff1c7273064eb0cb762ee613c6df",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["setStaffActive"],
    "4094838fa9e59505908059371dfeb0ea9995e47a60",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["saveStaffMember"],
    "40a2fb66235afcf7dd186269a9fd91dec84b46fd30",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["uploadImage"],
    "40aa61b0309790e7eb6e0c9f0194e713e1673be7e7",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["deleteRoomBlock"],
    "40de67b63667fdbd9d66cdca343520250913f71470",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["saveHotel"],
    "40dea71c0c9c4273cbc271fd84a6ab05004aca74cf",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["addStaff"],
    "40e0ac0152eca0b33b96e0a2460310fa25b9e32b4b",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["moveImage"],
    "40ebecd1fb1b56bf3c8d9ded17ec4ca8ac3cb0f02e",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["deleteRate"],
    "40efe6fc72f318a47a69e2eced5d4f3bc03ba54421",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inviteMember"],
    "40fc169ca37fcdef6aa75a93dc9eea5e3213ea719f",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["saveRate"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$next$2d$internal$2f$server$2f$app$2f$admin$2f$bookings$2f$page$2f$actions$2e$mjs__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$app$2f$inbox$2d$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29222c$__ACTIONS_MODULE1__$3d3e$__$225b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i('[project]/.next-internal/server/app/admin/bookings/page/actions.mjs { ACTIONS_MODULE0 => "[project]/app/inbox-actions.ts [app-rsc] (ecmascript)", ACTIONS_MODULE1 => "[project]/app/admin/actions.ts [app-rsc] (ecmascript)" } [app-rsc] (server actions loader, ecmascript) <locals>');
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$inbox$2d$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/inbox-actions.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/admin/actions.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f2e$next$2d$internal$2f$server$2f$app$2f$admin$2f$bookings$2f$page$2f$actions$2e$mjs__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$app$2f$inbox$2d$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29222c$__ACTIONS_MODULE1__$3d3e$__$225b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f2e$next$2d$internal$2f$server$2f$app$2f$admin$2f$bookings$2f$page$2f$actions$2e$mjs__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$app$2f$inbox$2d$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29222c$__ACTIONS_MODULE1__$3d3e$__$225b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/.next-internal/server/app/admin/bookings/page/actions.mjs { ACTIONS_MODULE0 => \"[project]/app/inbox-actions.ts [app-rsc] (ecmascript)\", ACTIONS_MODULE1 => \"[project]/app/admin/actions.ts [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript) <locals>",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$inbox$2d$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/inbox-actions.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/admin/actions.ts [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$admin$2f$actions$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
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
;
;
;
;
;
;
;
;
;
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/app/admin/actions.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
/* __next_internal_action_entry_do_not_use__ [{"401bad98f587558eb47616c579b06c095b00137cb0":{"name":"saveRoom"},"402095a3bee5ef27e9a6ecfb411f08eab3c84234b9":{"name":"addRoomBlock"},"4025175ee9463acb5819c7b60d3ef8d207f44aebcc":{"name":"setBookingStatus"},"4032de9291b221daf475a01fade50fc96b2027e268":{"name":"saveCompany"},"403a498d9e9f5b192b5700a0b4ecba6718b87c0cb4":{"name":"inviteStaff"},"40404e13a3678028f5dbf091f2908cddd2e421249e":{"name":"setMemberRole"},"404586ee3bf314f8bb89ca6c818e7bea198da04fe6":{"name":"deleteImage"},"406b498995a54902f2cf4e2004fffe23d306f66360":{"name":"deleteLogo"},"408e4e9a3dfdbdff1c7273064eb0cb762ee613c6df":{"name":"setStaffActive"},"4094838fa9e59505908059371dfeb0ea9995e47a60":{"name":"saveStaffMember"},"40a2fb66235afcf7dd186269a9fd91dec84b46fd30":{"name":"uploadImage"},"40aa61b0309790e7eb6e0c9f0194e713e1673be7e7":{"name":"deleteRoomBlock"},"40de67b63667fdbd9d66cdca343520250913f71470":{"name":"saveHotel"},"40dea71c0c9c4273cbc271fd84a6ab05004aca74cf":{"name":"addStaff"},"40e0ac0152eca0b33b96e0a2460310fa25b9e32b4b":{"name":"moveImage"},"40ebecd1fb1b56bf3c8d9ded17ec4ca8ac3cb0f02e":{"name":"deleteRate"},"40efe6fc72f318a47a69e2eced5d4f3bc03ba54421":{"name":"inviteMember"},"40fc169ca37fcdef6aa75a93dc9eea5e3213ea719f":{"name":"saveRate"}},"app/admin/actions.ts",""] */ __turbopack_context__.s([
    "addRoomBlock",
    ()=>addRoomBlock,
    "addStaff",
    ()=>addStaff,
    "deleteImage",
    ()=>deleteImage,
    "deleteLogo",
    ()=>deleteLogo,
    "deleteRate",
    ()=>deleteRate,
    "deleteRoomBlock",
    ()=>deleteRoomBlock,
    "inviteMember",
    ()=>inviteMember,
    "inviteStaff",
    ()=>inviteStaff,
    "moveImage",
    ()=>moveImage,
    "saveCompany",
    ()=>saveCompany,
    "saveHotel",
    ()=>saveHotel,
    "saveRate",
    ()=>saveRate,
    "saveRoom",
    ()=>saveRoom,
    "saveStaffMember",
    ()=>saveStaffMember,
    "setBookingStatus",
    ()=>setBookingStatus,
    "setMemberRole",
    ()=>setMemberRole,
    "setStaffActive",
    ()=>setStaffActive,
    "uploadImage",
    ()=>uploadImage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/server-reference.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/cache.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$api$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/api/navigation.react-server.js [app-rsc] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/components/navigation.react-server.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/auth.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$member$2d$ops$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/member-ops.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$messages$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/messages.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/notify.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$order$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/order.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$pricing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/pricing.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$schemas$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/schemas.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/supabase/server.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$scripts$2f$legacy$2d$import$2f$media$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/scripts/legacy-import/media.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-validate.js [app-rsc] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$scripts$2f$legacy$2d$import$2f$media$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$scripts$2f$legacy$2d$import$2f$media$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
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
;
;
;
;
const BUCKET = 'hotel-media';
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp'
]);
/**
 * Read a positive integer id from a form.
 * @param form submitted form
 * @param name field name
 * @returns id, or 0 when missing or malformed
 */ function formId(form, name) {
    const value = String(form.get(name) ?? '');
    return /^\d{1,10}$/.test(value) ? Number(value) : 0;
}
async function setBookingStatus(form) {
    const { supabase } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const parsed = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$schemas$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["statusSchema"].safeParse({
        booking_id: form.get('booking_id'),
        status: form.get('status'),
        note: form.get('note') ?? ''
    });
    if (!parsed.success) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/admin/bookings?error=booking/invalid-input');
    // The status before the change tells a rejected request from a cancelled booking.
    const { data: before } = await supabase.from('bookings').select('status').eq('id', parsed.data.booking_id).maybeSingle();
    const { error } = await supabase.rpc('staff_set_booking_status', {
        p_booking_id: parsed.data.booking_id,
        p_status: parsed.data.status,
        p_note: parsed.data.note || null
    });
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/admin/bookings');
    if (!error) {
        const bookingId = parsed.data.booking_id;
        const status = parsed.data.status;
        const event = status === 'confirmed' ? 'confirmed' : status === 'checked_in' ? 'checkin' : status === 'checked_out' ? 'checkout' : before?.status === 'pending' ? 'rejected' : 'cancelled';
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["after"])(()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["notifyBooking"])(event, bookingId, 'staff'));
    }
    const result = error ? `error=${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$messages$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["codeFromError"])(error.message)}` : 'ok=ok/status-changed';
    if (form.get('back') !== 'list') (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/admin/bookings/${parsed.data.booking_id}?${result}`);
    // Return to the queue with the filters it had. Only a plain query string is accepted.
    const filters = String(form.get('back_query') ?? '');
    const kept = /^\?[A-Za-z0-9_=&%.+-]{1,400}$/.test(filters) ? `${filters}&` : '?';
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/admin/bookings${kept}${result}`);
}
async function saveHotel(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const rawId = formId(form, 'hotel_id');
    const back = `/admin/hotels/${rawId || 'new'}`;
    const parsed = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$schemas$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["hotelSchema"].safeParse({
        ...Object.fromEntries(form),
        hotel_id: rawId || ''
    });
    if (!parsed.success) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=hotel/invalid-input`);
    const { hotel_id: hotelId, ...input } = parsed.data;
    const fields = {
        ...input,
        description: input.description || null,
        phone: input.phone || null,
        email: input.email || null,
        address: input.address || null,
        postcode: input.postcode || null,
        updated_at: new Date().toISOString()
    };
    const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
    const result = hotelId ? await admin.from('hotels').update(fields).eq('id', hotelId).select('id').maybeSingle() : await admin.from('hotels').insert(fields).select('id').maybeSingle();
    if (result.error || !result.data) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=${result.error?.code === '23505' ? 'hotel/slug-taken' : 'hotel/invalid-input'}`);
    const id = Number(result.data.id);
    const amenityIds = [
        ...new Set(form.getAll('amenity_ids').map(String).filter((v)=>/^\d{1,9}$/.test(v)).map(Number))
    ];
    await admin.from('hotel_amenities').delete().eq('hotel_id', id);
    if (amenityIds.length > 0) {
        await admin.from('hotel_amenities').insert(amenityIds.map((amenityId)=>({
                hotel_id: id,
                amenity_id: amenityId
            })));
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/', 'layout');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/admin/hotels/${id}?ok=ok/saved`);
}
async function saveRoom(form) {
    const { supabase } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const hotelId = formId(form, 'hotel_id');
    const roomId = formId(form, 'room_id');
    const back = `/admin/hotels/${hotelId}/rooms/${roomId || 'new'}`;
    const parsed = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$schemas$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["roomSchema"].safeParse({
        ...Object.fromEntries(form),
        room_id: roomId || '',
        prices: [
            'mon',
            'tue',
            'wed',
            'thu',
            'fri',
            'sat',
            'sun'
        ].map((day)=>form.get(`price_${day}`))
    });
    if (!parsed.success) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=room/invalid-input`);
    const input = parsed.data;
    const { data, error } = await supabase.rpc('staff_save_room', {
        p_room_id: input.room_id,
        p_hotel_id: input.hotel_id,
        p_name: input.name,
        p_description: input.description || null,
        p_max_adults: input.max_adults,
        p_max_children: input.max_children,
        p_total_units: input.total_units,
        p_is_active: input.is_active,
        p_prices: input.prices
    });
    if (error) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$messages$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["codeFromError"])(error.message)}`);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/', 'layout');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/admin/hotels/${input.hotel_id}/rooms/${Number(data)}?ok=ok/saved`);
}
async function uploadImage(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const hotelId = formId(form, 'hotel_id');
    const roomId = formId(form, 'room_id');
    const isLogo = form.get('target') === 'logo' && !roomId;
    const file = form.get('file');
    if (!hotelId || !(file instanceof File) || file.size === 0 || file.size > MAX_UPLOAD_BYTES || !IMAGE_TYPES.has(file.type)) {
        return {
            error: 'image/invalid'
        };
    }
    const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
    const owner = roomId ? await admin.from('rooms').select('id').eq('id', roomId).eq('hotel_id', hotelId).maybeSingle() : await admin.from('hotels').select('id, logo_path').eq('id', hotelId).maybeSingle();
    if (!owner.data) return {
        error: 'image/invalid'
    };
    let body;
    try {
        body = (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$scripts$2f$legacy$2d$import$2f$media$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["toWebp"])(Buffer.from(await file.arrayBuffer()))).data;
    } catch  {
        return {
            error: 'image/invalid'
        };
    }
    const folder = isLogo ? `logos/${hotelId}` : roomId ? `rooms/${roomId}` : `hotels/${hotelId}`;
    const path = `${folder}/${(0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomUUID"])()}.webp`;
    const upload = await admin.storage.from(BUCKET).upload(path, body, {
        contentType: 'image/webp',
        cacheControl: '31536000'
    });
    if (upload.error) return {
        error: 'image/invalid'
    };
    if (isLogo) {
        const updated = await admin.from('hotels').update({
            logo_path: path
        }).eq('id', hotelId);
        if (updated.error) {
            await admin.storage.from(BUCKET).remove([
                path
            ]);
            return {
                error: 'image/invalid'
            };
        }
        const previous = String(owner.data.logo_path ?? '');
        if (/^logos\/\d+\/[\w.-]+$/.test(previous)) await admin.storage.from(BUCKET).remove([
            previous
        ]);
    } else {
        const table = roomId ? 'room_images' : 'hotel_images';
        const key = roomId ? {
            room_id: roomId
        } : {
            hotel_id: hotelId
        };
        const last = await admin.from(table).select('sort_order').match(key).order('sort_order', {
            ascending: false
        }).limit(1).maybeSingle();
        const inserted = await admin.from(table).insert({
            ...key,
            path,
            sort_order: (last.data?.sort_order ?? -1) + 1
        });
        if (inserted.error) {
            await admin.storage.from(BUCKET).remove([
                path
            ]);
            return {
                error: 'image/invalid'
            };
        }
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/', 'layout');
    return {
        error: null
    };
}
async function deleteLogo(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const hotelId = formId(form, 'hotel_id');
    const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
    const { data } = await admin.from('hotels').select('logo_path').eq('id', hotelId).maybeSingle();
    const path = String(data?.logo_path ?? '');
    await admin.from('hotels').update({
        logo_path: null
    }).eq('id', hotelId);
    if (/^logos\/\d+\/[\w.-]+$/.test(path)) await admin.storage.from(BUCKET).remove([
        path
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/', 'layout');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/admin/hotels/${hotelId}?ok=ok/deleted`);
}
async function moveImage(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const hotelId = formId(form, 'hotel_id');
    const roomId = formId(form, 'room_id');
    const back = roomId ? `/admin/hotels/${hotelId}/rooms/${roomId}` : `/admin/hotels/${hotelId}`;
    const parsed = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$schemas$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["imageMoveSchema"].safeParse({
        hotel_id: hotelId,
        room_id: roomId || '',
        image_id: form.get('image_id'),
        move: form.get('move')
    });
    if (!parsed.success) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=image/invalid`);
    const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
    if (roomId) {
        const room = await admin.from('rooms').select('id').eq('id', roomId).eq('hotel_id', hotelId).maybeSingle();
        if (!room.data) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=room/not-found`);
    }
    const table = roomId ? 'room_images' : 'hotel_images';
    const key = roomId ? {
        room_id: roomId
    } : {
        hotel_id: hotelId
    };
    const { data } = await admin.from(table).select('id, sort_order').match(key).order('sort_order').order('id');
    const ids = (data ?? []).map((row)=>Number(row.id));
    const order = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$order$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["moveItem"])(ids, parsed.data.image_id, parsed.data.move);
    // Rewrite the positions that changed; the list of one hotel or room is short.
    await Promise.all(order.map((id, index)=>(data ?? []).find((row)=>Number(row.id) === id)?.sort_order === index ? null : admin.from(table).update({
            sort_order: index
        }).eq('id', id).match(key)));
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/', 'layout');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?ok=ok/saved#photos`);
}
async function deleteImage(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const hotelId = formId(form, 'hotel_id');
    const roomId = formId(form, 'room_id');
    const imageId = formId(form, 'image_id');
    const back = roomId ? `/admin/hotels/${hotelId}/rooms/${roomId}` : `/admin/hotels/${hotelId}`;
    const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
    const table = roomId ? 'room_images' : 'hotel_images';
    const key = roomId ? {
        room_id: roomId
    } : {
        hotel_id: hotelId
    };
    const { data } = await admin.from(table).delete().eq('id', imageId).match(key).select('path');
    const paths = (data ?? []).map((row)=>String(row.path)).filter((path)=>/^(hotels|rooms)\/\d+\/[\w.-]+$/.test(path));
    if (paths.length > 0) await admin.storage.from(BUCKET).remove(paths);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/', 'layout');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?ok=ok/deleted#photos`);
}
async function saveCompany(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const rawId = formId(form, 'company_id');
    const back = `/admin/companies/${rawId || 'new'}`;
    const parsed = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$schemas$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["companySchema"].safeParse({
        ...Object.fromEntries(form),
        company_id: rawId || ''
    });
    if (!parsed.success) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=company/invalid-input`);
    const { company_id: companyId, ...input } = parsed.data;
    const fields = {
        ...input,
        tax_id: input.tax_id || null,
        phone: input.phone || null,
        email: input.email || null
    };
    const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
    const result = companyId ? await admin.from('companies').update(fields).eq('id', companyId).select('id').maybeSingle() : await admin.from('companies').insert(fields).select('id').maybeSingle();
    if (result.error || !result.data) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=company/invalid-input`);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/admin/companies');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/admin/companies/${Number(result.data.id)}?ok=ok/saved`);
}
async function saveStaffMember(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const companyId = formId(form, 'company_id');
    const memberId = formId(form, 'member_id');
    const back = `/admin/companies/${companyId}/members/${memberId || 'new'}`;
    const parsed = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$schemas$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["memberSchema"].safeParse({
        ...Object.fromEntries(form),
        member_id: memberId || ''
    });
    if (!companyId || !parsed.success) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=member/invalid-input`);
    const code = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$member$2d$ops$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["saveMember"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])(), companyId, parsed.data, null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/', 'layout');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(code.startsWith('ok/') ? `/admin/companies/${companyId}?ok=${code}` : `${back}?error=${code}`);
}
async function setMemberRole(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const companyId = formId(form, 'company_id');
    const parsed = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$schemas$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["roleSchema"].safeParse({
        member_id: form.get('member_id'),
        role: form.get('role')
    });
    if (!companyId || !parsed.success) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/admin/companies?error=member/invalid-input');
    const { data } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])().from('members').update({
        role: parsed.data.role
    }).eq('id', parsed.data.member_id).eq('company_id', companyId).select('id');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/', 'layout');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/admin/companies/${companyId}?${data && data.length > 0 ? 'ok=ok/saved' : 'error=member/not-found'}`);
}
async function inviteMember(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const companyId = formId(form, 'company_id');
    const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
    const { data } = await admin.from('members').select('email').eq('id', formId(form, 'member_id')).eq('company_id', companyId).maybeSingle();
    if (!data) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/admin/companies/${companyId || ''}?error=member/not-found`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$member$2d$ops$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sendAccessLink"])(admin, String(data.email));
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/admin/companies/${companyId}?ok=ok/invited`);
}
const WEEK = [
    'mon',
    'tue',
    'wed',
    'thu',
    'fri',
    'sat',
    'sun'
];
async function saveRate(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const hotelId = formId(form, 'hotel_id');
    const roomId = formId(form, 'room_id');
    const back = `/admin/hotels/${hotelId}/rooms/${roomId}`;
    const parsed = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$schemas$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["rateSchema"].safeParse({
        rate_id: formId(form, 'rate_id') || '',
        room_id: roomId,
        hotel_id: hotelId,
        valid_from: form.get('valid_from'),
        valid_to: form.get('valid_to'),
        prices: WEEK.map((day)=>form.get(`price_${day}`))
    });
    if (!parsed.success) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=rate/invalid-input#rates`);
    const input = parsed.data;
    const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
    const room = await admin.from('rooms').select('id').eq('id', input.room_id).eq('hotel_id', input.hotel_id).maybeSingle();
    if (!room.data) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=room/not-found`);
    const { data: others } = await admin.from('room_rates').select('id, valid_from, valid_to').eq('room_id', input.room_id).not('valid_from', 'is', null);
    const clash = (others ?? []).some((other)=>other.id !== input.rate_id && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$pricing$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["rangesOverlap"])(input.valid_from, input.valid_to, String(other.valid_from), String(other.valid_to)));
    if (clash) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=rate/overlap#rates`);
    const fields = {
        valid_from: input.valid_from,
        valid_to: input.valid_to,
        ...Object.fromEntries(WEEK.map((day, index)=>[
                day,
                input.prices[index]
            ]))
    };
    const result = input.rate_id ? await admin.from('room_rates').update(fields).eq('id', input.rate_id).eq('room_id', input.room_id).not('valid_from', 'is', null).select('id') : await admin.from('room_rates').insert({
        ...fields,
        room_id: input.room_id
    }).select('id');
    if (result.error || !result.data || result.data.length === 0) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=rate/invalid-input#rates`);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/', 'layout');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?ok=ok/saved#rates`);
}
async function deleteRate(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const hotelId = formId(form, 'hotel_id');
    const roomId = formId(form, 'room_id');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])().from('room_rates').delete().eq('id', formId(form, 'rate_id')).eq('room_id', roomId).not('valid_from', 'is', null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/', 'layout');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/admin/hotels/${hotelId}/rooms/${roomId}?ok=ok/deleted#rates`);
}
async function addStaff(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const parsed = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$schemas$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["staffSchema"].safeParse({
        email: form.get('email'),
        name: form.get('name')
    });
    if (!parsed.success) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/admin/staff?error=staff/invalid-input');
    const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
    const { error } = await admin.from('staff').insert(parsed.data);
    if (error) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/admin/staff?error=${error.code === '23505' ? 'staff/email-taken' : 'staff/invalid-input'}`);
    const sent = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$member$2d$ops$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sendAccessLink"])(admin, parsed.data.email);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/admin/staff?ok=${sent ? 'ok/invited' : 'ok/saved'}`);
}
async function setStaffActive(form) {
    const { staffId } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const id = formId(form, 'staff_id');
    const active = form.get('active') === '1';
    if (!id) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/admin/staff?error=staff/invalid-input');
    if (id === staffId && !active) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/admin/staff?error=staff/self');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])().from('staff').update({
        is_active: active
    }).eq('id', id);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/admin/staff?ok=ok/saved');
}
async function inviteStaff(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
    const { data } = await admin.from('staff').select('email').eq('id', formId(form, 'staff_id')).maybeSingle();
    if (!data) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/admin/staff?error=staff/invalid-input');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$member$2d$ops$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sendAccessLink"])(admin, String(data.email));
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])('/admin/staff?ok=ok/invited');
}
async function addRoomBlock(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const hotelId = formId(form, 'hotel_id');
    const roomId = formId(form, 'room_id');
    const back = `/admin/hotels/${hotelId}/rooms/${roomId}`;
    const parsed = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$schemas$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["blockSchema"].safeParse({
        hotel_id: hotelId,
        room_id: roomId,
        date_from: form.get('date_from'),
        date_to: form.get('date_to'),
        units: form.get('units'),
        note: form.get('note') ?? ''
    });
    if (!parsed.success) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=block/invalid-input#blocks`);
    const input = parsed.data;
    const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
    const room = await admin.from('rooms').select('id').eq('id', input.room_id).eq('hotel_id', input.hotel_id).maybeSingle();
    if (!room.data) (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?error=room/not-found`);
    const { error } = await admin.from('room_blocks').insert({
        room_id: input.room_id,
        date_from: input.date_from,
        date_to: input.date_to,
        units: input.units,
        note: input.note || null
    });
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/', 'layout');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`${back}?${error ? 'error=block/invalid-input' : 'ok=ok/saved'}#blocks`);
}
async function deleteRoomBlock(form) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["requireStaff"])();
    const hotelId = formId(form, 'hotel_id');
    const roomId = formId(form, 'room_id');
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])().from('room_blocks').delete().eq('id', formId(form, 'block_id')).eq('room_id', roomId);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["revalidatePath"])('/', 'layout');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$components$2f$navigation$2e$react$2d$server$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["redirect"])(`/admin/hotels/${hotelId}/rooms/${roomId}?ok=ok/deleted#blocks`);
}
;
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEntryExports"])([
    setBookingStatus,
    saveHotel,
    saveRoom,
    uploadImage,
    deleteLogo,
    moveImage,
    deleteImage,
    saveCompany,
    saveStaffMember,
    setMemberRole,
    inviteMember,
    saveRate,
    deleteRate,
    addStaff,
    setStaffActive,
    inviteStaff,
    addRoomBlock,
    deleteRoomBlock
]);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(setBookingStatus, "4025175ee9463acb5819c7b60d3ef8d207f44aebcc", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(saveHotel, "40de67b63667fdbd9d66cdca343520250913f71470", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(saveRoom, "401bad98f587558eb47616c579b06c095b00137cb0", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(uploadImage, "40a2fb66235afcf7dd186269a9fd91dec84b46fd30", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(deleteLogo, "406b498995a54902f2cf4e2004fffe23d306f66360", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(moveImage, "40e0ac0152eca0b33b96e0a2460310fa25b9e32b4b", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(deleteImage, "404586ee3bf314f8bb89ca6c818e7bea198da04fe6", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(saveCompany, "4032de9291b221daf475a01fade50fc96b2027e268", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(saveStaffMember, "4094838fa9e59505908059371dfeb0ea9995e47a60", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(setMemberRole, "40404e13a3678028f5dbf091f2908cddd2e421249e", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(inviteMember, "40efe6fc72f318a47a69e2eced5d4f3bc03ba54421", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(saveRate, "40fc169ca37fcdef6aa75a93dc9eea5e3213ea719f", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(deleteRate, "40ebecd1fb1b56bf3c8d9ded17ec4ca8ac3cb0f02e", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(addStaff, "40dea71c0c9c4273cbc271fd84a6ab05004aca74cf", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(setStaffActive, "408e4e9a3dfdbdff1c7273064eb0cb762ee613c6df", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(inviteStaff, "403a498d9e9f5b192b5700a0b4ecba6718b87c0cb4", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(addRoomBlock, "402095a3bee5ef27e9a6ecfb411f08eab3c84234b9", null);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(deleteRoomBlock, "40aa61b0309790e7eb6e0c9f0194e713e1673be7e7", null);
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/app/inbox-actions.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/* __next_internal_action_entry_do_not_use__ [{"00c03bd4c3901cc2d25f0ee2e4d370c34cb0b1309c":{"name":"markInboxSeen"}},"app/inbox-actions.ts",""] */ __turbopack_context__.s([
    "markInboxSeen",
    ()=>markInboxSeen
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/server-reference.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/supabase/server.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-validate.js [app-rsc] (ecmascript)");
;
;
async function markInboxSeen() {
    const supabase = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createClient"])();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    await supabase.rpc('mark_inbox_seen');
}
;
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEntryExports"])([
    markInboxSeen
]);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(markInboxSeen, "00c03bd4c3901cc2d25f0ee2e4d370c34cb0b1309c", null);
}),"[project]/lib/member-ops.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * Member writes shared by the company admin pages and the system back
 * office. Callers must check the role of the signed-in user first; these
 * functions use the service-role client and only check company ownership.
 */ __turbopack_context__.s([
    "saveMember",
    ()=>saveMember,
    "sendAccessLink",
    ()=>sendAccessLink
]);
async function sendAccessLink(admin, email) {
    const redirectTo = `${("TURBOPACK compile-time value", "http://localhost:3102") ?? ''}/auth/set-password`;
    const invited = await admin.auth.admin.inviteUserByEmail(email, {
        redirectTo
    });
    if (!invited.error) return true;
    const reset = await admin.auth.resetPasswordForEmail(email, {
        redirectTo
    });
    return !reset.error;
}
async function saveMember(admin, companyId, input, actingMemberId) {
    if (input.group_id !== null) {
        const { data: group } = await admin.from('groups').select('id').eq('id', input.group_id).eq('company_id', companyId).maybeSingle();
        if (!group) return 'member/invalid-input';
    }
    const fields = {
        first_name: input.first_name,
        last_name: input.last_name,
        mobile: input.mobile || null,
        group_id: input.group_id,
        is_active: input.is_active,
        position: input.position,
        per_night_limit: input.per_night_limit,
        per_month_limit: input.per_month_limit
    };
    if (input.member_id !== null) {
        if (input.member_id === actingMemberId && !input.is_active) return 'member/invalid-input';
        const { data, error } = await admin.from('members').update(fields).eq('id', input.member_id).eq('company_id', companyId).select('id');
        if (error) return 'member/invalid-input';
        return data && data.length > 0 ? 'ok/saved' : 'member/not-found';
    }
    const { error } = await admin.from('members').insert({
        ...fields,
        company_id: companyId,
        email: input.email
    });
    if (error) return error.code === '23505' ? 'member/email-taken' : 'member/invalid-input';
    return await sendAccessLink(admin, input.email) ? 'ok/invited' : 'ok/saved';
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
}),"[project]/lib/notify-plan.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "maskRecipient",
    ()=>maskRecipient,
    "mergeRules",
    ()=>mergeRules,
    "mergeTemplates",
    ()=>mergeTemplates,
    "planDeliveries",
    ()=>planDeliveries
]);
/**
 * Decides who gets which message for a booking event. Pure functions; the
 * database and the sending are in notify.ts.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/notify-text.ts [app-rsc] (ecmascript)");
;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RECIPIENT_IDS = [
    'guest',
    'hotel',
    'admin'
];
function mergeRules(rows) {
    const map = structuredClone(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["DEFAULT_RULES"]);
    for (const row of rows){
        const event = row.event;
        const recipient = row.recipient;
        if (__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EVENT_IDS"].includes(event) && RECIPIENT_IDS.includes(recipient)) map[event][recipient] = {
            email: row.email === true,
            sms: row.sms === true
        };
    }
    return map;
}
function mergeTemplates(rows) {
    const map = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["defaultTemplates"])();
    for (const row of rows){
        const event = row.event;
        if (__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["EVENT_IDS"].includes(event) && (row.channel === 'email' || row.channel === 'sms') && row.body) {
            map[event][row.channel] = {
                subject: row.subject ?? '',
                body: row.body
            };
        }
    }
    return map;
}
function planDeliveries(event, rules, contacts) {
    const emails = {
        guest: [
            contacts.guestEmail
        ],
        hotel: [
            contacts.hotelEmail
        ],
        admin: contacts.adminEmails
    };
    const phones = {
        guest: [
            contacts.guestPhone
        ],
        hotel: [
            contacts.hotelPhone
        ],
        admin: contacts.adminPhones
    };
    const deliveries = [];
    const seen = new Set();
    const add = (delivery)=>{
        const key = `${delivery.channel}:${delivery.to.toLowerCase()}`;
        if (delivery.skip === null && seen.has(key)) return;
        if (delivery.skip === null) seen.add(key);
        deliveries.push(delivery);
    };
    for (const kind of RECIPIENT_IDS){
        const rule = rules[event][kind];
        if (rule.email) {
            const valid = emails[kind].map((value)=>(value ?? '').trim()).filter((value)=>EMAIL_PATTERN.test(value));
            if (valid.length === 0) add({
                channel: 'email',
                kind,
                to: '-',
                skip: 'no-address'
            });
            for (const to of valid)add({
                channel: 'email',
                kind,
                to,
                skip: null
            });
        }
        if (rule.sms) {
            const typed = phones[kind].map((value)=>(value ?? '').trim()).filter((value)=>value !== '');
            if (typed.length === 0) add({
                channel: 'sms',
                kind,
                to: '-',
                skip: 'no-address'
            });
            for (const value of typed){
                const mobile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["mobileNumber"])(value);
                add(mobile ? {
                    channel: 'sms',
                    kind,
                    to: mobile,
                    skip: null
                } : {
                    channel: 'sms',
                    kind,
                    to: value.slice(0, 30),
                    skip: 'not-mobile'
                });
            }
        }
    }
    return deliveries;
}
function maskRecipient(value) {
    const at = value.indexOf('@');
    if (at > 0) return `${value.slice(0, Math.min(2, at))}***${value.slice(at)}`;
    const digits = value.replace(/\D/g, '');
    return digits.length >= 9 ? `${digits.slice(0, 3)}-xxx-${digits.slice(-4)}` : value;
}
}),"[project]/lib/notify.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "notifyBooking",
    ()=>notifyBooking,
    "resendLogged",
    ()=>resendLogged,
    "sendTestMessage",
    ()=>sendTestMessage
]);
/**
 * Sends booking notifications by e-mail (SMTP), SMS (ThaiBulkSMS) and to a
 * LINE chat, and records every message in notification_log. Who gets what and
 * the wording come from the notification tables; see notify-plan.ts.
 *
 * SMTP comes from the back office settings; while no server is set there, the
 * environment is used (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM).
 * LINE stays optional: LINE_CHANNEL_ACCESS_TOKEN and LINE_TO.
 *
 * A failure here never fails the booking itself.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$nodemailer$2f$dist$2f$esm$2f$nodemailer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/nodemailer/dist/esm/nodemailer.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$brand$2d$logo$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/brand-logo.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/format.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$inbox$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/inbox-text.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$plan$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/notify-plan.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/notify-text.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/queries.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$sms$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/sms.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/supabase/server.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
;
;
;
const LINE_PUSH_URL = 'https://api.line.me/v2/bot/message/push';
/**
 * Read the provider settings and secrets.
 * @param admin service role client
 * @returns mail and SMS accounts and the back office recipients
 */ async function loadSenders(admin) {
    const [{ data: settings }, { data: secrets }] = await Promise.all([
        admin.from('notification_settings').select('*').maybeSingle(),
        admin.from('notification_secrets').select('sms_api_key, sms_api_secret, smtp_password').maybeSingle()
    ]);
    const host = String(settings?.smtp_host ?? '');
    const address = String(settings?.mail_from_address ?? '');
    const name = String(settings?.mail_from_name ?? '') || 'Hotel Fleet Card';
    let smtp = null;
    if (host && address) {
        smtp = {
            host,
            port: Number(settings?.smtp_port ?? 587),
            user: String(settings?.smtp_user ?? ''),
            password: String(secrets?.smtp_password ?? ''),
            from: `${name} <${address}>`
        };
    } else if (process.env.SMTP_HOST) {
        smtp = {
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT ?? 587),
            user: process.env.SMTP_USER ?? '',
            password: process.env.SMTP_PASS ?? '',
            from: process.env.MAIL_FROM ?? 'Hotel Fleet Card <no-reply@localhost>'
        };
    }
    return {
        smtp,
        sms: {
            apiKey: String(secrets?.sms_api_key ?? ''),
            apiSecret: String(secrets?.sms_api_secret ?? ''),
            sender: String(settings?.sms_sender ?? '')
        },
        adminEmails: (settings?.admin_emails ?? []).map(String),
        adminPhones: (settings?.admin_phones ?? []).map(String)
    };
}
/**
 * Send one e-mail to one address, with the logo attached inline.
 * @param smtp mail server account
 * @param to recipient address
 * @param message subject and body
 */ async function sendMail(smtp, to, message) {
    const transport = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$nodemailer$2f$dist$2f$esm$2f$nodemailer$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["default"].createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.port === 465,
        auth: smtp.user ? {
            user: smtp.user,
            pass: smtp.password
        } : undefined,
        connectionTimeout: 8000,
        socketTimeout: 8000
    });
    await transport.sendMail({
        from: smtp.from,
        to,
        subject: message.subject,
        text: message.text,
        html: message.html,
        attachments: [
            {
                filename: 'logo.png',
                content: Buffer.from(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$brand$2d$logo$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["MAIL_LOGO_PNG_BASE64"], 'base64'),
                contentType: 'image/png',
                cid: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["MAIL_LOGO_CID"],
                contentDisposition: 'inline'
            }
        ]
    });
}
/**
 * Push a text message to the LINE chat of the back office.
 * @param text message text
 */ async function pushLine(text) {
    const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
    const to = process.env.LINE_TO;
    if (!token || !to) return;
    const response = await fetch(LINE_PUSH_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
            to,
            messages: [
                {
                    type: 'text',
                    text: text.slice(0, 4500)
                }
            ]
        }),
        signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error(`LINE push failed with status ${response.status}`);
}
/**
 * Send one planned message and say how it went.
 * @param senders provider accounts
 * @param delivery channel and address
 * @param sms rendered SMS text
 * @param mail rendered e-mail
 * @returns status and a short reason code for the log
 */ async function deliver(senders, delivery, sms, mail) {
    if (delivery.skip) return {
        status: 'skipped',
        detail: delivery.skip
    };
    if (delivery.channel === 'sms') {
        const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$sms$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sendSms"])(senders.sms, delivery.to, sms.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SMS_MAX_LENGTH"]));
        if (result.ok) return {
            status: 'sent',
            detail: null
        };
        return {
            status: result.detail === 'not-configured' ? 'skipped' : 'failed',
            detail: result.detail
        };
    }
    if (!senders.smtp) return {
        status: 'skipped',
        detail: 'not-configured'
    };
    try {
        await sendMail(senders.smtp, delivery.to, mail);
        return {
            status: 'sent',
            detail: null
        };
    } catch  {
        return {
            status: 'failed',
            detail: 'smtp-error'
        };
    }
}
/**
 * Read a booking with the contacts of its guest and hotel.
 * @param admin service role client
 * @param bookingId booking id
 * @returns booking facts and contacts, or null when the booking is gone
 */ async function loadBooking(admin, bookingId) {
    const { data } = await admin.from('bookings').select('id, code, status, check_in, check_out, nights, units, price_total, guest_name, guest_email, guest_phone, cancel_note, hotel:hotels(name, email, phone), room:rooms(name), pay:public_bookings(access_token), member:members(email, mobile, is_active, first_name, last_name, company:companies(name))').eq('id', bookingId).maybeSingle();
    if (!data) return null;
    const member = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(data.member);
    const hotel = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(data.hotel);
    const publicToken = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(data.pay)?.access_token ?? null;
    return {
        booking: {
            id: Number(data.id),
            code: String(data.code),
            status: data.status,
            hotelName: hotel?.name ?? '-',
            roomName: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(data.room)?.name ?? '-',
            checkIn: String(data.check_in),
            checkOut: String(data.check_out),
            nights: Number(data.nights),
            units: Number(data.units),
            priceTotal: Number(data.price_total),
            guestName: String(data.guest_name ?? (member ? `${member.first_name} ${member.last_name}`.trim() : '-')),
            companyName: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$queries$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["one"])(member?.company)?.name ?? '-',
            note: data.cancel_note ?? null
        },
        guestPath: publicToken ? `/stay/booking/${Number(data.id)}?t=${publicToken}` : member ? `/bookings/${Number(data.id)}` : null,
        guestEmail: member ? member.is_active ? member.email : null : data.guest_email ?? null,
        guestPhone: data.guest_phone || member?.mobile || null,
        hotelEmail: hotel?.email ?? null,
        hotelPhone: hotel?.phone ?? null
    };
}
/**
 * Render both channels of one event for one recipient kind.
 * @param templates wording of every event
 * @param event booking event
 * @param booking booking facts
 * @param kind who will read it; decides the link in the e-mail
 * @param guestPath page of the booking for its guest: the member page, or the public page with its token
 * @returns SMS text and e-mail
 */ function compose(templates, event, booking, kind, guestPath = null) {
    const values = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["variableValues"])(booking, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["STATUS"][booking.status]?.label ?? booking.status);
    const site = (("TURBOPACK compile-time value", "http://localhost:3102") ?? '').replace(/\/+$/, '');
    const path = kind === 'admin' ? `/admin/bookings/${booking.id}` : kind === 'guest' ? guestPath : null;
    const link = site && booking.id !== 0 && path ? `${site}${path}` : null;
    const mail = templates[event].email;
    return {
        sms: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["renderTemplate"])(templates[event].sms.body, values),
        mail: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["emailMessage"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["renderTemplate"])(mail.subject, values), (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["renderTemplate"])(mail.body, values), link)
    };
}
/**
 * Read the wording of every event.
 * @param admin service role client
 * @returns templates with stored rows over the defaults
 */ async function loadTemplates(admin) {
    const { data } = await admin.from('notification_templates').select('event, channel, subject, body');
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$plan$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["mergeTemplates"])(data ?? []);
}
/**
 * Add the line shown under the bell. A member's step tells the back office;
 * a step by staff tells the member who booked.
 * @param admin service role client
 * @param event what happened
 * @param bookingId booking id
 * @param actor who did it
 */ async function addInboxItem(admin, event, bookingId, actor) {
    const audience = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$inbox$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["inboxAudience"])(event, actor);
    if (!audience) return;
    let memberId = null;
    if (audience === 'member') {
        const { data } = await admin.from('bookings').select('member_id').eq('id', bookingId).maybeSingle();
        if (!data?.member_id) return;
        memberId = Number(data.member_id);
    }
    await admin.from('inbox_items').insert({
        audience,
        member_id: memberId,
        event,
        booking_id: bookingId
    });
}
async function notifyBooking(event, bookingId, actor) {
    try {
        const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
        await addInboxItem(admin, event, bookingId, actor);
        const [loaded, senders, templates, { data: ruleRows }] = await Promise.all([
            loadBooking(admin, bookingId),
            loadSenders(admin),
            loadTemplates(admin),
            admin.from('notification_rules').select('event, recipient, email, sms')
        ]);
        if (!loaded) return;
        let adminEmails = senders.adminEmails;
        if (adminEmails.length === 0) {
            const { data: staff } = await admin.from('staff').select('email').eq('is_active', true).limit(200);
            adminEmails = (staff ?? []).map((row)=>String(row.email));
        }
        const rules = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$plan$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["mergeRules"])(ruleRows ?? []);
        const deliveries = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$plan$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["planDeliveries"])(event, rules, {
            ...loaded,
            adminEmails,
            adminPhones: senders.adminPhones
        });
        const rows = await Promise.all(deliveries.map(async (delivery)=>{
            const text = compose(templates, event, loaded.booking, delivery.kind, loaded.guestPath);
            const outcome = await deliver(senders, delivery, text.sms, text.mail);
            return {
                event,
                channel: delivery.channel,
                recipient_kind: delivery.kind,
                recipient: delivery.to,
                booking_id: bookingId,
                ...outcome
            };
        }));
        if (rows.length > 0) await admin.from('notification_log').insert(rows);
        if (event === 'new' || event === 'cancelled') await pushLine(compose(templates, event, loaded.booking, 'admin').mail.text);
    } catch (error) {
        // Log the kind of failure only: no addresses, names or message bodies.
        console.error(`notifyBooking(${event}) failed: ${error instanceof Error ? error.name : 'unknown error'}`);
    }
}
async function sendTestMessage(channel, to) {
    const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
    const [senders, templates] = await Promise.all([
        loadSenders(admin),
        loadTemplates(admin)
    ]);
    const text = compose(templates, 'confirmed', __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$notify$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["SAMPLE_BOOKING"], 'test');
    const outcome = await deliver(senders, {
        channel,
        to,
        skip: null
    }, `[ทดสอบ] ${text.sms}`, {
        ...text.mail,
        subject: `[ทดสอบ] ${text.mail.subject}`
    });
    await admin.from('notification_log').insert({
        event: 'test',
        channel,
        recipient_kind: 'test',
        recipient: to,
        booking_id: null,
        ...outcome
    });
    return outcome.status === 'sent';
}
async function resendLogged(logId) {
    const admin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$server$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["createAdminClient"])();
    const { data: row } = await admin.from('notification_log').select('event, channel, recipient_kind, recipient, booking_id, status').eq('id', logId).maybeSingle();
    if (!row || row.status !== 'failed' || row.event === 'test' || !row.booking_id) return false;
    const [loaded, senders, templates] = await Promise.all([
        loadBooking(admin, Number(row.booking_id)),
        loadSenders(admin),
        loadTemplates(admin)
    ]);
    if (!loaded) return false;
    const event = row.event;
    const kind = row.recipient_kind;
    const text = compose(templates, event, loaded.booking, kind, loaded.guestPath);
    const outcome = await deliver(senders, {
        channel: row.channel,
        to: String(row.recipient),
        skip: null
    }, text.sms, text.mail);
    await admin.from('notification_log').insert({
        event,
        channel: row.channel,
        recipient_kind: kind,
        recipient: row.recipient,
        booking_id: row.booking_id,
        ...outcome
    });
    return outcome.status === 'sent';
}
}),"[project]/lib/order.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * Reordering of a short list. Pure function.
 */ /**
 * Move one id inside a list.
 * @param ids ids in their current order
 * @param id id to move
 * @param move "first" to put it at the start, "up" or "down" to swap with a neighbour
 * @returns new order; the same order when the id is unknown or cannot move
 */ __turbopack_context__.s([
    "moveItem",
    ()=>moveItem
]);
function moveItem(ids, id, move) {
    const from = ids.indexOf(id);
    if (from < 0) return [
        ...ids
    ];
    const to = move === 'first' ? 0 : move === 'up' ? Math.max(from - 1, 0) : Math.min(from + 1, ids.length - 1);
    const next = [
        ...ids
    ];
    next.splice(from, 1);
    next.splice(to, 0, id);
    return next;
}
}),"[project]/lib/payment-text.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


/**
 * Labels and rules of the payment of a public booking. Pure functions.
 */ __turbopack_context__.s([
    "PAYMENT",
    ()=>PAYMENT,
    "isSlipPath",
    ()=>isSlipPath,
    "payStep",
    ()=>payStep,
    "validThaiId",
    ()=>validThaiId,
    "vatParts",
    ()=>vatParts
]);
const PAYMENT = {
    awaiting: {
        label: 'รอชำระเงิน',
        tone: 'warn'
    },
    submitted: {
        label: 'รอตรวจสลิป',
        tone: 'info'
    },
    paid: {
        label: 'ชำระแล้ว',
        tone: 'ok'
    },
    expired: {
        label: 'หมดเวลาชำระ',
        tone: 'off'
    },
    void: {
        label: 'ยกเลิกก่อนชำระ',
        tone: 'off'
    },
    refund_due: {
        label: 'รอคืนเงิน',
        tone: 'warn'
    },
    refunded: {
        label: 'คืนเงินแล้ว',
        tone: 'off'
    }
};
function payStep(payment, booking, dueAt, now = new Date()) {
    if (payment === 'paid') return booking === 'cancelled' || booking === 'cancelled_fee_50' || booking === 'cancelled_fee_100' ? 'closed' : 'done';
    if (booking !== 'pending') return 'closed';
    if (payment === 'submitted') return 'wait';
    if (payment === 'awaiting') return Date.parse(dueAt) > now.getTime() ? 'pay' : 'closed';
    return 'closed';
}
function vatParts(total, rate = 7) {
    const net = Math.round(total * 100 * 100 / (100 + rate)) / 100;
    return {
        net,
        vat: Math.round((total - net) * 100) / 100
    };
}
function validThaiId(id) {
    if (!/^\d{13}$/.test(id)) return false;
    let sum = 0;
    for(let i = 0; i < 12; i += 1)sum += Number(id[i]) * (13 - i);
    return (11 - sum % 11) % 10 === Number(id[12]);
}
function isSlipPath(path) {
    return typeof path === 'string' && /^bookings\/\d{1,10}\/slip-[0-9a-f-]{36}\.webp$/.test(path);
}
}),"[project]/lib/pricing.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "nightlyPrices",
    ()=>nightlyPrices,
    "priceOn",
    ()=>priceOn,
    "rangesOverlap",
    ()=>rangesOverlap
]);
/**
 * Price of each night of a stay, worked out from the room's rate plans the
 * same way the database function room_price_on does. Used only to show the
 * breakdown; the amount charged is always computed by the database.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/format.ts [app-rsc] (ecmascript)");
;
const DAY_KEYS = [
    'sun',
    'mon',
    'tue',
    'wed',
    'thu',
    'fri',
    'sat'
];
function priceOn(rates, date) {
    const parsed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseIsoDate"])(date);
    if (!parsed) return null;
    const candidates = rates.filter((rate)=>rate.valid_from === null || rate.valid_to !== null && date >= rate.valid_from && date <= rate.valid_to).sort((a, b)=>{
        if (a.valid_from === null !== (b.valid_from === null)) return a.valid_from === null ? 1 : -1;
        if (a.valid_from !== b.valid_from) return (a.valid_from ?? '') < (b.valid_from ?? '') ? 1 : -1;
        return b.id - a.id;
    });
    const plan = candidates[0];
    return plan ? plan[DAY_KEYS[parsed.dow]] : null;
}
function nightlyPrices(rates, checkIn, checkOut) {
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseIsoDate"])(checkIn) || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseIsoDate"])(checkOut) || checkOut <= checkIn) return [];
    const nights = [];
    for(let date = checkIn; date < checkOut && nights.length < 60; date = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["addDays"])(date, 1)){
        nights.push({
            date,
            price: priceOn(rates, date)
        });
    }
    return nights;
}
function rangesOverlap(aFrom, aTo, bFrom, bTo) {
    return aFrom <= bTo && bFrom <= aTo;
}
}),"[project]/lib/schemas.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "blockSchema",
    ()=>blockSchema,
    "bookingSchema",
    ()=>bookingSchema,
    "cancelSchema",
    ()=>cancelSchema,
    "changePasswordSchema",
    ()=>changePasswordSchema,
    "companyDiscountSchema",
    ()=>companyDiscountSchema,
    "companySchema",
    ()=>companySchema,
    "contactSettingsSchema",
    ()=>contactSettingsSchema,
    "couponSchema",
    ()=>couponSchema,
    "creditNoteSchema",
    ()=>creditNoteSchema,
    "emailSchema",
    ()=>emailSchema,
    "faqDeleteSchema",
    ()=>faqDeleteSchema,
    "faqItemSchema",
    ()=>faqItemSchema,
    "findBookingSchema",
    ()=>findBookingSchema,
    "groupSchema",
    ()=>groupSchema,
    "hotelBlockSchema",
    ()=>hotelBlockSchema,
    "hotelCostSchema",
    ()=>hotelCostSchema,
    "hotelSchema",
    ()=>hotelSchema,
    "hotelUserSchema",
    ()=>hotelUserSchema,
    "imageMoveSchema",
    ()=>imageMoveSchema,
    "logIdSchema",
    ()=>logIdSchema,
    "loginSchema",
    ()=>loginSchema,
    "markupSchema",
    ()=>markupSchema,
    "memberSchema",
    ()=>memberSchema,
    "nightsSchema",
    ()=>nightsSchema,
    "notifyRecipientsSchema",
    ()=>notifyRecipientsSchema,
    "passwordSchema",
    ()=>passwordSchema,
    "paymentReviewSchema",
    ()=>paymentReviewSchema,
    "paymentSettingsSchema",
    ()=>paymentSettingsSchema,
    "priceItemSchema",
    ()=>priceItemSchema,
    "profileSchema",
    ()=>profileSchema,
    "promotionSchema",
    ()=>promotionSchema,
    "publicBookingSchema",
    ()=>publicBookingSchema,
    "publicKeySchema",
    ()=>publicKeySchema,
    "quotaArrays",
    ()=>quotaArrays,
    "rateSchema",
    ()=>rateSchema,
    "roleSchema",
    ()=>roleSchema,
    "roomCostSchema",
    ()=>roomCostSchema,
    "roomSchema",
    ()=>roomSchema,
    "smsProviderSchema",
    ()=>smsProviderSchema,
    "smtpSchema",
    ()=>smtpSchema,
    "staffSchema",
    ()=>staffSchema,
    "statusSchema",
    ()=>statusSchema,
    "staySchema",
    ()=>staySchema,
    "taxBuyerSchema",
    ()=>taxBuyerSchema,
    "taxProfileSchema",
    ()=>taxProfileSchema,
    "taxSettingsSchema",
    ()=>taxSettingsSchema,
    "templateKeySchema",
    ()=>templateKeySchema,
    "templateSchema",
    ()=>templateSchema,
    "testMailSchema",
    ()=>testMailSchema,
    "testSmsSchema",
    ()=>testSmsSchema,
    "windowSchema",
    ()=>windowSchema
]);
/**
 * Validation of form input with zod. Every server action parses its form
 * through one of these before touching the database.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .string>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .object>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .preprocess>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .array>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .enum>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .coerce>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$union$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .union>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .literal>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-rsc] (ecmascript) <export * as z .boolean>");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/format.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$payment$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/payment-text.ts [app-rsc] (ecmascript)");
;
;
;
const id = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().positive().max(2_000_000_000);
const optionalId = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess((v)=>v === '' || v === null || v === undefined ? null : v, id.nullable());
const trimmed = (max)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().max(max);
const isoDate = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().refine((v)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$format$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["parseIsoDate"])(v) !== null, 'invalid date');
const money = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(0).max(100_000_000);
const optionalMoney = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess((v)=>v === '' || v === null || v === undefined ? null : v, money.nullable());
const checkbox = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess((v)=>v === 'on' || v === 'true' || v === true, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean());
const email = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().toLowerCase().max(200).regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
const loginSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    email,
    password: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(1).max(200)
});
const emailSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    email
});
const passwordSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    password: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(8).max(200),
    confirm: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().max(200)
}).refine((v)=>v.password === v.confirm);
const changePasswordSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    current: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(1).max(200),
    password: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(8).max(200),
    confirm: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().max(200)
}).refine((v)=>v.password === v.confirm);
const bookingSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    room_id: id,
    check_in: isoDate,
    check_out: isoDate,
    units: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(20),
    adults: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(50),
    children: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(0).max(50),
    guest_name: trimmed(200).min(1),
    guest_phone: trimmed(30).regex(/^[0-9+\-\s()]*$/),
    coupon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess((v)=>v === null || v === undefined ? '' : v, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().toUpperCase().max(20).regex(/^[A-Z0-9]*$/))
});
const cancelSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    booking_id: id,
    note: trimmed(500)
});
const statusSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    booking_id: id,
    status: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'confirmed',
        'checked_in',
        'checked_out',
        'cancelled',
        'cancelled_fee_50',
        'cancelled_fee_100'
    ]),
    note: trimmed(500)
});
const groupSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    group_id: optionalId,
    name: trimmed(100).min(1),
    province_mode: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'all',
        'some'
    ]),
    province_ids: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(32000)).max(100),
    per_night: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(money).length(12),
    per_month: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(money).length(12)
});
const memberSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    member_id: optionalId,
    email,
    first_name: trimmed(100).min(1),
    last_name: trimmed(100),
    mobile: trimmed(30).regex(/^[0-9+\-\s()]*$/),
    group_id: optionalId,
    is_active: checkbox,
    position: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'staff',
        'sales'
    ]).default('staff'),
    per_night_limit: optionalMoney,
    per_month_limit: optionalMoney
});
const roleSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    member_id: id,
    role: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'admin',
        'member'
    ])
});
const companySchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    company_id: optionalId,
    name: trimmed(200).min(1),
    tax_id: trimmed(30),
    phone: trimmed(50),
    email: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$union$3e$__["z"].union([
        email,
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__["z"].literal('')
    ]),
    is_active: checkbox
});
const hotelSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    hotel_id: optionalId,
    slug: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9._-]{1,60}$/),
    name: trimmed(200).min(1),
    description: trimmed(5000),
    phone: trimmed(50),
    email: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$union$3e$__["z"].union([
        email,
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__["z"].literal('')
    ]),
    address: trimmed(500),
    province_id: optionalId,
    district_id: optionalId,
    postcode: trimmed(10).regex(/^[0-9]*$/),
    lat: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess((v)=>v === '' || v === null || v === undefined ? null : v, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().min(-90).max(90).nullable()),
    lng: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess((v)=>v === '' || v === null || v === undefined ? null : v, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().min(-180).max(180).nullable()),
    star_class: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess((v)=>v === '' ? null : v, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(5).nullable()),
    credit_term: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'credit',
        'credit_advance'
    ]),
    is_active: checkbox
});
const roomSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    room_id: optionalId,
    hotel_id: id,
    name: trimmed(200).min(1),
    description: trimmed(2000),
    max_adults: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(50),
    max_children: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(0).max(50),
    total_units: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(0).max(1000),
    is_active: checkbox,
    prices: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(1_000_000)).length(7)
});
const rateSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    rate_id: optionalId,
    room_id: id,
    hotel_id: id,
    valid_from: isoDate,
    valid_to: isoDate,
    prices: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(1_000_000)).length(7)
}).refine((v)=>v.valid_to >= v.valid_from);
const imageMoveSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    hotel_id: id,
    room_id: optionalId,
    image_id: id,
    move: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'first',
        'up',
        'down'
    ])
});
const blockSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    hotel_id: id,
    room_id: id,
    date_from: isoDate,
    date_to: isoDate,
    units: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(1000),
    note: trimmed(200)
}).refine((v)=>v.date_to >= v.date_from);
const windowSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    member_id: id,
    date_from: isoDate,
    date_to: isoDate,
    note: trimmed(200)
}).refine((v)=>v.date_to >= v.date_from);
/**
 * Coordinate from a form: blank means "not known".
 * @param limit largest absolute value (90 for latitude, 180 for longitude)
 * @returns schema giving a number or null
 */ const coordinate = (limit)=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess((v)=>v === '' || v === null || v === undefined ? null : v, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().min(-limit).max(limit).nullable());
const staySchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    booking_id: id,
    lat: coordinate(90),
    lng: coordinate(180),
    release: checkbox
}).refine((v)=>v.lat === null === (v.lng === null));
const nightsSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    booking_id: id,
    nights: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(isoDate).min(1).max(30),
    note: trimmed(300)
});
const staffSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    email,
    name: trimmed(100).min(1)
});
function quotaArrays(form) {
    const monthly = form.get('monthly') === 'on';
    const pick = (prefix)=>Array.from({
            length: 12
        }, (_, i)=>(monthly ? form.get(`${prefix}_${i + 1}`) : form.get(`${prefix}_all`)) ?? '');
    return {
        per_night: pick('per_night'),
        per_month: pick('per_month')
    };
}
const mobile = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().transform((v)=>v.replace(/[\s\-().]/g, '').replace(/^\+?66/, '0')).refine((v)=>/^0[689]\d{8}$/.test(v));
/**
 * Split a comma separated field into trimmed, non-empty items.
 * @param value field value
 * @returns items, or the value unchanged when it is not a string
 */ const listOf = (value)=>typeof value === 'string' ? value.split(',').map((item)=>item.trim()).filter((item)=>item !== '') : value;
const notifyRecipientsSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    admin_emails: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess(listOf, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(email).max(10)),
    admin_phones: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess(listOf, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(mobile).max(10))
});
const notifyEvent = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
    'new',
    'confirmed',
    'rejected',
    'cancelled',
    'checkin',
    'checkout',
    'slip',
    'slipfail'
]);
const templateSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    event: notifyEvent,
    channel: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'email',
        'sms'
    ]),
    subject: trimmed(150).regex(/^[^\r\n]*$/),
    body: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().min(1).max(4000)
}).refine((v)=>v.channel === 'sms' ? v.body.length <= 670 : v.subject.length > 0);
const templateKeySchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    event: notifyEvent,
    channel: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'email',
        'sms'
    ])
});
const smsProviderSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    sms_sender: trimmed(11).regex(/^[A-Za-z0-9 ._-]*$/),
    sms_api_key: trimmed(200).regex(/^[\x21-\x7e]*$/),
    sms_api_secret: trimmed(200).regex(/^[\x21-\x7e]*$/)
});
const smtpSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    smtp_host: trimmed(200).toLowerCase().regex(/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+)?$/),
    smtp_port: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().refine((v)=>[
            25,
            465,
            587,
            2525
        ].includes(v)),
    smtp_user: trimmed(200).regex(/^[\x21-\x7e]*$/),
    smtp_password: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().max(200).regex(/^[\x20-\x7e]*$/),
    mail_from_name: trimmed(80).regex(/^[^<>"\r\n]*$/),
    mail_from_address: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$union$3e$__["z"].union([
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__["z"].literal(''),
        email
    ])
}).refine((v)=>v.smtp_host === '' === (v.mail_from_address === ''));
const testSmsSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    to: mobile
});
const testMailSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    to: email
});
const logIdSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    log_id: id
});
const accessToken = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^[0-9a-f]{64}$/);
const thaiId = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().regex(/^\d{13}$/).refine(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$payment$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["validThaiId"]);
const publicBookingSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    room_id: id,
    check_in: isoDate,
    check_out: isoDate,
    units: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(5),
    adults: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(50),
    children: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(0).max(50),
    guest_name: trimmed(200).min(1),
    guest_phone: mobile,
    guest_email: email,
    want_tax: checkbox,
    tax_name: trimmed(200),
    tax_id: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().max(20).transform((v)=>v.replace(/[\s-]/g, '')),
    tax_branch: trimmed(100),
    tax_address: trimmed(500),
    accept: checkbox,
    coupon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess((v)=>v === null || v === undefined ? '' : v, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().toUpperCase().max(20).regex(/^[A-Z0-9]*$/))
}).refine((v)=>v.accept).refine((v)=>!v.want_tax || v.tax_name.length > 0 && v.tax_address.length > 0 && thaiId.safeParse(v.tax_id).success);
const publicKeySchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    booking_id: id,
    token: accessToken
});
const findBookingSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    code: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().regex(/^\d{8}\/\d{1,10}$/),
    contact: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().min(5).max(200)
});
const paymentSettingsSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    promptpay_id: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().max(30).transform((v)=>v.replace(/[\s-]/g, '')).refine((v)=>/^(0[689]\d{8}|\d{13}|\d{15})$/.test(v)).refine((v)=>v.length !== 13 || (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$payment$2d$text$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["validThaiId"])(v)),
    promptpay_name: trimmed(100).min(1),
    pay_minutes: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(15).max(1440)
});
const paymentReviewSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    booking_id: id,
    action: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'approve',
        'reject',
        'refunded'
    ]),
    note: trimmed(300)
});
const amountKind = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
    'baht',
    'percent'
]);
const amountValue = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess((v)=>v === '' || v === null || v === undefined ? 0 : v, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(0).max(1_000_000));
const audience = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
    'all',
    'member',
    'public'
]);
const markupSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    scope: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'global',
        'hotel',
        'room'
    ]),
    hotel_id: optionalId,
    room_id: optionalId,
    kind: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'inherit',
        'baht',
        'percent'
    ]),
    value: amountValue
}).refine((v)=>v.kind !== 'percent' || v.value <= 500).refine((v)=>v.scope !== 'global' || v.kind !== 'inherit').refine((v)=>v.scope === 'global' || v.hotel_id !== null).refine((v)=>v.scope !== 'room' || v.room_id !== null);
const roomCostSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    hotel_id: id,
    room_id: id,
    costs: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(amountValue).length(7)
});
const promotionSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    name: trimmed(100).min(1),
    hotel_id: optionalId,
    room_id: optionalId,
    date_from: isoDate,
    date_to: isoDate,
    kind: amountKind,
    value: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(1_000_000),
    audience
}).refine((v)=>v.date_to >= v.date_from).refine((v)=>v.kind !== 'percent' || v.value <= 90).refine((v)=>v.room_id === null || v.hotel_id !== null);
const couponSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    code: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().toUpperCase().regex(/^[A-Z0-9]{4,20}$/),
    kind: amountKind,
    value: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(1_000_000),
    audience,
    valid_from: isoDate,
    valid_to: isoDate,
    max_uses: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess((v)=>v === '' || v === null || v === undefined ? null : v, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(1_000_000).nullable()),
    min_total: amountValue,
    note: trimmed(200)
}).refine((v)=>v.valid_to >= v.valid_from).refine((v)=>v.kind !== 'percent' || v.value <= 90);
const priceItemSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    id,
    active: checkbox
});
const companyDiscountSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    company_id: id,
    kind: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        'none',
        'baht',
        'percent'
    ]),
    value: amountValue
}).refine((v)=>v.kind === 'none' || v.value >= 1).refine((v)=>v.kind !== 'percent' || v.value <= 90);
const hotelUserSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    hotel_id: id,
    email,
    name: trimmed(100).min(1)
});
const hotelCostSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    room_id: id,
    cost_id: optionalId,
    valid_from: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$union$3e$__["z"].union([
        isoDate,
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__["z"].literal('')
    ]),
    valid_to: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$union$3e$__["z"].union([
        isoDate,
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__["z"].literal('')
    ]),
    costs: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(amountValue).length(7)
}).refine((v)=>v.valid_from === '' === (v.valid_to === '')).refine((v)=>v.valid_from === '' || v.valid_to >= v.valid_from).refine((v)=>v.valid_from === '' || v.costs.some((cost)=>cost > 0));
const hotelBlockSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    room_id: id,
    date_from: isoDate,
    date_to: isoDate,
    units: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(1000),
    note: trimmed(200)
}).refine((v)=>v.date_to >= v.date_from);
const taxId = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().transform((v)=>v.replace(/[\s-]/g, '')).refine((v)=>/^\d{13}$/.test(v));
const taxSettingsSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    seller_name: trimmed(200).min(1),
    seller_tax_id: taxId,
    seller_branch: trimmed(100).min(1),
    seller_address: trimmed(500).min(1),
    seller_phone: trimmed(50),
    vat_rate: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().min(0).max(30).refine((v)=>Math.abs(v * 100 - Math.round(v * 100)) < 1e-9),
    invoice_prefix: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().toUpperCase().regex(/^[A-Z]{1,6}$/),
    credit_prefix: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().toUpperCase().regex(/^[A-Z]{1,6}$/)
}).refine((v)=>v.invoice_prefix !== v.credit_prefix);
const taxBuyerSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    booking_id: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().positive(),
    tax_name: trimmed(200).min(1),
    tax_id: taxId,
    tax_branch: trimmed(100),
    tax_address: trimmed(500).min(1)
});
const creditNoteSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    booking_id: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().positive(),
    invoice_id: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().positive(),
    amount: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(100_000_000),
    reason: trimmed(300).min(1)
});
/** Empty text, or an https address. */ const optionalHttps = (max)=>trimmed(max).refine((v)=>{
        if (v === '') return true;
        try {
            return new URL(v).protocol === 'https:';
        } catch  {
            return false;
        }
    });
const faqItemSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    id: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess((v)=>v === '' || v === null || v === undefined ? 0 : v, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(0).max(2_000_000_000)),
    question: trimmed(300).min(1),
    answer: trimmed(2000).min(1),
    sort_order: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$preprocess$3e$__["z"].preprocess((v)=>v === '' || v === null || v === undefined ? 0 : v, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(0).max(9999)),
    is_active: checkbox
});
const faqDeleteSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    id: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$coerce$3e$__["z"].coerce.number().int().min(1).max(2_000_000_000)
});
const contactSettingsSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    intro: trimmed(500),
    phone: trimmed(30).regex(/^[0-9+() -]*$/),
    email: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$union$3e$__["z"].union([
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__["z"].literal(''),
        email
    ]),
    line_id: trimmed(41).regex(/^@?[A-Za-z0-9._-]{0,40}$/),
    facebook: optionalHttps(300),
    address: trimmed(500),
    hours: trimmed(200),
    map_url: optionalHttps(500)
});
const profileSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    first_name: trimmed(100).min(1),
    last_name: trimmed(100),
    phone: trimmed(30).regex(/^[0-9+() -]*$/)
});
const taxProfileSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    tax_name: trimmed(200),
    tax_id: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().max(20).transform((v)=>v.replace(/[\s-]/g, '')),
    tax_branch: trimmed(100),
    tax_address: trimmed(500)
}).refine((v)=>{
    const empty = v.tax_name === '' && v.tax_id === '' && v.tax_branch === '' && v.tax_address === '';
    return empty || v.tax_name !== '' && v.tax_address !== '' && thaiId.safeParse(v.tax_id).success;
});
}),"[project]/lib/sms.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "sendSms",
    ()=>sendSms
]);
/**
 * Sends SMS through the ThaiBulkSMS HTTP API v2: a form POST with HTTP Basic
 * authentication (API key as user name, API secret as password).
 */ const SMS_URL = 'https://api-v2.thaibulksms.com/sms';
async function sendSms(config, to, message, fetcher = fetch) {
    if (!config.apiKey || !config.apiSecret || !config.sender) return {
        ok: false,
        detail: 'not-configured'
    };
    try {
        const response = await fetcher(SMS_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                Accept: 'application/json',
                Authorization: `Basic ${Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString('base64')}`
            },
            body: new URLSearchParams({
                msisdn: to,
                message,
                sender: config.sender
            }).toString(),
            signal: AbortSignal.timeout(8000)
        });
        if (!response.ok) return {
            ok: false,
            detail: `sms-http-${response.status}`
        };
        const data = await response.json().catch(()=>null);
        const accepted = Array.isArray(data?.phone_number_list) ? data.phone_number_list.length : 0;
        if (accepted === 0) return {
            ok: false,
            detail: 'sms-rejected'
        };
        return {
            ok: true,
            credit: typeof data?.remaining_credit === 'number' ? data.remaining_credit : null
        };
    } catch  {
        return {
            ok: false,
            detail: 'sms-network'
        };
    }
}
}),"[project]/scripts/legacy-import/media.ts [app-rsc] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "MAX_SIDE",
    ()=>MAX_SIDE,
    "parseManifest",
    ()=>parseManifest,
    "runPool",
    ()=>runPool,
    "toWebp",
    ()=>toWebp
]);
/**
 * Image processing and task helpers for copying legacy photos into storage.
 */ var __TURBOPACK__imported__module__$5b$externals$5d2f$sharp__$5b$external$5d$__$28$sharp$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$sharp$29$__ = __turbopack_context__.i("[externals]/sharp [external] (sharp, esm_import, [project]/node_modules/sharp)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$externals$5d2f$sharp__$5b$external$5d$__$28$sharp$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$sharp$29$__
]);
[__TURBOPACK__imported__module__$5b$externals$5d2f$sharp__$5b$external$5d$__$28$sharp$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$sharp$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
const MAX_SIDE = 1600;
async function toWebp(input) {
    if (input.length === 0) throw new Error('Image is empty');
    const { data, info } = await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$sharp__$5b$external$5d$__$28$sharp$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$sharp$29$__["default"])(input, {
        failOn: 'error'
    }).rotate().resize({
        width: MAX_SIDE,
        height: MAX_SIDE,
        fit: 'inside',
        withoutEnlargement: true
    }).webp({
        quality: 80
    }).toBuffer({
        resolveWithObject: true
    });
    return {
        data,
        width: info.width,
        height: info.height
    };
}
async function runPool(items, limit, task) {
    if (!Number.isInteger(limit) || limit < 1) throw new Error(`Invalid limit: ${limit}`);
    const results = new Array(items.length);
    let next = 0;
    const worker = async ()=>{
        while(next < items.length){
            const index = next++;
            try {
                results[index] = {
                    ok: true,
                    value: await task(items[index], index)
                };
            } catch (error) {
                results[index] = {
                    ok: false,
                    error: error instanceof Error ? error.message : String(error)
                };
            }
        }
    };
    await Promise.all(Array.from({
        length: Math.min(limit, items.length)
    }, worker));
    return results;
}
function parseManifest(value) {
    if (!Array.isArray(value)) throw new Error('Manifest must be an array');
    return value.map((item, index)=>{
        const key = item?.key;
        const source = item?.source;
        if (typeof key !== 'string' || !/^(hotels|rooms|logos)\/\d+\/[a-z0-9]+\.webp$/.test(key)) {
            throw new Error(`Manifest item ${index} has an invalid key`);
        }
        if (typeof source !== 'string' || source === '' || /[/\\]/.test(source) || source === '.' || source === '..') {
            throw new Error(`Manifest item ${index} has an invalid source`);
        }
        return {
            key,
            source
        };
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);})]})(),"[externals]/node:child_process [external] (node:child_process, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:child_process", () => require("node:child_process"));

module.exports = mod;
}),"[externals]/node:crypto [external] (node:crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),"[externals]/node:dns [external] (node:dns, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:dns", () => require("node:dns"));

module.exports = mod;
}),"[externals]/node:events [external] (node:events, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:events", () => require("node:events"));

module.exports = mod;
}),"[externals]/node:fs [external] (node:fs, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:fs", () => require("node:fs"));

module.exports = mod;
}),"[externals]/node:http [external] (node:http, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:http", () => require("node:http"));

module.exports = mod;
}),"[externals]/node:https [external] (node:https, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:https", () => require("node:https"));

module.exports = mod;
}),"[externals]/node:net [external] (node:net, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:net", () => require("node:net"));

module.exports = mod;
}),"[externals]/node:os [external] (node:os, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:os", () => require("node:os"));

module.exports = mod;
}),"[externals]/node:path [external] (node:path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:path", () => require("node:path"));

module.exports = mod;
}),"[externals]/node:tls [external] (node:tls, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:tls", () => require("node:tls"));

module.exports = mod;
}),"[externals]/node:url [external] (node:url, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:url", () => require("node:url"));

module.exports = mod;
}),"[externals]/node:util [external] (node:util, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:util", () => require("node:util"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__070q-c0-nmxgl._.js.map