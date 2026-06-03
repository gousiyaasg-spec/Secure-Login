import { Router, type IRouter } from "express";
import { desc, gte, count, eq } from "drizzle-orm";
import { db, accountsTable } from "@workspace/db";
import {
  CreateAccountBody,
  GetAccountParams,
  DeleteAccountParams,
  ListAccountsResponse,
  GetAccountResponse,
  GetAccountStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/accounts/stats", async (req, res): Promise<void> => {
  const [{ total }] = await db
    .select({ total: count() })
    .from(accountsTable);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const [{ recentlyAdded }] = await db
    .select({ recentlyAdded: count() })
    .from(accountsTable)
    .where(gte(accountsTable.createdAt, sevenDaysAgo));

  res.json(GetAccountStatsResponse.parse({ total, recentlyAdded }));
});

function serializeAccount(account: typeof accountsTable.$inferSelect) {
  return {
    ...account,
    createdAt: account.createdAt instanceof Date ? account.createdAt.toISOString() : account.createdAt,
  };
}

router.get("/accounts", async (req, res): Promise<void> => {
  const accounts = await db
    .select()
    .from(accountsTable)
    .orderBy(desc(accountsTable.createdAt));

  res.json(ListAccountsResponse.parse(accounts.map(serializeAccount)));
});

router.post("/accounts", async (req, res): Promise<void> => {
  const parsed = CreateAccountBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [account] = await db
    .insert(accountsTable)
    .values({
      name: parsed.data.name,
      issuer: parsed.data.issuer ?? null,
      secret: parsed.data.secret,
      digits: parsed.data.digits ?? 6,
      period: parsed.data.period ?? 30,
      algorithm: parsed.data.algorithm ?? "SHA1",
    })
    .returning();

  res.status(201).json(GetAccountResponse.parse(serializeAccount(account)));
});

router.get("/accounts/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetAccountParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [account] = await db
    .select()
    .from(accountsTable)
    .where(eq(accountsTable.id, params.data.id));

  if (!account) {
    res.status(404).json({ error: "Account not found" });
    return;
  }

  res.json(GetAccountResponse.parse(serializeAccount(account)));
});

router.delete("/accounts/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteAccountParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [account] = await db
    .delete(accountsTable)
    .where(eq(accountsTable.id, params.data.id))
    .returning();

  if (!account) {
    res.status(404).json({ error: "Account not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
