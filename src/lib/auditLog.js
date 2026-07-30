import { supabaseAdmin } from './supabaseAdmin';

// Ghi 1 dòng lịch sử thao tác vào audit_logs. Lỗi ghi log KHÔNG được làm
// hỏng thao tác chính (chỉ log ra console) — audit log là phụ trợ, không
// phải điều kiện thành công của request.
export async function logAction({ actor, action, entityType, entityId, detail }) {
  try {
    await supabaseAdmin.from('audit_logs').insert([{
      actor_id: actor?.id ?? null,
      actor_name: actor?.name ?? null,
      actor_role: actor ? Number(actor.role) : null,
      action,
      entity_type: entityType,
      entity_id: entityId != null ? String(entityId) : null,
      detail: detail ?? null,
    }]);
  } catch (err) {
    console.error('[auditLog] Lỗi ghi audit log:', err.message);
  }
}
