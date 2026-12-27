import { jest } from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "test-secret-key";

const mockPrisma = {
  user_system: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  role_permission: {
    findFirst: jest.fn(),
  },
  group_system: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  group_member: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
  },
  account: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
  category: {
    findFirst: jest.fn(),
  },
  transaction_system: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  goal: {
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  goal_contribution: {
    findMany: jest.fn(),
    create: jest.fn(),
    deleteMany: jest.fn(),
  },
};

jest.unstable_mockModule("@prisma/client", () => ({
  PrismaClient: jest.fn(() => mockPrisma),
}));

const { default: app } = await import("./src/app.js");
const { serialize } = await import("./src/common/utils/helpers.js");

const validToken = jwt.sign(
  { user_id: 1, group_id: 10 },
  process.env.JWT_SECRET,
  { expiresIn: "1h" },
);

describe("Бэкенд FamilyBudget — API и юнит-тесты", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("GET /api/health — сервер отвечает статусом 200 OK", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  test("Несуществующий маршрут возвращает 404", async () => {
    const res = await request(app).get("/api/unknown-route-123");
    expect(res.statusCode).toBe(404);
  });

  test("POST /api/auth/register — ошибка 400, если не заполнены обязательные поля", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ login: "daria" });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Заполните все обязательные поля");
  });

  test("POST /api/auth/register — ошибка 400 при коротком пароле (< 6 символов)", async () => {
    const res = await request(app).post("/api/auth/register").send({
      user_name: "Дарья",
      login: "daria",
      email: "daria@test.ru",
      password: "123",
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Пароль должен быть минимум 6 символов");
  });

  test("POST /api/auth/login — ошибка 401 при неверном логине или пароле", async () => {
    mockPrisma.user_system.findFirst.mockResolvedValue(null);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ identifier: "unknown_user", password: "password123" });
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe("Неверный логин или пароль");
  });

  test("Защищённые маршруты без токена возвращают 401", async () => {
    const res = await request(app)
      .post("/api/accounts")
      .send({ account_name: "Наличные", initial_balance: 1000 });
    expect(res.statusCode).toBe(401);
  });

  test("Защищённые маршруты с поддельным токеном возвращают 401", async () => {
    const res = await request(app)
      .post("/api/accounts")
      .set("Authorization", "Bearer invalid.fake.token")
      .send({ account_name: "Наличные", initial_balance: 1000 });
    expect(res.statusCode).toBe(401);
  });

  test("POST /api/accounts — ошибка 400 при отрицательном начальном остатке", async () => {
    const res = await request(app)
      .post("/api/accounts")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ account_name: "Карта", initial_balance: -500 });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe(
      "Начальный остаток не может быть отрицательным",
    );
  });

  test("POST /api/accounts — успешное создание счёта (201) с валидным токеном", async () => {
    mockPrisma.group_system.findUnique.mockResolvedValue({
      group_id: 10n,
      currency_id: "RUB",
    });
    mockPrisma.account.create.mockResolvedValue({
      account_id: 5n,
      account_name: "Накопительный",
      initial_balance: 5000,
      group_id: 10n,
      currency_id: "RUB",
      is_archived: false,
    });

    const res = await request(app)
      .post("/api/accounts")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ account_name: "Накопительный", initial_balance: 5000 });

    expect(res.statusCode).toBe(201);
    expect(res.body.account_name).toBe("Накопительный");
    expect(res.body.initial_balance).toBe(5000);
  });

  test("POST /api/transactions — ошибка 400 при нулевой или отрицательной сумме", async () => {
    const res = await request(app)
      .post("/api/transactions")
      .set("Authorization", `Bearer ${validToken}`)
      .send({
        type_id: 1,
        amount: 0,
        category_id: 1,
        account_id: 5,
        transaction_date: "2026-12-27",
      });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Введите сумму больше нуля");
  });

  test("Утилита serialize корректно преобразует BigInt в число", () => {
    const data = { id: 42n, amount: 500 };
    const result = serialize(data);
    expect(result).toEqual({ id: 42, amount: 500 });
  });

  test("POST /api/transactions — успешное добавление операции расхода (201)", async () => {
    mockPrisma.category.findFirst.mockResolvedValue({
      category_id: 1,
      category_name: "Продукты",
      is_system: true,
    });
    mockPrisma.account.findFirst.mockResolvedValue({
      account_id: 5n,
      account_name: "Основная карта",
      initial_balance: 5000,
      is_archived: false,
      currency_id: "RUB",
    });
    mockPrisma.transaction_system.create.mockResolvedValue({
      transaction_id: 15n,
      type_id: 2,
      amount: 2500,
      category_id: 1,
      account_id: 5n,
      transaction_date: "2026-12-27",
    });
    mockPrisma.account.findUnique.mockResolvedValue({
      account_id: 5n,
      initial_balance: 10000,
    });
    mockPrisma.transaction_system.findMany.mockResolvedValue([]);
    mockPrisma.goal_contribution.findMany.mockResolvedValue([]);
    const res = await request(app)
      .post("/api/transactions")
      .set("Authorization", `Bearer ${validToken}`)
      .send({
        type_id: 2,
        amount: 2500,
        category_id: 1,
        account_id: 5,
        transaction_date: "2026-12-27",
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.amount).toBe(2500);
  });

  test("DELETE /api/transactions/:id — успешное удаление транзакции (200)", async () => {
    mockPrisma.transaction_system.findFirst.mockResolvedValue({
      transaction_id: 10n,
      type_id: 1,
      amount: 50000,
      account_id: 5n,
    });
    mockPrisma.transaction_system.delete.mockResolvedValue({
      transaction_id: 10n,
    });

    const res = await request(app)
      .delete("/api/transactions/10")
      .set("Authorization", `Bearer ${validToken}`);

    expect(res.statusCode).toBe(200);
  });

  test("PATCH /api/accounts/:id/archive — запрет архивации последнего активного счёта (400)", async () => {
    mockPrisma.account.findFirst.mockResolvedValue({
      account_id: 5n,
      group_id: 10n,
      is_archived: false,
    });
    mockPrisma.account.count.mockResolvedValue(1);

    const res = await request(app)
      .patch("/api/accounts/5/archive")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ is_archived: true });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Нельзя архивировать единственный активный счёт");
  });

  test("POST /api/goals/:id/contribute — запрет пополнения цели сверх остатка до нужной суммы (400)", async () => {
    mockPrisma.group_member.findFirst.mockResolvedValue({
      group_member_id: 1n,
      group_id: 10n,
      user_id: 1n,
    });
    mockPrisma.goal.findFirst.mockResolvedValue({
      goal_id: 3n,
      amount: 10000,
      goal_contribution: [{ amount: 8000 }],
    });
    mockPrisma.account.findFirst.mockResolvedValue({
      account_id: 5n,
      account_name: "Карта",
      currency_id: "RUB",
    });

    const res = await request(app)
      .post("/api/goals/3/contribute")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ account_id: 5, amount: 5000 });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain("Сумма больше остатка");
  });

  test("POST /api/groups/members — запрет добавления участника не владельцем семьи (403)", async () => {
    mockPrisma.group_member.findFirst.mockResolvedValue({
      group_member_id: 2n,
      is_owner: false,
    });

    const res = await request(app)
      .post("/api/groups/members")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ user_name: "Новый Член", email: "new@family.ru" });

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toContain("только владелец семьи");
  });
});
