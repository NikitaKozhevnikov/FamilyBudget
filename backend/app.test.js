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
    create: jest.fn(),
  },
  account: {
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
  category: {
    findFirst: jest.fn(),
  },
  transaction_system: {
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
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
});
