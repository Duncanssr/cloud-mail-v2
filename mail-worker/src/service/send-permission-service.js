import BizError from '../error/biz-error';
import orm from '../entity/orm';
import { sendPermission } from '../entity/send-permission';
import user from '../entity/user';
import { and, eq, desc, asc, sql } from 'drizzle-orm';
import { t } from '../i18n/i18n';
import userService from './user-service';
import { isDel } from '../const/entity-const';

const sendPermissionService = {

	async apply(c, params, userId) {
		const { reason } = params;

		if (!reason || reason.trim().length === 0) {
			throw new BizError(t('emptyReason'));
		}

		// 检查是否已有待审核的申请
		const existingApplication = await orm(c).select().from(sendPermission)
			.where(and(
				eq(sendPermission.userId, userId),
				eq(sendPermission.status, 0)
			)).get();

		if (existingApplication) {
			throw new BizError(t('pendingApplicationExists'));
		}

		// 检查用户是否已有发件权限
		const userRow = await userService.selectById(c, userId);
		if (userRow.hasSendPerm) {
			throw new BizError(t('alreadyHasSendPermission'));
		}

		await orm(c).insert(sendPermission).values({
			userId,
			reason: reason.trim()
		}).run();
	},

	async list(c, params) {
		let { num, size, status } = params;

		size = Number(size);
		num = Number(num);
		status = Number(status);

		if (size > 50) {
			size = 50;
		}

		num = (num - 1) * size;

		const conditions = [];

		if (status >= 0) {
			conditions.push(eq(sendPermission.status, status));
		}

		const applications = await orm(c).select({
			...sendPermission,
			userName: user.name,
			userEmail: user.email
		}).from(sendPermission)
			.leftJoin(user, eq(user.userId, sendPermission.userId))
			.where(and(...conditions))
			.orderBy(desc(sendPermission.requestTime))
			.limit(size)
			.offset(num)
			.all();

		const total = await orm(c).select({ count: sql`count(*)` }).from(sendPermission)
			.where(and(...conditions))
			.get();

		return {
			list: applications,
			total: total.count
		};
	},

	async review(c, params, reviewerId) {
		const { permissionId, status, adminNote } = params;

		if (status !== 1 && status !== 2) {
			throw new BizError(t('invalidStatus'));
		}

		const application = await orm(c).select().from(sendPermission)
			.where(eq(sendPermission.permissionId, permissionId))
			.get();

		if (!application) {
			throw new BizError(t('applicationNotFound'));
		}

		if (application.status !== 0) {
			throw new BizError(t('applicationAlreadyReviewed'));
		}

		// 更新申请状态
		await orm(c).update(sendPermission).set({
			status,
			adminNote: adminNote || '',
			reviewTime: new Date().toISOString(),
			reviewerId
		}).where(eq(sendPermission.permissionId, permissionId)).run();

		// 如果批准，给用户添加发件权限
		if (status === 1) {
			await userService.grantSendPermission(c, application.userId);
		}
	},

	async getUserApplication(c, userId) {
		return await orm(c).select().from(sendPermission)
			.where(eq(sendPermission.userId, userId))
			.orderBy(desc(sendPermission.requestTime))
			.get();
	},

	async delete(c, params) {
		const { permissionId } = params;

		await orm(c).delete(sendPermission)
			.where(eq(sendPermission.permissionId, permissionId))
			.run();
	}
};

export default sendPermissionService;
