'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireHotelUser } from '@/lib/auth';
import { codeFromError } from '@/lib/messages';
import { hotelBlockSchema, hotelCostSchema } from '@/lib/schemas';

const WEEK = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

/**
 * Page of a room in the hotel area.
 * @param form submitted form with room_id
 * @returns path of the room page, or the room list when the id is not a number
 */
function roomPath(form: FormData): string {
  const roomId = Number(form.get('room_id'));
  return Number.isInteger(roomId) && roomId > 0 ? `/hotel/rooms/${roomId}` : '/hotel';
}

/**
 * Save the default cost of a room or a dated cost plan. The selling price
 * follows at once; the database checks that the room belongs to the hotel.
 * @param form form with room_id, optional cost_id, optional valid_from / valid_to and cost_mon … cost_sun
 */
export async function saveCost(form: FormData): Promise<void> {
  const { supabase } = await requireHotelUser();
  const back = roomPath(form);
  const parsed = hotelCostSchema.safeParse({
    room_id: form.get('room_id'),
    cost_id: form.get('cost_id') ?? '',
    valid_from: form.get('valid_from') ?? '',
    valid_to: form.get('valid_to') ?? '',
    costs: WEEK.map((day) => form.get(`cost_${day}`) ?? ''),
  });
  const anchor = form.get('valid_from') ? '#dated' : '#cost';
  if (!parsed.success) redirect(`${back}?error=cost/invalid-input${anchor}`);
  const input = parsed.data;
  const { error } = await supabase.rpc('hotel_save_cost', {
    p_room_id: input.room_id,
    p_cost_id: input.cost_id,
    p_valid_from: input.valid_from || null,
    p_valid_to: input.valid_to || null,
    p_costs: input.costs,
  });
  revalidatePath('/', 'layout');
  redirect(`${back}?${error ? `error=${codeFromError(error.message)}` : 'ok=ok/saved'}${anchor}`);
}

/**
 * Remove a dated cost plan.
 * @param form form with room_id and cost_id
 */
export async function deleteCost(form: FormData): Promise<void> {
  const { supabase } = await requireHotelUser();
  const back = roomPath(form);
  const costId = Number(form.get('cost_id'));
  if (!Number.isInteger(costId) || costId < 1) redirect(`${back}?error=cost/not-found#dated`);
  const { error } = await supabase.rpc('hotel_delete_cost', { p_cost_id: costId });
  revalidatePath('/', 'layout');
  redirect(`${back}?${error ? `error=${codeFromError(error.message)}` : 'ok=ok/deleted'}#dated`);
}

/**
 * Take units of a room off sale for a range of nights.
 * @param form form with room_id, date_from, date_to, units and note
 */
export async function addBlock(form: FormData): Promise<void> {
  const { supabase } = await requireHotelUser();
  const back = roomPath(form);
  const parsed = hotelBlockSchema.safeParse({
    room_id: form.get('room_id'),
    date_from: form.get('date_from'),
    date_to: form.get('date_to'),
    units: form.get('units'),
    note: form.get('note') ?? '',
  });
  if (!parsed.success) redirect(`${back}?error=block/invalid-input#blocks`);
  const input = parsed.data;
  const { error } = await supabase.rpc('hotel_add_block', { p_room_id: input.room_id, p_from: input.date_from, p_to: input.date_to, p_units: input.units, p_note: input.note || null });
  revalidatePath('/', 'layout');
  redirect(`${back}?${error ? `error=${codeFromError(error.message)}` : 'ok=ok/saved'}#blocks`);
}

/**
 * Put blocked units back on sale.
 * @param form form with room_id and block_id
 */
export async function deleteBlock(form: FormData): Promise<void> {
  const { supabase } = await requireHotelUser();
  const back = roomPath(form);
  const blockId = Number(form.get('block_id'));
  if (!Number.isInteger(blockId) || blockId < 1) redirect(`${back}?error=block/not-found#blocks`);
  const { error } = await supabase.rpc('hotel_delete_block', { p_block_id: blockId });
  revalidatePath('/', 'layout');
  redirect(`${back}?${error ? `error=${codeFromError(error.message)}` : 'ok=ok/deleted'}#blocks`);
}
