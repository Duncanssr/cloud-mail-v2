import app from '../hono/hono';
import sendPermissionService from '../service/send-permission-service';
import result from '../model/result';
import userContext from '../security/user-context';

app.post('/sendPermission/apply', async (c) => {
	await sendPermissionService.apply(c, await c.req.json(), userContext.getUserId(c));
	return c.json(result.ok());
});

app.get('/sendPermission/list', async (c) => {
	const data = await sendPermissionService.list(c, c.req.query());
	return c.json(result.ok(data));
});

app.put('/sendPermission/review', async (c) => {
	await sendPermissionService.review(c, await c.req.json(), userContext.getUserId(c));
	return c.json(result.ok());
});

app.get('/sendPermission/myApplication', async (c) => {
	const application = await sendPermissionService.getUserApplication(c, userContext.getUserId(c));
	return c.json(result.ok(application));
});

app.delete('/sendPermission/delete', async (c) => {
	await sendPermissionService.delete(c, c.req.query());
	return c.json(result.ok());
});
