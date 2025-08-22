import { sqliteTable, text, integer} from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const sendPermission = sqliteTable('send_permission', {
	permissionId: integer('permission_id').primaryKey({ autoIncrement: true }),
	userId: integer('user_id').notNull(),
	reason: text('reason').notNull(),
	status: integer('status').notNull().default(0), // 0: 待审核, 1: 已批准, 2: 已拒绝
	adminNote: text('admin_note').default(''),
	requestTime: text('request_time').default(sql`CURRENT_TIMESTAMP`).notNull(),
	reviewTime: text('review_time'),
	reviewerId: integer('reviewer_id')
});
