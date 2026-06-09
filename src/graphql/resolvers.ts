import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/jwt";

export const resolvers = {
  Mutation: {
    signup: async (_: unknown, { email, password }: { email: string; password: string }) => {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) throw new Error("Email already in use");

      const hashed = await bcrypt.hash(password, 10);
      const user = await prisma.user.create({ data: { email, password: hashed } });

      return { token: signToken({ userId: user.id, email: user.email }), email: user.email };
    },

    login: async (_: unknown, { email, password }: { email: string; password: string }) => {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) throw new Error("Invalid credentials");

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) throw new Error("Invalid credentials");

      return { token: signToken({ userId: user.id, email: user.email }), email: user.email };
    },
  },
};
